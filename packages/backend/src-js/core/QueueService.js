function _ts_decorate(decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for(var i = decorators.length - 1; i >= 0; i--)if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
}
function _ts_metadata(k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
}
function _ts_param(paramIndex, decorator) {
    return function(target, key) {
        decorator(target, key, paramIndex);
    };
}
/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ import { randomUUID } from "node:crypto";
import { Inject, Injectable } from "@nestjs/common";
import { MetricsTime } from "bullmq";
import { DI } from "../di-symbols.js";
import { bindThis } from "../decorators.js";
import { ApRequestCreator } from "./activitypub/ApRequestService.js";
export const QUEUE_TYPES = [
    'system',
    'endedPollNotification',
    'postScheduledNote',
    'deliver',
    'inbox',
    'db',
    'relationship',
    'objectStorage',
    'userWebhookDeliver',
    'systemWebhookDeliver'
];
const REPEATABLE_SYSTEM_JOB_DEF = [
    {
        name: 'tickCharts',
        pattern: '55 * * * *'
    },
    {
        name: 'resyncCharts',
        pattern: '0 0 * * *'
    },
    {
        name: 'cleanCharts',
        pattern: '0 0 * * *'
    },
    {
        name: 'aggregateRetention',
        pattern: '0 0 * * *'
    },
    {
        name: 'clean',
        pattern: '0 0 * * *'
    },
    {
        name: 'checkExpiredMutings',
        pattern: '*/5 * * * *'
    },
    {
        name: 'bakeBufferedReactions',
        pattern: '0 0 * * *'
    },
    {
        name: 'checkModeratorsActivity',
        // 毎時30分に起動
        pattern: '30 * * * *'
    },
    {
        name: 'cleanRemoteNotes',
        // 毎日午前4時に起動(最も人の少ない時間帯)
        pattern: '0 4 * * *'
    }
];
function parseRedisInfo(infoText) {
    const fields = infoText.split('\n').filter((line)=>line.length > 0 && !line.startsWith('#')).map((line)=>line.trim().split(':'));
    const result = {};
    for (const [key, value] of fields){
        result[key] = value;
    }
    return result;
}
export class QueueService {
    config;
    systemQueue;
    endedPollNotificationQueue;
    postScheduledNoteQueue;
    deliverQueue;
    inboxQueue;
    dbQueue;
    relationshipQueue;
    objectStorageQueue;
    userWebhookDeliverQueue;
    systemWebhookDeliverQueue;
    constructor(config, systemQueue, endedPollNotificationQueue, postScheduledNoteQueue, deliverQueue, inboxQueue, dbQueue, relationshipQueue, objectStorageQueue, userWebhookDeliverQueue, systemWebhookDeliverQueue){
        this.config = config;
        this.systemQueue = systemQueue;
        this.endedPollNotificationQueue = endedPollNotificationQueue;
        this.postScheduledNoteQueue = postScheduledNoteQueue;
        this.deliverQueue = deliverQueue;
        this.inboxQueue = inboxQueue;
        this.dbQueue = dbQueue;
        this.relationshipQueue = relationshipQueue;
        this.objectStorageQueue = objectStorageQueue;
        this.userWebhookDeliverQueue = userWebhookDeliverQueue;
        this.systemWebhookDeliverQueue = systemWebhookDeliverQueue;
        for (const def of REPEATABLE_SYSTEM_JOB_DEF){
            this.systemQueue.upsertJobScheduler(def.name, {
                pattern: def.pattern,
                immediately: false
            }, {
                name: def.name,
                opts: {
                    // 期限ではなくcountで設定したいが、ジョブごとではなくキュー全体でカウントされるため、高頻度で実行されるジョブによって低頻度で実行されるジョブのログが消えることになる
                    removeOnComplete: {
                        age: 3600 * 24 * 7
                    },
                    removeOnFail: {
                        age: 3600 * 24 * 7
                    }
                }
            });
        }
        // 古いバージョンで作成され現在使われなくなったrepeatableジョブをクリーンアップ
        this.systemQueue.getJobSchedulers().then((schedulers)=>{
            for (const scheduler of schedulers){
                if (!REPEATABLE_SYSTEM_JOB_DEF.some((def)=>def.name === scheduler.key)) {
                    this.systemQueue.removeJobScheduler(scheduler.key);
                }
            }
        });
    }
    deliver(user, content, to, isSharedInbox) {
        if (content == null) return null;
        if (to == null) return null;
        const contentBody = JSON.stringify(content);
        const digest = ApRequestCreator.createDigest(contentBody);
        const data = {
            user: {
                id: user.id
            },
            content: contentBody,
            digest,
            to,
            isSharedInbox
        };
        const label = to.replace('https://', '').replace('/inbox', '');
        return this.deliverQueue.add(label, data, {
            attempts: this.config.deliverJobMaxAttempts ?? 12,
            backoff: {
                type: 'custom'
            },
            removeOnComplete: {
                age: 3600 * 24 * 7,
                count: 30
            },
            removeOnFail: {
                age: 3600 * 24 * 7,
                count: 100
            }
        });
    }
    /**
	 * ApDeliverManager-DeliverManager.execute()からinboxesを突っ込んでaddBulkしたい
	 * @param user `{ id: string; }` この関数ではThinUserに変換しないので前もって変換してください
	 * @param content IActivity | null
	 * @param inboxes `Map<string, boolean>` / key: to (inbox url), value: isSharedInbox (whether it is sharedInbox)
	 * @returns void
	 */ async deliverMany(user, content, inboxes) {
        if (content == null) return null;
        const contentBody = JSON.stringify(content);
        const digest = ApRequestCreator.createDigest(contentBody);
        const opts = {
            attempts: this.config.deliverJobMaxAttempts ?? 12,
            backoff: {
                type: 'custom'
            },
            removeOnComplete: {
                age: 3600 * 24 * 7,
                count: 30
            },
            removeOnFail: {
                age: 3600 * 24 * 7,
                count: 100
            }
        };
        await this.deliverQueue.addBulk(Array.from(inboxes.entries(), (d)=>({
                name: d[0].replace('https://', '').replace('/inbox', ''),
                data: {
                    user,
                    content: contentBody,
                    digest,
                    to: d[0],
                    isSharedInbox: d[1]
                },
                opts
            })));
        return;
    }
    inbox(activity, signature) {
        const data = {
            activity: activity,
            signature
        };
        const label = (activity.id ?? '').replace('https://', '').replace('/activity', '');
        return this.inboxQueue.add(label, data, {
            attempts: this.config.inboxJobMaxAttempts ?? 8,
            backoff: {
                type: 'custom'
            },
            removeOnComplete: {
                age: 3600 * 24 * 7,
                count: 30
            },
            removeOnFail: {
                age: 3600 * 24 * 7,
                count: 100
            }
        });
    }
    createDeleteDriveFilesJob(user) {
        return this.dbQueue.add('deleteDriveFiles', {
            user: {
                id: user.id
            }
        }, {
            removeOnComplete: {
                age: 3600 * 24 * 7,
                count: 30
            },
            removeOnFail: {
                age: 3600 * 24 * 7,
                count: 100
            }
        });
    }
    createExportCustomEmojisJob(user) {
        return this.dbQueue.add('exportCustomEmojis', {
            user: {
                id: user.id
            }
        }, {
            removeOnComplete: {
                age: 3600 * 24 * 7,
                count: 30
            },
            removeOnFail: {
                age: 3600 * 24 * 7,
                count: 100
            }
        });
    }
    createExportNotesJob(user) {
        return this.dbQueue.add('exportNotes', {
            user: {
                id: user.id
            }
        }, {
            removeOnComplete: {
                age: 3600 * 24 * 7,
                count: 30
            },
            removeOnFail: {
                age: 3600 * 24 * 7,
                count: 100
            }
        });
    }
    createExportClipsJob(user) {
        return this.dbQueue.add('exportClips', {
            user: {
                id: user.id
            }
        }, {
            removeOnComplete: {
                age: 3600 * 24 * 7,
                count: 30
            },
            removeOnFail: {
                age: 3600 * 24 * 7,
                count: 100
            }
        });
    }
    createExportFavoritesJob(user) {
        return this.dbQueue.add('exportFavorites', {
            user: {
                id: user.id
            }
        }, {
            removeOnComplete: {
                age: 3600 * 24 * 7,
                count: 30
            },
            removeOnFail: {
                age: 3600 * 24 * 7,
                count: 100
            }
        });
    }
    createExportFollowingJob(user, excludeMuting = false, excludeInactive = false) {
        return this.dbQueue.add('exportFollowing', {
            user: {
                id: user.id
            },
            excludeMuting,
            excludeInactive
        }, {
            removeOnComplete: {
                age: 3600 * 24 * 7,
                count: 30
            },
            removeOnFail: {
                age: 3600 * 24 * 7,
                count: 100
            }
        });
    }
    createExportMuteJob(user) {
        return this.dbQueue.add('exportMuting', {
            user: {
                id: user.id
            }
        }, {
            removeOnComplete: {
                age: 3600 * 24 * 7,
                count: 30
            },
            removeOnFail: {
                age: 3600 * 24 * 7,
                count: 100
            }
        });
    }
    createExportBlockingJob(user) {
        return this.dbQueue.add('exportBlocking', {
            user: {
                id: user.id
            }
        }, {
            removeOnComplete: {
                age: 3600 * 24 * 7,
                count: 30
            },
            removeOnFail: {
                age: 3600 * 24 * 7,
                count: 100
            }
        });
    }
    createExportUserListsJob(user) {
        return this.dbQueue.add('exportUserLists', {
            user: {
                id: user.id
            }
        }, {
            removeOnComplete: {
                age: 3600 * 24 * 7,
                count: 30
            },
            removeOnFail: {
                age: 3600 * 24 * 7,
                count: 100
            }
        });
    }
    createExportAntennasJob(user) {
        return this.dbQueue.add('exportAntennas', {
            user: {
                id: user.id
            }
        }, {
            removeOnComplete: {
                age: 3600 * 24 * 7,
                count: 30
            },
            removeOnFail: {
                age: 3600 * 24 * 7,
                count: 100
            }
        });
    }
    createImportFollowingJob(user, fileId, withReplies) {
        return this.dbQueue.add('importFollowing', {
            user: {
                id: user.id
            },
            fileId: fileId,
            withReplies
        }, {
            removeOnComplete: {
                age: 3600 * 24 * 7,
                count: 30
            },
            removeOnFail: {
                age: 3600 * 24 * 7,
                count: 100
            }
        });
    }
    createImportFollowingToDbJob(user, targets, withReplies) {
        const jobs = targets.map((rel)=>this.generateToDbJobData('importFollowingToDb', {
                user,
                target: rel,
                withReplies
            }));
        return this.dbQueue.addBulk(jobs);
    }
    createImportMutingJob(user, fileId) {
        return this.dbQueue.add('importMuting', {
            user: {
                id: user.id
            },
            fileId: fileId
        }, {
            removeOnComplete: {
                age: 3600 * 24 * 7,
                count: 30
            },
            removeOnFail: {
                age: 3600 * 24 * 7,
                count: 100
            }
        });
    }
    createImportBlockingJob(user, fileId) {
        return this.dbQueue.add('importBlocking', {
            user: {
                id: user.id
            },
            fileId: fileId
        }, {
            removeOnComplete: {
                age: 3600 * 24 * 7,
                count: 30
            },
            removeOnFail: {
                age: 3600 * 24 * 7,
                count: 100
            }
        });
    }
    createImportBlockingToDbJob(user, targets) {
        const jobs = targets.map((rel)=>this.generateToDbJobData('importBlockingToDb', {
                user,
                target: rel
            }));
        return this.dbQueue.addBulk(jobs);
    }
    generateToDbJobData(name, data) {
        return {
            name,
            data,
            opts: {
                removeOnComplete: {
                    age: 3600 * 24 * 7,
                    count: 30
                },
                removeOnFail: {
                    age: 3600 * 24 * 7,
                    count: 100
                }
            }
        };
    }
    createImportUserListsJob(user, fileId) {
        return this.dbQueue.add('importUserLists', {
            user: {
                id: user.id
            },
            fileId: fileId
        }, {
            removeOnComplete: {
                age: 3600 * 24 * 7,
                count: 30
            },
            removeOnFail: {
                age: 3600 * 24 * 7,
                count: 100
            }
        });
    }
    createImportCustomEmojisJob(user, fileId) {
        return this.dbQueue.add('importCustomEmojis', {
            user: {
                id: user.id
            },
            fileId: fileId
        }, {
            removeOnComplete: {
                age: 3600 * 24 * 7,
                count: 30
            },
            removeOnFail: {
                age: 3600 * 24 * 7,
                count: 100
            }
        });
    }
    createImportAntennasJob(user, antenna) {
        return this.dbQueue.add('importAntennas', {
            user: {
                id: user.id
            },
            antenna
        }, {
            removeOnComplete: {
                age: 3600 * 24 * 7,
                count: 30
            },
            removeOnFail: {
                age: 3600 * 24 * 7,
                count: 100
            }
        });
    }
    createDeleteAccountJob(user, opts = {}) {
        return this.dbQueue.add('deleteAccount', {
            user: {
                id: user.id
            },
            soft: opts.soft
        }, {
            removeOnComplete: {
                age: 3600 * 24 * 7,
                count: 30
            },
            removeOnFail: {
                age: 3600 * 24 * 7,
                count: 100
            }
        });
    }
    createFollowJob(followings) {
        const jobs = followings.map((rel)=>this.generateRelationshipJobData('follow', rel));
        return this.relationshipQueue.addBulk(jobs);
    }
    createUnfollowJob(followings) {
        const jobs = followings.map((rel)=>this.generateRelationshipJobData('unfollow', rel));
        return this.relationshipQueue.addBulk(jobs);
    }
    createDelayedUnfollowJob(followings, delay) {
        const jobs = followings.map((rel)=>this.generateRelationshipJobData('unfollow', rel, {
                delay
            }));
        return this.relationshipQueue.addBulk(jobs);
    }
    createBlockJob(blockings) {
        const jobs = blockings.map((rel)=>this.generateRelationshipJobData('block', rel));
        return this.relationshipQueue.addBulk(jobs);
    }
    createUnblockJob(blockings) {
        const jobs = blockings.map((rel)=>this.generateRelationshipJobData('unblock', rel));
        return this.relationshipQueue.addBulk(jobs);
    }
    generateRelationshipJobData(name, data, opts = {}) {
        return {
            name,
            data: {
                from: {
                    id: data.from.id
                },
                to: {
                    id: data.to.id
                },
                silent: data.silent,
                requestId: data.requestId,
                withReplies: data.withReplies
            },
            opts: {
                removeOnComplete: {
                    age: 3600 * 24 * 7,
                    count: 30
                },
                removeOnFail: {
                    age: 3600 * 24 * 7,
                    count: 100
                },
                ...opts
            }
        };
    }
    createDeleteObjectStorageFileJob(key) {
        return this.objectStorageQueue.add('deleteFile', {
            key: key
        }, {
            removeOnComplete: {
                age: 3600 * 24 * 7,
                count: 30
            },
            removeOnFail: {
                age: 3600 * 24 * 7,
                count: 100
            }
        });
    }
    createCleanRemoteFilesJob() {
        return this.objectStorageQueue.add('cleanRemoteFiles', {}, {
            removeOnComplete: {
                age: 3600 * 24 * 7,
                count: 30
            },
            removeOnFail: {
                age: 3600 * 24 * 7,
                count: 100
            }
        });
    }
    /**
	 * @see UserWebhookDeliverJobData
	 * @see UserWebhookDeliverProcessorService
	 */ userWebhookDeliver(webhook, type, content, opts) {
        const data = {
            type,
            content,
            webhookId: webhook.id,
            userId: webhook.userId,
            to: webhook.url,
            secret: webhook.secret,
            createdAt: Date.now(),
            eventId: randomUUID()
        };
        return this.userWebhookDeliverQueue.add(webhook.id, data, {
            attempts: opts?.attempts ?? 4,
            backoff: {
                type: 'custom'
            },
            removeOnComplete: {
                age: 3600 * 24 * 7,
                count: 30
            },
            removeOnFail: {
                age: 3600 * 24 * 7,
                count: 100
            }
        });
    }
    /**
	 * @see SystemWebhookDeliverJobData
	 * @see SystemWebhookDeliverProcessorService
	 */ systemWebhookDeliver(webhook, type, content, opts) {
        const data = {
            type,
            content,
            webhookId: webhook.id,
            to: webhook.url,
            secret: webhook.secret,
            createdAt: Date.now(),
            eventId: randomUUID()
        };
        return this.systemWebhookDeliverQueue.add(webhook.id, data, {
            attempts: opts?.attempts ?? 4,
            backoff: {
                type: 'custom'
            },
            removeOnComplete: {
                age: 3600 * 24 * 7,
                count: 30
            },
            removeOnFail: {
                age: 3600 * 24 * 7,
                count: 100
            }
        });
    }
    getQueue(type) {
        switch(type){
            case 'system':
                return this.systemQueue;
            case 'endedPollNotification':
                return this.endedPollNotificationQueue;
            case 'postScheduledNote':
                return this.postScheduledNoteQueue;
            case 'deliver':
                return this.deliverQueue;
            case 'inbox':
                return this.inboxQueue;
            case 'db':
                return this.dbQueue;
            case 'relationship':
                return this.relationshipQueue;
            case 'objectStorage':
                return this.objectStorageQueue;
            case 'userWebhookDeliver':
                return this.userWebhookDeliverQueue;
            case 'systemWebhookDeliver':
                return this.systemWebhookDeliverQueue;
            default:
                throw new Error(`Unrecognized queue type: ${type}`);
        }
    }
    async queueClear(queueType, state) {
        const queue = this.getQueue(queueType);
        if (state === '*') {
            await Promise.all([
                queue.clean(0, 0, 'completed'),
                queue.clean(0, 0, 'wait'),
                queue.clean(0, 0, 'active'),
                queue.clean(0, 0, 'paused'),
                queue.clean(0, 0, 'prioritized'),
                queue.clean(0, 0, 'delayed'),
                queue.clean(0, 0, 'failed')
            ]);
        } else {
            await queue.clean(0, 0, state);
        }
    }
    async queuePromoteJobs(queueType) {
        const queue = this.getQueue(queueType);
        await queue.promoteJobs();
    }
    async queueRetryJob(queueType, jobId) {
        const queue = this.getQueue(queueType);
        const job = await queue.getJob(jobId);
        if (job != null) {
            if (job.finishedOn != null) {
                await job.retry();
            } else {
                await job.promote();
            }
        }
    }
    async queueRemoveJob(queueType, jobId) {
        const queue = this.getQueue(queueType);
        const job = await queue.getJob(jobId);
        if (job != null) {
            await job.remove();
        }
    }
    packJobData(job) {
        // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
        const stacktrace = job.stacktrace ? job.stacktrace.filter(Boolean) : [];
        stacktrace.reverse();
        return {
            id: job.id,
            name: job.name,
            data: job.data,
            opts: job.opts,
            timestamp: job.timestamp,
            processedOn: job.processedOn,
            processedBy: job.processedBy,
            finishedOn: job.finishedOn,
            progress: job.progress,
            attempts: job.attemptsMade,
            delay: job.delay,
            failedReason: job.failedReason,
            stacktrace: stacktrace,
            returnValue: job.returnvalue,
            isFailed: !!job.failedReason || Array.isArray(stacktrace) && stacktrace.length > 0
        };
    }
    async queueGetJob(queueType, jobId) {
        const queue = this.getQueue(queueType);
        const job = await queue.getJob(jobId);
        if (job != null) {
            return this.packJobData(job);
        } else {
            throw new Error(`Job not found: ${jobId}`);
        }
    }
    async queueGetJobLogs(queueType, jobId) {
        const queue = this.getQueue(queueType);
        const result = await queue.getJobLogs(jobId);
        return result.logs;
    }
    async queueGetJobs(queueType, jobTypes, search) {
        const RETURN_LIMIT = 100;
        const queue = this.getQueue(queueType);
        let jobs;
        if (search) {
            jobs = await queue.getJobs(jobTypes, 0, 1000);
            jobs = jobs.filter((job)=>{
                const jobString = JSON.stringify(job).toLowerCase();
                return search.toLowerCase().split(' ').every((term)=>{
                    return jobString.includes(term);
                });
            });
            jobs = jobs.slice(0, RETURN_LIMIT);
        } else {
            jobs = await queue.getJobs(jobTypes, 0, RETURN_LIMIT);
        }
        return jobs.map((job)=>this.packJobData(job));
    }
    async queueGetQueues() {
        const fetchings = QUEUE_TYPES.map(async (type)=>{
            const queue = this.getQueue(type);
            const counts = await queue.getJobCounts();
            const isPaused = await queue.isPaused();
            const metrics_completed = await queue.getMetrics('completed', 0, MetricsTime.ONE_WEEK);
            const metrics_failed = await queue.getMetrics('failed', 0, MetricsTime.ONE_WEEK);
            return {
                name: type,
                counts: counts,
                isPaused,
                metrics: {
                    completed: metrics_completed,
                    failed: metrics_failed
                }
            };
        });
        return await Promise.all(fetchings);
    }
    async queueGetQueue(queueType) {
        const queue = this.getQueue(queueType);
        const counts = await queue.getJobCounts();
        const isPaused = await queue.isPaused();
        const metrics_completed = await queue.getMetrics('completed', 0, MetricsTime.ONE_WEEK);
        const metrics_failed = await queue.getMetrics('failed', 0, MetricsTime.ONE_WEEK);
        const db = parseRedisInfo(await (await queue.client).info());
        return {
            name: queueType,
            qualifiedName: queue.qualifiedName,
            counts: counts,
            isPaused,
            metrics: {
                completed: metrics_completed,
                failed: metrics_failed
            },
            db: {
                version: db.redis_version,
                mode: db.redis_mode,
                runId: db.run_id,
                processId: db.process_id,
                port: parseInt(db.tcp_port),
                os: db.os,
                uptime: parseInt(db.uptime_in_seconds),
                memory: {
                    total: parseInt(db.total_system_memory) || parseInt(db.maxmemory),
                    used: parseInt(db.used_memory),
                    fragmentationRatio: parseInt(db.mem_fragmentation_ratio),
                    peak: parseInt(db.used_memory_peak)
                },
                clients: {
                    connected: parseInt(db.connected_clients),
                    blocked: parseInt(db.blocked_clients)
                }
            }
        };
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof ThinUser === "undefined" ? Object : ThinUser,
        Object,
        Object,
        Boolean
    ]),
    _ts_metadata("design:returntype", void 0)
], QueueService.prototype, "deliver", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof ThinUser === "undefined" ? Object : ThinUser,
        Object,
        typeof Map === "undefined" ? Object : Map
    ]),
    _ts_metadata("design:returntype", Promise)
], QueueService.prototype, "deliverMany", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof IActivity === "undefined" ? Object : IActivity,
        typeof httpSignature === "undefined" || typeof httpSignature.IParsedSignature === "undefined" ? Object : httpSignature.IParsedSignature
    ]),
    _ts_metadata("design:returntype", void 0)
], QueueService.prototype, "inbox", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof ThinUser === "undefined" ? Object : ThinUser
    ]),
    _ts_metadata("design:returntype", void 0)
], QueueService.prototype, "createDeleteDriveFilesJob", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof ThinUser === "undefined" ? Object : ThinUser
    ]),
    _ts_metadata("design:returntype", void 0)
], QueueService.prototype, "createExportCustomEmojisJob", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof ThinUser === "undefined" ? Object : ThinUser
    ]),
    _ts_metadata("design:returntype", void 0)
], QueueService.prototype, "createExportNotesJob", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof ThinUser === "undefined" ? Object : ThinUser
    ]),
    _ts_metadata("design:returntype", void 0)
], QueueService.prototype, "createExportClipsJob", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof ThinUser === "undefined" ? Object : ThinUser
    ]),
    _ts_metadata("design:returntype", void 0)
], QueueService.prototype, "createExportFavoritesJob", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof ThinUser === "undefined" ? Object : ThinUser,
        void 0,
        void 0
    ]),
    _ts_metadata("design:returntype", void 0)
], QueueService.prototype, "createExportFollowingJob", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof ThinUser === "undefined" ? Object : ThinUser
    ]),
    _ts_metadata("design:returntype", void 0)
], QueueService.prototype, "createExportMuteJob", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof ThinUser === "undefined" ? Object : ThinUser
    ]),
    _ts_metadata("design:returntype", void 0)
], QueueService.prototype, "createExportBlockingJob", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof ThinUser === "undefined" ? Object : ThinUser
    ]),
    _ts_metadata("design:returntype", void 0)
], QueueService.prototype, "createExportUserListsJob", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof ThinUser === "undefined" ? Object : ThinUser
    ]),
    _ts_metadata("design:returntype", void 0)
], QueueService.prototype, "createExportAntennasJob", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof ThinUser === "undefined" ? Object : ThinUser,
        Object,
        Boolean
    ]),
    _ts_metadata("design:returntype", void 0)
], QueueService.prototype, "createImportFollowingJob", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof ThinUser === "undefined" ? Object : ThinUser,
        Array,
        Boolean
    ]),
    _ts_metadata("design:returntype", void 0)
], QueueService.prototype, "createImportFollowingToDbJob", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof ThinUser === "undefined" ? Object : ThinUser,
        Object
    ]),
    _ts_metadata("design:returntype", void 0)
], QueueService.prototype, "createImportMutingJob", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof ThinUser === "undefined" ? Object : ThinUser,
        Object
    ]),
    _ts_metadata("design:returntype", void 0)
], QueueService.prototype, "createImportBlockingJob", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof ThinUser === "undefined" ? Object : ThinUser,
        Array
    ]),
    _ts_metadata("design:returntype", void 0)
], QueueService.prototype, "createImportBlockingToDbJob", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof T === "undefined" ? Object : T,
        typeof D === "undefined" ? Object : D
    ]),
    _ts_metadata("design:returntype", Object)
], QueueService.prototype, "generateToDbJobData", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof ThinUser === "undefined" ? Object : ThinUser,
        Object
    ]),
    _ts_metadata("design:returntype", void 0)
], QueueService.prototype, "createImportUserListsJob", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof ThinUser === "undefined" ? Object : ThinUser,
        Object
    ]),
    _ts_metadata("design:returntype", void 0)
], QueueService.prototype, "createImportCustomEmojisJob", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof ThinUser === "undefined" ? Object : ThinUser,
        typeof Antenna === "undefined" ? Object : Antenna
    ]),
    _ts_metadata("design:returntype", void 0)
], QueueService.prototype, "createImportAntennasJob", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof ThinUser === "undefined" ? Object : ThinUser,
        Object
    ]),
    _ts_metadata("design:returntype", void 0)
], QueueService.prototype, "createDeleteAccountJob", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Array
    ]),
    _ts_metadata("design:returntype", void 0)
], QueueService.prototype, "createFollowJob", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Array
    ]),
    _ts_metadata("design:returntype", void 0)
], QueueService.prototype, "createUnfollowJob", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Array,
        Number
    ]),
    _ts_metadata("design:returntype", void 0)
], QueueService.prototype, "createDelayedUnfollowJob", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Array
    ]),
    _ts_metadata("design:returntype", void 0)
], QueueService.prototype, "createBlockJob", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Array
    ]),
    _ts_metadata("design:returntype", void 0)
], QueueService.prototype, "createUnblockJob", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String,
        typeof RelationshipJobData === "undefined" ? Object : RelationshipJobData,
        typeof Bull === "undefined" || typeof Bull.JobsOptions === "undefined" ? Object : Bull.JobsOptions
    ]),
    _ts_metadata("design:returntype", Object)
], QueueService.prototype, "generateRelationshipJobData", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String
    ]),
    _ts_metadata("design:returntype", void 0)
], QueueService.prototype, "createDeleteObjectStorageFileJob", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", void 0)
], QueueService.prototype, "createCleanRemoteFilesJob", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiWebhook === "undefined" ? Object : MiWebhook,
        typeof T === "undefined" ? Object : T,
        typeof UserWebhookPayload === "undefined" ? Object : UserWebhookPayload,
        Object
    ]),
    _ts_metadata("design:returntype", void 0)
], QueueService.prototype, "userWebhookDeliver", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiSystemWebhook === "undefined" ? Object : MiSystemWebhook,
        typeof T === "undefined" ? Object : T,
        typeof SystemWebhookPayload === "undefined" ? Object : SystemWebhookPayload,
        Object
    ]),
    _ts_metadata("design:returntype", void 0)
], QueueService.prototype, "systemWebhookDeliver", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", typeof Bull === "undefined" || typeof Bull.Queue === "undefined" ? Object : Bull.Queue)
], QueueService.prototype, "getQueue", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        String
    ]),
    _ts_metadata("design:returntype", Promise)
], QueueService.prototype, "queueClear", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], QueueService.prototype, "queuePromoteJobs", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        String
    ]),
    _ts_metadata("design:returntype", Promise)
], QueueService.prototype, "queueRetryJob", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        String
    ]),
    _ts_metadata("design:returntype", Promise)
], QueueService.prototype, "queueRemoveJob", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Bull === "undefined" || typeof Bull.Job === "undefined" ? Object : Bull.Job
    ]),
    _ts_metadata("design:returntype", typeof Packed === "undefined" ? Object : Packed)
], QueueService.prototype, "packJobData", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        String
    ]),
    _ts_metadata("design:returntype", Promise)
], QueueService.prototype, "queueGetJob", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        String
    ]),
    _ts_metadata("design:returntype", Promise)
], QueueService.prototype, "queueGetJobLogs", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Array,
        String
    ]),
    _ts_metadata("design:returntype", Promise)
], QueueService.prototype, "queueGetJobs", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", Promise)
], QueueService.prototype, "queueGetQueues", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], QueueService.prototype, "queueGetQueue", null);
QueueService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.config)),
    _ts_param(1, Inject('queue:system')),
    _ts_param(2, Inject('queue:endedPollNotification')),
    _ts_param(3, Inject('queue:postScheduledNote')),
    _ts_param(4, Inject('queue:deliver')),
    _ts_param(5, Inject('queue:inbox')),
    _ts_param(6, Inject('queue:db')),
    _ts_param(7, Inject('queue:relationship')),
    _ts_param(8, Inject('queue:objectStorage')),
    _ts_param(9, Inject('queue:userWebhookDeliver')),
    _ts_param(10, Inject('queue:systemWebhookDeliver')),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Config === "undefined" ? Object : Config,
        typeof SystemQueue === "undefined" ? Object : SystemQueue,
        typeof EndedPollNotificationQueue === "undefined" ? Object : EndedPollNotificationQueue,
        typeof PostScheduledNoteQueue === "undefined" ? Object : PostScheduledNoteQueue,
        typeof DeliverQueue === "undefined" ? Object : DeliverQueue,
        typeof InboxQueue === "undefined" ? Object : InboxQueue,
        typeof DbQueue === "undefined" ? Object : DbQueue,
        typeof RelationshipQueue === "undefined" ? Object : RelationshipQueue,
        typeof ObjectStorageQueue === "undefined" ? Object : ObjectStorageQueue,
        typeof UserWebhookDeliverQueue === "undefined" ? Object : UserWebhookDeliverQueue,
        typeof SystemWebhookDeliverQueue === "undefined" ? Object : SystemWebhookDeliverQueue
    ])
], QueueService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9jb3JlL1F1ZXVlU2VydmljZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgcmFuZG9tVVVJRCB9IGZyb20gJ25vZGU6Y3J5cHRvJztcbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IE1ldHJpY3NUaW1lLCB0eXBlIEpvYlR5cGUgfSBmcm9tICdidWxsbXEnO1xuaW1wb3J0IHR5cGUgeyBJQWN0aXZpdHkgfSBmcm9tICdAL2NvcmUvYWN0aXZpdHlwdWIvdHlwZS5qcyc7XG5pbXBvcnQgdHlwZSB7IE1pRHJpdmVGaWxlIH0gZnJvbSAnQC9tb2RlbHMvRHJpdmVGaWxlLmpzJztcbmltcG9ydCB0eXBlIHsgTWlXZWJob29rLCBXZWJob29rRXZlbnRUeXBlcyB9IGZyb20gJ0AvbW9kZWxzL1dlYmhvb2suanMnO1xuaW1wb3J0IHR5cGUgeyBNaVN5c3RlbVdlYmhvb2ssIFN5c3RlbVdlYmhvb2tFdmVudFR5cGUgfSBmcm9tICdAL21vZGVscy9TeXN0ZW1XZWJob29rLmpzJztcbmltcG9ydCB0eXBlIHsgQ29uZmlnIH0gZnJvbSAnQC9jb25maWcuanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHsgYmluZFRoaXMgfSBmcm9tICdAL2RlY29yYXRvcnMuanMnO1xuaW1wb3J0IHR5cGUgeyBBbnRlbm5hIH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9pL2ltcG9ydC1hbnRlbm5hcy5qcyc7XG5pbXBvcnQgeyBBcFJlcXVlc3RDcmVhdG9yIH0gZnJvbSAnQC9jb3JlL2FjdGl2aXR5cHViL0FwUmVxdWVzdFNlcnZpY2UuanMnO1xuaW1wb3J0IHsgdHlwZSBTeXN0ZW1XZWJob29rUGF5bG9hZCB9IGZyb20gJ0AvY29yZS9TeXN0ZW1XZWJob29rU2VydmljZS5qcyc7XG5pbXBvcnQgdHlwZSB7IFBhY2tlZCB9IGZyb20gJ0AvbWlzYy9qc29uLXNjaGVtYS5qcyc7XG5pbXBvcnQgeyB0eXBlIFVzZXJXZWJob29rUGF5bG9hZCB9IGZyb20gJy4vVXNlcldlYmhvb2tTZXJ2aWNlLmpzJztcbmltcG9ydCB0eXBlIHtcblx0RGJKb2JEYXRhLFxuXHREZWxpdmVySm9iRGF0YSxcblx0UmVsYXRpb25zaGlwSm9iRGF0YSxcblx0U3lzdGVtV2ViaG9va0RlbGl2ZXJKb2JEYXRhLFxuXHRUaGluVXNlcixcblx0VXNlcldlYmhvb2tEZWxpdmVySm9iRGF0YSxcbn0gZnJvbSAnLi4vcXVldWUvdHlwZXMuanMnO1xuaW1wb3J0IHR5cGUge1xuXHREYlF1ZXVlLFxuXHREZWxpdmVyUXVldWUsXG5cdEVuZGVkUG9sbE5vdGlmaWNhdGlvblF1ZXVlLFxuXHRQb3N0U2NoZWR1bGVkTm90ZVF1ZXVlLFxuXHRJbmJveFF1ZXVlLFxuXHRPYmplY3RTdG9yYWdlUXVldWUsXG5cdFJlbGF0aW9uc2hpcFF1ZXVlLFxuXHRTeXN0ZW1RdWV1ZSxcblx0U3lzdGVtV2ViaG9va0RlbGl2ZXJRdWV1ZSxcblx0VXNlcldlYmhvb2tEZWxpdmVyUXVldWUsXG59IGZyb20gJy4vUXVldWVNb2R1bGUuanMnO1xuaW1wb3J0IHR5cGUgaHR0cFNpZ25hdHVyZSBmcm9tICdAcGVlcnR1YmUvaHR0cC1zaWduYXR1cmUnO1xuaW1wb3J0IHR5cGUgKiBhcyBCdWxsIGZyb20gJ2J1bGxtcSc7XG5cbmV4cG9ydCBjb25zdCBRVUVVRV9UWVBFUyA9IFtcblx0J3N5c3RlbScsXG5cdCdlbmRlZFBvbGxOb3RpZmljYXRpb24nLFxuXHQncG9zdFNjaGVkdWxlZE5vdGUnLFxuXHQnZGVsaXZlcicsXG5cdCdpbmJveCcsXG5cdCdkYicsXG5cdCdyZWxhdGlvbnNoaXAnLFxuXHQnb2JqZWN0U3RvcmFnZScsXG5cdCd1c2VyV2ViaG9va0RlbGl2ZXInLFxuXHQnc3lzdGVtV2ViaG9va0RlbGl2ZXInLFxuXSBhcyBjb25zdDtcblxuY29uc3QgUkVQRUFUQUJMRV9TWVNURU1fSk9CX0RFRiA9IFt7XG5cdG5hbWU6ICd0aWNrQ2hhcnRzJyxcblx0cGF0dGVybjogJzU1ICogKiAqIConLFxufSwge1xuXHRuYW1lOiAncmVzeW5jQ2hhcnRzJyxcblx0cGF0dGVybjogJzAgMCAqICogKicsXG59LCB7XG5cdG5hbWU6ICdjbGVhbkNoYXJ0cycsXG5cdHBhdHRlcm46ICcwIDAgKiAqIConLFxufSwge1xuXHRuYW1lOiAnYWdncmVnYXRlUmV0ZW50aW9uJyxcblx0cGF0dGVybjogJzAgMCAqICogKicsXG59LCB7XG5cdG5hbWU6ICdjbGVhbicsXG5cdHBhdHRlcm46ICcwIDAgKiAqIConLFxufSwge1xuXHRuYW1lOiAnY2hlY2tFeHBpcmVkTXV0aW5ncycsXG5cdHBhdHRlcm46ICcqLzUgKiAqICogKicsXG59LCB7XG5cdG5hbWU6ICdiYWtlQnVmZmVyZWRSZWFjdGlvbnMnLFxuXHRwYXR0ZXJuOiAnMCAwICogKiAqJyxcbn0sIHtcblx0bmFtZTogJ2NoZWNrTW9kZXJhdG9yc0FjdGl2aXR5Jyxcblx0Ly8g5q+O5pmCMzDliIbjgavotbfli5Vcblx0cGF0dGVybjogJzMwICogKiAqIConLFxufSwge1xuXHRuYW1lOiAnY2xlYW5SZW1vdGVOb3RlcycsXG5cdC8vIOavjuaXpeWNiOWJjTTmmYLjgavotbfli5Uo5pyA44KC5Lq644Gu5bCR44Gq44GE5pmC6ZaT5bivKVxuXHRwYXR0ZXJuOiAnMCA0ICogKiAqJyxcbn1dO1xuXG5mdW5jdGlvbiBwYXJzZVJlZGlzSW5mbyhpbmZvVGV4dDogc3RyaW5nKTogUmVjb3JkPHN0cmluZywgc3RyaW5nPiB7XG5cdGNvbnN0IGZpZWxkcyA9IGluZm9UZXh0XG5cdFx0LnNwbGl0KCdcXG4nKVxuXHRcdC5maWx0ZXIobGluZSA9PiBsaW5lLmxlbmd0aCA+IDAgJiYgIWxpbmUuc3RhcnRzV2l0aCgnIycpKVxuXHRcdC5tYXAobGluZSA9PiBsaW5lLnRyaW0oKS5zcGxpdCgnOicpKTtcblxuXHRjb25zdCByZXN1bHQ6IFJlY29yZDxzdHJpbmcsIHN0cmluZz4gPSB7fTtcblx0Zm9yIChjb25zdCBba2V5LCB2YWx1ZV0gb2YgZmllbGRzKSB7XG5cdFx0cmVzdWx0W2tleV0gPSB2YWx1ZTtcblx0fVxuXHRyZXR1cm4gcmVzdWx0O1xufVxuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgY2xhc3MgUXVldWVTZXJ2aWNlIHtcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5jb25maWcpXG5cdFx0cHJpdmF0ZSBjb25maWc6IENvbmZpZyxcblxuXHRcdEBJbmplY3QoJ3F1ZXVlOnN5c3RlbScpIHB1YmxpYyBzeXN0ZW1RdWV1ZTogU3lzdGVtUXVldWUsXG5cdFx0QEluamVjdCgncXVldWU6ZW5kZWRQb2xsTm90aWZpY2F0aW9uJykgcHVibGljIGVuZGVkUG9sbE5vdGlmaWNhdGlvblF1ZXVlOiBFbmRlZFBvbGxOb3RpZmljYXRpb25RdWV1ZSxcblx0XHRASW5qZWN0KCdxdWV1ZTpwb3N0U2NoZWR1bGVkTm90ZScpIHB1YmxpYyBwb3N0U2NoZWR1bGVkTm90ZVF1ZXVlOiBQb3N0U2NoZWR1bGVkTm90ZVF1ZXVlLFxuXHRcdEBJbmplY3QoJ3F1ZXVlOmRlbGl2ZXInKSBwdWJsaWMgZGVsaXZlclF1ZXVlOiBEZWxpdmVyUXVldWUsXG5cdFx0QEluamVjdCgncXVldWU6aW5ib3gnKSBwdWJsaWMgaW5ib3hRdWV1ZTogSW5ib3hRdWV1ZSxcblx0XHRASW5qZWN0KCdxdWV1ZTpkYicpIHB1YmxpYyBkYlF1ZXVlOiBEYlF1ZXVlLFxuXHRcdEBJbmplY3QoJ3F1ZXVlOnJlbGF0aW9uc2hpcCcpIHB1YmxpYyByZWxhdGlvbnNoaXBRdWV1ZTogUmVsYXRpb25zaGlwUXVldWUsXG5cdFx0QEluamVjdCgncXVldWU6b2JqZWN0U3RvcmFnZScpIHB1YmxpYyBvYmplY3RTdG9yYWdlUXVldWU6IE9iamVjdFN0b3JhZ2VRdWV1ZSxcblx0XHRASW5qZWN0KCdxdWV1ZTp1c2VyV2ViaG9va0RlbGl2ZXInKSBwdWJsaWMgdXNlcldlYmhvb2tEZWxpdmVyUXVldWU6IFVzZXJXZWJob29rRGVsaXZlclF1ZXVlLFxuXHRcdEBJbmplY3QoJ3F1ZXVlOnN5c3RlbVdlYmhvb2tEZWxpdmVyJykgcHVibGljIHN5c3RlbVdlYmhvb2tEZWxpdmVyUXVldWU6IFN5c3RlbVdlYmhvb2tEZWxpdmVyUXVldWUsXG5cdCkge1xuXHRcdGZvciAoY29uc3QgZGVmIG9mIFJFUEVBVEFCTEVfU1lTVEVNX0pPQl9ERUYpIHtcblx0XHRcdHRoaXMuc3lzdGVtUXVldWUudXBzZXJ0Sm9iU2NoZWR1bGVyKGRlZi5uYW1lLCB7XG5cdFx0XHRcdHBhdHRlcm46IGRlZi5wYXR0ZXJuLFxuXHRcdFx0XHRpbW1lZGlhdGVseTogZmFsc2UsXG5cdFx0XHR9LCB7XG5cdFx0XHRcdG5hbWU6IGRlZi5uYW1lLFxuXHRcdFx0XHRvcHRzOiB7XG5cdFx0XHRcdFx0Ly8g5pyf6ZmQ44Gn44Gv44Gq44GPY291bnTjgafoqK3lrprjgZfjgZ/jgYTjgYzjgIHjgrjjg6fjg5bjgZTjgajjgafjga/jgarjgY/jgq3jg6Xjg7zlhajkvZPjgafjgqvjgqbjg7Pjg4jjgZXjgozjgovjgZ/jgoHjgIHpq5jpoLvluqbjgaflrp/ooYzjgZXjgozjgovjgrjjg6fjg5bjgavjgojjgaPjgabkvY7poLvluqbjgaflrp/ooYzjgZXjgozjgovjgrjjg6fjg5bjga7jg63jgrDjgYzmtojjgYjjgovjgZPjgajjgavjgarjgotcblx0XHRcdFx0XHRyZW1vdmVPbkNvbXBsZXRlOiB7XG5cdFx0XHRcdFx0XHRhZ2U6IDM2MDAgKiAyNCAqIDcsIC8vIGtlZXAgdXAgdG8gNyBkYXlzXG5cdFx0XHRcdFx0fSxcblx0XHRcdFx0XHRyZW1vdmVPbkZhaWw6IHtcblx0XHRcdFx0XHRcdGFnZTogMzYwMCAqIDI0ICogNywgLy8ga2VlcCB1cCB0byA3IGRheXNcblx0XHRcdFx0XHR9LFxuXHRcdFx0XHR9LFxuXHRcdFx0fSk7XG5cdFx0fVxuXG5cdFx0Ly8g5Y+k44GE44OQ44O844K444On44Oz44Gn5L2c5oiQ44GV44KM54++5Zyo5L2/44KP44KM44Gq44GP44Gq44Gj44GfcmVwZWF0YWJsZeOCuOODp+ODluOCkuOCr+ODquODvOODs+OCouODg+ODl1xuXHRcdHRoaXMuc3lzdGVtUXVldWUuZ2V0Sm9iU2NoZWR1bGVycygpLnRoZW4oc2NoZWR1bGVycyA9PiB7XG5cdFx0XHRmb3IgKGNvbnN0IHNjaGVkdWxlciBvZiBzY2hlZHVsZXJzKSB7XG5cdFx0XHRcdGlmICghUkVQRUFUQUJMRV9TWVNURU1fSk9CX0RFRi5zb21lKGRlZiA9PiBkZWYubmFtZSA9PT0gc2NoZWR1bGVyLmtleSkpIHtcblx0XHRcdFx0XHR0aGlzLnN5c3RlbVF1ZXVlLnJlbW92ZUpvYlNjaGVkdWxlcihzY2hlZHVsZXIua2V5KTtcblx0XHRcdFx0fVxuXHRcdFx0fVxuXHRcdH0pO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBkZWxpdmVyKHVzZXI6IFRoaW5Vc2VyLCBjb250ZW50OiBJQWN0aXZpdHkgfCBudWxsLCB0bzogc3RyaW5nIHwgbnVsbCwgaXNTaGFyZWRJbmJveDogYm9vbGVhbikge1xuXHRcdGlmIChjb250ZW50ID09IG51bGwpIHJldHVybiBudWxsO1xuXHRcdGlmICh0byA9PSBudWxsKSByZXR1cm4gbnVsbDtcblxuXHRcdGNvbnN0IGNvbnRlbnRCb2R5ID0gSlNPTi5zdHJpbmdpZnkoY29udGVudCk7XG5cdFx0Y29uc3QgZGlnZXN0ID0gQXBSZXF1ZXN0Q3JlYXRvci5jcmVhdGVEaWdlc3QoY29udGVudEJvZHkpO1xuXG5cdFx0Y29uc3QgZGF0YTogRGVsaXZlckpvYkRhdGEgPSB7XG5cdFx0XHR1c2VyOiB7XG5cdFx0XHRcdGlkOiB1c2VyLmlkLFxuXHRcdFx0fSxcblx0XHRcdGNvbnRlbnQ6IGNvbnRlbnRCb2R5LFxuXHRcdFx0ZGlnZXN0LFxuXHRcdFx0dG8sXG5cdFx0XHRpc1NoYXJlZEluYm94LFxuXHRcdH07XG5cblx0XHRjb25zdCBsYWJlbCA9IHRvLnJlcGxhY2UoJ2h0dHBzOi8vJywgJycpLnJlcGxhY2UoJy9pbmJveCcsICcnKTtcblxuXHRcdHJldHVybiB0aGlzLmRlbGl2ZXJRdWV1ZS5hZGQobGFiZWwsIGRhdGEsIHtcblx0XHRcdGF0dGVtcHRzOiB0aGlzLmNvbmZpZy5kZWxpdmVySm9iTWF4QXR0ZW1wdHMgPz8gMTIsXG5cdFx0XHRiYWNrb2ZmOiB7XG5cdFx0XHRcdHR5cGU6ICdjdXN0b20nLFxuXHRcdFx0fSxcblx0XHRcdHJlbW92ZU9uQ29tcGxldGU6IHtcblx0XHRcdFx0YWdlOiAzNjAwICogMjQgKiA3LCAvLyBrZWVwIHVwIHRvIDcgZGF5c1xuXHRcdFx0XHRjb3VudDogMzAsXG5cdFx0XHR9LFxuXHRcdFx0cmVtb3ZlT25GYWlsOiB7XG5cdFx0XHRcdGFnZTogMzYwMCAqIDI0ICogNywgLy8ga2VlcCB1cCB0byA3IGRheXNcblx0XHRcdFx0Y291bnQ6IDEwMCxcblx0XHRcdH0sXG5cdFx0fSk7XG5cdH1cblxuXHQvKipcblx0ICogQXBEZWxpdmVyTWFuYWdlci1EZWxpdmVyTWFuYWdlci5leGVjdXRlKCnjgYvjgolpbmJveGVz44KS56qB44Gj6L6844KT44GnYWRkQnVsa+OBl+OBn+OBhFxuXHQgKiBAcGFyYW0gdXNlciBgeyBpZDogc3RyaW5nOyB9YCDjgZPjga7plqLmlbDjgafjga9UaGluVXNlcuOBq+WkieaPm+OBl+OBquOBhOOBruOBp+WJjeOCguOBo+OBpuWkieaPm+OBl+OBpuOBj+OBoOOBleOBhFxuXHQgKiBAcGFyYW0gY29udGVudCBJQWN0aXZpdHkgfCBudWxsXG5cdCAqIEBwYXJhbSBpbmJveGVzIGBNYXA8c3RyaW5nLCBib29sZWFuPmAgLyBrZXk6IHRvIChpbmJveCB1cmwpLCB2YWx1ZTogaXNTaGFyZWRJbmJveCAod2hldGhlciBpdCBpcyBzaGFyZWRJbmJveClcblx0ICogQHJldHVybnMgdm9pZFxuXHQgKi9cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBkZWxpdmVyTWFueSh1c2VyOiBUaGluVXNlciwgY29udGVudDogSUFjdGl2aXR5IHwgbnVsbCwgaW5ib3hlczogTWFwPHN0cmluZywgYm9vbGVhbj4pIHtcblx0XHRpZiAoY29udGVudCA9PSBudWxsKSByZXR1cm4gbnVsbDtcblx0XHRjb25zdCBjb250ZW50Qm9keSA9IEpTT04uc3RyaW5naWZ5KGNvbnRlbnQpO1xuXHRcdGNvbnN0IGRpZ2VzdCA9IEFwUmVxdWVzdENyZWF0b3IuY3JlYXRlRGlnZXN0KGNvbnRlbnRCb2R5KTtcblxuXHRcdGNvbnN0IG9wdHMgPSB7XG5cdFx0XHRhdHRlbXB0czogdGhpcy5jb25maWcuZGVsaXZlckpvYk1heEF0dGVtcHRzID8/IDEyLFxuXHRcdFx0YmFja29mZjoge1xuXHRcdFx0XHR0eXBlOiAnY3VzdG9tJyxcblx0XHRcdH0sXG5cdFx0XHRyZW1vdmVPbkNvbXBsZXRlOiB7XG5cdFx0XHRcdGFnZTogMzYwMCAqIDI0ICogNywgLy8ga2VlcCB1cCB0byA3IGRheXNcblx0XHRcdFx0Y291bnQ6IDMwLFxuXHRcdFx0fSxcblx0XHRcdHJlbW92ZU9uRmFpbDoge1xuXHRcdFx0XHRhZ2U6IDM2MDAgKiAyNCAqIDcsIC8vIGtlZXAgdXAgdG8gNyBkYXlzXG5cdFx0XHRcdGNvdW50OiAxMDAsXG5cdFx0XHR9LFxuXHRcdH07XG5cblx0XHRhd2FpdCB0aGlzLmRlbGl2ZXJRdWV1ZS5hZGRCdWxrKEFycmF5LmZyb20oaW5ib3hlcy5lbnRyaWVzKCksIGQgPT4gKHtcblx0XHRcdG5hbWU6IGRbMF0ucmVwbGFjZSgnaHR0cHM6Ly8nLCAnJykucmVwbGFjZSgnL2luYm94JywgJycpLFxuXHRcdFx0ZGF0YToge1xuXHRcdFx0XHR1c2VyLFxuXHRcdFx0XHRjb250ZW50OiBjb250ZW50Qm9keSxcblx0XHRcdFx0ZGlnZXN0LFxuXHRcdFx0XHR0bzogZFswXSxcblx0XHRcdFx0aXNTaGFyZWRJbmJveDogZFsxXSxcblx0XHRcdH0gYXMgRGVsaXZlckpvYkRhdGEsXG5cdFx0XHRvcHRzLFxuXHRcdH0pKSk7XG5cblx0XHRyZXR1cm47XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGluYm94KGFjdGl2aXR5OiBJQWN0aXZpdHksIHNpZ25hdHVyZTogaHR0cFNpZ25hdHVyZS5JUGFyc2VkU2lnbmF0dXJlKSB7XG5cdFx0Y29uc3QgZGF0YSA9IHtcblx0XHRcdGFjdGl2aXR5OiBhY3Rpdml0eSxcblx0XHRcdHNpZ25hdHVyZSxcblx0XHR9O1xuXG5cdFx0Y29uc3QgbGFiZWwgPSAoYWN0aXZpdHkuaWQgPz8gJycpLnJlcGxhY2UoJ2h0dHBzOi8vJywgJycpLnJlcGxhY2UoJy9hY3Rpdml0eScsICcnKTtcblxuXHRcdHJldHVybiB0aGlzLmluYm94UXVldWUuYWRkKGxhYmVsLCBkYXRhLCB7XG5cdFx0XHRhdHRlbXB0czogdGhpcy5jb25maWcuaW5ib3hKb2JNYXhBdHRlbXB0cyA/PyA4LFxuXHRcdFx0YmFja29mZjoge1xuXHRcdFx0XHR0eXBlOiAnY3VzdG9tJyxcblx0XHRcdH0sXG5cdFx0XHRyZW1vdmVPbkNvbXBsZXRlOiB7XG5cdFx0XHRcdGFnZTogMzYwMCAqIDI0ICogNywgLy8ga2VlcCB1cCB0byA3IGRheXNcblx0XHRcdFx0Y291bnQ6IDMwLFxuXHRcdFx0fSxcblx0XHRcdHJlbW92ZU9uRmFpbDoge1xuXHRcdFx0XHRhZ2U6IDM2MDAgKiAyNCAqIDcsIC8vIGtlZXAgdXAgdG8gNyBkYXlzXG5cdFx0XHRcdGNvdW50OiAxMDAsXG5cdFx0XHR9LFxuXHRcdH0pO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBjcmVhdGVEZWxldGVEcml2ZUZpbGVzSm9iKHVzZXI6IFRoaW5Vc2VyKSB7XG5cdFx0cmV0dXJuIHRoaXMuZGJRdWV1ZS5hZGQoJ2RlbGV0ZURyaXZlRmlsZXMnLCB7XG5cdFx0XHR1c2VyOiB7IGlkOiB1c2VyLmlkIH0sXG5cdFx0fSwge1xuXHRcdFx0cmVtb3ZlT25Db21wbGV0ZToge1xuXHRcdFx0XHRhZ2U6IDM2MDAgKiAyNCAqIDcsIC8vIGtlZXAgdXAgdG8gNyBkYXlzXG5cdFx0XHRcdGNvdW50OiAzMCxcblx0XHRcdH0sXG5cdFx0XHRyZW1vdmVPbkZhaWw6IHtcblx0XHRcdFx0YWdlOiAzNjAwICogMjQgKiA3LCAvLyBrZWVwIHVwIHRvIDcgZGF5c1xuXHRcdFx0XHRjb3VudDogMTAwLFxuXHRcdFx0fSxcblx0XHR9KTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgY3JlYXRlRXhwb3J0Q3VzdG9tRW1vamlzSm9iKHVzZXI6IFRoaW5Vc2VyKSB7XG5cdFx0cmV0dXJuIHRoaXMuZGJRdWV1ZS5hZGQoJ2V4cG9ydEN1c3RvbUVtb2ppcycsIHtcblx0XHRcdHVzZXI6IHsgaWQ6IHVzZXIuaWQgfSxcblx0XHR9LCB7XG5cdFx0XHRyZW1vdmVPbkNvbXBsZXRlOiB7XG5cdFx0XHRcdGFnZTogMzYwMCAqIDI0ICogNywgLy8ga2VlcCB1cCB0byA3IGRheXNcblx0XHRcdFx0Y291bnQ6IDMwLFxuXHRcdFx0fSxcblx0XHRcdHJlbW92ZU9uRmFpbDoge1xuXHRcdFx0XHRhZ2U6IDM2MDAgKiAyNCAqIDcsIC8vIGtlZXAgdXAgdG8gNyBkYXlzXG5cdFx0XHRcdGNvdW50OiAxMDAsXG5cdFx0XHR9LFxuXHRcdH0pO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBjcmVhdGVFeHBvcnROb3Rlc0pvYih1c2VyOiBUaGluVXNlcikge1xuXHRcdHJldHVybiB0aGlzLmRiUXVldWUuYWRkKCdleHBvcnROb3RlcycsIHtcblx0XHRcdHVzZXI6IHsgaWQ6IHVzZXIuaWQgfSxcblx0XHR9LCB7XG5cdFx0XHRyZW1vdmVPbkNvbXBsZXRlOiB7XG5cdFx0XHRcdGFnZTogMzYwMCAqIDI0ICogNywgLy8ga2VlcCB1cCB0byA3IGRheXNcblx0XHRcdFx0Y291bnQ6IDMwLFxuXHRcdFx0fSxcblx0XHRcdHJlbW92ZU9uRmFpbDoge1xuXHRcdFx0XHRhZ2U6IDM2MDAgKiAyNCAqIDcsIC8vIGtlZXAgdXAgdG8gNyBkYXlzXG5cdFx0XHRcdGNvdW50OiAxMDAsXG5cdFx0XHR9LFxuXHRcdH0pO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBjcmVhdGVFeHBvcnRDbGlwc0pvYih1c2VyOiBUaGluVXNlcikge1xuXHRcdHJldHVybiB0aGlzLmRiUXVldWUuYWRkKCdleHBvcnRDbGlwcycsIHtcblx0XHRcdHVzZXI6IHsgaWQ6IHVzZXIuaWQgfSxcblx0XHR9LCB7XG5cdFx0XHRyZW1vdmVPbkNvbXBsZXRlOiB7XG5cdFx0XHRcdGFnZTogMzYwMCAqIDI0ICogNywgLy8ga2VlcCB1cCB0byA3IGRheXNcblx0XHRcdFx0Y291bnQ6IDMwLFxuXHRcdFx0fSxcblx0XHRcdHJlbW92ZU9uRmFpbDoge1xuXHRcdFx0XHRhZ2U6IDM2MDAgKiAyNCAqIDcsIC8vIGtlZXAgdXAgdG8gNyBkYXlzXG5cdFx0XHRcdGNvdW50OiAxMDAsXG5cdFx0XHR9LFxuXHRcdH0pO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBjcmVhdGVFeHBvcnRGYXZvcml0ZXNKb2IodXNlcjogVGhpblVzZXIpIHtcblx0XHRyZXR1cm4gdGhpcy5kYlF1ZXVlLmFkZCgnZXhwb3J0RmF2b3JpdGVzJywge1xuXHRcdFx0dXNlcjogeyBpZDogdXNlci5pZCB9LFxuXHRcdH0sIHtcblx0XHRcdHJlbW92ZU9uQ29tcGxldGU6IHtcblx0XHRcdFx0YWdlOiAzNjAwICogMjQgKiA3LCAvLyBrZWVwIHVwIHRvIDcgZGF5c1xuXHRcdFx0XHRjb3VudDogMzAsXG5cdFx0XHR9LFxuXHRcdFx0cmVtb3ZlT25GYWlsOiB7XG5cdFx0XHRcdGFnZTogMzYwMCAqIDI0ICogNywgLy8ga2VlcCB1cCB0byA3IGRheXNcblx0XHRcdFx0Y291bnQ6IDEwMCxcblx0XHRcdH0sXG5cdFx0fSk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGNyZWF0ZUV4cG9ydEZvbGxvd2luZ0pvYih1c2VyOiBUaGluVXNlciwgZXhjbHVkZU11dGluZyA9IGZhbHNlLCBleGNsdWRlSW5hY3RpdmUgPSBmYWxzZSkge1xuXHRcdHJldHVybiB0aGlzLmRiUXVldWUuYWRkKCdleHBvcnRGb2xsb3dpbmcnLCB7XG5cdFx0XHR1c2VyOiB7IGlkOiB1c2VyLmlkIH0sXG5cdFx0XHRleGNsdWRlTXV0aW5nLFxuXHRcdFx0ZXhjbHVkZUluYWN0aXZlLFxuXHRcdH0sIHtcblx0XHRcdHJlbW92ZU9uQ29tcGxldGU6IHtcblx0XHRcdFx0YWdlOiAzNjAwICogMjQgKiA3LCAvLyBrZWVwIHVwIHRvIDcgZGF5c1xuXHRcdFx0XHRjb3VudDogMzAsXG5cdFx0XHR9LFxuXHRcdFx0cmVtb3ZlT25GYWlsOiB7XG5cdFx0XHRcdGFnZTogMzYwMCAqIDI0ICogNywgLy8ga2VlcCB1cCB0byA3IGRheXNcblx0XHRcdFx0Y291bnQ6IDEwMCxcblx0XHRcdH0sXG5cdFx0fSk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGNyZWF0ZUV4cG9ydE11dGVKb2IodXNlcjogVGhpblVzZXIpIHtcblx0XHRyZXR1cm4gdGhpcy5kYlF1ZXVlLmFkZCgnZXhwb3J0TXV0aW5nJywge1xuXHRcdFx0dXNlcjogeyBpZDogdXNlci5pZCB9LFxuXHRcdH0sIHtcblx0XHRcdHJlbW92ZU9uQ29tcGxldGU6IHtcblx0XHRcdFx0YWdlOiAzNjAwICogMjQgKiA3LCAvLyBrZWVwIHVwIHRvIDcgZGF5c1xuXHRcdFx0XHRjb3VudDogMzAsXG5cdFx0XHR9LFxuXHRcdFx0cmVtb3ZlT25GYWlsOiB7XG5cdFx0XHRcdGFnZTogMzYwMCAqIDI0ICogNywgLy8ga2VlcCB1cCB0byA3IGRheXNcblx0XHRcdFx0Y291bnQ6IDEwMCxcblx0XHRcdH0sXG5cdFx0fSk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGNyZWF0ZUV4cG9ydEJsb2NraW5nSm9iKHVzZXI6IFRoaW5Vc2VyKSB7XG5cdFx0cmV0dXJuIHRoaXMuZGJRdWV1ZS5hZGQoJ2V4cG9ydEJsb2NraW5nJywge1xuXHRcdFx0dXNlcjogeyBpZDogdXNlci5pZCB9LFxuXHRcdH0sIHtcblx0XHRcdHJlbW92ZU9uQ29tcGxldGU6IHtcblx0XHRcdFx0YWdlOiAzNjAwICogMjQgKiA3LCAvLyBrZWVwIHVwIHRvIDcgZGF5c1xuXHRcdFx0XHRjb3VudDogMzAsXG5cdFx0XHR9LFxuXHRcdFx0cmVtb3ZlT25GYWlsOiB7XG5cdFx0XHRcdGFnZTogMzYwMCAqIDI0ICogNywgLy8ga2VlcCB1cCB0byA3IGRheXNcblx0XHRcdFx0Y291bnQ6IDEwMCxcblx0XHRcdH0sXG5cdFx0fSk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGNyZWF0ZUV4cG9ydFVzZXJMaXN0c0pvYih1c2VyOiBUaGluVXNlcikge1xuXHRcdHJldHVybiB0aGlzLmRiUXVldWUuYWRkKCdleHBvcnRVc2VyTGlzdHMnLCB7XG5cdFx0XHR1c2VyOiB7IGlkOiB1c2VyLmlkIH0sXG5cdFx0fSwge1xuXHRcdFx0cmVtb3ZlT25Db21wbGV0ZToge1xuXHRcdFx0XHRhZ2U6IDM2MDAgKiAyNCAqIDcsIC8vIGtlZXAgdXAgdG8gNyBkYXlzXG5cdFx0XHRcdGNvdW50OiAzMCxcblx0XHRcdH0sXG5cdFx0XHRyZW1vdmVPbkZhaWw6IHtcblx0XHRcdFx0YWdlOiAzNjAwICogMjQgKiA3LCAvLyBrZWVwIHVwIHRvIDcgZGF5c1xuXHRcdFx0XHRjb3VudDogMTAwLFxuXHRcdFx0fSxcblx0XHR9KTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgY3JlYXRlRXhwb3J0QW50ZW5uYXNKb2IodXNlcjogVGhpblVzZXIpIHtcblx0XHRyZXR1cm4gdGhpcy5kYlF1ZXVlLmFkZCgnZXhwb3J0QW50ZW5uYXMnLCB7XG5cdFx0XHR1c2VyOiB7IGlkOiB1c2VyLmlkIH0sXG5cdFx0fSwge1xuXHRcdFx0cmVtb3ZlT25Db21wbGV0ZToge1xuXHRcdFx0XHRhZ2U6IDM2MDAgKiAyNCAqIDcsIC8vIGtlZXAgdXAgdG8gNyBkYXlzXG5cdFx0XHRcdGNvdW50OiAzMCxcblx0XHRcdH0sXG5cdFx0XHRyZW1vdmVPbkZhaWw6IHtcblx0XHRcdFx0YWdlOiAzNjAwICogMjQgKiA3LCAvLyBrZWVwIHVwIHRvIDcgZGF5c1xuXHRcdFx0XHRjb3VudDogMTAwLFxuXHRcdFx0fSxcblx0XHR9KTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgY3JlYXRlSW1wb3J0Rm9sbG93aW5nSm9iKHVzZXI6IFRoaW5Vc2VyLCBmaWxlSWQ6IE1pRHJpdmVGaWxlWydpZCddLCB3aXRoUmVwbGllcz86IGJvb2xlYW4pIHtcblx0XHRyZXR1cm4gdGhpcy5kYlF1ZXVlLmFkZCgnaW1wb3J0Rm9sbG93aW5nJywge1xuXHRcdFx0dXNlcjogeyBpZDogdXNlci5pZCB9LFxuXHRcdFx0ZmlsZUlkOiBmaWxlSWQsXG5cdFx0XHR3aXRoUmVwbGllcyxcblx0XHR9LCB7XG5cdFx0XHRyZW1vdmVPbkNvbXBsZXRlOiB7XG5cdFx0XHRcdGFnZTogMzYwMCAqIDI0ICogNywgLy8ga2VlcCB1cCB0byA3IGRheXNcblx0XHRcdFx0Y291bnQ6IDMwLFxuXHRcdFx0fSxcblx0XHRcdHJlbW92ZU9uRmFpbDoge1xuXHRcdFx0XHRhZ2U6IDM2MDAgKiAyNCAqIDcsIC8vIGtlZXAgdXAgdG8gNyBkYXlzXG5cdFx0XHRcdGNvdW50OiAxMDAsXG5cdFx0XHR9LFxuXHRcdH0pO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBjcmVhdGVJbXBvcnRGb2xsb3dpbmdUb0RiSm9iKHVzZXI6IFRoaW5Vc2VyLCB0YXJnZXRzOiBzdHJpbmdbXSwgd2l0aFJlcGxpZXM/OiBib29sZWFuKSB7XG5cdFx0Y29uc3Qgam9icyA9IHRhcmdldHMubWFwKHJlbCA9PiB0aGlzLmdlbmVyYXRlVG9EYkpvYkRhdGEoJ2ltcG9ydEZvbGxvd2luZ1RvRGInLCB7IHVzZXIsIHRhcmdldDogcmVsLCB3aXRoUmVwbGllcyB9KSk7XG5cdFx0cmV0dXJuIHRoaXMuZGJRdWV1ZS5hZGRCdWxrKGpvYnMpO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBjcmVhdGVJbXBvcnRNdXRpbmdKb2IodXNlcjogVGhpblVzZXIsIGZpbGVJZDogTWlEcml2ZUZpbGVbJ2lkJ10pIHtcblx0XHRyZXR1cm4gdGhpcy5kYlF1ZXVlLmFkZCgnaW1wb3J0TXV0aW5nJywge1xuXHRcdFx0dXNlcjogeyBpZDogdXNlci5pZCB9LFxuXHRcdFx0ZmlsZUlkOiBmaWxlSWQsXG5cdFx0fSwge1xuXHRcdFx0cmVtb3ZlT25Db21wbGV0ZToge1xuXHRcdFx0XHRhZ2U6IDM2MDAgKiAyNCAqIDcsIC8vIGtlZXAgdXAgdG8gNyBkYXlzXG5cdFx0XHRcdGNvdW50OiAzMCxcblx0XHRcdH0sXG5cdFx0XHRyZW1vdmVPbkZhaWw6IHtcblx0XHRcdFx0YWdlOiAzNjAwICogMjQgKiA3LCAvLyBrZWVwIHVwIHRvIDcgZGF5c1xuXHRcdFx0XHRjb3VudDogMTAwLFxuXHRcdFx0fSxcblx0XHR9KTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgY3JlYXRlSW1wb3J0QmxvY2tpbmdKb2IodXNlcjogVGhpblVzZXIsIGZpbGVJZDogTWlEcml2ZUZpbGVbJ2lkJ10pIHtcblx0XHRyZXR1cm4gdGhpcy5kYlF1ZXVlLmFkZCgnaW1wb3J0QmxvY2tpbmcnLCB7XG5cdFx0XHR1c2VyOiB7IGlkOiB1c2VyLmlkIH0sXG5cdFx0XHRmaWxlSWQ6IGZpbGVJZCxcblx0XHR9LCB7XG5cdFx0XHRyZW1vdmVPbkNvbXBsZXRlOiB7XG5cdFx0XHRcdGFnZTogMzYwMCAqIDI0ICogNywgLy8ga2VlcCB1cCB0byA3IGRheXNcblx0XHRcdFx0Y291bnQ6IDMwLFxuXHRcdFx0fSxcblx0XHRcdHJlbW92ZU9uRmFpbDoge1xuXHRcdFx0XHRhZ2U6IDM2MDAgKiAyNCAqIDcsIC8vIGtlZXAgdXAgdG8gNyBkYXlzXG5cdFx0XHRcdGNvdW50OiAxMDAsXG5cdFx0XHR9LFxuXHRcdH0pO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBjcmVhdGVJbXBvcnRCbG9ja2luZ1RvRGJKb2IodXNlcjogVGhpblVzZXIsIHRhcmdldHM6IHN0cmluZ1tdKSB7XG5cdFx0Y29uc3Qgam9icyA9IHRhcmdldHMubWFwKHJlbCA9PiB0aGlzLmdlbmVyYXRlVG9EYkpvYkRhdGEoJ2ltcG9ydEJsb2NraW5nVG9EYicsIHsgdXNlciwgdGFyZ2V0OiByZWwgfSkpO1xuXHRcdHJldHVybiB0aGlzLmRiUXVldWUuYWRkQnVsayhqb2JzKTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwcml2YXRlIGdlbmVyYXRlVG9EYkpvYkRhdGE8VCBleHRlbmRzICdpbXBvcnRGb2xsb3dpbmdUb0RiJyB8ICdpbXBvcnRCbG9ja2luZ1RvRGInLCBEIGV4dGVuZHMgRGJKb2JEYXRhPFQ+PihuYW1lOiBULCBkYXRhOiBEKToge1xuXHRcdG5hbWU6IHN0cmluZyxcblx0XHRkYXRhOiBELFxuXHRcdG9wdHM6IEJ1bGwuSm9ic09wdGlvbnMsXG5cdH0ge1xuXHRcdHJldHVybiB7XG5cdFx0XHRuYW1lLFxuXHRcdFx0ZGF0YSxcblx0XHRcdG9wdHM6IHtcblx0XHRcdFx0cmVtb3ZlT25Db21wbGV0ZToge1xuXHRcdFx0XHRcdGFnZTogMzYwMCAqIDI0ICogNywgLy8ga2VlcCB1cCB0byA3IGRheXNcblx0XHRcdFx0XHRjb3VudDogMzAsXG5cdFx0XHRcdH0sXG5cdFx0XHRcdHJlbW92ZU9uRmFpbDoge1xuXHRcdFx0XHRcdGFnZTogMzYwMCAqIDI0ICogNywgLy8ga2VlcCB1cCB0byA3IGRheXNcblx0XHRcdFx0XHRjb3VudDogMTAwLFxuXHRcdFx0XHR9LFxuXHRcdFx0fSxcblx0XHR9O1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBjcmVhdGVJbXBvcnRVc2VyTGlzdHNKb2IodXNlcjogVGhpblVzZXIsIGZpbGVJZDogTWlEcml2ZUZpbGVbJ2lkJ10pIHtcblx0XHRyZXR1cm4gdGhpcy5kYlF1ZXVlLmFkZCgnaW1wb3J0VXNlckxpc3RzJywge1xuXHRcdFx0dXNlcjogeyBpZDogdXNlci5pZCB9LFxuXHRcdFx0ZmlsZUlkOiBmaWxlSWQsXG5cdFx0fSwge1xuXHRcdFx0cmVtb3ZlT25Db21wbGV0ZToge1xuXHRcdFx0XHRhZ2U6IDM2MDAgKiAyNCAqIDcsIC8vIGtlZXAgdXAgdG8gNyBkYXlzXG5cdFx0XHRcdGNvdW50OiAzMCxcblx0XHRcdH0sXG5cdFx0XHRyZW1vdmVPbkZhaWw6IHtcblx0XHRcdFx0YWdlOiAzNjAwICogMjQgKiA3LCAvLyBrZWVwIHVwIHRvIDcgZGF5c1xuXHRcdFx0XHRjb3VudDogMTAwLFxuXHRcdFx0fSxcblx0XHR9KTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgY3JlYXRlSW1wb3J0Q3VzdG9tRW1vamlzSm9iKHVzZXI6IFRoaW5Vc2VyLCBmaWxlSWQ6IE1pRHJpdmVGaWxlWydpZCddKSB7XG5cdFx0cmV0dXJuIHRoaXMuZGJRdWV1ZS5hZGQoJ2ltcG9ydEN1c3RvbUVtb2ppcycsIHtcblx0XHRcdHVzZXI6IHsgaWQ6IHVzZXIuaWQgfSxcblx0XHRcdGZpbGVJZDogZmlsZUlkLFxuXHRcdH0sIHtcblx0XHRcdHJlbW92ZU9uQ29tcGxldGU6IHtcblx0XHRcdFx0YWdlOiAzNjAwICogMjQgKiA3LCAvLyBrZWVwIHVwIHRvIDcgZGF5c1xuXHRcdFx0XHRjb3VudDogMzAsXG5cdFx0XHR9LFxuXHRcdFx0cmVtb3ZlT25GYWlsOiB7XG5cdFx0XHRcdGFnZTogMzYwMCAqIDI0ICogNywgLy8ga2VlcCB1cCB0byA3IGRheXNcblx0XHRcdFx0Y291bnQ6IDEwMCxcblx0XHRcdH0sXG5cdFx0fSk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGNyZWF0ZUltcG9ydEFudGVubmFzSm9iKHVzZXI6IFRoaW5Vc2VyLCBhbnRlbm5hOiBBbnRlbm5hKSB7XG5cdFx0cmV0dXJuIHRoaXMuZGJRdWV1ZS5hZGQoJ2ltcG9ydEFudGVubmFzJywge1xuXHRcdFx0dXNlcjogeyBpZDogdXNlci5pZCB9LFxuXHRcdFx0YW50ZW5uYSxcblx0XHR9LCB7XG5cdFx0XHRyZW1vdmVPbkNvbXBsZXRlOiB7XG5cdFx0XHRcdGFnZTogMzYwMCAqIDI0ICogNywgLy8ga2VlcCB1cCB0byA3IGRheXNcblx0XHRcdFx0Y291bnQ6IDMwLFxuXHRcdFx0fSxcblx0XHRcdHJlbW92ZU9uRmFpbDoge1xuXHRcdFx0XHRhZ2U6IDM2MDAgKiAyNCAqIDcsIC8vIGtlZXAgdXAgdG8gNyBkYXlzXG5cdFx0XHRcdGNvdW50OiAxMDAsXG5cdFx0XHR9LFxuXHRcdH0pO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBjcmVhdGVEZWxldGVBY2NvdW50Sm9iKHVzZXI6IFRoaW5Vc2VyLCBvcHRzOiB7IHNvZnQ/OiBib29sZWFuOyB9ID0ge30pIHtcblx0XHRyZXR1cm4gdGhpcy5kYlF1ZXVlLmFkZCgnZGVsZXRlQWNjb3VudCcsIHtcblx0XHRcdHVzZXI6IHsgaWQ6IHVzZXIuaWQgfSxcblx0XHRcdHNvZnQ6IG9wdHMuc29mdCxcblx0XHR9LCB7XG5cdFx0XHRyZW1vdmVPbkNvbXBsZXRlOiB7XG5cdFx0XHRcdGFnZTogMzYwMCAqIDI0ICogNywgLy8ga2VlcCB1cCB0byA3IGRheXNcblx0XHRcdFx0Y291bnQ6IDMwLFxuXHRcdFx0fSxcblx0XHRcdHJlbW92ZU9uRmFpbDoge1xuXHRcdFx0XHRhZ2U6IDM2MDAgKiAyNCAqIDcsIC8vIGtlZXAgdXAgdG8gNyBkYXlzXG5cdFx0XHRcdGNvdW50OiAxMDAsXG5cdFx0XHR9LFxuXHRcdH0pO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBjcmVhdGVGb2xsb3dKb2IoZm9sbG93aW5nczogeyBmcm9tOiBUaGluVXNlciwgdG86IFRoaW5Vc2VyLCByZXF1ZXN0SWQ/OiBzdHJpbmcsIHNpbGVudD86IGJvb2xlYW4sIHdpdGhSZXBsaWVzPzogYm9vbGVhbiB9W10pIHtcblx0XHRjb25zdCBqb2JzID0gZm9sbG93aW5ncy5tYXAocmVsID0+IHRoaXMuZ2VuZXJhdGVSZWxhdGlvbnNoaXBKb2JEYXRhKCdmb2xsb3cnLCByZWwpKTtcblx0XHRyZXR1cm4gdGhpcy5yZWxhdGlvbnNoaXBRdWV1ZS5hZGRCdWxrKGpvYnMpO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBjcmVhdGVVbmZvbGxvd0pvYihmb2xsb3dpbmdzOiB7IGZyb206IFRoaW5Vc2VyLCB0bzogVGhpblVzZXIsIHJlcXVlc3RJZD86IHN0cmluZyB9W10pIHtcblx0XHRjb25zdCBqb2JzID0gZm9sbG93aW5ncy5tYXAocmVsID0+IHRoaXMuZ2VuZXJhdGVSZWxhdGlvbnNoaXBKb2JEYXRhKCd1bmZvbGxvdycsIHJlbCkpO1xuXHRcdHJldHVybiB0aGlzLnJlbGF0aW9uc2hpcFF1ZXVlLmFkZEJ1bGsoam9icyk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGNyZWF0ZURlbGF5ZWRVbmZvbGxvd0pvYihmb2xsb3dpbmdzOiB7IGZyb206IFRoaW5Vc2VyLCB0bzogVGhpblVzZXIsIHJlcXVlc3RJZD86IHN0cmluZyB9W10sIGRlbGF5OiBudW1iZXIpIHtcblx0XHRjb25zdCBqb2JzID0gZm9sbG93aW5ncy5tYXAocmVsID0+IHRoaXMuZ2VuZXJhdGVSZWxhdGlvbnNoaXBKb2JEYXRhKCd1bmZvbGxvdycsIHJlbCwgeyBkZWxheSB9KSk7XG5cdFx0cmV0dXJuIHRoaXMucmVsYXRpb25zaGlwUXVldWUuYWRkQnVsayhqb2JzKTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgY3JlYXRlQmxvY2tKb2IoYmxvY2tpbmdzOiB7IGZyb206IFRoaW5Vc2VyLCB0bzogVGhpblVzZXIsIHNpbGVudD86IGJvb2xlYW4gfVtdKSB7XG5cdFx0Y29uc3Qgam9icyA9IGJsb2NraW5ncy5tYXAocmVsID0+IHRoaXMuZ2VuZXJhdGVSZWxhdGlvbnNoaXBKb2JEYXRhKCdibG9jaycsIHJlbCkpO1xuXHRcdHJldHVybiB0aGlzLnJlbGF0aW9uc2hpcFF1ZXVlLmFkZEJ1bGsoam9icyk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGNyZWF0ZVVuYmxvY2tKb2IoYmxvY2tpbmdzOiB7IGZyb206IFRoaW5Vc2VyLCB0bzogVGhpblVzZXIsIHNpbGVudD86IGJvb2xlYW4gfVtdKSB7XG5cdFx0Y29uc3Qgam9icyA9IGJsb2NraW5ncy5tYXAocmVsID0+IHRoaXMuZ2VuZXJhdGVSZWxhdGlvbnNoaXBKb2JEYXRhKCd1bmJsb2NrJywgcmVsKSk7XG5cdFx0cmV0dXJuIHRoaXMucmVsYXRpb25zaGlwUXVldWUuYWRkQnVsayhqb2JzKTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwcml2YXRlIGdlbmVyYXRlUmVsYXRpb25zaGlwSm9iRGF0YShuYW1lOiAnZm9sbG93JyB8ICd1bmZvbGxvdycgfCAnYmxvY2snIHwgJ3VuYmxvY2snLCBkYXRhOiBSZWxhdGlvbnNoaXBKb2JEYXRhLCBvcHRzOiBCdWxsLkpvYnNPcHRpb25zID0ge30pOiB7XG5cdFx0bmFtZTogc3RyaW5nLFxuXHRcdGRhdGE6IFJlbGF0aW9uc2hpcEpvYkRhdGEsXG5cdFx0b3B0czogQnVsbC5Kb2JzT3B0aW9ucyxcblx0fSB7XG5cdFx0cmV0dXJuIHtcblx0XHRcdG5hbWUsXG5cdFx0XHRkYXRhOiB7XG5cdFx0XHRcdGZyb206IHsgaWQ6IGRhdGEuZnJvbS5pZCB9LFxuXHRcdFx0XHR0bzogeyBpZDogZGF0YS50by5pZCB9LFxuXHRcdFx0XHRzaWxlbnQ6IGRhdGEuc2lsZW50LFxuXHRcdFx0XHRyZXF1ZXN0SWQ6IGRhdGEucmVxdWVzdElkLFxuXHRcdFx0XHR3aXRoUmVwbGllczogZGF0YS53aXRoUmVwbGllcyxcblx0XHRcdH0sXG5cdFx0XHRvcHRzOiB7XG5cdFx0XHRcdHJlbW92ZU9uQ29tcGxldGU6IHtcblx0XHRcdFx0XHRhZ2U6IDM2MDAgKiAyNCAqIDcsIC8vIGtlZXAgdXAgdG8gNyBkYXlzXG5cdFx0XHRcdFx0Y291bnQ6IDMwLFxuXHRcdFx0XHR9LFxuXHRcdFx0XHRyZW1vdmVPbkZhaWw6IHtcblx0XHRcdFx0XHRhZ2U6IDM2MDAgKiAyNCAqIDcsIC8vIGtlZXAgdXAgdG8gNyBkYXlzXG5cdFx0XHRcdFx0Y291bnQ6IDEwMCxcblx0XHRcdFx0fSxcblx0XHRcdFx0Li4ub3B0cyxcblx0XHRcdH0sXG5cdFx0fTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgY3JlYXRlRGVsZXRlT2JqZWN0U3RvcmFnZUZpbGVKb2Ioa2V5OiBzdHJpbmcpIHtcblx0XHRyZXR1cm4gdGhpcy5vYmplY3RTdG9yYWdlUXVldWUuYWRkKCdkZWxldGVGaWxlJywge1xuXHRcdFx0a2V5OiBrZXksXG5cdFx0fSwge1xuXHRcdFx0cmVtb3ZlT25Db21wbGV0ZToge1xuXHRcdFx0XHRhZ2U6IDM2MDAgKiAyNCAqIDcsIC8vIGtlZXAgdXAgdG8gNyBkYXlzXG5cdFx0XHRcdGNvdW50OiAzMCxcblx0XHRcdH0sXG5cdFx0XHRyZW1vdmVPbkZhaWw6IHtcblx0XHRcdFx0YWdlOiAzNjAwICogMjQgKiA3LCAvLyBrZWVwIHVwIHRvIDcgZGF5c1xuXHRcdFx0XHRjb3VudDogMTAwLFxuXHRcdFx0fSxcblx0XHR9KTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgY3JlYXRlQ2xlYW5SZW1vdGVGaWxlc0pvYigpIHtcblx0XHRyZXR1cm4gdGhpcy5vYmplY3RTdG9yYWdlUXVldWUuYWRkKCdjbGVhblJlbW90ZUZpbGVzJywge30sIHtcblx0XHRcdHJlbW92ZU9uQ29tcGxldGU6IHtcblx0XHRcdFx0YWdlOiAzNjAwICogMjQgKiA3LCAvLyBrZWVwIHVwIHRvIDcgZGF5c1xuXHRcdFx0XHRjb3VudDogMzAsXG5cdFx0XHR9LFxuXHRcdFx0cmVtb3ZlT25GYWlsOiB7XG5cdFx0XHRcdGFnZTogMzYwMCAqIDI0ICogNywgLy8ga2VlcCB1cCB0byA3IGRheXNcblx0XHRcdFx0Y291bnQ6IDEwMCxcblx0XHRcdH0sXG5cdFx0fSk7XG5cdH1cblxuXHQvKipcblx0ICogQHNlZSBVc2VyV2ViaG9va0RlbGl2ZXJKb2JEYXRhXG5cdCAqIEBzZWUgVXNlcldlYmhvb2tEZWxpdmVyUHJvY2Vzc29yU2VydmljZVxuXHQgKi9cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyB1c2VyV2ViaG9va0RlbGl2ZXI8VCBleHRlbmRzIFdlYmhvb2tFdmVudFR5cGVzPihcblx0XHR3ZWJob29rOiBNaVdlYmhvb2ssXG5cdFx0dHlwZTogVCxcblx0XHRjb250ZW50OiBVc2VyV2ViaG9va1BheWxvYWQ8VD4sXG5cdFx0b3B0cz86IHsgYXR0ZW1wdHM/OiBudW1iZXIgfSxcblx0KSB7XG5cdFx0Y29uc3QgZGF0YTogVXNlcldlYmhvb2tEZWxpdmVySm9iRGF0YSA9IHtcblx0XHRcdHR5cGUsXG5cdFx0XHRjb250ZW50LFxuXHRcdFx0d2ViaG9va0lkOiB3ZWJob29rLmlkLFxuXHRcdFx0dXNlcklkOiB3ZWJob29rLnVzZXJJZCxcblx0XHRcdHRvOiB3ZWJob29rLnVybCxcblx0XHRcdHNlY3JldDogd2ViaG9vay5zZWNyZXQsXG5cdFx0XHRjcmVhdGVkQXQ6IERhdGUubm93KCksXG5cdFx0XHRldmVudElkOiByYW5kb21VVUlEKCksXG5cdFx0fTtcblxuXHRcdHJldHVybiB0aGlzLnVzZXJXZWJob29rRGVsaXZlclF1ZXVlLmFkZCh3ZWJob29rLmlkLCBkYXRhLCB7XG5cdFx0XHRhdHRlbXB0czogb3B0cz8uYXR0ZW1wdHMgPz8gNCxcblx0XHRcdGJhY2tvZmY6IHtcblx0XHRcdFx0dHlwZTogJ2N1c3RvbScsXG5cdFx0XHR9LFxuXHRcdFx0cmVtb3ZlT25Db21wbGV0ZToge1xuXHRcdFx0XHRhZ2U6IDM2MDAgKiAyNCAqIDcsIC8vIGtlZXAgdXAgdG8gNyBkYXlzXG5cdFx0XHRcdGNvdW50OiAzMCxcblx0XHRcdH0sXG5cdFx0XHRyZW1vdmVPbkZhaWw6IHtcblx0XHRcdFx0YWdlOiAzNjAwICogMjQgKiA3LCAvLyBrZWVwIHVwIHRvIDcgZGF5c1xuXHRcdFx0XHRjb3VudDogMTAwLFxuXHRcdFx0fSxcblx0XHR9KTtcblx0fVxuXG5cdC8qKlxuXHQgKiBAc2VlIFN5c3RlbVdlYmhvb2tEZWxpdmVySm9iRGF0YVxuXHQgKiBAc2VlIFN5c3RlbVdlYmhvb2tEZWxpdmVyUHJvY2Vzc29yU2VydmljZVxuXHQgKi9cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBzeXN0ZW1XZWJob29rRGVsaXZlcjxUIGV4dGVuZHMgU3lzdGVtV2ViaG9va0V2ZW50VHlwZT4oXG5cdFx0d2ViaG9vazogTWlTeXN0ZW1XZWJob29rLFxuXHRcdHR5cGU6IFQsXG5cdFx0Y29udGVudDogU3lzdGVtV2ViaG9va1BheWxvYWQ8VD4sXG5cdFx0b3B0cz86IHsgYXR0ZW1wdHM/OiBudW1iZXIgfSxcblx0KSB7XG5cdFx0Y29uc3QgZGF0YTogU3lzdGVtV2ViaG9va0RlbGl2ZXJKb2JEYXRhID0ge1xuXHRcdFx0dHlwZSxcblx0XHRcdGNvbnRlbnQsXG5cdFx0XHR3ZWJob29rSWQ6IHdlYmhvb2suaWQsXG5cdFx0XHR0bzogd2ViaG9vay51cmwsXG5cdFx0XHRzZWNyZXQ6IHdlYmhvb2suc2VjcmV0LFxuXHRcdFx0Y3JlYXRlZEF0OiBEYXRlLm5vdygpLFxuXHRcdFx0ZXZlbnRJZDogcmFuZG9tVVVJRCgpLFxuXHRcdH07XG5cblx0XHRyZXR1cm4gdGhpcy5zeXN0ZW1XZWJob29rRGVsaXZlclF1ZXVlLmFkZCh3ZWJob29rLmlkLCBkYXRhLCB7XG5cdFx0XHRhdHRlbXB0czogb3B0cz8uYXR0ZW1wdHMgPz8gNCxcblx0XHRcdGJhY2tvZmY6IHtcblx0XHRcdFx0dHlwZTogJ2N1c3RvbScsXG5cdFx0XHR9LFxuXHRcdFx0cmVtb3ZlT25Db21wbGV0ZToge1xuXHRcdFx0XHRhZ2U6IDM2MDAgKiAyNCAqIDcsIC8vIGtlZXAgdXAgdG8gNyBkYXlzXG5cdFx0XHRcdGNvdW50OiAzMCxcblx0XHRcdH0sXG5cdFx0XHRyZW1vdmVPbkZhaWw6IHtcblx0XHRcdFx0YWdlOiAzNjAwICogMjQgKiA3LCAvLyBrZWVwIHVwIHRvIDcgZGF5c1xuXHRcdFx0XHRjb3VudDogMTAwLFxuXHRcdFx0fSxcblx0XHR9KTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwcml2YXRlIGdldFF1ZXVlKHR5cGU6IHR5cGVvZiBRVUVVRV9UWVBFU1tudW1iZXJdKTogQnVsbC5RdWV1ZSB7XG5cdFx0c3dpdGNoICh0eXBlKSB7XG5cdFx0XHRjYXNlICdzeXN0ZW0nOiByZXR1cm4gdGhpcy5zeXN0ZW1RdWV1ZTtcblx0XHRcdGNhc2UgJ2VuZGVkUG9sbE5vdGlmaWNhdGlvbic6IHJldHVybiB0aGlzLmVuZGVkUG9sbE5vdGlmaWNhdGlvblF1ZXVlO1xuXHRcdFx0Y2FzZSAncG9zdFNjaGVkdWxlZE5vdGUnOiByZXR1cm4gdGhpcy5wb3N0U2NoZWR1bGVkTm90ZVF1ZXVlO1xuXHRcdFx0Y2FzZSAnZGVsaXZlcic6IHJldHVybiB0aGlzLmRlbGl2ZXJRdWV1ZTtcblx0XHRcdGNhc2UgJ2luYm94JzogcmV0dXJuIHRoaXMuaW5ib3hRdWV1ZTtcblx0XHRcdGNhc2UgJ2RiJzogcmV0dXJuIHRoaXMuZGJRdWV1ZTtcblx0XHRcdGNhc2UgJ3JlbGF0aW9uc2hpcCc6IHJldHVybiB0aGlzLnJlbGF0aW9uc2hpcFF1ZXVlO1xuXHRcdFx0Y2FzZSAnb2JqZWN0U3RvcmFnZSc6IHJldHVybiB0aGlzLm9iamVjdFN0b3JhZ2VRdWV1ZTtcblx0XHRcdGNhc2UgJ3VzZXJXZWJob29rRGVsaXZlcic6IHJldHVybiB0aGlzLnVzZXJXZWJob29rRGVsaXZlclF1ZXVlO1xuXHRcdFx0Y2FzZSAnc3lzdGVtV2ViaG9va0RlbGl2ZXInOiByZXR1cm4gdGhpcy5zeXN0ZW1XZWJob29rRGVsaXZlclF1ZXVlO1xuXHRcdFx0ZGVmYXVsdDogdGhyb3cgbmV3IEVycm9yKGBVbnJlY29nbml6ZWQgcXVldWUgdHlwZTogJHt0eXBlfWApO1xuXHRcdH1cblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgcXVldWVDbGVhcihxdWV1ZVR5cGU6IHR5cGVvZiBRVUVVRV9UWVBFU1tudW1iZXJdLCBzdGF0ZTogJyonIHwgJ2NvbXBsZXRlZCcgfCAnd2FpdCcgfCAnYWN0aXZlJyB8ICdwYXVzZWQnIHwgJ3ByaW9yaXRpemVkJyB8ICdkZWxheWVkJyB8ICdmYWlsZWQnKSB7XG5cdFx0Y29uc3QgcXVldWUgPSB0aGlzLmdldFF1ZXVlKHF1ZXVlVHlwZSk7XG5cblx0XHRpZiAoc3RhdGUgPT09ICcqJykge1xuXHRcdFx0YXdhaXQgUHJvbWlzZS5hbGwoW1xuXHRcdFx0XHRxdWV1ZS5jbGVhbigwLCAwLCAnY29tcGxldGVkJyksXG5cdFx0XHRcdHF1ZXVlLmNsZWFuKDAsIDAsICd3YWl0JyksXG5cdFx0XHRcdHF1ZXVlLmNsZWFuKDAsIDAsICdhY3RpdmUnKSxcblx0XHRcdFx0cXVldWUuY2xlYW4oMCwgMCwgJ3BhdXNlZCcpLFxuXHRcdFx0XHRxdWV1ZS5jbGVhbigwLCAwLCAncHJpb3JpdGl6ZWQnKSxcblx0XHRcdFx0cXVldWUuY2xlYW4oMCwgMCwgJ2RlbGF5ZWQnKSxcblx0XHRcdFx0cXVldWUuY2xlYW4oMCwgMCwgJ2ZhaWxlZCcpLFxuXHRcdFx0XSk7XG5cdFx0fSBlbHNlIHtcblx0XHRcdGF3YWl0IHF1ZXVlLmNsZWFuKDAsIDAsIHN0YXRlKTtcblx0XHR9XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIHF1ZXVlUHJvbW90ZUpvYnMocXVldWVUeXBlOiB0eXBlb2YgUVVFVUVfVFlQRVNbbnVtYmVyXSkge1xuXHRcdGNvbnN0IHF1ZXVlID0gdGhpcy5nZXRRdWV1ZShxdWV1ZVR5cGUpO1xuXHRcdGF3YWl0IHF1ZXVlLnByb21vdGVKb2JzKCk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIHF1ZXVlUmV0cnlKb2IocXVldWVUeXBlOiB0eXBlb2YgUVVFVUVfVFlQRVNbbnVtYmVyXSwgam9iSWQ6IHN0cmluZykge1xuXHRcdGNvbnN0IHF1ZXVlID0gdGhpcy5nZXRRdWV1ZShxdWV1ZVR5cGUpO1xuXHRcdGNvbnN0IGpvYiA9IGF3YWl0IHF1ZXVlLmdldEpvYihqb2JJZCk7XG5cdFx0aWYgKGpvYiAhPSBudWxsKSB7XG5cdFx0XHRpZiAoam9iLmZpbmlzaGVkT24gIT0gbnVsbCkge1xuXHRcdFx0XHRhd2FpdCBqb2IucmV0cnkoKTtcblx0XHRcdH0gZWxzZSB7XG5cdFx0XHRcdGF3YWl0IGpvYi5wcm9tb3RlKCk7XG5cdFx0XHR9XG5cdFx0fVxuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBxdWV1ZVJlbW92ZUpvYihxdWV1ZVR5cGU6IHR5cGVvZiBRVUVVRV9UWVBFU1tudW1iZXJdLCBqb2JJZDogc3RyaW5nKSB7XG5cdFx0Y29uc3QgcXVldWUgPSB0aGlzLmdldFF1ZXVlKHF1ZXVlVHlwZSk7XG5cdFx0Y29uc3Qgam9iID0gYXdhaXQgcXVldWUuZ2V0Sm9iKGpvYklkKTtcblx0XHRpZiAoam9iICE9IG51bGwpIHtcblx0XHRcdGF3YWl0IGpvYi5yZW1vdmUoKTtcblx0XHR9XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHJpdmF0ZSBwYWNrSm9iRGF0YShqb2I6IEJ1bGwuSm9iKTogUGFja2VkPCdRdWV1ZUpvYic+IHtcblx0XHQvLyBlc2xpbnQtZGlzYWJsZS1uZXh0LWxpbmUgQHR5cGVzY3JpcHQtZXNsaW50L25vLXVubmVjZXNzYXJ5LWNvbmRpdGlvblxuXHRcdGNvbnN0IHN0YWNrdHJhY2UgPSBqb2Iuc3RhY2t0cmFjZSA/IGpvYi5zdGFja3RyYWNlLmZpbHRlcihCb29sZWFuKSA6IFtdO1xuXHRcdHN0YWNrdHJhY2UucmV2ZXJzZSgpO1xuXG5cdFx0cmV0dXJuIHtcblx0XHRcdGlkOiBqb2IuaWQhLFxuXHRcdFx0bmFtZTogam9iLm5hbWUsXG5cdFx0XHRkYXRhOiBqb2IuZGF0YSxcblx0XHRcdG9wdHM6IGpvYi5vcHRzLFxuXHRcdFx0dGltZXN0YW1wOiBqb2IudGltZXN0YW1wLFxuXHRcdFx0cHJvY2Vzc2VkT246IGpvYi5wcm9jZXNzZWRPbixcblx0XHRcdHByb2Nlc3NlZEJ5OiBqb2IucHJvY2Vzc2VkQnksXG5cdFx0XHRmaW5pc2hlZE9uOiBqb2IuZmluaXNoZWRPbixcblx0XHRcdHByb2dyZXNzOiBqb2IucHJvZ3Jlc3MsXG5cdFx0XHRhdHRlbXB0czogam9iLmF0dGVtcHRzTWFkZSxcblx0XHRcdGRlbGF5OiBqb2IuZGVsYXksXG5cdFx0XHRmYWlsZWRSZWFzb246IGpvYi5mYWlsZWRSZWFzb24sXG5cdFx0XHRzdGFja3RyYWNlOiBzdGFja3RyYWNlLFxuXHRcdFx0cmV0dXJuVmFsdWU6IGpvYi5yZXR1cm52YWx1ZSxcblx0XHRcdGlzRmFpbGVkOiAhIWpvYi5mYWlsZWRSZWFzb24gfHwgKEFycmF5LmlzQXJyYXkoc3RhY2t0cmFjZSkgJiYgc3RhY2t0cmFjZS5sZW5ndGggPiAwKSxcblx0XHR9O1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBxdWV1ZUdldEpvYihxdWV1ZVR5cGU6IHR5cGVvZiBRVUVVRV9UWVBFU1tudW1iZXJdLCBqb2JJZDogc3RyaW5nKSB7XG5cdFx0Y29uc3QgcXVldWUgPSB0aGlzLmdldFF1ZXVlKHF1ZXVlVHlwZSk7XG5cdFx0Y29uc3Qgam9iID0gYXdhaXQgcXVldWUuZ2V0Sm9iKGpvYklkKTtcblx0XHRpZiAoam9iICE9IG51bGwpIHtcblx0XHRcdHJldHVybiB0aGlzLnBhY2tKb2JEYXRhKGpvYik7XG5cdFx0fSBlbHNlIHtcblx0XHRcdHRocm93IG5ldyBFcnJvcihgSm9iIG5vdCBmb3VuZDogJHtqb2JJZH1gKTtcblx0XHR9XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIHF1ZXVlR2V0Sm9iTG9ncyhxdWV1ZVR5cGU6IHR5cGVvZiBRVUVVRV9UWVBFU1tudW1iZXJdLCBqb2JJZDogc3RyaW5nKSB7XG5cdFx0Y29uc3QgcXVldWUgPSB0aGlzLmdldFF1ZXVlKHF1ZXVlVHlwZSk7XG5cdFx0Y29uc3QgcmVzdWx0ID0gYXdhaXQgcXVldWUuZ2V0Sm9iTG9ncyhqb2JJZCk7XG5cdFx0cmV0dXJuIHJlc3VsdC5sb2dzO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBxdWV1ZUdldEpvYnMocXVldWVUeXBlOiB0eXBlb2YgUVVFVUVfVFlQRVNbbnVtYmVyXSwgam9iVHlwZXM6IEpvYlR5cGVbXSwgc2VhcmNoPzogc3RyaW5nKSB7XG5cdFx0Y29uc3QgUkVUVVJOX0xJTUlUID0gMTAwO1xuXHRcdGNvbnN0IHF1ZXVlID0gdGhpcy5nZXRRdWV1ZShxdWV1ZVR5cGUpO1xuXHRcdGxldCBqb2JzOiBCdWxsLkpvYltdO1xuXG5cdFx0aWYgKHNlYXJjaCkge1xuXHRcdFx0am9icyA9IGF3YWl0IHF1ZXVlLmdldEpvYnMoam9iVHlwZXMsIDAsIDEwMDApO1xuXG5cdFx0XHRqb2JzID0gam9icy5maWx0ZXIoam9iID0+IHtcblx0XHRcdFx0Y29uc3Qgam9iU3RyaW5nID0gSlNPTi5zdHJpbmdpZnkoam9iKS50b0xvd2VyQ2FzZSgpO1xuXHRcdFx0XHRyZXR1cm4gc2VhcmNoLnRvTG93ZXJDYXNlKCkuc3BsaXQoJyAnKS5ldmVyeSh0ZXJtID0+IHtcblx0XHRcdFx0XHRyZXR1cm4gam9iU3RyaW5nLmluY2x1ZGVzKHRlcm0pO1xuXHRcdFx0XHR9KTtcblx0XHRcdH0pO1xuXG5cdFx0XHRqb2JzID0gam9icy5zbGljZSgwLCBSRVRVUk5fTElNSVQpO1xuXHRcdH0gZWxzZSB7XG5cdFx0XHRqb2JzID0gYXdhaXQgcXVldWUuZ2V0Sm9icyhqb2JUeXBlcywgMCwgUkVUVVJOX0xJTUlUKTtcblx0XHR9XG5cblx0XHRyZXR1cm4gam9icy5tYXAoam9iID0+IHRoaXMucGFja0pvYkRhdGEoam9iKSk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIHF1ZXVlR2V0UXVldWVzKCkge1xuXHRcdGNvbnN0IGZldGNoaW5ncyA9IFFVRVVFX1RZUEVTLm1hcChhc3luYyB0eXBlID0+IHtcblx0XHRcdGNvbnN0IHF1ZXVlID0gdGhpcy5nZXRRdWV1ZSh0eXBlKTtcblxuXHRcdFx0Y29uc3QgY291bnRzID0gYXdhaXQgcXVldWUuZ2V0Sm9iQ291bnRzKCk7XG5cdFx0XHRjb25zdCBpc1BhdXNlZCA9IGF3YWl0IHF1ZXVlLmlzUGF1c2VkKCk7XG5cdFx0XHRjb25zdCBtZXRyaWNzX2NvbXBsZXRlZCA9IGF3YWl0IHF1ZXVlLmdldE1ldHJpY3MoJ2NvbXBsZXRlZCcsIDAsIE1ldHJpY3NUaW1lLk9ORV9XRUVLKTtcblx0XHRcdGNvbnN0IG1ldHJpY3NfZmFpbGVkID0gYXdhaXQgcXVldWUuZ2V0TWV0cmljcygnZmFpbGVkJywgMCwgTWV0cmljc1RpbWUuT05FX1dFRUspO1xuXG5cdFx0XHRyZXR1cm4ge1xuXHRcdFx0XHRuYW1lOiB0eXBlLFxuXHRcdFx0XHRjb3VudHM6IGNvdW50cyxcblx0XHRcdFx0aXNQYXVzZWQsXG5cdFx0XHRcdG1ldHJpY3M6IHtcblx0XHRcdFx0XHRjb21wbGV0ZWQ6IG1ldHJpY3NfY29tcGxldGVkLFxuXHRcdFx0XHRcdGZhaWxlZDogbWV0cmljc19mYWlsZWQsXG5cdFx0XHRcdH0sXG5cdFx0XHR9O1xuXHRcdH0pO1xuXG5cdFx0cmV0dXJuIGF3YWl0IFByb21pc2UuYWxsKGZldGNoaW5ncyk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIHF1ZXVlR2V0UXVldWUocXVldWVUeXBlOiB0eXBlb2YgUVVFVUVfVFlQRVNbbnVtYmVyXSkge1xuXHRcdGNvbnN0IHF1ZXVlID0gdGhpcy5nZXRRdWV1ZShxdWV1ZVR5cGUpO1xuXHRcdGNvbnN0IGNvdW50cyA9IGF3YWl0IHF1ZXVlLmdldEpvYkNvdW50cygpO1xuXHRcdGNvbnN0IGlzUGF1c2VkID0gYXdhaXQgcXVldWUuaXNQYXVzZWQoKTtcblx0XHRjb25zdCBtZXRyaWNzX2NvbXBsZXRlZCA9IGF3YWl0IHF1ZXVlLmdldE1ldHJpY3MoJ2NvbXBsZXRlZCcsIDAsIE1ldHJpY3NUaW1lLk9ORV9XRUVLKTtcblx0XHRjb25zdCBtZXRyaWNzX2ZhaWxlZCA9IGF3YWl0IHF1ZXVlLmdldE1ldHJpY3MoJ2ZhaWxlZCcsIDAsIE1ldHJpY3NUaW1lLk9ORV9XRUVLKTtcblx0XHRjb25zdCBkYiA9IHBhcnNlUmVkaXNJbmZvKGF3YWl0IChhd2FpdCBxdWV1ZS5jbGllbnQpLmluZm8oKSk7XG5cblx0XHRyZXR1cm4ge1xuXHRcdFx0bmFtZTogcXVldWVUeXBlLFxuXHRcdFx0cXVhbGlmaWVkTmFtZTogcXVldWUucXVhbGlmaWVkTmFtZSxcblx0XHRcdGNvdW50czogY291bnRzLFxuXHRcdFx0aXNQYXVzZWQsXG5cdFx0XHRtZXRyaWNzOiB7XG5cdFx0XHRcdGNvbXBsZXRlZDogbWV0cmljc19jb21wbGV0ZWQsXG5cdFx0XHRcdGZhaWxlZDogbWV0cmljc19mYWlsZWQsXG5cdFx0XHR9LFxuXHRcdFx0ZGI6IHtcblx0XHRcdFx0dmVyc2lvbjogZGIucmVkaXNfdmVyc2lvbixcblx0XHRcdFx0bW9kZTogZGIucmVkaXNfbW9kZSBhcyAnY2x1c3RlcicgfCAnc3RhbmRhbG9uZScgfCAnc2VudGluZWwnLFxuXHRcdFx0XHRydW5JZDogZGIucnVuX2lkLFxuXHRcdFx0XHRwcm9jZXNzSWQ6IGRiLnByb2Nlc3NfaWQsXG5cdFx0XHRcdHBvcnQ6IHBhcnNlSW50KGRiLnRjcF9wb3J0KSxcblx0XHRcdFx0b3M6IGRiLm9zLFxuXHRcdFx0XHR1cHRpbWU6IHBhcnNlSW50KGRiLnVwdGltZV9pbl9zZWNvbmRzKSxcblx0XHRcdFx0bWVtb3J5OiB7XG5cdFx0XHRcdFx0dG90YWw6IHBhcnNlSW50KGRiLnRvdGFsX3N5c3RlbV9tZW1vcnkpIHx8IHBhcnNlSW50KGRiLm1heG1lbW9yeSksXG5cdFx0XHRcdFx0dXNlZDogcGFyc2VJbnQoZGIudXNlZF9tZW1vcnkpLFxuXHRcdFx0XHRcdGZyYWdtZW50YXRpb25SYXRpbzogcGFyc2VJbnQoZGIubWVtX2ZyYWdtZW50YXRpb25fcmF0aW8pLFxuXHRcdFx0XHRcdHBlYWs6IHBhcnNlSW50KGRiLnVzZWRfbWVtb3J5X3BlYWspLFxuXHRcdFx0XHR9LFxuXHRcdFx0XHRjbGllbnRzOiB7XG5cdFx0XHRcdFx0Y29ubmVjdGVkOiBwYXJzZUludChkYi5jb25uZWN0ZWRfY2xpZW50cyksXG5cdFx0XHRcdFx0YmxvY2tlZDogcGFyc2VJbnQoZGIuYmxvY2tlZF9jbGllbnRzKSxcblx0XHRcdFx0fSxcblx0XHRcdH0sXG5cdFx0fTtcblx0fVxufVxuIl0sIm5hbWVzIjpbInJhbmRvbVVVSUQiLCJJbmplY3QiLCJJbmplY3RhYmxlIiwiTWV0cmljc1RpbWUiLCJESSIsImJpbmRUaGlzIiwiQXBSZXF1ZXN0Q3JlYXRvciIsIlFVRVVFX1RZUEVTIiwiUkVQRUFUQUJMRV9TWVNURU1fSk9CX0RFRiIsIm5hbWUiLCJwYXR0ZXJuIiwicGFyc2VSZWRpc0luZm8iLCJpbmZvVGV4dCIsImZpZWxkcyIsInNwbGl0IiwiZmlsdGVyIiwibGluZSIsImxlbmd0aCIsInN0YXJ0c1dpdGgiLCJtYXAiLCJ0cmltIiwicmVzdWx0Iiwia2V5IiwidmFsdWUiLCJRdWV1ZVNlcnZpY2UiLCJjb25maWciLCJzeXN0ZW1RdWV1ZSIsImVuZGVkUG9sbE5vdGlmaWNhdGlvblF1ZXVlIiwicG9zdFNjaGVkdWxlZE5vdGVRdWV1ZSIsImRlbGl2ZXJRdWV1ZSIsImluYm94UXVldWUiLCJkYlF1ZXVlIiwicmVsYXRpb25zaGlwUXVldWUiLCJvYmplY3RTdG9yYWdlUXVldWUiLCJ1c2VyV2ViaG9va0RlbGl2ZXJRdWV1ZSIsInN5c3RlbVdlYmhvb2tEZWxpdmVyUXVldWUiLCJkZWYiLCJ1cHNlcnRKb2JTY2hlZHVsZXIiLCJpbW1lZGlhdGVseSIsIm9wdHMiLCJyZW1vdmVPbkNvbXBsZXRlIiwiYWdlIiwicmVtb3ZlT25GYWlsIiwiZ2V0Sm9iU2NoZWR1bGVycyIsInRoZW4iLCJzY2hlZHVsZXJzIiwic2NoZWR1bGVyIiwic29tZSIsInJlbW92ZUpvYlNjaGVkdWxlciIsImRlbGl2ZXIiLCJ1c2VyIiwiY29udGVudCIsInRvIiwiaXNTaGFyZWRJbmJveCIsImNvbnRlbnRCb2R5IiwiSlNPTiIsInN0cmluZ2lmeSIsImRpZ2VzdCIsImNyZWF0ZURpZ2VzdCIsImRhdGEiLCJpZCIsImxhYmVsIiwicmVwbGFjZSIsImFkZCIsImF0dGVtcHRzIiwiZGVsaXZlckpvYk1heEF0dGVtcHRzIiwiYmFja29mZiIsInR5cGUiLCJjb3VudCIsImRlbGl2ZXJNYW55IiwiaW5ib3hlcyIsImFkZEJ1bGsiLCJBcnJheSIsImZyb20iLCJlbnRyaWVzIiwiZCIsImluYm94IiwiYWN0aXZpdHkiLCJzaWduYXR1cmUiLCJpbmJveEpvYk1heEF0dGVtcHRzIiwiY3JlYXRlRGVsZXRlRHJpdmVGaWxlc0pvYiIsImNyZWF0ZUV4cG9ydEN1c3RvbUVtb2ppc0pvYiIsImNyZWF0ZUV4cG9ydE5vdGVzSm9iIiwiY3JlYXRlRXhwb3J0Q2xpcHNKb2IiLCJjcmVhdGVFeHBvcnRGYXZvcml0ZXNKb2IiLCJjcmVhdGVFeHBvcnRGb2xsb3dpbmdKb2IiLCJleGNsdWRlTXV0aW5nIiwiZXhjbHVkZUluYWN0aXZlIiwiY3JlYXRlRXhwb3J0TXV0ZUpvYiIsImNyZWF0ZUV4cG9ydEJsb2NraW5nSm9iIiwiY3JlYXRlRXhwb3J0VXNlckxpc3RzSm9iIiwiY3JlYXRlRXhwb3J0QW50ZW5uYXNKb2IiLCJjcmVhdGVJbXBvcnRGb2xsb3dpbmdKb2IiLCJmaWxlSWQiLCJ3aXRoUmVwbGllcyIsImNyZWF0ZUltcG9ydEZvbGxvd2luZ1RvRGJKb2IiLCJ0YXJnZXRzIiwiam9icyIsInJlbCIsImdlbmVyYXRlVG9EYkpvYkRhdGEiLCJ0YXJnZXQiLCJjcmVhdGVJbXBvcnRNdXRpbmdKb2IiLCJjcmVhdGVJbXBvcnRCbG9ja2luZ0pvYiIsImNyZWF0ZUltcG9ydEJsb2NraW5nVG9EYkpvYiIsImNyZWF0ZUltcG9ydFVzZXJMaXN0c0pvYiIsImNyZWF0ZUltcG9ydEN1c3RvbUVtb2ppc0pvYiIsImNyZWF0ZUltcG9ydEFudGVubmFzSm9iIiwiYW50ZW5uYSIsImNyZWF0ZURlbGV0ZUFjY291bnRKb2IiLCJzb2Z0IiwiY3JlYXRlRm9sbG93Sm9iIiwiZm9sbG93aW5ncyIsImdlbmVyYXRlUmVsYXRpb25zaGlwSm9iRGF0YSIsImNyZWF0ZVVuZm9sbG93Sm9iIiwiY3JlYXRlRGVsYXllZFVuZm9sbG93Sm9iIiwiZGVsYXkiLCJjcmVhdGVCbG9ja0pvYiIsImJsb2NraW5ncyIsImNyZWF0ZVVuYmxvY2tKb2IiLCJzaWxlbnQiLCJyZXF1ZXN0SWQiLCJjcmVhdGVEZWxldGVPYmplY3RTdG9yYWdlRmlsZUpvYiIsImNyZWF0ZUNsZWFuUmVtb3RlRmlsZXNKb2IiLCJ1c2VyV2ViaG9va0RlbGl2ZXIiLCJ3ZWJob29rIiwid2ViaG9va0lkIiwidXNlcklkIiwidXJsIiwic2VjcmV0IiwiY3JlYXRlZEF0IiwiRGF0ZSIsIm5vdyIsImV2ZW50SWQiLCJzeXN0ZW1XZWJob29rRGVsaXZlciIsImdldFF1ZXVlIiwiRXJyb3IiLCJxdWV1ZUNsZWFyIiwicXVldWVUeXBlIiwic3RhdGUiLCJxdWV1ZSIsIlByb21pc2UiLCJhbGwiLCJjbGVhbiIsInF1ZXVlUHJvbW90ZUpvYnMiLCJwcm9tb3RlSm9icyIsInF1ZXVlUmV0cnlKb2IiLCJqb2JJZCIsImpvYiIsImdldEpvYiIsImZpbmlzaGVkT24iLCJyZXRyeSIsInByb21vdGUiLCJxdWV1ZVJlbW92ZUpvYiIsInJlbW92ZSIsInBhY2tKb2JEYXRhIiwic3RhY2t0cmFjZSIsIkJvb2xlYW4iLCJyZXZlcnNlIiwidGltZXN0YW1wIiwicHJvY2Vzc2VkT24iLCJwcm9jZXNzZWRCeSIsInByb2dyZXNzIiwiYXR0ZW1wdHNNYWRlIiwiZmFpbGVkUmVhc29uIiwicmV0dXJuVmFsdWUiLCJyZXR1cm52YWx1ZSIsImlzRmFpbGVkIiwiaXNBcnJheSIsInF1ZXVlR2V0Sm9iIiwicXVldWVHZXRKb2JMb2dzIiwiZ2V0Sm9iTG9ncyIsImxvZ3MiLCJxdWV1ZUdldEpvYnMiLCJqb2JUeXBlcyIsInNlYXJjaCIsIlJFVFVSTl9MSU1JVCIsImdldEpvYnMiLCJqb2JTdHJpbmciLCJ0b0xvd2VyQ2FzZSIsImV2ZXJ5IiwidGVybSIsImluY2x1ZGVzIiwic2xpY2UiLCJxdWV1ZUdldFF1ZXVlcyIsImZldGNoaW5ncyIsImNvdW50cyIsImdldEpvYkNvdW50cyIsImlzUGF1c2VkIiwibWV0cmljc19jb21wbGV0ZWQiLCJnZXRNZXRyaWNzIiwiT05FX1dFRUsiLCJtZXRyaWNzX2ZhaWxlZCIsIm1ldHJpY3MiLCJjb21wbGV0ZWQiLCJmYWlsZWQiLCJxdWV1ZUdldFF1ZXVlIiwiZGIiLCJjbGllbnQiLCJpbmZvIiwicXVhbGlmaWVkTmFtZSIsInZlcnNpb24iLCJyZWRpc192ZXJzaW9uIiwibW9kZSIsInJlZGlzX21vZGUiLCJydW5JZCIsInJ1bl9pZCIsInByb2Nlc3NJZCIsInByb2Nlc3NfaWQiLCJwb3J0IiwicGFyc2VJbnQiLCJ0Y3BfcG9ydCIsIm9zIiwidXB0aW1lIiwidXB0aW1lX2luX3NlY29uZHMiLCJtZW1vcnkiLCJ0b3RhbCIsInRvdGFsX3N5c3RlbV9tZW1vcnkiLCJtYXhtZW1vcnkiLCJ1c2VkIiwidXNlZF9tZW1vcnkiLCJmcmFnbWVudGF0aW9uUmF0aW8iLCJtZW1fZnJhZ21lbnRhdGlvbl9yYXRpbyIsInBlYWsiLCJ1c2VkX21lbW9yeV9wZWFrIiwiY2xpZW50cyIsImNvbm5lY3RlZCIsImNvbm5lY3RlZF9jbGllbnRzIiwiYmxvY2tlZCIsImJsb2NrZWRfY2xpZW50cyJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxVQUFVLFFBQVEsY0FBYztBQUN6QyxTQUFTQyxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsU0FBU0MsV0FBVyxRQUFzQixTQUFTO0FBTW5ELFNBQVNDLEVBQUUsUUFBUSxtQkFBa0I7QUFDckMsU0FBU0MsUUFBUSxRQUFRLG1CQUFrQjtBQUUzQyxTQUFTQyxnQkFBZ0IsUUFBUSxvQ0FBeUM7QUEyQjFFLE9BQU8sTUFBTUMsY0FBYztJQUMxQjtJQUNBO0lBQ0E7SUFDQTtJQUNBO0lBQ0E7SUFDQTtJQUNBO0lBQ0E7SUFDQTtDQUNBLENBQVU7QUFFWCxNQUFNQyw0QkFBNEI7SUFBQztRQUNsQ0MsTUFBTTtRQUNOQyxTQUFTO0lBQ1Y7SUFBRztRQUNGRCxNQUFNO1FBQ05DLFNBQVM7SUFDVjtJQUFHO1FBQ0ZELE1BQU07UUFDTkMsU0FBUztJQUNWO0lBQUc7UUFDRkQsTUFBTTtRQUNOQyxTQUFTO0lBQ1Y7SUFBRztRQUNGRCxNQUFNO1FBQ05DLFNBQVM7SUFDVjtJQUFHO1FBQ0ZELE1BQU07UUFDTkMsU0FBUztJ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LE1BQU1nRCxRQUFRO1FBQ3JDLE1BQU1DLG9CQUFvQixNQUFNakQsTUFBTWtELFVBQVUsQ0FBQyxhQUFhLEdBQUcxTCxZQUFZMkwsUUFBUTtRQUNyRixNQUFNQyxpQkFBaUIsTUFBTXBELE1BQU1rRCxVQUFVLENBQUMsVUFBVSxHQUFHMUwsWUFBWTJMLFFBQVE7UUFDL0UsTUFBTU0sS0FBS3pMLGVBQWUsTUFBTSxBQUFDLENBQUEsTUFBTWdJLE1BQU0wRCxNQUFNLEFBQUQsRUFBR0MsSUFBSTtRQUV6RCxPQUFPO1lBQ043TCxNQUFNZ0k7WUFDTjhELGVBQWU1RCxNQUFNNEQsYUFBYTtZQUNsQ2QsUUFBUUE7WUFDUkU7WUFDQUssU0FBUztnQkFDUkMsV0FBV0w7Z0JBQ1hNLFFBQVFIO1lBQ1Q7WUFDQUssSUFBSTtnQkFDSEksU0FBU0osR0FBR0ssYUFBYTtnQkFDekJDLE1BQU1OLEdBQUdPLFVBQVU7Z0JBQ25CQyxPQUFPUixHQUFHUyxNQUFNO2dCQUNoQkMsV0FBV1YsR0FBR1csVUFBVTtnQkFDeEJDLE1BQU1DLFNBQVNiLEdBQUdjLFFBQVE7Z0JBQzFCQyxJQUFJZixHQUFHZSxFQUFFO2dCQUNUQyxRQUFRSCxTQUFTYixHQUFHaUIsaUJBQWlCO2dCQUNyQ0MsUUFBUTtvQkFDUEMsT0FBT04sU0FBU2IsR0FBR29CLG1CQUFtQixLQUFLUCxTQUFTYixHQUFHcUIsU0FBUztvQkFDaEVDLE1BQU1ULFNBQVNiLEdBQUd1QixXQUFXO29CQUM3QkMsb0JBQW9CWCxTQUFTYixHQUFHeUIsdUJBQXVCO29CQUN2REMsTUFBTWIsU0FBU2IsR0FBRzJCLGdCQUFnQjtnQkFDbkM7Z0JBQ0FDLFNBQVM7b0JBQ1JDLFdBQVdoQixTQUFTYixHQUFHOEIsaUJBQWlCO29CQUN4Q0MsU0FBU2xCLFNBQVNiLEdBQUdnQyxlQUFlO2dCQUNyQztZQUNEO1FBQ0Q7SUFDRDtBQUNEOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7cUVBMXJCNEQsMERBQUE7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OzttREFtWGtFLDRDQUFBOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O2lGQXNJcEUsc0NBQUE7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O21EQWdFM0Isb0NBQUE7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OzsyQkFuckJsQjNNIn0=