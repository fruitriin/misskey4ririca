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
 */ import { Inject, Injectable } from "@nestjs/common";
import * as Bull from "bullmq";
import { DI } from "../di-symbols.js";
import { bindThis } from "../decorators.js";
import { CheckModeratorsActivityProcessorService } from "./processors/CheckModeratorsActivityProcessorService.js";
import { UserWebhookDeliverProcessorService } from "./processors/UserWebhookDeliverProcessorService.js";
import { SystemWebhookDeliverProcessorService } from "./processors/SystemWebhookDeliverProcessorService.js";
import { EndedPollNotificationProcessorService } from "./processors/EndedPollNotificationProcessorService.js";
import { PostScheduledNoteProcessorService } from "./processors/PostScheduledNoteProcessorService.js";
import { DeliverProcessorService } from "./processors/DeliverProcessorService.js";
import { InboxProcessorService } from "./processors/InboxProcessorService.js";
import { DeleteDriveFilesProcessorService } from "./processors/DeleteDriveFilesProcessorService.js";
import { ExportCustomEmojisProcessorService } from "./processors/ExportCustomEmojisProcessorService.js";
import { ExportNotesProcessorService } from "./processors/ExportNotesProcessorService.js";
import { ExportClipsProcessorService } from "./processors/ExportClipsProcessorService.js";
import { ExportFollowingProcessorService } from "./processors/ExportFollowingProcessorService.js";
import { ExportMutingProcessorService } from "./processors/ExportMutingProcessorService.js";
import { ExportBlockingProcessorService } from "./processors/ExportBlockingProcessorService.js";
import { ExportUserListsProcessorService } from "./processors/ExportUserListsProcessorService.js";
import { ExportAntennasProcessorService } from "./processors/ExportAntennasProcessorService.js";
import { ImportFollowingProcessorService } from "./processors/ImportFollowingProcessorService.js";
import { ImportMutingProcessorService } from "./processors/ImportMutingProcessorService.js";
import { ImportBlockingProcessorService } from "./processors/ImportBlockingProcessorService.js";
import { ImportUserListsProcessorService } from "./processors/ImportUserListsProcessorService.js";
import { ImportCustomEmojisProcessorService } from "./processors/ImportCustomEmojisProcessorService.js";
import { ImportAntennasProcessorService } from "./processors/ImportAntennasProcessorService.js";
import { DeleteAccountProcessorService } from "./processors/DeleteAccountProcessorService.js";
import { ExportFavoritesProcessorService } from "./processors/ExportFavoritesProcessorService.js";
import { CleanRemoteFilesProcessorService } from "./processors/CleanRemoteFilesProcessorService.js";
import { DeleteFileProcessorService } from "./processors/DeleteFileProcessorService.js";
import { RelationshipProcessorService } from "./processors/RelationshipProcessorService.js";
import { TickChartsProcessorService } from "./processors/TickChartsProcessorService.js";
import { ResyncChartsProcessorService } from "./processors/ResyncChartsProcessorService.js";
import { CleanChartsProcessorService } from "./processors/CleanChartsProcessorService.js";
import { CheckExpiredMutingsProcessorService } from "./processors/CheckExpiredMutingsProcessorService.js";
import { BakeBufferedReactionsProcessorService } from "./processors/BakeBufferedReactionsProcessorService.js";
import { CleanProcessorService } from "./processors/CleanProcessorService.js";
import { AggregateRetentionProcessorService } from "./processors/AggregateRetentionProcessorService.js";
import { CleanRemoteNotesProcessorService } from "./processors/CleanRemoteNotesProcessorService.js";
import { QueueLoggerService } from "./QueueLoggerService.js";
import { QUEUE, baseWorkerOptions } from "./const.js";
// ref. https://github.com/misskey-dev/misskey/pull/7635#issue-971097019
function httpRelatedBackoff(attemptsMade) {
    const baseDelay = 60 * 1000; // 1min
    const maxBackoff = 8 * 60 * 60 * 1000; // 8hours
    let backoff = (Math.pow(2, attemptsMade) - 1) * baseDelay;
    backoff = Math.min(backoff, maxBackoff);
    backoff += Math.round(backoff * Math.random() * 0.2);
    return backoff;
}
function getJobInfo(job, increment = false) {
    if (job == null) return '-';
    const age = Date.now() - job.timestamp;
    const formated = age > 60000 ? `${Math.floor(age / 1000 / 60)}m` : age > 10000 ? `${Math.floor(age / 1000)}s` : `${age}ms`;
    // onActiveとかonCompletedのattemptsMadeがなぜか0始まりなのでインクリメントする
    const currentAttempts = job.attemptsMade + (increment ? 1 : 0);
    const maxAttempts = job.opts.attempts ?? 0;
    return `id=${job.id} attempts=${currentAttempts}/${maxAttempts} age=${formated}`;
}
export class QueueProcessorService {
    config;
    queueLoggerService;
    userWebhookDeliverProcessorService;
    systemWebhookDeliverProcessorService;
    endedPollNotificationProcessorService;
    postScheduledNoteProcessorService;
    deliverProcessorService;
    inboxProcessorService;
    deleteDriveFilesProcessorService;
    exportCustomEmojisProcessorService;
    exportNotesProcessorService;
    exportClipsProcessorService;
    exportFavoritesProcessorService;
    exportFollowingProcessorService;
    exportMutingProcessorService;
    exportBlockingProcessorService;
    exportUserListsProcessorService;
    exportAntennasProcessorService;
    importFollowingProcessorService;
    importMutingProcessorService;
    importBlockingProcessorService;
    importUserListsProcessorService;
    importCustomEmojisProcessorService;
    importAntennasProcessorService;
    deleteAccountProcessorService;
    deleteFileProcessorService;
    cleanRemoteFilesProcessorService;
    relationshipProcessorService;
    tickChartsProcessorService;
    resyncChartsProcessorService;
    cleanChartsProcessorService;
    aggregateRetentionProcessorService;
    checkExpiredMutingsProcessorService;
    bakeBufferedReactionsProcessorService;
    checkModeratorsActivityProcessorService;
    cleanProcessorService;
    cleanRemoteNotesProcessorService;
    logger;
    systemQueueWorker;
    dbQueueWorker;
    deliverQueueWorker;
    inboxQueueWorker;
    userWebhookDeliverQueueWorker;
    systemWebhookDeliverQueueWorker;
    relationshipQueueWorker;
    objectStorageQueueWorker;
    endedPollNotificationQueueWorker;
    postScheduledNoteQueueWorker;
    constructor(config, queueLoggerService, userWebhookDeliverProcessorService, systemWebhookDeliverProcessorService, endedPollNotificationProcessorService, postScheduledNoteProcessorService, deliverProcessorService, inboxProcessorService, deleteDriveFilesProcessorService, exportCustomEmojisProcessorService, exportNotesProcessorService, exportClipsProcessorService, exportFavoritesProcessorService, exportFollowingProcessorService, exportMutingProcessorService, exportBlockingProcessorService, exportUserListsProcessorService, exportAntennasProcessorService, importFollowingProcessorService, importMutingProcessorService, importBlockingProcessorService, importUserListsProcessorService, importCustomEmojisProcessorService, importAntennasProcessorService, deleteAccountProcessorService, deleteFileProcessorService, cleanRemoteFilesProcessorService, relationshipProcessorService, tickChartsProcessorService, resyncChartsProcessorService, cleanChartsProcessorService, aggregateRetentionProcessorService, checkExpiredMutingsProcessorService, bakeBufferedReactionsProcessorService, checkModeratorsActivityProcessorService, cleanProcessorService, cleanRemoteNotesProcessorService){
        this.config = config;
        this.queueLoggerService = queueLoggerService;
        this.userWebhookDeliverProcessorService = userWebhookDeliverProcessorService;
        this.systemWebhookDeliverProcessorService = systemWebhookDeliverProcessorService;
        this.endedPollNotificationProcessorService = endedPollNotificationProcessorService;
        this.postScheduledNoteProcessorService = postScheduledNoteProcessorService;
        this.deliverProcessorService = deliverProcessorService;
        this.inboxProcessorService = inboxProcessorService;
        this.deleteDriveFilesProcessorService = deleteDriveFilesProcessorService;
        this.exportCustomEmojisProcessorService = exportCustomEmojisProcessorService;
        this.exportNotesProcessorService = exportNotesProcessorService;
        this.exportClipsProcessorService = exportClipsProcessorService;
        this.exportFavoritesProcessorService = exportFavoritesProcessorService;
        this.exportFollowingProcessorService = exportFollowingProcessorService;
        this.exportMutingProcessorService = exportMutingProcessorService;
        this.exportBlockingProcessorService = exportBlockingProcessorService;
        this.exportUserListsProcessorService = exportUserListsProcessorService;
        this.exportAntennasProcessorService = exportAntennasProcessorService;
        this.importFollowingProcessorService = importFollowingProcessorService;
        this.importMutingProcessorService = importMutingProcessorService;
        this.importBlockingProcessorService = importBlockingProcessorService;
        this.importUserListsProcessorService = importUserListsProcessorService;
        this.importCustomEmojisProcessorService = importCustomEmojisProcessorService;
        this.importAntennasProcessorService = importAntennasProcessorService;
        this.deleteAccountProcessorService = deleteAccountProcessorService;
        this.deleteFileProcessorService = deleteFileProcessorService;
        this.cleanRemoteFilesProcessorService = cleanRemoteFilesProcessorService;
        this.relationshipProcessorService = relationshipProcessorService;
        this.tickChartsProcessorService = tickChartsProcessorService;
        this.resyncChartsProcessorService = resyncChartsProcessorService;
        this.cleanChartsProcessorService = cleanChartsProcessorService;
        this.aggregateRetentionProcessorService = aggregateRetentionProcessorService;
        this.checkExpiredMutingsProcessorService = checkExpiredMutingsProcessorService;
        this.bakeBufferedReactionsProcessorService = bakeBufferedReactionsProcessorService;
        this.checkModeratorsActivityProcessorService = checkModeratorsActivityProcessorService;
        this.cleanProcessorService = cleanProcessorService;
        this.cleanRemoteNotesProcessorService = cleanRemoteNotesProcessorService;
        this.logger = this.queueLoggerService.logger;
        function renderError(e) {
            // 何故かeがundefinedで来ることがある
            if (!e) return '?';
            if (e instanceof Bull.UnrecoverableError || e.name === 'AbortError') {
                return `${e.name}: ${e.message}`;
            }
            return {
                stack: e.stack,
                message: e.message,
                name: e.name
            };
        }
        function renderJob(job) {
            if (!job) return '?';
            return {
                name: job.name || undefined,
                info: getJobInfo(job),
                failedReason: job.failedReason || undefined,
                data: job.data
            };
        }
        let Sentry;
        if (this.config.sentryForBackend) {
            import("@sentry/node").then((mod)=>{
                Sentry = mod;
            });
        }
        //#region system
        {
            const processer = (job)=>{
                switch(job.name){
                    case 'tickCharts':
                        return this.tickChartsProcessorService.process();
                    case 'resyncCharts':
                        return this.resyncChartsProcessorService.process();
                    case 'cleanCharts':
                        return this.cleanChartsProcessorService.process();
                    case 'aggregateRetention':
                        return this.aggregateRetentionProcessorService.process();
                    case 'checkExpiredMutings':
                        return this.checkExpiredMutingsProcessorService.process();
                    case 'bakeBufferedReactions':
                        return this.bakeBufferedReactionsProcessorService.process();
                    case 'checkModeratorsActivity':
                        return this.checkModeratorsActivityProcessorService.process();
                    case 'clean':
                        return this.cleanProcessorService.process();
                    case 'cleanRemoteNotes':
                        return this.cleanRemoteNotesProcessorService.process(job);
                    default:
                        throw new Error(`unrecognized job type ${job.name} for system`);
                }
            };
            this.systemQueueWorker = new Bull.Worker(QUEUE.SYSTEM, (job)=>{
                if (Sentry != null) {
                    return Sentry.startSpan({
                        name: 'Queue: System: ' + job.name
                    }, ()=>processer(job));
                } else {
                    return processer(job);
                }
            }, {
                ...baseWorkerOptions(this.config, QUEUE.SYSTEM),
                autorun: false
            });
            const logger = this.logger.createSubLogger('system');
            this.systemQueueWorker.on('active', (job)=>logger.debug(`active id=${job.id}`)).on('completed', (job, result)=>logger.debug(`completed(${result}) id=${job.id}`)).on('failed', (job, err)=>{
                logger.error(`failed(${err.name}: ${err.message}) id=${job?.id ?? '?'}`, {
                    job: renderJob(job),
                    e: renderError(err)
                });
                if (Sentry != null) {
                    Sentry.captureMessage(`Queue: System: ${job?.name ?? '?'}: ${err.name}: ${err.message}`, {
                        level: 'error',
                        extra: {
                            job,
                            err
                        }
                    });
                }
            }).on('error', (err)=>logger.error(`error ${err.name}: ${err.message}`, {
                    e: renderError(err)
                })).on('stalled', (jobId)=>logger.warn(`stalled id=${jobId}`));
        }
        //#endregion
        //#region db
        {
            const processer = (job)=>{
                switch(job.name){
                    case 'deleteDriveFiles':
                        return this.deleteDriveFilesProcessorService.process(job);
                    case 'exportCustomEmojis':
                        return this.exportCustomEmojisProcessorService.process(job);
                    case 'exportNotes':
                        return this.exportNotesProcessorService.process(job);
                    case 'exportClips':
                        return this.exportClipsProcessorService.process(job);
                    case 'exportFavorites':
                        return this.exportFavoritesProcessorService.process(job);
                    case 'exportFollowing':
                        return this.exportFollowingProcessorService.process(job);
                    case 'exportMuting':
                        return this.exportMutingProcessorService.process(job);
                    case 'exportBlocking':
                        return this.exportBlockingProcessorService.process(job);
                    case 'exportUserLists':
                        return this.exportUserListsProcessorService.process(job);
                    case 'exportAntennas':
                        return this.exportAntennasProcessorService.process(job);
                    case 'importFollowing':
                        return this.importFollowingProcessorService.process(job);
                    case 'importFollowingToDb':
                        return this.importFollowingProcessorService.processDb(job);
                    case 'importMuting':
                        return this.importMutingProcessorService.process(job);
                    case 'importBlocking':
                        return this.importBlockingProcessorService.process(job);
                    case 'importBlockingToDb':
                        return this.importBlockingProcessorService.processDb(job);
                    case 'importUserLists':
                        return this.importUserListsProcessorService.process(job);
                    case 'importCustomEmojis':
                        return this.importCustomEmojisProcessorService.process(job);
                    case 'importAntennas':
                        return this.importAntennasProcessorService.process(job);
                    case 'deleteAccount':
                        return this.deleteAccountProcessorService.process(job);
                    default:
                        throw new Error(`unrecognized job type ${job.name} for db`);
                }
            };
            this.dbQueueWorker = new Bull.Worker(QUEUE.DB, (job)=>{
                if (Sentry != null) {
                    return Sentry.startSpan({
                        name: 'Queue: DB: ' + job.name
                    }, ()=>processer(job));
                } else {
                    return processer(job);
                }
            }, {
                ...baseWorkerOptions(this.config, QUEUE.DB),
                autorun: false
            });
            const logger = this.logger.createSubLogger('db');
            this.dbQueueWorker.on('active', (job)=>logger.debug(`active id=${job.id}`)).on('completed', (job, result)=>logger.debug(`completed(${result}) id=${job.id}`)).on('failed', (job, err)=>{
                logger.error(`failed(${err.name}: ${err.message}) id=${job?.id ?? '?'}`, {
                    job: renderJob(job),
                    e: renderError(err)
                });
                if (Sentry != null) {
                    Sentry.captureMessage(`Queue: DB: ${job?.name ?? '?'}: ${err.name}: ${err.message}`, {
                        level: 'error',
                        extra: {
                            job,
                            err
                        }
                    });
                }
            }).on('error', (err)=>logger.error(`error ${err.name}: ${err.message}`, {
                    e: renderError(err)
                })).on('stalled', (jobId)=>logger.warn(`stalled id=${jobId}`));
        }
        //#endregion
        //#region deliver
        {
            this.deliverQueueWorker = new Bull.Worker(QUEUE.DELIVER, (job)=>{
                if (Sentry != null) {
                    return Sentry.startSpan({
                        name: 'Queue: Deliver'
                    }, ()=>this.deliverProcessorService.process(job));
                } else {
                    return this.deliverProcessorService.process(job);
                }
            }, {
                ...baseWorkerOptions(this.config, QUEUE.DELIVER),
                autorun: false,
                concurrency: this.config.deliverJobConcurrency ?? 128,
                limiter: {
                    max: this.config.deliverJobPerSec ?? 128,
                    duration: 1000
                },
                settings: {
                    backoffStrategy: httpRelatedBackoff
                }
            });
            const logger = this.logger.createSubLogger('deliver');
            this.deliverQueueWorker.on('active', (job)=>logger.debug(`active ${getJobInfo(job, true)} to=${job.data.to}`)).on('completed', (job, result)=>logger.debug(`completed(${result}) ${getJobInfo(job, true)} to=${job.data.to}`)).on('failed', (job, err)=>{
                logger.error(`failed(${err.name}: ${err.message}) ${getJobInfo(job)} to=${job ? job.data.to : '-'}`);
                if (Sentry != null) {
                    Sentry.captureMessage(`Queue: Deliver: ${err.name}: ${err.message}`, {
                        level: 'error',
                        extra: {
                            job,
                            err
                        }
                    });
                }
            }).on('error', (err)=>logger.error(`error ${err.name}: ${err.message}`, {
                    e: renderError(err)
                })).on('stalled', (jobId)=>logger.warn(`stalled id=${jobId}`));
        }
        //#endregion
        //#region inbox
        {
            this.inboxQueueWorker = new Bull.Worker(QUEUE.INBOX, (job)=>{
                if (Sentry != null) {
                    return Sentry.startSpan({
                        name: 'Queue: Inbox'
                    }, ()=>this.inboxProcessorService.process(job));
                } else {
                    return this.inboxProcessorService.process(job);
                }
            }, {
                ...baseWorkerOptions(this.config, QUEUE.INBOX),
                autorun: false,
                concurrency: this.config.inboxJobConcurrency ?? 16,
                limiter: {
                    max: this.config.inboxJobPerSec ?? 32,
                    duration: 1000
                },
                settings: {
                    backoffStrategy: httpRelatedBackoff
                }
            });
            const logger = this.logger.createSubLogger('inbox');
            this.inboxQueueWorker.on('active', (job)=>logger.debug(`active ${getJobInfo(job, true)}`)).on('completed', (job, result)=>logger.debug(`completed(${result}) ${getJobInfo(job, true)}`)).on('failed', (job, err)=>{
                logger.error(`failed(${err.name}: ${err.message}) ${getJobInfo(job)} activity=${job ? job.data.activity ? job.data.activity.id : 'none' : '-'}`, {
                    job: renderJob(job),
                    e: renderError(err)
                });
                if (Sentry != null) {
                    Sentry.captureMessage(`Queue: Inbox: ${err.name}: ${err.message}`, {
                        level: 'error',
                        extra: {
                            job,
                            err
                        }
                    });
                }
            }).on('error', (err)=>logger.error(`error ${err.name}: ${err.message}`, {
                    e: renderError(err)
                })).on('stalled', (jobId)=>logger.warn(`stalled id=${jobId}`));
        }
        //#endregion
        //#region user-webhook deliver
        {
            this.userWebhookDeliverQueueWorker = new Bull.Worker(QUEUE.USER_WEBHOOK_DELIVER, (job)=>{
                if (Sentry != null) {
                    return Sentry.startSpan({
                        name: 'Queue: UserWebhookDeliver'
                    }, ()=>this.userWebhookDeliverProcessorService.process(job));
                } else {
                    return this.userWebhookDeliverProcessorService.process(job);
                }
            }, {
                ...baseWorkerOptions(this.config, QUEUE.USER_WEBHOOK_DELIVER),
                autorun: false,
                concurrency: 64,
                limiter: {
                    max: 64,
                    duration: 1000
                },
                settings: {
                    backoffStrategy: httpRelatedBackoff
                }
            });
            const logger = this.logger.createSubLogger('user-webhook');
            this.userWebhookDeliverQueueWorker.on('active', (job)=>logger.debug(`active ${getJobInfo(job, true)} to=${job.data.to}`)).on('completed', (job, result)=>logger.debug(`completed(${result}) ${getJobInfo(job, true)} to=${job.data.to}`)).on('failed', (job, err)=>{
                logger.error(`failed(${err.name}: ${err.message}) ${getJobInfo(job)} to=${job ? job.data.to : '-'}`);
                if (Sentry != null) {
                    Sentry.captureMessage(`Queue: UserWebhookDeliver: ${err.name}: ${err.message}`, {
                        level: 'error',
                        extra: {
                            job,
                            err
                        }
                    });
                }
            }).on('error', (err)=>logger.error(`error ${err.name}: ${err.message}`, {
                    e: renderError(err)
                })).on('stalled', (jobId)=>logger.warn(`stalled id=${jobId}`));
        }
        //#endregion
        //#region system-webhook deliver
        {
            this.systemWebhookDeliverQueueWorker = new Bull.Worker(QUEUE.SYSTEM_WEBHOOK_DELIVER, (job)=>{
                if (Sentry != null) {
                    return Sentry.startSpan({
                        name: 'Queue: SystemWebhookDeliver'
                    }, ()=>this.systemWebhookDeliverProcessorService.process(job));
                } else {
                    return this.systemWebhookDeliverProcessorService.process(job);
                }
            }, {
                ...baseWorkerOptions(this.config, QUEUE.SYSTEM_WEBHOOK_DELIVER),
                autorun: false,
                concurrency: 16,
                limiter: {
                    max: 16,
                    duration: 1000
                },
                settings: {
                    backoffStrategy: httpRelatedBackoff
                }
            });
            const logger = this.logger.createSubLogger('system-webhook');
            this.systemWebhookDeliverQueueWorker.on('active', (job)=>logger.debug(`active ${getJobInfo(job, true)} to=${job.data.to}`)).on('completed', (job, result)=>logger.debug(`completed(${result}) ${getJobInfo(job, true)} to=${job.data.to}`)).on('failed', (job, err)=>{
                logger.error(`failed(${err.name}: ${err.message}) ${getJobInfo(job)} to=${job ? job.data.to : '-'}`);
                if (Sentry != null) {
                    Sentry.captureMessage(`Queue: SystemWebhookDeliver: ${err.name}: ${err.message}`, {
                        level: 'error',
                        extra: {
                            job,
                            err
                        }
                    });
                }
            }).on('error', (err)=>logger.error(`error ${err.name}: ${err.message}`, {
                    e: renderError(err)
                })).on('stalled', (jobId)=>logger.warn(`stalled id=${jobId}`));
        }
        //#endregion
        //#region relationship
        {
            const processer = (job)=>{
                switch(job.name){
                    case 'follow':
                        return this.relationshipProcessorService.processFollow(job);
                    case 'unfollow':
                        return this.relationshipProcessorService.processUnfollow(job);
                    case 'block':
                        return this.relationshipProcessorService.processBlock(job);
                    case 'unblock':
                        return this.relationshipProcessorService.processUnblock(job);
                    default:
                        throw new Error(`unrecognized job type ${job.name} for relationship`);
                }
            };
            this.relationshipQueueWorker = new Bull.Worker(QUEUE.RELATIONSHIP, (job)=>{
                if (Sentry != null) {
                    return Sentry.startSpan({
                        name: 'Queue: Relationship: ' + job.name
                    }, ()=>processer(job));
                } else {
                    return processer(job);
                }
            }, {
                ...baseWorkerOptions(this.config, QUEUE.RELATIONSHIP),
                autorun: false,
                concurrency: this.config.relationshipJobConcurrency ?? 16,
                limiter: {
                    max: this.config.relationshipJobPerSec ?? 64,
                    duration: 1000
                }
            });
            const logger = this.logger.createSubLogger('relationship');
            this.relationshipQueueWorker.on('active', (job)=>logger.debug(`active id=${job.id}`)).on('completed', (job, result)=>logger.debug(`completed(${result}) id=${job.id}`)).on('failed', (job, err)=>{
                logger.error(`failed(${err.name}: ${err.message}) id=${job?.id ?? '?'}`, {
                    job: renderJob(job),
                    e: renderError(err)
                });
                if (Sentry != null) {
                    Sentry.captureMessage(`Queue: Relationship: ${job?.name ?? '?'}: ${err.name}: ${err.message}`, {
                        level: 'error',
                        extra: {
                            job,
                            err
                        }
                    });
                }
            }).on('error', (err)=>logger.error(`error ${err.name}: ${err.message}`, {
                    e: renderError(err)
                })).on('stalled', (jobId)=>logger.warn(`stalled id=${jobId}`));
        }
        //#endregion
        //#region object storage
        {
            const processer = (job)=>{
                switch(job.name){
                    case 'deleteFile':
                        return this.deleteFileProcessorService.process(job);
                    case 'cleanRemoteFiles':
                        return this.cleanRemoteFilesProcessorService.process(job);
                    default:
                        throw new Error(`unrecognized job type ${job.name} for objectStorage`);
                }
            };
            this.objectStorageQueueWorker = new Bull.Worker(QUEUE.OBJECT_STORAGE, (job)=>{
                if (Sentry != null) {
                    return Sentry.startSpan({
                        name: 'Queue: ObjectStorage: ' + job.name
                    }, ()=>processer(job));
                } else {
                    return processer(job);
                }
            }, {
                ...baseWorkerOptions(this.config, QUEUE.OBJECT_STORAGE),
                autorun: false,
                concurrency: 16
            });
            const logger = this.logger.createSubLogger('objectStorage');
            this.objectStorageQueueWorker.on('active', (job)=>logger.debug(`active id=${job.id}`)).on('completed', (job, result)=>logger.debug(`completed(${result}) id=${job.id}`)).on('failed', (job, err)=>{
                logger.error(`failed(${err.name}: ${err.message}) id=${job?.id ?? '?'}`, {
                    job: renderJob(job),
                    e: renderError(err)
                });
                if (Sentry != null) {
                    Sentry.captureMessage(`Queue: ObjectStorage: ${job?.name ?? '?'}: ${err.name}: ${err.message}`, {
                        level: 'error',
                        extra: {
                            job,
                            err
                        }
                    });
                }
            }).on('error', (err)=>logger.error(`error ${err.name}: ${err.message}`, {
                    e: renderError(err)
                })).on('stalled', (jobId)=>logger.warn(`stalled id=${jobId}`));
        }
        //#endregion
        //#region ended poll notification
        {
            this.endedPollNotificationQueueWorker = new Bull.Worker(QUEUE.ENDED_POLL_NOTIFICATION, (job)=>{
                if (Sentry != null) {
                    return Sentry.startSpan({
                        name: 'Queue: EndedPollNotification'
                    }, ()=>this.endedPollNotificationProcessorService.process(job));
                } else {
                    return this.endedPollNotificationProcessorService.process(job);
                }
            }, {
                ...baseWorkerOptions(this.config, QUEUE.ENDED_POLL_NOTIFICATION),
                autorun: false
            });
        }
        //#endregion
        //#region post scheduled note
        {
            this.postScheduledNoteQueueWorker = new Bull.Worker(QUEUE.POST_SCHEDULED_NOTE, async (job)=>{
                if (Sentry != null) {
                    return Sentry.startSpan({
                        name: 'Queue: PostScheduledNote'
                    }, ()=>this.postScheduledNoteProcessorService.process(job));
                } else {
                    return this.postScheduledNoteProcessorService.process(job);
                }
            }, {
                ...baseWorkerOptions(this.config, QUEUE.POST_SCHEDULED_NOTE),
                autorun: false
            });
        }
    //#endregion
    }
    async start() {
        await Promise.all([
            this.systemQueueWorker.run(),
            this.dbQueueWorker.run(),
            this.deliverQueueWorker.run(),
            this.inboxQueueWorker.run(),
            this.userWebhookDeliverQueueWorker.run(),
            this.systemWebhookDeliverQueueWorker.run(),
            this.relationshipQueueWorker.run(),
            this.objectStorageQueueWorker.run(),
            this.endedPollNotificationQueueWorker.run(),
            this.postScheduledNoteQueueWorker.run()
        ]);
    }
    async stop() {
        await Promise.all([
            this.systemQueueWorker.close(),
            this.dbQueueWorker.close(),
            this.deliverQueueWorker.close(),
            this.inboxQueueWorker.close(),
            this.userWebhookDeliverQueueWorker.close(),
            this.systemWebhookDeliverQueueWorker.close(),
            this.relationshipQueueWorker.close(),
            this.objectStorageQueueWorker.close(),
            this.endedPollNotificationQueueWorker.close(),
            this.postScheduledNoteQueueWorker.close()
        ]);
    }
    async onApplicationShutdown(signal) {
        await this.stop();
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", Promise)
], QueueProcessorService.prototype, "start", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", Promise)
], QueueProcessorService.prototype, "stop", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], QueueProcessorService.prototype, "onApplicationShutdown", null);
QueueProcessorService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.config)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Config === "undefined" ? Object : Config,
        typeof QueueLoggerService === "undefined" ? Object : QueueLoggerService,
        typeof UserWebhookDeliverProcessorService === "undefined" ? Object : UserWebhookDeliverProcessorService,
        typeof SystemWebhookDeliverProcessorService === "undefined" ? Object : SystemWebhookDeliverProcessorService,
        typeof EndedPollNotificationProcessorService === "undefined" ? Object : EndedPollNotificationProcessorService,
        typeof PostScheduledNoteProcessorService === "undefined" ? Object : PostScheduledNoteProcessorService,
        typeof DeliverProcessorService === "undefined" ? Object : DeliverProcessorService,
        typeof InboxProcessorService === "undefined" ? Object : InboxProcessorService,
        typeof DeleteDriveFilesProcessorService === "undefined" ? Object : DeleteDriveFilesProcessorService,
        typeof ExportCustomEmojisProcessorService === "undefined" ? Object : ExportCustomEmojisProcessorService,
        typeof ExportNotesProcessorService === "undefined" ? Object : ExportNotesProcessorService,
        typeof ExportClipsProcessorService === "undefined" ? Object : ExportClipsProcessorService,
        typeof ExportFavoritesProcessorService === "undefined" ? Object : ExportFavoritesProcessorService,
        typeof ExportFollowingProcessorService === "undefined" ? Object : ExportFollowingProcessorService,
        typeof ExportMutingProcessorService === "undefined" ? Object : ExportMutingProcessorService,
        typeof ExportBlockingProcessorService === "undefined" ? Object : ExportBlockingProcessorService,
        typeof ExportUserListsProcessorService === "undefined" ? Object : ExportUserListsProcessorService,
        typeof ExportAntennasProcessorService === "undefined" ? Object : ExportAntennasProcessorService,
        typeof ImportFollowingProcessorService === "undefined" ? Object : ImportFollowingProcessorService,
        typeof ImportMutingProcessorService === "undefined" ? Object : ImportMutingProcessorService,
        typeof ImportBlockingProcessorService === "undefined" ? Object : ImportBlockingProcessorService,
        typeof ImportUserListsProcessorService === "undefined" ? Object : ImportUserListsProcessorService,
        typeof ImportCustomEmojisProcessorService === "undefined" ? Object : ImportCustomEmojisProcessorService,
        typeof ImportAntennasProcessorService === "undefined" ? Object : ImportAntennasProcessorService,
        typeof DeleteAccountProcessorService === "undefined" ? Object : DeleteAccountProcessorService,
        typeof DeleteFileProcessorService === "undefined" ? Object : DeleteFileProcessorService,
        typeof CleanRemoteFilesProcessorService === "undefined" ? Object : CleanRemoteFilesProcessorService,
        typeof RelationshipProcessorService === "undefined" ? Object : RelationshipProcessorService,
        typeof TickChartsProcessorService === "undefined" ? Object : TickChartsProcessorService,
        typeof ResyncChartsProcessorService === "undefined" ? Object : ResyncChartsProcessorService,
        typeof CleanChartsProcessorService === "undefined" ? Object : CleanChartsProcessorService,
        typeof AggregateRetentionProcessorService === "undefined" ? Object : AggregateRetentionProcessorService,
        typeof CheckExpiredMutingsProcessorService === "undefined" ? Object : CheckExpiredMutingsProcessorService,
        typeof BakeBufferedReactionsProcessorService === "undefined" ? Object : BakeBufferedReactionsProcessorService,
        typeof CheckModeratorsActivityProcessorService === "undefined" ? Object : CheckModeratorsActivityProcessorService,
        typeof CleanProcessorService === "undefined" ? Object : CleanProcessorService,
        typeof CleanRemoteNotesProcessorService === "undefined" ? Object : CleanRemoteNotesProcessorService
    ])
], QueueProcessorService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9xdWV1ZS9RdWV1ZVByb2Nlc3NvclNlcnZpY2UudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSwgT25BcHBsaWNhdGlvblNodXRkb3duIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0ICogYXMgQnVsbCBmcm9tICdidWxsbXEnO1xuaW1wb3J0IHR5cGUgeyBDb25maWcgfSBmcm9tICdAL2NvbmZpZy5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgdHlwZSBMb2dnZXIgZnJvbSAnQC9sb2dnZXIuanMnO1xuaW1wb3J0IHsgYmluZFRoaXMgfSBmcm9tICdAL2RlY29yYXRvcnMuanMnO1xuaW1wb3J0IHsgQ2hlY2tNb2RlcmF0b3JzQWN0aXZpdHlQcm9jZXNzb3JTZXJ2aWNlIH0gZnJvbSAnQC9xdWV1ZS9wcm9jZXNzb3JzL0NoZWNrTW9kZXJhdG9yc0FjdGl2aXR5UHJvY2Vzc29yU2VydmljZS5qcyc7XG5pbXBvcnQgeyBVc2VyV2ViaG9va0RlbGl2ZXJQcm9jZXNzb3JTZXJ2aWNlIH0gZnJvbSAnLi9wcm9jZXNzb3JzL1VzZXJXZWJob29rRGVsaXZlclByb2Nlc3NvclNlcnZpY2UuanMnO1xuaW1wb3J0IHsgU3lzdGVtV2ViaG9va0RlbGl2ZXJQcm9jZXNzb3JTZXJ2aWNlIH0gZnJvbSAnLi9wcm9jZXNzb3JzL1N5c3RlbVdlYmhvb2tEZWxpdmVyUHJvY2Vzc29yU2VydmljZS5qcyc7XG5pbXBvcnQgeyBFbmRlZFBvbGxOb3RpZmljYXRpb25Qcm9jZXNzb3JTZXJ2aWNlIH0gZnJvbSAnLi9wcm9jZXNzb3JzL0VuZGVkUG9sbE5vdGlmaWNhdGlvblByb2Nlc3NvclNlcnZpY2UuanMnO1xuaW1wb3J0IHsgUG9zdFNjaGVkdWxlZE5vdGVQcm9jZXNzb3JTZXJ2aWNlIH0gZnJvbSAnLi9wcm9jZXNzb3JzL1Bvc3RTY2hlZHVsZWROb3RlUHJvY2Vzc29yU2VydmljZS5qcyc7XG5pbXBvcnQgeyBEZWxpdmVyUHJvY2Vzc29yU2VydmljZSB9IGZyb20gJy4vcHJvY2Vzc29ycy9EZWxpdmVyUHJvY2Vzc29yU2VydmljZS5qcyc7XG5pbXBvcnQgeyBJbmJveFByb2Nlc3NvclNlcnZpY2UgfSBmcm9tICcuL3Byb2Nlc3NvcnMvSW5ib3hQcm9jZXNzb3JTZXJ2aWNlLmpzJztcbmltcG9ydCB7IERlbGV0ZURyaXZlRmlsZXNQcm9jZXNzb3JTZXJ2aWNlIH0gZnJvbSAnLi9wcm9jZXNzb3JzL0RlbGV0ZURyaXZlRmlsZXNQcm9jZXNzb3JTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEV4cG9ydEN1c3RvbUVtb2ppc1Byb2Nlc3NvclNlcnZpY2UgfSBmcm9tICcuL3Byb2Nlc3NvcnMvRXhwb3J0Q3VzdG9tRW1vamlzUHJvY2Vzc29yU2VydmljZS5qcyc7XG5pbXBvcnQgeyBFeHBvcnROb3Rlc1Byb2Nlc3NvclNlcnZpY2UgfSBmcm9tICcuL3Byb2Nlc3NvcnMvRXhwb3J0Tm90ZXNQcm9jZXNzb3JTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEV4cG9ydENsaXBzUHJvY2Vzc29yU2VydmljZSB9IGZyb20gJy4vcHJvY2Vzc29ycy9FeHBvcnRDbGlwc1Byb2Nlc3NvclNlcnZpY2UuanMnO1xuaW1wb3J0IHsgRXhwb3J0Rm9sbG93aW5nUHJvY2Vzc29yU2VydmljZSB9IGZyb20gJy4vcHJvY2Vzc29ycy9FeHBvcnRGb2xsb3dpbmdQcm9jZXNzb3JTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEV4cG9ydE11dGluZ1Byb2Nlc3NvclNlcnZpY2UgfSBmcm9tICcuL3Byb2Nlc3NvcnMvRXhwb3J0TXV0aW5nUHJvY2Vzc29yU2VydmljZS5qcyc7XG5pbXBvcnQgeyBFeHBvcnRCbG9ja2luZ1Byb2Nlc3NvclNlcnZpY2UgfSBmcm9tICcuL3Byb2Nlc3NvcnMvRXhwb3J0QmxvY2tpbmdQcm9jZXNzb3JTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEV4cG9ydFVzZXJMaXN0c1Byb2Nlc3NvclNlcnZpY2UgfSBmcm9tICcuL3Byb2Nlc3NvcnMvRXhwb3J0VXNlckxpc3RzUHJvY2Vzc29yU2VydmljZS5qcyc7XG5pbXBvcnQgeyBFeHBvcnRBbnRlbm5hc1Byb2Nlc3NvclNlcnZpY2UgfSBmcm9tICcuL3Byb2Nlc3NvcnMvRXhwb3J0QW50ZW5uYXNQcm9jZXNzb3JTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEltcG9ydEZvbGxvd2luZ1Byb2Nlc3NvclNlcnZpY2UgfSBmcm9tICcuL3Byb2Nlc3NvcnMvSW1wb3J0Rm9sbG93aW5nUHJvY2Vzc29yU2VydmljZS5qcyc7XG5pbXBvcnQgeyBJbXBvcnRNdXRpbmdQcm9jZXNzb3JTZXJ2aWNlIH0gZnJvbSAnLi9wcm9jZXNzb3JzL0ltcG9ydE11dGluZ1Byb2Nlc3NvclNlcnZpY2UuanMnO1xuaW1wb3J0IHsgSW1wb3J0QmxvY2tpbmdQcm9jZXNzb3JTZXJ2aWNlIH0gZnJvbSAnLi9wcm9jZXNzb3JzL0ltcG9ydEJsb2NraW5nUHJvY2Vzc29yU2VydmljZS5qcyc7XG5pbXBvcnQgeyBJbXBvcnRVc2VyTGlzdHNQcm9jZXNzb3JTZXJ2aWNlIH0gZnJvbSAnLi9wcm9jZXNzb3JzL0ltcG9ydFVzZXJMaXN0c1Byb2Nlc3NvclNlcnZpY2UuanMnO1xuaW1wb3J0IHsgSW1wb3J0Q3VzdG9tRW1vamlzUHJvY2Vzc29yU2VydmljZSB9IGZyb20gJy4vcHJvY2Vzc29ycy9JbXBvcnRDdXN0b21FbW9qaXNQcm9jZXNzb3JTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEltcG9ydEFudGVubmFzUHJvY2Vzc29yU2VydmljZSB9IGZyb20gJy4vcHJvY2Vzc29ycy9JbXBvcnRBbnRlbm5hc1Byb2Nlc3NvclNlcnZpY2UuanMnO1xuaW1wb3J0IHsgRGVsZXRlQWNjb3VudFByb2Nlc3NvclNlcnZpY2UgfSBmcm9tICcuL3Byb2Nlc3NvcnMvRGVsZXRlQWNjb3VudFByb2Nlc3NvclNlcnZpY2UuanMnO1xuaW1wb3J0IHsgRXhwb3J0RmF2b3JpdGVzUHJvY2Vzc29yU2VydmljZSB9IGZyb20gJy4vcHJvY2Vzc29ycy9FeHBvcnRGYXZvcml0ZXNQcm9jZXNzb3JTZXJ2aWNlLmpzJztcbmltcG9ydCB7IENsZWFuUmVtb3RlRmlsZXNQcm9jZXNzb3JTZXJ2aWNlIH0gZnJvbSAnLi9wcm9jZXNzb3JzL0NsZWFuUmVtb3RlRmlsZXNQcm9jZXNzb3JTZXJ2aWNlLmpzJztcbmltcG9ydCB7IERlbGV0ZUZpbGVQcm9jZXNzb3JTZXJ2aWNlIH0gZnJvbSAnLi9wcm9jZXNzb3JzL0RlbGV0ZUZpbGVQcm9jZXNzb3JTZXJ2aWNlLmpzJztcbmltcG9ydCB7IFJlbGF0aW9uc2hpcFByb2Nlc3NvclNlcnZpY2UgfSBmcm9tICcuL3Byb2Nlc3NvcnMvUmVsYXRpb25zaGlwUHJvY2Vzc29yU2VydmljZS5qcyc7XG5pbXBvcnQgeyBUaWNrQ2hhcnRzUHJvY2Vzc29yU2VydmljZSB9IGZyb20gJy4vcHJvY2Vzc29ycy9UaWNrQ2hhcnRzUHJvY2Vzc29yU2VydmljZS5qcyc7XG5pbXBvcnQgeyBSZXN5bmNDaGFydHNQcm9jZXNzb3JTZXJ2aWNlIH0gZnJvbSAnLi9wcm9jZXNzb3JzL1Jlc3luY0NoYXJ0c1Byb2Nlc3NvclNlcnZpY2UuanMnO1xuaW1wb3J0IHsgQ2xlYW5DaGFydHNQcm9jZXNzb3JTZXJ2aWNlIH0gZnJvbSAnLi9wcm9jZXNzb3JzL0NsZWFuQ2hhcnRzUHJvY2Vzc29yU2VydmljZS5qcyc7XG5pbXBvcnQgeyBDaGVja0V4cGlyZWRNdXRpbmdzUHJvY2Vzc29yU2VydmljZSB9IGZyb20gJy4vcHJvY2Vzc29ycy9DaGVja0V4cGlyZWRNdXRpbmdzUHJvY2Vzc29yU2VydmljZS5qcyc7XG5pbXBvcnQgeyBCYWtlQnVmZmVyZWRSZWFjdGlvbnNQcm9jZXNzb3JTZXJ2aWNlIH0gZnJvbSAnLi9wcm9jZXNzb3JzL0Jha2VCdWZmZXJlZFJlYWN0aW9uc1Byb2Nlc3NvclNlcnZpY2UuanMnO1xuaW1wb3J0IHsgQ2xlYW5Qcm9jZXNzb3JTZXJ2aWNlIH0gZnJvbSAnLi9wcm9jZXNzb3JzL0NsZWFuUHJvY2Vzc29yU2VydmljZS5qcyc7XG5pbXBvcnQgeyBBZ2dyZWdhdGVSZXRlbnRpb25Qcm9jZXNzb3JTZXJ2aWNlIH0gZnJvbSAnLi9wcm9jZXNzb3JzL0FnZ3JlZ2F0ZVJldGVudGlvblByb2Nlc3NvclNlcnZpY2UuanMnO1xuaW1wb3J0IHsgQ2xlYW5SZW1vdGVOb3Rlc1Byb2Nlc3NvclNlcnZpY2UgfSBmcm9tICcuL3Byb2Nlc3NvcnMvQ2xlYW5SZW1vdGVOb3Rlc1Byb2Nlc3NvclNlcnZpY2UuanMnO1xuaW1wb3J0IHsgUXVldWVMb2dnZXJTZXJ2aWNlIH0gZnJvbSAnLi9RdWV1ZUxvZ2dlclNlcnZpY2UuanMnO1xuaW1wb3J0IHsgUVVFVUUsIGJhc2VXb3JrZXJPcHRpb25zIH0gZnJvbSAnLi9jb25zdC5qcyc7XG5cbi8vIHJlZi4gaHR0cHM6Ly9naXRodWIuY29tL21pc3NrZXktZGV2L21pc3NrZXkvcHVsbC83NjM1I2lzc3VlLTk3MTA5NzAxOVxuZnVuY3Rpb24gaHR0cFJlbGF0ZWRCYWNrb2ZmKGF0dGVtcHRzTWFkZTogbnVtYmVyKSB7XG5cdGNvbnN0IGJhc2VEZWxheSA9IDYwICogMTAwMDtcdC8vIDFtaW5cblx0Y29uc3QgbWF4QmFja29mZiA9IDggKiA2MCAqIDYwICogMTAwMDtcdC8vIDhob3Vyc1xuXHRsZXQgYmFja29mZiA9IChNYXRoLnBvdygyLCBhdHRlbXB0c01hZGUpIC0gMSkgKiBiYXNlRGVsYXk7XG5cdGJhY2tvZmYgPSBNYXRoLm1pbihiYWNrb2ZmLCBtYXhCYWNrb2ZmKTtcblx0YmFja29mZiArPSBNYXRoLnJvdW5kKGJhY2tvZmYgKiBNYXRoLnJhbmRvbSgpICogMC4yKTtcblx0cmV0dXJuIGJhY2tvZmY7XG59XG5cbmZ1bmN0aW9uIGdldEpvYkluZm8oam9iOiBCdWxsLkpvYiB8IHVuZGVmaW5lZCwgaW5jcmVtZW50ID0gZmFsc2UpOiBzdHJpbmcge1xuXHRpZiAoam9iID09IG51bGwpIHJldHVybiAnLSc7XG5cblx0Y29uc3QgYWdlID0gRGF0ZS5ub3coKSAtIGpvYi50aW1lc3RhbXA7XG5cblx0Y29uc3QgZm9ybWF0ZWQgPSBhZ2UgPiA2MDAwMCA/IGAke01hdGguZmxvb3IoYWdlIC8gMTAwMCAvIDYwKX1tYFxuXHRcdDogYWdlID4gMTAwMDAgPyBgJHtNYXRoLmZsb29yKGFnZSAvIDEwMDApfXNgXG5cdFx0OiBgJHthZ2V9bXNgO1xuXG5cdC8vIG9uQWN0aXZl44Go44GLb25Db21wbGV0ZWTjga5hdHRlbXB0c01hZGXjgYzjgarjgZzjgYsw5aeL44G+44KK44Gq44Gu44Gn44Kk44Oz44Kv44Oq44Oh44Oz44OI44GZ44KLXG5cdGNvbnN0IGN1cnJlbnRBdHRlbXB0cyA9IGpvYi5hdHRlbXB0c01hZGUgKyAoaW5jcmVtZW50ID8gMSA6IDApO1xuXHRjb25zdCBtYXhBdHRlbXB0cyA9IGpvYi5vcHRzLmF0dGVtcHRzID8/IDA7XG5cblx0cmV0dXJuIGBpZD0ke2pvYi5pZH0gYXR0ZW1wdHM9JHtjdXJyZW50QXR0ZW1wdHN9LyR7bWF4QXR0ZW1wdHN9IGFnZT0ke2Zvcm1hdGVkfWA7XG59XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBjbGFzcyBRdWV1ZVByb2Nlc3NvclNlcnZpY2UgaW1wbGVtZW50cyBPbkFwcGxpY2F0aW9uU2h1dGRvd24ge1xuXHRwcml2YXRlIGxvZ2dlcjogTG9nZ2VyO1xuXHRwcml2YXRlIHN5c3RlbVF1ZXVlV29ya2VyOiBCdWxsLldvcmtlcjtcblx0cHJpdmF0ZSBkYlF1ZXVlV29ya2VyOiBCdWxsLldvcmtlcjtcblx0cHJpdmF0ZSBkZWxpdmVyUXVldWVXb3JrZXI6IEJ1bGwuV29ya2VyO1xuXHRwcml2YXRlIGluYm94UXVldWVXb3JrZXI6IEJ1bGwuV29ya2VyO1xuXHRwcml2YXRlIHVzZXJXZWJob29rRGVsaXZlclF1ZXVlV29ya2VyOiBCdWxsLldvcmtlcjtcblx0cHJpdmF0ZSBzeXN0ZW1XZWJob29rRGVsaXZlclF1ZXVlV29ya2VyOiBCdWxsLldvcmtlcjtcblx0cHJpdmF0ZSByZWxhdGlvbnNoaXBRdWV1ZVdvcmtlcjogQnVsbC5Xb3JrZXI7XG5cdHByaXZhdGUgb2JqZWN0U3RvcmFnZVF1ZXVlV29ya2VyOiBCdWxsLldvcmtlcjtcblx0cHJpdmF0ZSBlbmRlZFBvbGxOb3RpZmljYXRpb25RdWV1ZVdvcmtlcjogQnVsbC5Xb3JrZXI7XG5cdHByaXZhdGUgcG9zdFNjaGVkdWxlZE5vdGVRdWV1ZVdvcmtlcjogQnVsbC5Xb3JrZXI7XG5cblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5jb25maWcpXG5cdFx0cHJpdmF0ZSBjb25maWc6IENvbmZpZyxcblxuXHRcdHByaXZhdGUgcXVldWVMb2dnZXJTZXJ2aWNlOiBRdWV1ZUxvZ2dlclNlcnZpY2UsXG5cdFx0cHJpdmF0ZSB1c2VyV2ViaG9va0RlbGl2ZXJQcm9jZXNzb3JTZXJ2aWNlOiBVc2VyV2ViaG9va0RlbGl2ZXJQcm9jZXNzb3JTZXJ2aWNlLFxuXHRcdHByaXZhdGUgc3lzdGVtV2ViaG9va0RlbGl2ZXJQcm9jZXNzb3JTZXJ2aWNlOiBTeXN0ZW1XZWJob29rRGVsaXZlclByb2Nlc3NvclNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBlbmRlZFBvbGxOb3RpZmljYXRpb25Qcm9jZXNzb3JTZXJ2aWNlOiBFbmRlZFBvbGxOb3RpZmljYXRpb25Qcm9jZXNzb3JTZXJ2aWNlLFxuXHRcdHByaXZhdGUgcG9zdFNjaGVkdWxlZE5vdGVQcm9jZXNzb3JTZXJ2aWNlOiBQb3N0U2NoZWR1bGVkTm90ZVByb2Nlc3NvclNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBkZWxpdmVyUHJvY2Vzc29yU2VydmljZTogRGVsaXZlclByb2Nlc3NvclNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBpbmJveFByb2Nlc3NvclNlcnZpY2U6IEluYm94UHJvY2Vzc29yU2VydmljZSxcblx0XHRwcml2YXRlIGRlbGV0ZURyaXZlRmlsZXNQcm9jZXNzb3JTZXJ2aWNlOiBEZWxldGVEcml2ZUZpbGVzUHJvY2Vzc29yU2VydmljZSxcblx0XHRwcml2YXRlIGV4cG9ydEN1c3RvbUVtb2ppc1Byb2Nlc3NvclNlcnZpY2U6IEV4cG9ydEN1c3RvbUVtb2ppc1Byb2Nlc3NvclNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBleHBvcnROb3Rlc1Byb2Nlc3NvclNlcnZpY2U6IEV4cG9ydE5vdGVzUHJvY2Vzc29yU2VydmljZSxcblx0XHRwcml2YXRlIGV4cG9ydENsaXBzUHJvY2Vzc29yU2VydmljZTogRXhwb3J0Q2xpcHNQcm9jZXNzb3JTZXJ2aWNlLFxuXHRcdHByaXZhdGUgZXhwb3J0RmF2b3JpdGVzUHJvY2Vzc29yU2VydmljZTogRXhwb3J0RmF2b3JpdGVzUHJvY2Vzc29yU2VydmljZSxcblx0XHRwcml2YXRlIGV4cG9ydEZvbGxvd2luZ1Byb2Nlc3NvclNlcnZpY2U6IEV4cG9ydEZvbGxvd2luZ1Byb2Nlc3NvclNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBleHBvcnRNdXRpbmdQcm9jZXNzb3JTZXJ2aWNlOiBFeHBvcnRNdXRpbmdQcm9jZXNzb3JTZXJ2aWNlLFxuXHRcdHByaXZhdGUgZXhwb3J0QmxvY2tpbmdQcm9jZXNzb3JTZXJ2aWNlOiBFeHBvcnRCbG9ja2luZ1Byb2Nlc3NvclNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBleHBvcnRVc2VyTGlzdHNQcm9jZXNzb3JTZXJ2aWNlOiBFeHBvcnRVc2VyTGlzdHNQcm9jZXNzb3JTZXJ2aWNlLFxuXHRcdHByaXZhdGUgZXhwb3J0QW50ZW5uYXNQcm9jZXNzb3JTZXJ2aWNlOiBFeHBvcnRBbnRlbm5hc1Byb2Nlc3NvclNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBpbXBvcnRGb2xsb3dpbmdQcm9jZXNzb3JTZXJ2aWNlOiBJbXBvcnRGb2xsb3dpbmdQcm9jZXNzb3JTZXJ2aWNlLFxuXHRcdHByaXZhdGUgaW1wb3J0TXV0aW5nUHJvY2Vzc29yU2VydmljZTogSW1wb3J0TXV0aW5nUHJvY2Vzc29yU2VydmljZSxcblx0XHRwcml2YXRlIGltcG9ydEJsb2NraW5nUHJvY2Vzc29yU2VydmljZTogSW1wb3J0QmxvY2tpbmdQcm9jZXNzb3JTZXJ2aWNlLFxuXHRcdHByaXZhdGUgaW1wb3J0VXNlckxpc3RzUHJvY2Vzc29yU2VydmljZTogSW1wb3J0VXNlckxpc3RzUHJvY2Vzc29yU2VydmljZSxcblx0XHRwcml2YXRlIGltcG9ydEN1c3RvbUVtb2ppc1Byb2Nlc3NvclNlcnZpY2U6IEltcG9ydEN1c3RvbUVtb2ppc1Byb2Nlc3NvclNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBpbXBvcnRBbnRlbm5hc1Byb2Nlc3NvclNlcnZpY2U6IEltcG9ydEFudGVubmFzUHJvY2Vzc29yU2VydmljZSxcblx0XHRwcml2YXRlIGRlbGV0ZUFjY291bnRQcm9jZXNzb3JTZXJ2aWNlOiBEZWxldGVBY2NvdW50UHJvY2Vzc29yU2VydmljZSxcblx0XHRwcml2YXRlIGRlbGV0ZUZpbGVQcm9jZXNzb3JTZXJ2aWNlOiBEZWxldGVGaWxlUHJvY2Vzc29yU2VydmljZSxcblx0XHRwcml2YXRlIGNsZWFuUmVtb3RlRmlsZXNQcm9jZXNzb3JTZXJ2aWNlOiBDbGVhblJlbW90ZUZpbGVzUHJvY2Vzc29yU2VydmljZSxcblx0XHRwcml2YXRlIHJlbGF0aW9uc2hpcFByb2Nlc3NvclNlcnZpY2U6IFJlbGF0aW9uc2hpcFByb2Nlc3NvclNlcnZpY2UsXG5cdFx0cHJpdmF0ZSB0aWNrQ2hhcnRzUHJvY2Vzc29yU2VydmljZTogVGlja0NoYXJ0c1Byb2Nlc3NvclNlcnZpY2UsXG5cdFx0cHJpdmF0ZSByZXN5bmNDaGFydHNQcm9jZXNzb3JTZXJ2aWNlOiBSZXN5bmNDaGFydHNQcm9jZXNzb3JTZXJ2aWNlLFxuXHRcdHByaXZhdGUgY2xlYW5DaGFydHNQcm9jZXNzb3JTZXJ2aWNlOiBDbGVhbkNoYXJ0c1Byb2Nlc3NvclNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBhZ2dyZWdhdGVSZXRlbnRpb25Qcm9jZXNzb3JTZXJ2aWNlOiBBZ2dyZWdhdGVSZXRlbnRpb25Qcm9jZXNzb3JTZXJ2aWNlLFxuXHRcdHByaXZhdGUgY2hlY2tFeHBpcmVkTXV0aW5nc1Byb2Nlc3NvclNlcnZpY2U6IENoZWNrRXhwaXJlZE11dGluZ3NQcm9jZXNzb3JTZXJ2aWNlLFxuXHRcdHByaXZhdGUgYmFrZUJ1ZmZlcmVkUmVhY3Rpb25zUHJvY2Vzc29yU2VydmljZTogQmFrZUJ1ZmZlcmVkUmVhY3Rpb25zUHJvY2Vzc29yU2VydmljZSxcblx0XHRwcml2YXRlIGNoZWNrTW9kZXJhdG9yc0FjdGl2aXR5UHJvY2Vzc29yU2VydmljZTogQ2hlY2tNb2RlcmF0b3JzQWN0aXZpdHlQcm9jZXNzb3JTZXJ2aWNlLFxuXHRcdHByaXZhdGUgY2xlYW5Qcm9jZXNzb3JTZXJ2aWNlOiBDbGVhblByb2Nlc3NvclNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBjbGVhblJlbW90ZU5vdGVzUHJvY2Vzc29yU2VydmljZTogQ2xlYW5SZW1vdGVOb3Rlc1Byb2Nlc3NvclNlcnZpY2UsXG5cdCkge1xuXHRcdHRoaXMubG9nZ2VyID0gdGhpcy5xdWV1ZUxvZ2dlclNlcnZpY2UubG9nZ2VyO1xuXG5cdFx0ZnVuY3Rpb24gcmVuZGVyRXJyb3IoZT86IEVycm9yKSB7XG5cdFx0XHQvLyDkvZXmlYXjgYtl44GMdW5kZWZpbmVk44Gn5p2l44KL44GT44Go44GM44GC44KLXG5cdFx0XHRpZiAoIWUpIHJldHVybiAnPyc7XG5cblx0XHRcdGlmIChlIGluc3RhbmNlb2YgQnVsbC5VbnJlY292ZXJhYmxlRXJyb3IgfHwgZS5uYW1lID09PSAnQWJvcnRFcnJvcicpIHtcblx0XHRcdFx0cmV0dXJuIGAke2UubmFtZX06ICR7ZS5tZXNzYWdlfWA7XG5cdFx0XHR9XG5cblx0XHRcdHJldHVybiB7XG5cdFx0XHRcdHN0YWNrOiBlLnN0YWNrLFxuXHRcdFx0XHRtZXNzYWdlOiBlLm1lc3NhZ2UsXG5cdFx0XHRcdG5hbWU6IGUubmFtZSxcblx0XHRcdH07XG5cdFx0fVxuXG5cdFx0ZnVuY3Rpb24gcmVuZGVySm9iKGpvYj86IEJ1bGwuSm9iKSB7XG5cdFx0XHRpZiAoIWpvYikgcmV0dXJuICc/JztcblxuXHRcdFx0cmV0dXJuIHtcblx0XHRcdFx0bmFtZTogam9iLm5hbWUgfHwgdW5kZWZpbmVkLFxuXHRcdFx0XHRpbmZvOiBnZXRKb2JJbmZvKGpvYiksXG5cdFx0XHRcdGZhaWxlZFJlYXNvbjogam9iLmZhaWxlZFJlYXNvbiB8fCB1bmRlZmluZWQsXG5cdFx0XHRcdGRhdGE6IGpvYi5kYXRhLFxuXHRcdFx0fTtcblx0XHR9XG5cblx0XHRsZXQgU2VudHJ5OiB0eXBlb2YgaW1wb3J0KCdAc2VudHJ5L25vZGUnKSB8IHVuZGVmaW5lZDtcblx0XHRpZiAodGhpcy5jb25maWcuc2VudHJ5Rm9yQmFja2VuZCkge1xuXHRcdFx0aW1wb3J0KCdAc2VudHJ5L25vZGUnKS50aGVuKChtb2QpID0+IHtcblx0XHRcdFx0U2VudHJ5ID0gbW9kO1xuXHRcdFx0fSk7XG5cdFx0fVxuXG5cdFx0Ly8jcmVnaW9uIHN5c3RlbVxuXHRcdHtcblx0XHRcdGNvbnN0IHByb2Nlc3NlciA9IChqb2I6IEJ1bGwuSm9iKSA9PiB7XG5cdFx0XHRcdHN3aXRjaCAoam9iLm5hbWUpIHtcblx0XHRcdFx0XHRjYXNlICd0aWNrQ2hhcnRzJzogcmV0dXJuIHRoaXMudGlja0NoYXJ0c1Byb2Nlc3NvclNlcnZpY2UucHJvY2VzcygpO1xuXHRcdFx0XHRcdGNhc2UgJ3Jlc3luY0NoYXJ0cyc6IHJldHVybiB0aGlzLnJlc3luY0NoYXJ0c1Byb2Nlc3NvclNlcnZpY2UucHJvY2VzcygpO1xuXHRcdFx0XHRcdGNhc2UgJ2NsZWFuQ2hhcnRzJzogcmV0dXJuIHRoaXMuY2xlYW5DaGFydHNQcm9jZXNzb3JTZXJ2aWNlLnByb2Nlc3MoKTtcblx0XHRcdFx0XHRjYXNlICdhZ2dyZWdhdGVSZXRlbnRpb24nOiByZXR1cm4gdGhpcy5hZ2dyZWdhdGVSZXRlbnRpb25Qcm9jZXNzb3JTZXJ2aWNlLnByb2Nlc3MoKTtcblx0XHRcdFx0XHRjYXNlICdjaGVja0V4cGlyZWRNdXRpbmdzJzogcmV0dXJuIHRoaXMuY2hlY2tFeHBpcmVkTXV0aW5nc1Byb2Nlc3NvclNlcnZpY2UucHJvY2VzcygpO1xuXHRcdFx0XHRcdGNhc2UgJ2Jha2VCdWZmZXJlZFJlYWN0aW9ucyc6IHJldHVybiB0aGlzLmJha2VCdWZmZXJlZFJlYWN0aW9uc1Byb2Nlc3NvclNlcnZpY2UucHJvY2VzcygpO1xuXHRcdFx0XHRcdGNhc2UgJ2NoZWNrTW9kZXJhdG9yc0FjdGl2aXR5JzogcmV0dXJuIHRoaXMuY2hlY2tNb2RlcmF0b3JzQWN0aXZpdHlQcm9jZXNzb3JTZXJ2aWNlLnByb2Nlc3MoKTtcblx0XHRcdFx0XHRjYXNlICdjbGVhbic6IHJldHVybiB0aGlzLmNsZWFuUHJvY2Vzc29yU2VydmljZS5wcm9jZXNzKCk7XG5cdFx0XHRcdFx0Y2FzZSAnY2xlYW5SZW1vdGVOb3Rlcyc6IHJldHVybiB0aGlzLmNsZWFuUmVtb3RlTm90ZXNQcm9jZXNzb3JTZXJ2aWNlLnByb2Nlc3Moam9iKTtcblx0XHRcdFx0XHRkZWZhdWx0OiB0aHJvdyBuZXcgRXJyb3IoYHVucmVjb2duaXplZCBqb2IgdHlwZSAke2pvYi5uYW1lfSBmb3Igc3lzdGVtYCk7XG5cdFx0XHRcdH1cblx0XHRcdH07XG5cblx0XHRcdHRoaXMuc3lzdGVtUXVldWVXb3JrZXIgPSBuZXcgQnVsbC5Xb3JrZXIoUVVFVUUuU1lTVEVNLCAoam9iKSA9PiB7XG5cdFx0XHRcdGlmIChTZW50cnkgIT0gbnVsbCkge1xuXHRcdFx0XHRcdHJldHVybiBTZW50cnkuc3RhcnRTcGFuKHsgbmFtZTogJ1F1ZXVlOiBTeXN0ZW06ICcgKyBqb2IubmFtZSB9LCAoKSA9PiBwcm9jZXNzZXIoam9iKSk7XG5cdFx0XHRcdH0gZWxzZSB7XG5cdFx0XHRcdFx0cmV0dXJuIHByb2Nlc3Nlcihqb2IpO1xuXHRcdFx0XHR9XG5cdFx0XHR9LCB7XG5cdFx0XHRcdC4uLmJhc2VXb3JrZXJPcHRpb25zKHRoaXMuY29uZmlnLCBRVUVVRS5TWVNURU0pLFxuXHRcdFx0XHRhdXRvcnVuOiBmYWxzZSxcblx0XHRcdH0pO1xuXG5cdFx0XHRjb25zdCBsb2dnZXIgPSB0aGlzLmxvZ2dlci5jcmVhdGVTdWJMb2dnZXIoJ3N5c3RlbScpO1xuXG5cdFx0XHR0aGlzLnN5c3RlbVF1ZXVlV29ya2VyXG5cdFx0XHRcdC5vbignYWN0aXZlJywgKGpvYikgPT4gbG9nZ2VyLmRlYnVnKGBhY3RpdmUgaWQ9JHtqb2IuaWR9YCkpXG5cdFx0XHRcdC5vbignY29tcGxldGVkJywgKGpvYiwgcmVzdWx0KSA9PiBsb2dnZXIuZGVidWcoYGNvbXBsZXRlZCgke3Jlc3VsdH0pIGlkPSR7am9iLmlkfWApKVxuXHRcdFx0XHQub24oJ2ZhaWxlZCcsIChqb2IsIGVycjogRXJyb3IpID0+IHtcblx0XHRcdFx0XHRsb2dnZXIuZXJyb3IoYGZhaWxlZCgke2Vyci5uYW1lfTogJHtlcnIubWVzc2FnZX0pIGlkPSR7am9iPy5pZCA/PyAnPyd9YCwgeyBqb2I6IHJlbmRlckpvYihqb2IpLCBlOiByZW5kZXJFcnJvcihlcnIpIH0pO1xuXHRcdFx0XHRcdGlmIChTZW50cnkgIT0gbnVsbCkge1xuXHRcdFx0XHRcdFx0U2VudHJ5LmNhcHR1cmVNZXNzYWdlKGBRdWV1ZTogU3lzdGVtOiAke2pvYj8ubmFtZSA/PyAnPyd9OiAke2Vyci5uYW1lfTogJHtlcnIubWVzc2FnZX1gLCB7XG5cdFx0XHRcdFx0XHRcdGxldmVsOiAnZXJyb3InLFxuXHRcdFx0XHRcdFx0XHRleHRyYTogeyBqb2IsIGVyciB9LFxuXHRcdFx0XHRcdFx0fSk7XG5cdFx0XHRcdFx0fVxuXHRcdFx0XHR9KVxuXHRcdFx0XHQub24oJ2Vycm9yJywgKGVycjogRXJyb3IpID0+IGxvZ2dlci5lcnJvcihgZXJyb3IgJHtlcnIubmFtZX06ICR7ZXJyLm1lc3NhZ2V9YCwgeyBlOiByZW5kZXJFcnJvcihlcnIpIH0pKVxuXHRcdFx0XHQub24oJ3N0YWxsZWQnLCAoam9iSWQpID0+IGxvZ2dlci53YXJuKGBzdGFsbGVkIGlkPSR7am9iSWR9YCkpO1xuXHRcdH1cblx0XHQvLyNlbmRyZWdpb25cblxuXHRcdC8vI3JlZ2lvbiBkYlxuXHRcdHtcblx0XHRcdGNvbnN0IHByb2Nlc3NlciA9IChqb2I6IEJ1bGwuSm9iKSA9PiB7XG5cdFx0XHRcdHN3aXRjaCAoam9iLm5hbWUpIHtcblx0XHRcdFx0XHRjYXNlICdkZWxldGVEcml2ZUZpbGVzJzogcmV0dXJuIHRoaXMuZGVsZXRlRHJpdmVGaWxlc1Byb2Nlc3NvclNlcnZpY2UucHJvY2Vzcyhqb2IpO1xuXHRcdFx0XHRcdGNhc2UgJ2V4cG9ydEN1c3RvbUVtb2ppcyc6IHJldHVybiB0aGlzLmV4cG9ydEN1c3RvbUVtb2ppc1Byb2Nlc3NvclNlcnZpY2UucHJvY2Vzcyhqb2IpO1xuXHRcdFx0XHRcdGNhc2UgJ2V4cG9ydE5vdGVzJzogcmV0dXJuIHRoaXMuZXhwb3J0Tm90ZXNQcm9jZXNzb3JTZXJ2aWNlLnByb2Nlc3Moam9iKTtcblx0XHRcdFx0XHRjYXNlICdleHBvcnRDbGlwcyc6IHJldHVybiB0aGlzLmV4cG9ydENsaXBzUHJvY2Vzc29yU2VydmljZS5wcm9jZXNzKGpvYik7XG5cdFx0XHRcdFx0Y2FzZSAnZXhwb3J0RmF2b3JpdGVzJzogcmV0dXJuIHRoaXMuZXhwb3J0RmF2b3JpdGVzUHJvY2Vzc29yU2VydmljZS5wcm9jZXNzKGpvYik7XG5cdFx0XHRcdFx0Y2FzZSAnZXhwb3J0Rm9sbG93aW5nJzogcmV0dXJuIHRoaXMuZXhwb3J0Rm9sbG93aW5nUHJvY2Vzc29yU2VydmljZS5wcm9jZXNzKGpvYik7XG5cdFx0XHRcdFx0Y2FzZSAnZXhwb3J0TXV0aW5nJzogcmV0dXJuIHRoaXMuZXhwb3J0TXV0aW5nUHJvY2Vzc29yU2VydmljZS5wcm9jZXNzKGpvYik7XG5cdFx0XHRcdFx0Y2FzZSAnZXhwb3J0QmxvY2tpbmcnOiByZXR1cm4gdGhpcy5leHBvcnRCbG9ja2luZ1Byb2Nlc3NvclNlcnZpY2UucHJvY2Vzcyhqb2IpO1xuXHRcdFx0XHRcdGNhc2UgJ2V4cG9ydFVzZXJMaXN0cyc6IHJldHVybiB0aGlzLmV4cG9ydFVzZXJMaXN0c1Byb2Nlc3NvclNlcnZpY2UucHJvY2Vzcyhqb2IpO1xuXHRcdFx0XHRcdGNhc2UgJ2V4cG9ydEFudGVubmFzJzogcmV0dXJuIHRoaXMuZXhwb3J0QW50ZW5uYXNQcm9jZXNzb3JTZXJ2aWNlLnByb2Nlc3Moam9iKTtcblx0XHRcdFx0XHRjYXNlICdpbXBvcnRGb2xsb3dpbmcnOiByZXR1cm4gdGhpcy5pbXBvcnRGb2xsb3dpbmdQcm9jZXNzb3JTZXJ2aWNlLnByb2Nlc3Moam9iKTtcblx0XHRcdFx0XHRjYXNlICdpbXBvcnRGb2xsb3dpbmdUb0RiJzogcmV0dXJuIHRoaXMuaW1wb3J0Rm9sbG93aW5nUHJvY2Vzc29yU2VydmljZS5wcm9jZXNzRGIoam9iKTtcblx0XHRcdFx0XHRjYXNlICdpbXBvcnRNdXRpbmcnOiByZXR1cm4gdGhpcy5pbXBvcnRNdXRpbmdQcm9jZXNzb3JTZXJ2aWNlLnByb2Nlc3Moam9iKTtcblx0XHRcdFx0XHRjYXNlICdpbXBvcnRCbG9ja2luZyc6IHJldHVybiB0aGlzLmltcG9ydEJsb2NraW5nUHJvY2Vzc29yU2VydmljZS5wcm9jZXNzKGpvYik7XG5cdFx0XHRcdFx0Y2FzZSAnaW1wb3J0QmxvY2tpbmdUb0RiJzogcmV0dXJuIHRoaXMuaW1wb3J0QmxvY2tpbmdQcm9jZXNzb3JTZXJ2aWNlLnByb2Nlc3NEYihqb2IpO1xuXHRcdFx0XHRcdGNhc2UgJ2ltcG9ydFVzZXJMaXN0cyc6IHJldHVybiB0aGlzLmltcG9ydFVzZXJMaXN0c1Byb2Nlc3NvclNlcnZpY2UucHJvY2Vzcyhqb2IpO1xuXHRcdFx0XHRcdGNhc2UgJ2ltcG9ydEN1c3RvbUVtb2ppcyc6IHJldHVybiB0aGlzLmltcG9ydEN1c3RvbUVtb2ppc1Byb2Nlc3NvclNlcnZpY2UucHJvY2Vzcyhqb2IpO1xuXHRcdFx0XHRcdGNhc2UgJ2ltcG9ydEFudGVubmFzJzogcmV0dXJuIHRoaXMuaW1wb3J0QW50ZW5uYXNQcm9jZXNzb3JTZXJ2aWNlLnByb2Nlc3Moam9iKTtcblx0XHRcdFx0XHRjYXNlICdkZWxldGVBY2NvdW50JzogcmV0dXJuIHRoaXMuZGVsZXRlQWNjb3VudFByb2Nlc3NvclNlcnZpY2UucHJvY2Vzcyhqb2IpO1xuXHRcdFx0XHRcdGRlZmF1bHQ6IHRocm93IG5ldyBFcnJvcihgdW5yZWNvZ25pemVkIGpvYiB0eXBlICR7am9iLm5hbWV9IGZvciBkYmApO1xuXHRcdFx0XHR9XG5cdFx0XHR9O1xuXG5cdFx0XHR0aGlzLmRiUXVldWVXb3JrZXIgPSBuZXcgQnVsbC5Xb3JrZXIoUVVFVUUuREIsIChqb2IpID0+IHtcblx0XHRcdFx0aWYgKFNlbnRyeSAhPSBudWxsKSB7XG5cdFx0XHRcdFx0cmV0dXJuIFNlbnRyeS5zdGFydFNwYW4oeyBuYW1lOiAnUXVldWU6IERCOiAnICsgam9iLm5hbWUgfSwgKCkgPT4gcHJvY2Vzc2VyKGpvYikpO1xuXHRcdFx0XHR9IGVsc2Uge1xuXHRcdFx0XHRcdHJldHVybiBwcm9jZXNzZXIoam9iKTtcblx0XHRcdFx0fVxuXHRcdFx0fSwge1xuXHRcdFx0XHQuLi5iYXNlV29ya2VyT3B0aW9ucyh0aGlzLmNvbmZpZywgUVVFVUUuREIpLFxuXHRcdFx0XHRhdXRvcnVuOiBmYWxzZSxcblx0XHRcdH0pO1xuXG5cdFx0XHRjb25zdCBsb2dnZXIgPSB0aGlzLmxvZ2dlci5jcmVhdGVTdWJMb2dnZXIoJ2RiJyk7XG5cblx0XHRcdHRoaXMuZGJRdWV1ZVdvcmtlclxuXHRcdFx0XHQub24oJ2FjdGl2ZScsIChqb2IpID0+IGxvZ2dlci5kZWJ1ZyhgYWN0aXZlIGlkPSR7am9iLmlkfWApKVxuXHRcdFx0XHQub24oJ2NvbXBsZXRlZCcsIChqb2IsIHJlc3VsdCkgPT4gbG9nZ2VyLmRlYnVnKGBjb21wbGV0ZWQoJHtyZXN1bHR9KSBpZD0ke2pvYi5pZH1gKSlcblx0XHRcdFx0Lm9uKCdmYWlsZWQnLCAoam9iLCBlcnIpID0+IHtcblx0XHRcdFx0XHRsb2dnZXIuZXJyb3IoYGZhaWxlZCgke2Vyci5uYW1lfTogJHtlcnIubWVzc2FnZX0pIGlkPSR7am9iPy5pZCA/PyAnPyd9YCwgeyBqb2I6IHJlbmRlckpvYihqb2IpLCBlOiByZW5kZXJFcnJvcihlcnIpIH0pO1xuXHRcdFx0XHRcdGlmIChTZW50cnkgIT0gbnVsbCkge1xuXHRcdFx0XHRcdFx0U2VudHJ5LmNhcHR1cmVNZXNzYWdlKGBRdWV1ZTogREI6ICR7am9iPy5uYW1lID8/ICc/J306ICR7ZXJyLm5hbWV9OiAke2Vyci5tZXNzYWdlfWAsIHtcblx0XHRcdFx0XHRcdFx0bGV2ZWw6ICdlcnJvcicsXG5cdFx0XHRcdFx0XHRcdGV4dHJhOiB7IGpvYiwgZXJyIH0sXG5cdFx0XHRcdFx0XHR9KTtcblx0XHRcdFx0XHR9XG5cdFx0XHRcdH0pXG5cdFx0XHRcdC5vbignZXJyb3InLCAoZXJyOiBFcnJvcikgPT4gbG9nZ2VyLmVycm9yKGBlcnJvciAke2Vyci5uYW1lfTogJHtlcnIubWVzc2FnZX1gLCB7IGU6IHJlbmRlckVycm9yKGVycikgfSkpXG5cdFx0XHRcdC5vbignc3RhbGxlZCcsIChqb2JJZCkgPT4gbG9nZ2VyLndhcm4oYHN0YWxsZWQgaWQ9JHtqb2JJZH1gKSk7XG5cdFx0fVxuXHRcdC8vI2VuZHJlZ2lvblxuXG5cdFx0Ly8jcmVnaW9uIGRlbGl2ZXJcblx0XHR7XG5cdFx0XHR0aGlzLmRlbGl2ZXJRdWV1ZVdvcmtlciA9IG5ldyBCdWxsLldvcmtlcihRVUVVRS5ERUxJVkVSLCAoam9iKSA9PiB7XG5cdFx0XHRcdGlmIChTZW50cnkgIT0gbnVsbCkge1xuXHRcdFx0XHRcdHJldHVybiBTZW50cnkuc3RhcnRTcGFuKHsgbmFtZTogJ1F1ZXVlOiBEZWxpdmVyJyB9LCAoKSA9PiB0aGlzLmRlbGl2ZXJQcm9jZXNzb3JTZXJ2aWNlLnByb2Nlc3Moam9iKSk7XG5cdFx0XHRcdH0gZWxzZSB7XG5cdFx0XHRcdFx0cmV0dXJuIHRoaXMuZGVsaXZlclByb2Nlc3NvclNlcnZpY2UucHJvY2Vzcyhqb2IpO1xuXHRcdFx0XHR9XG5cdFx0XHR9LCB7XG5cdFx0XHRcdC4uLmJhc2VXb3JrZXJPcHRpb25zKHRoaXMuY29uZmlnLCBRVUVVRS5ERUxJVkVSKSxcblx0XHRcdFx0YXV0b3J1bjogZmFsc2UsXG5cdFx0XHRcdGNvbmN1cnJlbmN5OiB0aGlzLmNvbmZpZy5kZWxpdmVySm9iQ29uY3VycmVuY3kgPz8gMTI4LFxuXHRcdFx0XHRsaW1pdGVyOiB7XG5cdFx0XHRcdFx0bWF4OiB0aGlzLmNvbmZpZy5kZWxpdmVySm9iUGVyU2VjID8/IDEyOCxcblx0XHRcdFx0XHRkdXJhdGlvbjogMTAwMCxcblx0XHRcdFx0fSxcblx0XHRcdFx0c2V0dGluZ3M6IHtcblx0XHRcdFx0XHRiYWNrb2ZmU3RyYXRlZ3k6IGh0dHBSZWxhdGVkQmFja29mZixcblx0XHRcdFx0fSxcblx0XHRcdH0pO1xuXG5cdFx0XHRjb25zdCBsb2dnZXIgPSB0aGlzLmxvZ2dlci5jcmVhdGVTdWJMb2dnZXIoJ2RlbGl2ZXInKTtcblxuXHRcdFx0dGhpcy5kZWxpdmVyUXVldWVXb3JrZXJcblx0XHRcdFx0Lm9uKCdhY3RpdmUnLCAoam9iKSA9PiBsb2dnZXIuZGVidWcoYGFjdGl2ZSAke2dldEpvYkluZm8oam9iLCB0cnVlKX0gdG89JHtqb2IuZGF0YS50b31gKSlcblx0XHRcdFx0Lm9uKCdjb21wbGV0ZWQnLCAoam9iLCByZXN1bHQpID0+IGxvZ2dlci5kZWJ1ZyhgY29tcGxldGVkKCR7cmVzdWx0fSkgJHtnZXRKb2JJbmZvKGpvYiwgdHJ1ZSl9IHRvPSR7am9iLmRhdGEudG99YCkpXG5cdFx0XHRcdC5vbignZmFpbGVkJywgKGpvYiwgZXJyKSA9PiB7XG5cdFx0XHRcdFx0bG9nZ2VyLmVycm9yKGBmYWlsZWQoJHtlcnIubmFtZX06ICR7ZXJyLm1lc3NhZ2V9KSAke2dldEpvYkluZm8oam9iKX0gdG89JHtqb2IgPyBqb2IuZGF0YS50byA6ICctJ31gKTtcblx0XHRcdFx0XHRpZiAoU2VudHJ5ICE9IG51bGwpIHtcblx0XHRcdFx0XHRcdFNlbnRyeS5jYXB0dXJlTWVzc2FnZShgUXVldWU6IERlbGl2ZXI6ICR7ZXJyLm5hbWV9OiAke2Vyci5tZXNzYWdlfWAsIHtcblx0XHRcdFx0XHRcdFx0bGV2ZWw6ICdlcnJvcicsXG5cdFx0XHRcdFx0XHRcdGV4dHJhOiB7IGpvYiwgZXJyIH0sXG5cdFx0XHRcdFx0XHR9KTtcblx0XHRcdFx0XHR9XG5cdFx0XHRcdH0pXG5cdFx0XHRcdC5vbignZXJyb3InLCAoZXJyOiBFcnJvcikgPT4gbG9nZ2VyLmVycm9yKGBlcnJvciAke2Vyci5uYW1lfTogJHtlcnIubWVzc2FnZX1gLCB7IGU6IHJlbmRlckVycm9yKGVycikgfSkpXG5cdFx0XHRcdC5vbignc3RhbGxlZCcsIChqb2JJZCkgPT4gbG9nZ2VyLndhcm4oYHN0YWxsZWQgaWQ9JHtqb2JJZH1gKSk7XG5cdFx0fVxuXHRcdC8vI2VuZHJlZ2lvblxuXG5cdFx0Ly8jcmVnaW9uIGluYm94XG5cdFx0e1xuXHRcdFx0dGhpcy5pbmJveFF1ZXVlV29ya2VyID0gbmV3IEJ1bGwuV29ya2VyKFFVRVVFLklOQk9YLCAoam9iKSA9PiB7XG5cdFx0XHRcdGlmIChTZW50cnkgIT0gbnVsbCkge1xuXHRcdFx0XHRcdHJldHVybiBTZW50cnkuc3RhcnRTcGFuKHsgbmFtZTogJ1F1ZXVlOiBJbmJveCcgfSwgKCkgPT4gdGhpcy5pbmJveFByb2Nlc3NvclNlcnZpY2UucHJvY2Vzcyhqb2IpKTtcblx0XHRcdFx0fSBlbHNlIHtcblx0XHRcdFx0XHRyZXR1cm4gdGhpcy5pbmJveFByb2Nlc3NvclNlcnZpY2UucHJvY2Vzcyhqb2IpO1xuXHRcdFx0XHR9XG5cdFx0XHR9LCB7XG5cdFx0XHRcdC4uLmJhc2VXb3JrZXJPcHRpb25zKHRoaXMuY29uZmlnLCBRVUVVRS5JTkJPWCksXG5cdFx0XHRcdGF1dG9ydW46IGZhbHNlLFxuXHRcdFx0XHRjb25jdXJyZW5jeTogdGhpcy5jb25maWcuaW5ib3hKb2JDb25jdXJyZW5jeSA/PyAxNixcblx0XHRcdFx0bGltaXRlcjoge1xuXHRcdFx0XHRcdG1heDogdGhpcy5jb25maWcuaW5ib3hKb2JQZXJTZWMgPz8gMzIsXG5cdFx0XHRcdFx0ZHVyYXRpb246IDEwMDAsXG5cdFx0XHRcdH0sXG5cdFx0XHRcdHNldHRpbmdzOiB7XG5cdFx0XHRcdFx0YmFja29mZlN0cmF0ZWd5OiBodHRwUmVsYXRlZEJhY2tvZmYsXG5cdFx0XHRcdH0sXG5cdFx0XHR9KTtcblxuXHRcdFx0Y29uc3QgbG9nZ2VyID0gdGhpcy5sb2dnZXIuY3JlYXRlU3ViTG9nZ2VyKCdpbmJveCcpO1xuXG5cdFx0XHR0aGlzLmluYm94UXVldWVXb3JrZXJcblx0XHRcdFx0Lm9uKCdhY3RpdmUnLCAoam9iKSA9PiBsb2dnZXIuZGVidWcoYGFjdGl2ZSAke2dldEpvYkluZm8oam9iLCB0cnVlKX1gKSlcblx0XHRcdFx0Lm9uKCdjb21wbGV0ZWQnLCAoam9iLCByZXN1bHQpID0+IGxvZ2dlci5kZWJ1ZyhgY29tcGxldGVkKCR7cmVzdWx0fSkgJHtnZXRKb2JJbmZvKGpvYiwgdHJ1ZSl9YCkpXG5cdFx0XHRcdC5vbignZmFpbGVkJywgKGpvYiwgZXJyKSA9PiB7XG5cdFx0XHRcdFx0bG9nZ2VyLmVycm9yKGBmYWlsZWQoJHtlcnIubmFtZX06ICR7ZXJyLm1lc3NhZ2V9KSAke2dldEpvYkluZm8oam9iKX0gYWN0aXZpdHk9JHtqb2IgPyAoam9iLmRhdGEuYWN0aXZpdHkgPyBqb2IuZGF0YS5hY3Rpdml0eS5pZCA6ICdub25lJykgOiAnLSd9YCwgeyBqb2I6IHJlbmRlckpvYihqb2IpLCBlOiByZW5kZXJFcnJvcihlcnIpIH0pO1xuXHRcdFx0XHRcdGlmIChTZW50cnkgIT0gbnVsbCkge1xuXHRcdFx0XHRcdFx0U2VudHJ5LmNhcHR1cmVNZXNzYWdlKGBRdWV1ZTogSW5ib3g6ICR7ZXJyLm5hbWV9OiAke2Vyci5tZXNzYWdlfWAsIHtcblx0XHRcdFx0XHRcdFx0bGV2ZWw6ICdlcnJvcicsXG5cdFx0XHRcdFx0XHRcdGV4dHJhOiB7IGpvYiwgZXJyIH0sXG5cdFx0XHRcdFx0XHR9KTtcblx0XHRcdFx0XHR9XG5cdFx0XHRcdH0pXG5cdFx0XHRcdC5vbignZXJyb3InLCAoZXJyOiBFcnJvcikgPT4gbG9nZ2VyLmVycm9yKGBlcnJvciAke2Vyci5uYW1lfTogJHtlcnIubWVzc2FnZX1gLCB7IGU6IHJlbmRlckVycm9yKGVycikgfSkpXG5cdFx0XHRcdC5vbignc3RhbGxlZCcsIChqb2JJZCkgPT4gbG9nZ2VyLndhcm4oYHN0YWxsZWQgaWQ9JHtqb2JJZH1gKSk7XG5cdFx0fVxuXHRcdC8vI2VuZHJlZ2lvblxuXG5cdFx0Ly8jcmVnaW9uIHVzZXItd2ViaG9vayBkZWxpdmVyXG5cdFx0e1xuXHRcdFx0dGhpcy51c2VyV2ViaG9va0RlbGl2ZXJRdWV1ZVdvcmtlciA9IG5ldyBCdWxsLldvcmtlcihRVUVVRS5VU0VSX1dFQkhPT0tfREVMSVZFUiwgKGpvYikgPT4ge1xuXHRcdFx0XHRpZiAoU2VudHJ5ICE9IG51bGwpIHtcblx0XHRcdFx0XHRyZXR1cm4gU2VudHJ5LnN0YXJ0U3Bhbih7IG5hbWU6ICdRdWV1ZTogVXNlcldlYmhvb2tEZWxpdmVyJyB9LCAoKSA9PiB0aGlzLnVzZXJXZWJob29rRGVsaXZlclByb2Nlc3NvclNlcnZpY2UucHJvY2Vzcyhqb2IpKTtcblx0XHRcdFx0fSBlbHNlIHtcblx0XHRcdFx0XHRyZXR1cm4gdGhpcy51c2VyV2ViaG9va0RlbGl2ZXJQcm9jZXNzb3JTZXJ2aWNlLnByb2Nlc3Moam9iKTtcblx0XHRcdFx0fVxuXHRcdFx0fSwge1xuXHRcdFx0XHQuLi5iYXNlV29ya2VyT3B0aW9ucyh0aGlzLmNvbmZpZywgUVVFVUUuVVNFUl9XRUJIT09LX0RFTElWRVIpLFxuXHRcdFx0XHRhdXRvcnVuOiBmYWxzZSxcblx0XHRcdFx0Y29uY3VycmVuY3k6IDY0LFxuXHRcdFx0XHRsaW1pdGVyOiB7XG5cdFx0XHRcdFx0bWF4OiA2NCxcblx0XHRcdFx0XHRkdXJhdGlvbjogMTAwMCxcblx0XHRcdFx0fSxcblx0XHRcdFx0c2V0dGluZ3M6IHtcblx0XHRcdFx0XHRiYWNrb2ZmU3RyYXRlZ3k6IGh0dHBSZWxhdGVkQmFja29mZixcblx0XHRcdFx0fSxcblx0XHRcdH0pO1xuXG5cdFx0XHRjb25zdCBsb2dnZXIgPSB0aGlzLmxvZ2dlci5jcmVhdGVTdWJMb2dnZXIoJ3VzZXItd2ViaG9vaycpO1xuXG5cdFx0XHR0aGlzLnVzZXJXZWJob29rRGVsaXZlclF1ZXVlV29ya2VyXG5cdFx0XHRcdC5vbignYWN0aXZlJywgKGpvYikgPT4gbG9nZ2VyLmRlYnVnKGBhY3RpdmUgJHtnZXRKb2JJbmZvKGpvYiwgdHJ1ZSl9IHRvPSR7am9iLmRhdGEudG99YCkpXG5cdFx0XHRcdC5vbignY29tcGxldGVkJywgKGpvYiwgcmVzdWx0KSA9PiBsb2dnZXIuZGVidWcoYGNvbXBsZXRlZCgke3Jlc3VsdH0pICR7Z2V0Sm9iSW5mbyhqb2IsIHRydWUpfSB0bz0ke2pvYi5kYXRhLnRvfWApKVxuXHRcdFx0XHQub24oJ2ZhaWxlZCcsIChqb2IsIGVycikgPT4ge1xuXHRcdFx0XHRcdGxvZ2dlci5lcnJvcihgZmFpbGVkKCR7ZXJyLm5hbWV9OiAke2Vyci5tZXNzYWdlfSkgJHtnZXRKb2JJbmZvKGpvYil9IHRvPSR7am9iID8gam9iLmRhdGEudG8gOiAnLSd9YCk7XG5cdFx0XHRcdFx0aWYgKFNlbnRyeSAhPSBudWxsKSB7XG5cdFx0XHRcdFx0XHRTZW50cnkuY2FwdHVyZU1lc3NhZ2UoYFF1ZXVlOiBVc2VyV2ViaG9va0RlbGl2ZXI6ICR7ZXJyLm5hbWV9OiAke2Vyci5tZXNzYWdlfWAsIHtcblx0XHRcdFx0XHRcdFx0bGV2ZWw6ICdlcnJvcicsXG5cdFx0XHRcdFx0XHRcdGV4dHJhOiB7IGpvYiwgZXJyIH0sXG5cdFx0XHRcdFx0XHR9KTtcblx0XHRcdFx0XHR9XG5cdFx0XHRcdH0pXG5cdFx0XHRcdC5vbignZXJyb3InLCAoZXJyOiBFcnJvcikgPT4gbG9nZ2VyLmVycm9yKGBlcnJvciAke2Vyci5uYW1lfTogJHtlcnIubWVzc2FnZX1gLCB7IGU6IHJlbmRlckVycm9yKGVycikgfSkpXG5cdFx0XHRcdC5vbignc3RhbGxlZCcsIChqb2JJZCkgPT4gbG9nZ2VyLndhcm4oYHN0YWxsZWQgaWQ9JHtqb2JJZH1gKSk7XG5cdFx0fVxuXHRcdC8vI2VuZHJlZ2lvblxuXG5cdFx0Ly8jcmVnaW9uIHN5c3RlbS13ZWJob29rIGRlbGl2ZXJcblx0XHR7XG5cdFx0XHR0aGlzLnN5c3RlbVdlYmhvb2tEZWxpdmVyUXVldWVXb3JrZXIgPSBuZXcgQnVsbC5Xb3JrZXIoUVVFVUUuU1lTVEVNX1dFQkhPT0tfREVMSVZFUiwgKGpvYikgPT4ge1xuXHRcdFx0XHRpZiAoU2VudHJ5ICE9IG51bGwpIHtcblx0XHRcdFx0XHRyZXR1cm4gU2VudHJ5LnN0YXJ0U3Bhbih7IG5hbWU6ICdRdWV1ZTogU3lzdGVtV2ViaG9va0RlbGl2ZXInIH0sICgpID0+IHRoaXMuc3lzdGVtV2ViaG9va0RlbGl2ZXJQcm9jZXNzb3JTZXJ2aWNlLnByb2Nlc3Moam9iKSk7XG5cdFx0XHRcdH0gZWxzZSB7XG5cdFx0XHRcdFx0cmV0dXJuIHRoaXMuc3lzdGVtV2ViaG9va0RlbGl2ZXJQcm9jZXNzb3JTZXJ2aWNlLnByb2Nlc3Moam9iKTtcblx0XHRcdFx0fVxuXHRcdFx0fSwge1xuXHRcdFx0XHQuLi5iYXNlV29ya2VyT3B0aW9ucyh0aGlzLmNvbmZpZywgUVVFVUUuU1lTVEVNX1dFQkhPT0tfREVMSVZFUiksXG5cdFx0XHRcdGF1dG9ydW46IGZhbHNlLFxuXHRcdFx0XHRjb25jdXJyZW5jeTogMTYsXG5cdFx0XHRcdGxpbWl0ZXI6IHtcblx0XHRcdFx0XHRtYXg6IDE2LFxuXHRcdFx0XHRcdGR1cmF0aW9uOiAxMDAwLFxuXHRcdFx0XHR9LFxuXHRcdFx0XHRzZXR0aW5nczoge1xuXHRcdFx0XHRcdGJhY2tvZmZTdHJhdGVneTogaHR0cFJlbGF0ZWRCYWNrb2ZmLFxuXHRcdFx0XHR9LFxuXHRcdFx0fSk7XG5cblx0XHRcdGNvbnN0IGxvZ2dlciA9IHRoaXMubG9nZ2VyLmNyZWF0ZVN1YkxvZ2dlcignc3lzdGVtLXdlYmhvb2snKTtcblxuXHRcdFx0dGhpcy5zeXN0ZW1XZWJob29rRGVsaXZlclF1ZXVlV29ya2VyXG5cdFx0XHRcdC5vbignYWN0aXZlJywgKGpvYikgPT4gbG9nZ2VyLmRlYnVnKGBhY3RpdmUgJHtnZXRKb2JJbmZvKGpvYiwgdHJ1ZSl9IHRvPSR7am9iLmRhdGEudG99YCkpXG5cdFx0XHRcdC5vbignY29tcGxldGVkJywgKGpvYiwgcmVzdWx0KSA9PiBsb2dnZXIuZGVidWcoYGNvbXBsZXRlZCgke3Jlc3VsdH0pICR7Z2V0Sm9iSW5mbyhqb2IsIHRydWUpfSB0bz0ke2pvYi5kYXRhLnRvfWApKVxuXHRcdFx0XHQub24oJ2ZhaWxlZCcsIChqb2IsIGVycikgPT4ge1xuXHRcdFx0XHRcdGxvZ2dlci5lcnJvcihgZmFpbGVkKCR7ZXJyLm5hbWV9OiAke2Vyci5tZXNzYWdlfSkgJHtnZXRKb2JJbmZvKGpvYil9IHRvPSR7am9iID8gam9iLmRhdGEudG8gOiAnLSd9YCk7XG5cdFx0XHRcdFx0aWYgKFNlbnRyeSAhPSBudWxsKSB7XG5cdFx0XHRcdFx0XHRTZW50cnkuY2FwdHVyZU1lc3NhZ2UoYFF1ZXVlOiBTeXN0ZW1XZWJob29rRGVsaXZlcjogJHtlcnIubmFtZX06ICR7ZXJyLm1lc3NhZ2V9YCwge1xuXHRcdFx0XHRcdFx0XHRsZXZlbDogJ2Vycm9yJyxcblx0XHRcdFx0XHRcdFx0ZXh0cmE6IHsgam9iLCBlcnIgfSxcblx0XHRcdFx0XHRcdH0pO1xuXHRcdFx0XHRcdH1cblx0XHRcdFx0fSlcblx0XHRcdFx0Lm9uKCdlcnJvcicsIChlcnI6IEVycm9yKSA9PiBsb2dnZXIuZXJyb3IoYGVycm9yICR7ZXJyLm5hbWV9OiAke2Vyci5tZXNzYWdlfWAsIHsgZTogcmVuZGVyRXJyb3IoZXJyKSB9KSlcblx0XHRcdFx0Lm9uKCdzdGFsbGVkJywgKGpvYklkKSA9PiBsb2dnZXIud2Fybihgc3RhbGxlZCBpZD0ke2pvYklkfWApKTtcblx0XHR9XG5cdFx0Ly8jZW5kcmVnaW9uXG5cblx0XHQvLyNyZWdpb24gcmVsYXRpb25zaGlwXG5cdFx0e1xuXHRcdFx0Y29uc3QgcHJvY2Vzc2VyID0gKGpvYjogQnVsbC5Kb2IpID0+IHtcblx0XHRcdFx0c3dpdGNoIChqb2IubmFtZSkge1xuXHRcdFx0XHRcdGNhc2UgJ2ZvbGxvdyc6IHJldHVybiB0aGlzLnJlbGF0aW9uc2hpcFByb2Nlc3NvclNlcnZpY2UucHJvY2Vzc0ZvbGxvdyhqb2IpO1xuXHRcdFx0XHRcdGNhc2UgJ3VuZm9sbG93JzogcmV0dXJuIHRoaXMucmVsYXRpb25zaGlwUHJvY2Vzc29yU2VydmljZS5wcm9jZXNzVW5mb2xsb3coam9iKTtcblx0XHRcdFx0XHRjYXNlICdibG9jayc6IHJldHVybiB0aGlzLnJlbGF0aW9uc2hpcFByb2Nlc3NvclNlcnZpY2UucHJvY2Vzc0Jsb2NrKGpvYik7XG5cdFx0XHRcdFx0Y2FzZSAndW5ibG9jayc6IHJldHVybiB0aGlzLnJlbGF0aW9uc2hpcFByb2Nlc3NvclNlcnZpY2UucHJvY2Vzc1VuYmxvY2soam9iKTtcblx0XHRcdFx0XHRkZWZhdWx0OiB0aHJvdyBuZXcgRXJyb3IoYHVucmVjb2duaXplZCBqb2IgdHlwZSAke2pvYi5uYW1lfSBmb3IgcmVsYXRpb25zaGlwYCk7XG5cdFx0XHRcdH1cblx0XHRcdH07XG5cblx0XHRcdHRoaXMucmVsYXRpb25zaGlwUXVldWVXb3JrZXIgPSBuZXcgQnVsbC5Xb3JrZXIoUVVFVUUuUkVMQVRJT05TSElQLCAoam9iKSA9PiB7XG5cdFx0XHRcdGlmIChTZW50cnkgIT0gbnVsbCkge1xuXHRcdFx0XHRcdHJldHVybiBTZW50cnkuc3RhcnRTcGFuKHsgbmFtZTogJ1F1ZXVlOiBSZWxhdGlvbnNoaXA6ICcgKyBqb2IubmFtZSB9LCAoKSA9PiBwcm9jZXNzZXIoam9iKSk7XG5cdFx0XHRcdH0gZWxzZSB7XG5cdFx0XHRcdFx0cmV0dXJuIHByb2Nlc3Nlcihqb2IpO1xuXHRcdFx0XHR9XG5cdFx0XHR9LCB7XG5cdFx0XHRcdC4uLmJhc2VXb3JrZXJPcHRpb25zKHRoaXMuY29uZmlnLCBRVUVVRS5SRUxBVElPTlNISVApLFxuXHRcdFx0XHRhdXRvcnVuOiBmYWxzZSxcblx0XHRcdFx0Y29uY3VycmVuY3k6IHRoaXMuY29uZmlnLnJlbGF0aW9uc2hpcEpvYkNvbmN1cnJlbmN5ID8/IDE2LFxuXHRcdFx0XHRsaW1pdGVyOiB7XG5cdFx0XHRcdFx0bWF4OiB0aGlzLmNvbmZpZy5yZWxhdGlvbnNoaXBKb2JQZXJTZWMgPz8gNjQsXG5cdFx0XHRcdFx0ZHVyYXRpb246IDEwMDAsXG5cdFx0XHRcdH0sXG5cdFx0XHR9KTtcblxuXHRcdFx0Y29uc3QgbG9nZ2VyID0gdGhpcy5sb2dnZXIuY3JlYXRlU3ViTG9nZ2VyKCdyZWxhdGlvbnNoaXAnKTtcblxuXHRcdFx0dGhpcy5yZWxhdGlvbnNoaXBRdWV1ZVdvcmtlclxuXHRcdFx0XHQub24oJ2FjdGl2ZScsIChqb2IpID0+IGxvZ2dlci5kZWJ1ZyhgYWN0aXZlIGlkPSR7am9iLmlkfWApKVxuXHRcdFx0XHQub24oJ2NvbXBsZXRlZCcsIChqb2IsIHJlc3VsdCkgPT4gbG9nZ2VyLmRlYnVnKGBjb21wbGV0ZWQoJHtyZXN1bHR9KSBpZD0ke2pvYi5pZH1gKSlcblx0XHRcdFx0Lm9uKCdmYWlsZWQnLCAoam9iLCBlcnIpID0+IHtcblx0XHRcdFx0XHRsb2dnZXIuZXJyb3IoYGZhaWxlZCgke2Vyci5uYW1lfTogJHtlcnIubWVzc2FnZX0pIGlkPSR7am9iPy5pZCA/PyAnPyd9YCwgeyBqb2I6IHJlbmRlckpvYihqb2IpLCBlOiByZW5kZXJFcnJvcihlcnIpIH0pO1xuXHRcdFx0XHRcdGlmIChTZW50cnkgIT0gbnVsbCkge1xuXHRcdFx0XHRcdFx0U2VudHJ5LmNhcHR1cmVNZXNzYWdlKGBRdWV1ZTogUmVsYXRpb25zaGlwOiAke2pvYj8ubmFtZSA/PyAnPyd9OiAke2Vyci5uYW1lfTogJHtlcnIubWVzc2FnZX1gLCB7XG5cdFx0XHRcdFx0XHRcdGxldmVsOiAnZXJyb3InLFxuXHRcdFx0XHRcdFx0XHRleHRyYTogeyBqb2IsIGVyciB9LFxuXHRcdFx0XHRcdFx0fSk7XG5cdFx0XHRcdFx0fVxuXHRcdFx0XHR9KVxuXHRcdFx0XHQub24oJ2Vycm9yJywgKGVycjogRXJyb3IpID0+IGxvZ2dlci5lcnJvcihgZXJyb3IgJHtlcnIubmFtZX06ICR7ZXJyLm1lc3NhZ2V9YCwgeyBlOiByZW5kZXJFcnJvcihlcnIpIH0pKVxuXHRcdFx0XHQub24oJ3N0YWxsZWQnLCAoam9iSWQpID0+IGxvZ2dlci53YXJuKGBzdGFsbGVkIGlkPSR7am9iSWR9YCkpO1xuXHRcdH1cblx0XHQvLyNlbmRyZWdpb25cblxuXHRcdC8vI3JlZ2lvbiBvYmplY3Qgc3RvcmFnZVxuXHRcdHtcblx0XHRcdGNvbnN0IHByb2Nlc3NlciA9IChqb2I6IEJ1bGwuSm9iKSA9PiB7XG5cdFx0XHRcdHN3aXRjaCAoam9iLm5hbWUpIHtcblx0XHRcdFx0XHRjYXNlICdkZWxldGVGaWxlJzogcmV0dXJuIHRoaXMuZGVsZXRlRmlsZVByb2Nlc3NvclNlcnZpY2UucHJvY2Vzcyhqb2IpO1xuXHRcdFx0XHRcdGNhc2UgJ2NsZWFuUmVtb3RlRmlsZXMnOiByZXR1cm4gdGhpcy5jbGVhblJlbW90ZUZpbGVzUHJvY2Vzc29yU2VydmljZS5wcm9jZXNzKGpvYik7XG5cdFx0XHRcdFx0ZGVmYXVsdDogdGhyb3cgbmV3IEVycm9yKGB1bnJlY29nbml6ZWQgam9iIHR5cGUgJHtqb2IubmFtZX0gZm9yIG9iamVjdFN0b3JhZ2VgKTtcblx0XHRcdFx0fVxuXHRcdFx0fTtcblxuXHRcdFx0dGhpcy5vYmplY3RTdG9yYWdlUXVldWVXb3JrZXIgPSBuZXcgQnVsbC5Xb3JrZXIoUVVFVUUuT0JKRUNUX1NUT1JBR0UsIChqb2IpID0+IHtcblx0XHRcdFx0aWYgKFNlbnRyeSAhPSBudWxsKSB7XG5cdFx0XHRcdFx0cmV0dXJuIFNlbnRyeS5zdGFydFNwYW4oeyBuYW1lOiAnUXVldWU6IE9iamVjdFN0b3JhZ2U6ICcgKyBqb2IubmFtZSB9LCAoKSA9PiBwcm9jZXNzZXIoam9iKSk7XG5cdFx0XHRcdH0gZWxzZSB7XG5cdFx0XHRcdFx0cmV0dXJuIHByb2Nlc3Nlcihqb2IpO1xuXHRcdFx0XHR9XG5cdFx0XHR9LCB7XG5cdFx0XHRcdC4uLmJhc2VXb3JrZXJPcHRpb25zKHRoaXMuY29uZmlnLCBRVUVVRS5PQkpFQ1RfU1RPUkFHRSksXG5cdFx0XHRcdGF1dG9ydW46IGZhbHNlLFxuXHRcdFx0XHRjb25jdXJyZW5jeTogMTYsXG5cdFx0XHR9KTtcblxuXHRcdFx0Y29uc3QgbG9nZ2VyID0gdGhpcy5sb2dnZXIuY3JlYXRlU3ViTG9nZ2VyKCdvYmplY3RTdG9yYWdlJyk7XG5cblx0XHRcdHRoaXMub2JqZWN0U3RvcmFnZVF1ZXVlV29ya2VyXG5cdFx0XHRcdC5vbignYWN0aXZlJywgKGpvYikgPT4gbG9nZ2VyLmRlYnVnKGBhY3RpdmUgaWQ9JHtqb2IuaWR9YCkpXG5cdFx0XHRcdC5vbignY29tcGxldGVkJywgKGpvYiwgcmVzdWx0KSA9PiBsb2dnZXIuZGVidWcoYGNvbXBsZXRlZCgke3Jlc3VsdH0pIGlkPSR7am9iLmlkfWApKVxuXHRcdFx0XHQub24oJ2ZhaWxlZCcsIChqb2IsIGVycikgPT4ge1xuXHRcdFx0XHRcdGxvZ2dlci5lcnJvcihgZmFpbGVkKCR7ZXJyLm5hbWV9OiAke2Vyci5tZXNzYWdlfSkgaWQ9JHtqb2I/LmlkID8/ICc/J31gLCB7IGpvYjogcmVuZGVySm9iKGpvYiksIGU6IHJlbmRlckVycm9yKGVycikgfSk7XG5cdFx0XHRcdFx0aWYgKFNlbnRyeSAhPSBudWxsKSB7XG5cdFx0XHRcdFx0XHRTZW50cnkuY2FwdHVyZU1lc3NhZ2UoYFF1ZXVlOiBPYmplY3RTdG9yYWdlOiAke2pvYj8ubmFtZSA/PyAnPyd9OiAke2Vyci5uYW1lfTogJHtlcnIubWVzc2FnZX1gLCB7XG5cdFx0XHRcdFx0XHRcdGxldmVsOiAnZXJyb3InLFxuXHRcdFx0XHRcdFx0XHRleHRyYTogeyBqb2IsIGVyciB9LFxuXHRcdFx0XHRcdFx0fSk7XG5cdFx0XHRcdFx0fVxuXHRcdFx0XHR9KVxuXHRcdFx0XHQub24oJ2Vycm9yJywgKGVycjogRXJyb3IpID0+IGxvZ2dlci5lcnJvcihgZXJyb3IgJHtlcnIubmFtZX06ICR7ZXJyLm1lc3NhZ2V9YCwgeyBlOiByZW5kZXJFcnJvcihlcnIpIH0pKVxuXHRcdFx0XHQub24oJ3N0YWxsZWQnLCAoam9iSWQpID0+IGxvZ2dlci53YXJuKGBzdGFsbGVkIGlkPSR7am9iSWR9YCkpO1xuXHRcdH1cblx0XHQvLyNlbmRyZWdpb25cblxuXHRcdC8vI3JlZ2lvbiBlbmRlZCBwb2xsIG5vdGlmaWNhdGlvblxuXHRcdHtcblx0XHRcdHRoaXMuZW5kZWRQb2xsTm90aWZpY2F0aW9uUXVldWVXb3JrZXIgPSBuZXcgQnVsbC5Xb3JrZXIoUVVFVUUuRU5ERURfUE9MTF9OT1RJRklDQVRJT04sIChqb2IpID0+IHtcblx0XHRcdFx0aWYgKFNlbnRyeSAhPSBudWxsKSB7XG5cdFx0XHRcdFx0cmV0dXJuIFNlbnRyeS5zdGFydFNwYW4oeyBuYW1lOiAnUXVldWU6IEVuZGVkUG9sbE5vdGlmaWNhdGlvbicgfSwgKCkgPT4gdGhpcy5lbmRlZFBvbGxOb3RpZmljYXRpb25Qcm9jZXNzb3JTZXJ2aWNlLnByb2Nlc3Moam9iKSk7XG5cdFx0XHRcdH0gZWxzZSB7XG5cdFx0XHRcdFx0cmV0dXJuIHRoaXMuZW5kZWRQb2xsTm90aWZpY2F0aW9uUHJvY2Vzc29yU2VydmljZS5wcm9jZXNzKGpvYik7XG5cdFx0XHRcdH1cblx0XHRcdH0sIHtcblx0XHRcdFx0Li4uYmFzZVdvcmtlck9wdGlvbnModGhpcy5jb25maWcsIFFVRVVFLkVOREVEX1BPTExfTk9USUZJQ0FUSU9OKSxcblx0XHRcdFx0YXV0b3J1bjogZmFsc2UsXG5cdFx0XHR9KTtcblx0XHR9XG5cdFx0Ly8jZW5kcmVnaW9uXG5cblx0XHQvLyNyZWdpb24gcG9zdCBzY2hlZHVsZWQgbm90ZVxuXHRcdHtcblx0XHRcdHRoaXMucG9zdFNjaGVkdWxlZE5vdGVRdWV1ZVdvcmtlciA9IG5ldyBCdWxsLldvcmtlcihRVUVVRS5QT1NUX1NDSEVEVUxFRF9OT1RFLCBhc3luYyAoam9iKSA9PiB7XG5cdFx0XHRcdGlmIChTZW50cnkgIT0gbnVsbCkge1xuXHRcdFx0XHRcdHJldHVybiBTZW50cnkuc3RhcnRTcGFuKHsgbmFtZTogJ1F1ZXVlOiBQb3N0U2NoZWR1bGVkTm90ZScgfSwgKCkgPT4gdGhpcy5wb3N0U2NoZWR1bGVkTm90ZVByb2Nlc3NvclNlcnZpY2UucHJvY2Vzcyhqb2IpKTtcblx0XHRcdFx0fSBlbHNlIHtcblx0XHRcdFx0XHRyZXR1cm4gdGhpcy5wb3N0U2NoZWR1bGVkTm90ZVByb2Nlc3NvclNlcnZpY2UucHJvY2Vzcyhqb2IpO1xuXHRcdFx0XHR9XG5cdFx0XHR9LCB7XG5cdFx0XHRcdC4uLmJhc2VXb3JrZXJPcHRpb25zKHRoaXMuY29uZmlnLCBRVUVVRS5QT1NUX1NDSEVEVUxFRF9OT1RFKSxcblx0XHRcdFx0YXV0b3J1bjogZmFsc2UsXG5cdFx0XHR9KTtcblx0XHR9XG5cdFx0Ly8jZW5kcmVnaW9uXG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIHN0YXJ0KCk6IFByb21pc2U8dm9pZD4ge1xuXHRcdGF3YWl0IFByb21pc2UuYWxsKFtcblx0XHRcdHRoaXMuc3lzdGVtUXVldWVXb3JrZXIucnVuKCksXG5cdFx0XHR0aGlzLmRiUXVldWVXb3JrZXIucnVuKCksXG5cdFx0XHR0aGlzLmRlbGl2ZXJRdWV1ZVdvcmtlci5ydW4oKSxcblx0XHRcdHRoaXMuaW5ib3hRdWV1ZVdvcmtlci5ydW4oKSxcblx0XHRcdHRoaXMudXNlcldlYmhvb2tEZWxpdmVyUXVldWVXb3JrZXIucnVuKCksXG5cdFx0XHR0aGlzLnN5c3RlbVdlYmhvb2tEZWxpdmVyUXVldWVXb3JrZXIucnVuKCksXG5cdFx0XHR0aGlzLnJlbGF0aW9uc2hpcFF1ZXVlV29ya2VyLnJ1bigpLFxuXHRcdFx0dGhpcy5vYmplY3RTdG9yYWdlUXVldWVXb3JrZXIucnVuKCksXG5cdFx0XHR0aGlzLmVuZGVkUG9sbE5vdGlmaWNhdGlvblF1ZXVlV29ya2VyLnJ1bigpLFxuXHRcdFx0dGhpcy5wb3N0U2NoZWR1bGVkTm90ZVF1ZXVlV29ya2VyLnJ1bigpLFxuXHRcdF0pO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBzdG9wKCk6IFByb21pc2U8dm9pZD4ge1xuXHRcdGF3YWl0IFByb21pc2UuYWxsKFtcblx0XHRcdHRoaXMuc3lzdGVtUXVldWVXb3JrZXIuY2xvc2UoKSxcblx0XHRcdHRoaXMuZGJRdWV1ZVdvcmtlci5jbG9zZSgpLFxuXHRcdFx0dGhpcy5kZWxpdmVyUXVldWVXb3JrZXIuY2xvc2UoKSxcblx0XHRcdHRoaXMuaW5ib3hRdWV1ZVdvcmtlci5jbG9zZSgpLFxuXHRcdFx0dGhpcy51c2VyV2ViaG9va0RlbGl2ZXJRdWV1ZVdvcmtlci5jbG9zZSgpLFxuXHRcdFx0dGhpcy5zeXN0ZW1XZWJob29rRGVsaXZlclF1ZXVlV29ya2VyLmNsb3NlKCksXG5cdFx0XHR0aGlzLnJlbGF0aW9uc2hpcFF1ZXVlV29ya2VyLmNsb3NlKCksXG5cdFx0XHR0aGlzLm9iamVjdFN0b3JhZ2VRdWV1ZVdvcmtlci5jbG9zZSgpLFxuXHRcdFx0dGhpcy5lbmRlZFBvbGxOb3RpZmljYXRpb25RdWV1ZVdvcmtlci5jbG9zZSgpLFxuXHRcdFx0dGhpcy5wb3N0U2NoZWR1bGVkTm90ZVF1ZXVlV29ya2VyLmNsb3NlKCksXG5cdFx0XSk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIG9uQXBwbGljYXRpb25TaHV0ZG93bihzaWduYWw/OiBzdHJpbmcgfCB1bmRlZmluZWQpOiBQcm9taXNlPHZvaWQ+IHtcblx0XHRhd2FpdCB0aGlzLnN0b3AoKTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdCIsIkluamVjdGFibGUiLCJCdWxsIiwiREkiLCJiaW5kVGhpcyIsIkNoZWNrTW9kZXJhdG9yc0FjdGl2aXR5UHJvY2Vzc29yU2VydmljZSIsIlVzZXJXZWJob29rRGVsaXZlclByb2Nlc3NvclNlcnZpY2UiLCJTeXN0ZW1XZWJob29rRGVsaXZlclByb2Nlc3NvclNlcnZpY2UiLCJFbmRlZFBvbGxOb3RpZmljYXRpb25Qcm9jZXNzb3JTZXJ2aWNlIiwiUG9zdFNjaGVkdWxlZE5vdGVQcm9jZXNzb3JTZXJ2aWNlIiwiRGVsaXZlclByb2Nlc3NvclNlcnZpY2UiLCJJbmJveFByb2Nlc3NvclNlcnZpY2UiLCJEZWxldGVEcml2ZUZpbGVzUHJvY2Vzc29yU2VydmljZSIsIkV4cG9ydEN1c3RvbUVtb2ppc1Byb2Nlc3NvclNlcnZpY2UiLCJFeHBvcnROb3Rlc1Byb2Nlc3NvclNlcnZpY2UiLCJFeHBvcnRDbGlwc1Byb2Nlc3NvclNlcnZpY2UiLCJFeHBvcnRGb2xsb3dpbmdQcm9jZXNzb3JTZXJ2aWNlIiwiRXhwb3J0TXV0aW5nUHJvY2Vzc29yU2VydmljZSIsIkV4cG9ydEJsb2NraW5nUHJvY2Vzc29yU2VydmljZSIsIkV4cG9ydFVzZXJMaXN0c1Byb2Nlc3NvclNlcnZpY2UiLCJFeHBvcnRBbnRlbm5hc1Byb2Nlc3NvclNlcnZpY2UiLCJJbXBvcnRGb2xsb3dpbmdQcm9jZXNzb3JTZXJ2aWNlIiwiSW1wb3J0TXV0aW5nUHJvY2Vzc29yU2VydmljZSIsIkltcG9ydEJsb2NraW5nUHJvY2Vzc29yU2VydmljZSIsIkltcG9ydFVzZXJMaXN0c1Byb2Nlc3NvclNlcnZpY2UiLCJJbXBvcnRDdXN0b21FbW9qaXNQcm9jZXNzb3JTZXJ2aWNlIiwiSW1wb3J0QW50ZW5uYXNQcm9jZXNzb3JTZXJ2aWNlIiwiRGVsZXRlQWNjb3VudFByb2Nlc3NvclNlcnZpY2UiLCJFeHBvcnRGYXZvcml0ZXNQcm9jZXNzb3JTZXJ2aWNlIiwiQ2xlYW5SZW1vdGVGaWxlc1Byb2Nlc3NvclNlcnZpY2UiLCJEZWxldGVGaWxlUHJvY2Vzc29yU2VydmljZSIsIlJlbGF0aW9uc2hpcFByb2Nlc3NvclNlcnZpY2UiLCJUaWNrQ2hhcnRzUHJvY2Vzc29yU2VydmljZSIsIlJlc3luY0NoYXJ0c1Byb2Nlc3NvclNlcnZpY2UiLCJDbGVhbkNoYXJ0c1Byb2Nlc3NvclNlcnZpY2UiLCJDaGVja0V4cGlyZWRNdXRpbmdzUHJvY2Vzc29yU2VydmljZSIsIkJha2VCdWZmZXJlZFJlYWN0aW9uc1Byb2Nlc3NvclNlcnZpY2UiLCJDbGVhblByb2Nlc3NvclNlcnZpY2UiLCJBZ2dyZWdhdGVSZXRlbnRpb25Qcm9jZXNzb3JTZXJ2aWNlIiwiQ2xlYW5SZW1vdGVOb3Rlc1Byb2Nlc3NvclNlcnZpY2UiLCJRdWV1ZUxvZ2dlclNlcnZpY2UiLCJRVUVVRSIsImJhc2VXb3JrZXJPcHRpb25zIiwiaHR0cFJlbGF0ZWRCYWNrb2ZmIiwiYXR0ZW1wdHNNYWRlIiwiYmFzZURlbGF5IiwibWF4QmFja29mZiIsImJhY2tvZmYiLCJNYXRoIiwicG93IiwibWluIiwicm91bmQiLCJyYW5kb20iLCJnZXRKb2JJbmZvIiwiam9iIiwiaW5jcmVtZW50IiwiYWdlIiwiRGF0ZSIsIm5vdyIsInRpbWVzdGFtcCIsImZvcm1hdGVkIiwiZmxvb3IiLCJjdXJyZW50QXR0ZW1wdHMiLCJtYXhBdHRlbXB0cyIsIm9wdHMiLCJhdHRlbXB0cyIsImlkIiwiUXVldWVQcm9jZXNzb3JTZXJ2aWNlIiwibG9nZ2VyIiwic3lzdGVtUXVldWVXb3JrZXIiLCJkYlF1ZXVlV29ya2VyIiwiZGVsaXZlclF1ZXVlV29ya2VyIiwiaW5ib3hRdWV1ZVdvcmtlciIsInVzZXJXZWJob29rRGVsaXZlclF1ZXVlV29ya2VyIiwic3lzdGVtV2ViaG9va0RlbGl2ZXJRdWV1ZVdvcmtlciIsInJlbGF0aW9uc2hpcFF1ZXVlV29ya2VyIiwib2JqZWN0U3RvcmFnZVF1ZXVlV29ya2VyIiwiZW5kZWRQb2xsTm90aWZpY2F0aW9uUXVldWVXb3JrZXIiLCJwb3N0U2NoZWR1bGVkTm90ZVF1ZXVlV29ya2VyIiwiY29uZmlnIiwicXVldWVMb2dnZXJTZXJ2aWNlIiwidXNlcldlYmhvb2tEZWxpdmVyUHJvY2Vzc29yU2VydmljZSIsInN5c3RlbVdlYmhvb2tEZWxpdmVyUHJvY2Vzc29yU2VydmljZSIsImVuZGVkUG9sbE5vdGlmaWNhdGlvblByb2Nlc3NvclNlcnZpY2UiLCJwb3N0U2NoZWR1bGVkTm90ZVByb2Nlc3NvclNlcnZpY2UiLCJkZWxpdmVyUHJvY2Vzc29yU2VydmljZSIsImluYm94UHJvY2Vzc29yU2VydmljZSIsImRlbGV0ZURyaXZlRmlsZXNQcm9jZXNzb3JTZXJ2aWNlIiwiZXhwb3J0Q3VzdG9tRW1vamlzUHJvY2Vzc29yU2VydmljZSIsImV4cG9ydE5vdGVzUHJvY2Vzc29yU2VydmljZSIsImV4cG9ydENsaXBzUHJvY2Vzc29yU2VydmljZSIsImV4cG9ydEZhdm9yaXRlc1Byb2Nlc3NvclNlcnZpY2UiLCJleHBvcnRGb2xsb3dpbmdQcm9jZXNzb3JTZXJ2aWNlIiwiZXhwb3J0TXV0aW5nUHJvY2Vzc29yU2VydmljZSIsImV4cG9ydEJsb2NraW5nUHJvY2Vzc29yU2VydmljZSIsImV4cG9ydFVzZXJMaXN0c1Byb2Nlc3NvclNlcnZpY2UiLCJleHBvcnRBbnRlbm5hc1Byb2Nlc3NvclNlcnZpY2UiLCJpbXBvcnRGb2xsb3dpbmdQcm9jZXNzb3JTZXJ2aWNlIiwiaW1wb3J0TXV0aW5nUHJvY2Vzc29yU2VydmljZSIsImltcG9ydEJsb2NraW5nUHJvY2Vzc29yU2VydmljZSIsImltcG9ydFVzZXJMaXN0c1Byb2Nlc3NvclNlcnZpY2UiLCJpbXBvcnRDdXN0b21FbW9qaXNQcm9jZXNzb3JTZXJ2aWNlIiwiaW1wb3J0QW50ZW5uYXNQcm9jZXNzb3JTZXJ2aWNlIiwiZGVsZXRlQWNjb3VudFByb2Nlc3NvclNlcnZpY2UiLCJkZWxldGVGaWxlUHJvY2Vzc29yU2VydmljZSIsImNsZWFuUmVtb3RlRmlsZXNQcm9jZXNzb3JTZXJ2aWNlIiwicmVsYXRpb25zaGlwUHJvY2Vzc29yU2VydmljZSIsInRpY2tDaGFydHNQcm9jZXNzb3JTZXJ2aWNlIiwicmVzeW5jQ2hhcnRzUHJvY2Vzc29yU2VydmljZSIsImNsZWFuQ2hhcnRzUHJvY2Vzc29yU2VydmljZSIsImFnZ3JlZ2F0ZVJldGVudGlvblByb2Nlc3NvclNlcnZpY2UiLCJjaGVja0V4cGlyZWRNdXRpbmdzUHJvY2Vzc29yU2VydmljZSIsImJha2VCdWZmZXJlZFJlYWN0aW9uc1Byb2Nlc3NvclNlcnZpY2UiLCJjaGVja01vZGVyYXRvcnNBY3Rpdml0eVByb2Nlc3NvclNlcnZpY2UiLCJjbGVhblByb2Nlc3NvclNlcnZpY2UiLCJjbGVhblJlbW90ZU5vdGVzUHJvY2Vzc29yU2VydmljZSIsInJlbmRlckVycm9yIiwiZSIsIlVucmVjb3ZlcmFibGVFcnJvciIsIm5hbWUiLCJtZXNzYWdlIiwic3RhY2siLCJyZW5kZXJKb2IiLCJ1bmRlZmluZWQiLCJpbmZvIiwiZmFpbGVkUmVhc29uIiwiZGF0YSIsIlNlbnRyeSIsInNlbnRyeUZvckJhY2tlbmQiLCJ0aGVuIiwibW9kIiwicHJvY2Vzc2VyIiwicHJvY2VzcyIsIkVycm9yIiwiV29ya2VyIiwiU1lTVEVNIiwic3RhcnRTcGFuIiwiYXV0b3J1biIsImNyZWF0ZVN1YkxvZ2dlciIsIm9uIiwiZGVidWciLCJyZXN1bHQiLCJlcnIiLCJlcnJvciIsImNhcHR1cmVNZXNzYWdlIiwibGV2ZWwiLCJleHRyYSIsImpvYklkIiwid2FybiIsInByb2Nlc3NEYiIsIkRCIiwiREVMSVZFUiIsImNvbmN1cnJlbmN5IiwiZGVsaXZlckpvYkNvbmN1cnJlbmN5IiwibGltaXRlciIsIm1heCIsImRlbGl2ZXJKb2JQZXJTZWMiLCJkdXJhdGlvbiIsInNldHRpbmdzIiwiYmFja29mZlN0cmF0ZWd5IiwidG8iLCJJTkJPWCIsImluYm94Sm9iQ29uY3VycmVuY3kiLCJpbmJveEpvYlBlclNlYyIsImFjdGl2aXR5IiwiVVNFUl9XRUJIT09LX0RFTElWRVIiLCJTWVNURU1fV0VCSE9PS19ERUxJVkVSIiwicHJvY2Vzc0ZvbGxvdyIsInByb2Nlc3NVbmZvbGxvdyIsInByb2Nlc3NCbG9jayIsInByb2Nlc3NVbmJsb2NrIiwiUkVMQVRJT05TSElQIiwicmVsYXRpb25zaGlwSm9iQ29uY3VycmVuY3kiLCJyZWxhdGlvbnNoaXBKb2JQZXJTZWMiLCJPQkpFQ1RfU1RPUkFHRSIsIkVOREVEX1BPTExfTk9USUZJQ0FUSU9OIiwiUE9TVF9TQ0hFRFVMRURfTk9URSIsInN0YXJ0IiwiUHJvbWlzZSIsImFsbCIsInJ1biIsInN0b3AiLCJjbG9zZSIsIm9uQXBwbGljYXRpb25TaHV0ZG93biIsInNpZ25hbCJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBK0IsaUJBQWlCO0FBQzNFLFlBQVlDLFVBQVUsU0FBUztBQUUvQixTQUFTQyxFQUFFLFFBQVEsbUJBQWtCO0FBRXJDLFNBQVNDLFFBQVEsUUFBUSxtQkFBa0I7QUFDM0MsU0FBU0MsdUNBQXVDLFFBQVEsMERBQWdFO0FBQ3hILFNBQVNDLGtDQUFrQyxRQUFRLHFEQUFxRDtBQUN4RyxTQUFTQyxvQ0FBb0MsUUFBUSx1REFBdUQ7QUFDNUcsU0FBU0MscUNBQXFDLFFBQVEsd0RBQXdEO0FBQzlHLFNBQVNDLGlDQUFpQyxRQUFRLG9EQUFvRDtBQUN0RyxTQUFTQyx1QkFBdUIsUUFBUSwwQ0FBMEM7QUFDbEYsU0FBU0MscUJBQXFCLFFBQVEsd0NBQXdDO0FBQzlFLFNBQVNDLGdDQUFnQyxRQUFRLG1EQUFtRDtBQUNwRyxTQUFTQyxrQ0FBa0MsUUFBUSxxREFBcUQ7QUFDeEcsU0FBU0MsMkJBQTJCLFFBQVEsOENBQThDO0FBQzFGLFNBQVNDLDJCQUEyQixRQUFRLDhDQUE4QztBQUMxRixTQUFTQywrQkFBK0IsUUFBUSxrREFBa0Q7QUFDbEcsU0FBU0MsNEJBQTRCLFFBQVEsK0NBQStDO0FBQzVGLFNBQVNDLDhCQUE4QixRQUFRLGlEQUFpRDtBQUNoRyxTQUFTQywrQkFBK0IsUUFBUSxrREFBa0Q7QUFDbEcsU0FBU0MsOEJBQThCLFFBQVEsaURBQWlEO0FBQ2hHLFNBQVNDLCtCQUErQixRQUFRLGtEQUFrRDtBQUNsRyxTQUFTQyw0QkFBNEIsUUFBUSwrQ0FBK0M7QUFDNUYsU0FBU0MsOEJBQThCLFFBQVEsaURBQWlEO0FBQ2hHLFNBQVNDLCtCQUErQixRQUFRLGtEQUFrRDtBQUNsRyxTQUFTQyxrQ0FBa0MsUUFBUSxxREFBcUQ7QUFDeEcsU0FBU0MsOEJBQThCLFFBQVEsaURBQWlEO0FBQ2hHLFNBQVNDLDZCQUE2QixRQUFRLGdEQUFnRDtBQUM5RixTQUFTQywrQkFBK0IsUUFBUSxrREFBa0Q7QUFDbEcsU0FBU0MsZ0NBQWdDLFFBQVEsbURBQW1EO0FBQ3BHLFNBQVNDLDBCQUEwQixRQUFRLDZDQUE2QztBQUN4RixTQUFTQyw0QkFBNEIsUUFBUSwrQ0FBK0M7QUFDNUYsU0FBU0MsMEJBQTBCLFFBQVEsNkNBQTZDO0FBQ3hGLFNBQVNDLDRCQUE0QixRQUFRLCtDQUErQztBQUM1RixTQUFTQywyQkFBMkIsUUFBUSw4Q0FBOEM7QUFDMUYsU0FBU0MsbUNBQW1DLFFBQVEsc0RBQXNEO0FBQzFHLFNBQVNDLHFDQUFxQyxRQUFRLHdEQUF3RDtBQUM5RyxTQUFTQyxxQkFBcUIsUUFBUSx3Q0FBd0M7QUFDOUUsU0FBU0Msa0NBQWtDLFFBQVEscURBQXFEO0FBQ3hHLFNBQVNDLGdDQUFnQyxRQUFRLG1EQUFtRDtBQUNwRyxTQUFTQyxrQkFBa0IsUUFBUSwwQkFBMEI7QUFDN0QsU0FBU0MsS0FBSyxFQUFFQyxpQkFBaUIsUUFBUSxhQUFhO0FBRXRELHdFQUF3RTtBQUN4RSxTQUFTQyxtQkFBbUJDLFlBQW9CO0lBQy9DLE1BQU1DLFlBQVksS0FBSyxNQUFNLE9BQU87SUFDcEMsTUFBTUMsYUFBYSxJQUFJLEtBQUssS0FBSyxNQUFNLFNBQVM7SUFDaEQsSUFBSUMsVUFBVSxBQUFDQyxDQUFBQSxLQUFLQyxHQUFHLENBQUMsR0FBR0wsZ0JBQWdCLENBQUEsSUFBS0M7SUFDaERFLFVBQVVDLEtBQUtFLEdBQUcsQ0FBQ0gsU0FBU0Q7SUFDNUJDLFdBQVdDLEtBQUtHLEtBQUssQ0FBQ0osVUFBVUMsS0FBS0ksTUFBTSxLQUFLO0lBQ2hELE9BQU9MO0FBQ1I7QUFFQSxTQUFTTSxXQUFXQyxHQUF5QixFQUFFQyxZQUFZLEtBQUs7SUFDL0QsSUFBSUQsT0FBTyxNQUFNLE9BQU87SUFFeEIsTUFBTUUsTUFBTUMsS0FBS0MsR0FBRyxLQUFLSixJQUFJSyxTQUFTO0lBRXRDLE1BQU1DLFdBQVdKLE1BQU0sUUFBUSxHQUFHUixLQUFLYSxLQUFLLENBQUNMLE1BQU0sT0FBTyxJQUFJLENBQUMsQ0FBQyxHQUM3REEsTUFBTSxRQUFRLEdBQUdSLEtBQUthLEtBQUssQ0FBQ0wsTUFBTSxNQUFNLENBQUMsQ0FBQyxHQUMxQyxHQUFHQSxJQUFJLEVBQUUsQ0FBQztJQUViLHlEQUF5RDtJQUN6RCxNQUFNTSxrQkFBa0JSLElBQUlWLFlBQVksR0FBSVcsQ0FBQUEsWUFBWSxJQUFJLENBQUE7SUFDNUQsTUFBTVEsY0FBY1QsSUFBSVUsSUFBSSxDQUFDQyxRQUFRLElBQUk7SUFFekMsT0FBTyxDQUFDLEdBQUcsRUFBRVgsSUFBSVksRUFBRSxDQUFDLFVBQVUsRUFBRUosZ0JBQWdCLENBQUMsRUFBRUMsWUFBWSxLQUFLLEVBQUVILFVBQVU7QUFDakY7QUFHQSxPQUFPLE1BQU1POzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztJQUNKQyxPQUFlO0lBQ2ZDLGtCQUErQjtJQUMvQkMsY0FBMkI7SUFDM0JDLG1CQUFnQztJQUNoQ0MsaUJBQThCO0lBQzlCQyw4QkFBMkM7SUFDM0NDLGdDQUE2QztJQUM3Q0Msd0JBQXFDO0lBQ3JDQyx5QkFBc0M7SUFDdENDLGlDQUE4QztJQUM5Q0MsNkJBQTBDO0lBRWxELFlBQ0MsQUFDUUMsTUFBYyxFQUV0QixBQUFRQyxrQkFBc0MsRUFDOUMsQUFBUUMsa0NBQXNFLEVBQzlFLEFBQVFDLG9DQUEwRSxFQUNsRixBQUFRQyxxQ0FBNEUsRUFDcEYsQUFBUUMsaUNBQW9FLEVBQzVFLEFBQVFDLHVCQUFnRCxFQUN4RCxBQUFRQyxxQkFBNEMsRUFDcEQsQUFBUUMsZ0NBQWtFLEVBQzFFLEFBQVFDLGtDQUFzRSxFQUM5RSxBQUFRQywyQkFBd0QsRUFDaEUsQUFBUUMsMkJBQXdELEVBQ2hFLEFBQVFDLCtCQUFnRSxFQUN4RSxBQUFRQywrQkFBZ0UsRUFDeEUsQUFBUUMsNEJBQTBELEVBQ2xFLEFBQVFDLDhCQUE4RCxFQUN0RSxBQUFRQywrQkFBZ0UsRUFDeEUsQUFBUUMsOEJBQThELEVBQ3RFLEFBQVFDLCtCQUFnRSxFQUN4RSxBQUFRQyw0QkFBMEQsRUFDbEUsQUFBUUMsOEJBQThELEVBQ3RFLEFBQVFDLCtCQUFnRSxFQUN4RSxBQUFRQyxrQ0FBc0UsRUFDOUUsQUFBUUMsOEJBQThELEVBQ3RFLEFBQVFDLDZCQUE0RCxFQUNwRSxBQUFRQywwQkFBc0QsRUFDOUQsQUFBUUMsZ0NBQWtFLEVBQzFFLEFBQVFDLDRCQUEwRCxFQUNsRSxBQUFRQywwQkFBc0QsRUFDOUQsQUFBUUMsNEJBQTBELEVBQ2xFLEFBQVFDLDJCQUF3RCxFQUNoRSxBQUFRQyxrQ0FBc0UsRUFDOUUsQUFBUUMsbUNBQXdFLEVBQ2hGLEFBQVFDLHFDQUE0RSxFQUNwRixBQUFRQyx1Q0FBZ0YsRUFDeEYsQUFBUUMscUJBQTRDLEVBQ3BELEFBQVFDLGdDQUFrRSxDQUN6RTthQXRDT3BDLFNBQUFBO2FBRUFDLHFCQUFBQTthQUNBQyxxQ0FBQUE7YUFDQUMsdUNBQUFBO2FBQ0FDLHdDQUFBQTthQUNBQyxvQ0FBQUE7YUFDQUMsMEJBQUFBO2FBQ0FDLHdCQUFBQTthQUNBQyxtQ0FBQUE7YUFDQUMscUNBQUFBO2FBQ0FDLDhCQUFBQTthQUNBQyw4QkFBQUE7YUFDQUMsa0NBQUFBO2FBQ0FDLGtDQUFBQTthQUNBQywrQkFBQUE7YUFDQUMsaUNBQUFBO2FBQ0FDLGtDQUFBQTthQUNBQyxpQ0FBQUE7YUFDQUMsa0NBQUFBO2FBQ0FDLCtCQUFBQTthQUNBQyxpQ0FBQUE7YUFDQUMsa0NBQUFBO2FBQ0FDLHFDQUFBQTthQUNBQyxpQ0FBQUE7YUFDQUMsZ0NBQUFBO2FBQ0FDLDZCQUFBQTthQUNBQyxtQ0FBQUE7YUFDQUMsK0JBQUFBO2FBQ0FDLDZCQUFBQTthQUNBQywrQkFBQUE7YUFDQUMsOEJBQUFBO2FBQ0FDLHFDQUFBQTthQUNBQyxzQ0FBQUE7YUFDQUMsd0NBQUFBO2FBQ0FDLDBDQUFBQTthQUNBQyx3QkFBQUE7YUFDQUMsbUNBQUFBO1FBRVIsSUFBSSxDQUFDL0MsTUFBTSxHQUFHLElBQUksQ0FBQ1ksa0JBQWtCLENBQUNaLE1BQU07UUFFNUMsU0FBU2dELFlBQVlDLENBQVM7WUFDN0IseUJBQXlCO1lBQ3pCLElBQUksQ0FBQ0EsR0FBRyxPQUFPO1lBRWYsSUFBSUEsYUFBYW5ILEtBQUtvSCxrQkFBa0IsSUFBSUQsRUFBRUUsSUFBSSxLQUFLLGNBQWM7Z0JBQ3BFLE9BQU8sR0FBR0YsRUFBRUUsSUFBSSxDQUFDLEVBQUUsRUFBRUYsRUFBRUcsT0FBTyxFQUFFO1lBQ2pDO1lBRUEsT0FBTztnQkFDTkMsT0FBT0osRUFBRUksS0FBSztnQkFDZEQsU0FBU0gsRUFBRUcsT0FBTztnQkFDbEJELE1BQU1GLEVBQUVFLElBQUk7WUFDYjtRQUNEO1FBRUEsU0FBU0csVUFBVXBFLEdBQWM7WUFDaEMsSUFBSSxDQUFDQSxLQUFLLE9BQU87WUFFakIsT0FBTztnQkFDTmlFLE1BQU1qRSxJQUFJaUUsSUFBSSxJQUFJSTtnQkFDbEJDLE1BQU12RSxXQUFXQztnQkFDakJ1RSxjQUFjdkUsSUFBSXVFLFlBQVksSUFBSUY7Z0JBQ2xDRyxNQUFNeEUsSUFBSXdFLElBQUk7WUFDZjtRQUNEO1FBRUEsSUFBSUM7UUFDSixJQUFJLElBQUksQ0FBQ2hELE1BQU0sQ0FBQ2lELGdCQUFnQixFQUFFO1lBQ2pDLE1BQU0sQ0FBQyxnQkFBZ0JDLElBQUksQ0FBQyxDQUFDQztnQkFDNUJILFNBQVNHO1lBQ1Y7UUFDRDtRQUVBLGdCQUFnQjtRQUNoQjtZQUNDLE1BQU1DLFlBQVksQ0FBQzdFO2dCQUNsQixPQUFRQSxJQUFJaUUsSUFBSTtvQkFDZixLQUFLO3dCQUFjLE9BQU8sSUFBSSxDQUFDWiwwQkFBMEIsQ0FBQ3lCLE9BQU87b0JBQ2pFLEtBQUs7d0JBQWdCLE9BQU8sSUFBSSxDQUFDeEIsNEJBQTRCLENBQUN3QixPQUFPO29CQUNyRSxLQUFLO3dCQUFlLE9BQU8sSUFBSSxDQUFDdkIsMkJBQTJCLENBQUN1QixPQUFPO29CQUNuRSxLQUFLO3dCQUFzQixPQUFPLElBQUksQ0FBQ3RCLGtDQUFrQyxDQUFDc0IsT0FBTztvQkFDakYsS0FBSzt3QkFBdUIsT0FBTyxJQUFJLENBQUNyQixtQ0FBbUMsQ0FBQ3FCLE9BQU87b0JBQ25GLEtBQUs7d0JBQXlCLE9BQU8sSUFBSSxDQUFDcEIscUNBQXFDLENBQUNvQixPQUFPO29CQUN2RixLQUFLO3dCQUEyQixPQUFPLElBQUksQ0FBQ25CLHVDQUF1QyxDQUFDbUIsT0FBTztvQkFDM0YsS0FBSzt3QkFBUyxPQUFPLElBQUksQ0FBQ2xCLHFCQUFxQixDQUFDa0IsT0FBTztvQkFDdkQsS0FBSzt3QkFBb0IsT0FBTyxJQUFJLENBQUNqQixnQ0FBZ0MsQ0FBQ2lCLE9BQU8sQ0FBQzlFO29CQUM5RTt3QkFBUyxNQUFNLElBQUkrRSxNQUFNLENBQUMsc0JBQXNCLEVBQUUvRSxJQUFJaUUsSUFBSSxDQUFDLFdBQVcsQ0FBQztnQkFDeEU7WUFDRDtZQUVBLElBQUksQ0FBQ2xELGlCQUFpQixHQUFHLElBQUluRSxLQUFLb0ksTUFBTSxDQUFDN0YsTUFBTThGLE1BQU0sRUFBRSxDQUFDakY7Z0JBQ3ZELElBQUl5RSxVQUFVLE1BQU07b0JBQ25CLE9BQU9BLE9BQU9TLFNBQVMsQ0FBQzt3QkFBRWpCLE1BQU0sb0JBQW9CakUsSUFBSWlFLElBQUk7b0JBQUMsR0FBRyxJQUFNWSxVQUFVN0U7Z0JBQ2pGLE9BQU87b0JBQ04sT0FBTzZFLFVBQVU3RTtnQkFDbEI7WUFDRCxHQUFHO2dCQUNGLEdBQUdaLGtCQUFrQixJQUFJLENBQUNxQyxNQUFNLEVBQUV0QyxNQUFNOEYsTUFBTSxDQUFDO2dCQUMvQ0UsU0FBUztZQUNWO1lBRUEsTUFBTXJFLFNBQVMsSUFBSSxDQUFDQSxNQUFNLENBQUNzRSxlQUFlLENBQUM7WUFFM0MsSUFBSSxDQUFDckUsaUJBQWlCLENBQ3BCc0UsRUFBRSxDQUFDLFVBQVUsQ0FBQ3JGLE1BQVFjLE9BQU93RSxLQUFLLENBQUMsQ0FBQyxVQUFVLEVBQUV0RixJQUFJWSxFQUFFLEVBQUUsR0FDeER5RSxFQUFFLENBQUMsYUFBYSxDQUFDckYsS0FBS3VGLFNBQVd6RSxPQUFPd0UsS0FBSyxDQUFDLENBQUMsVUFBVSxFQUFFQyxPQUFPLEtBQUssRUFBRXZGLElBQUlZLEVBQUUsRUFBRSxHQUNqRnlFLEVBQUUsQ0FBQyxVQUFVLENBQUNyRixLQUFLd0Y7Z0JBQ25CMUUsT0FBTzJFLEtBQUssQ0FBQyxDQUFDLE9BQU8sRUFBRUQsSUFBSXZCLElBQUksQ0FBQyxFQUFFLEVBQUV1QixJQUFJdEIsT0FBTyxDQUFDLEtBQUssRUFBRWxFLEtBQUtZLE1BQU0sS0FBSyxFQUFFO29CQUFFWixLQUFLb0UsVUFBVXBFO29CQUFNK0QsR0FBR0QsWUFBWTBCO2dCQUFLO2dCQUNwSCxJQUFJZixVQUFVLE1BQU07b0JBQ25CQSxPQUFPaUIsY0FBYyxDQUFDLENBQUMsZUFBZSxFQUFFMUYsS0FBS2lFLFFBQVEsSUFBSSxFQUFFLEVBQUV1QixJQUFJdkIsSUFBSSxDQUFDLEVBQUUsRUFBRXVCLElBQUl0QixPQUFPLEVBQUUsRUFBRTt3QkFDeEZ5QixPQUFPO3dCQUNQQyxPQUFPOzRCQUFFNUY7NEJBQUt3Rjt3QkFBSTtvQkFDbkI7Z0JBQ0Q7WUFDRCxHQUNDSCxFQUFFLENBQUMsU0FBUyxDQUFDRyxNQUFlMUUsT0FBTzJFLEtBQUssQ0FBQyxDQUFDLE1BQU0sRUFBRUQsSUFBSXZCLElBQUksQ0FBQyxFQUFFLEVBQUV1QixJQUFJdEIsT0FBTyxFQUFFLEVBQUU7b0JBQUVILEdBQUdELFlBQVkwQjtnQkFBSyxJQUNwR0gsRUFBRSxDQUFDLFdBQVcsQ0FBQ1EsUUFBVS9FLE9BQU9nRixJQUFJLENBQUMsQ0FBQyxXQUFXLEVBQUVELE9BQU87UUFDN0Q7UUFDQSxZQUFZO1FBRVosWUFBWTtRQUNaO1lBQ0MsTUFBTWhCLFlBQVksQ0FBQzdFO2dCQUNsQixPQUFRQSxJQUFJaUUsSUFBSTtvQkFDZixLQUFLO3dCQUFvQixPQUFPLElBQUksQ0FBQ2hDLGdDQUFnQyxDQUFDNkMsT0FBTyxDQUFDOUU7b0JBQzlFLEtBQUs7d0JBQXNCLE9BQU8sSUFBSSxDQUFDa0Msa0NBQWtDLENBQUM0QyxPQUFPLENBQUM5RTtvQkFDbEYsS0FBSzt3QkFBZSxPQUFPLElBQUksQ0FBQ21DLDJCQUEyQixDQUFDMkMsT0FBTyxDQUFDOUU7b0JBQ3BFLEtBQUs7d0JBQWUsT0FBTyxJQUFJLENBQUNvQywyQkFBMkIsQ0FBQzBDLE9BQU8sQ0FBQzlFO29CQUNwRSxLQUFLO3dCQUFtQixPQUFPLElBQUksQ0FBQ3FDLCtCQUErQixDQUFDeUMsT0FBTyxDQUFDOUU7b0JBQzVFLEtBQUs7d0JBQW1CLE9BQU8sSUFBSSxDQUFDc0MsK0JBQStCLENBQUN3QyxPQUFPLENBQUM5RTtvQkFDNUUsS0FBSzt3QkFBZ0IsT0FBTyxJQUFJLENBQUN1Qyw0QkFBNEIsQ0FBQ3VDLE9BQU8sQ0FBQzlFO29CQUN0RSxLQUFLO3dCQUFrQixPQUFPLElBQUksQ0FBQ3dDLDhCQUE4QixDQUFDc0MsT0FBTyxDQUFDOUU7b0JBQzFFLEtBQUs7d0JBQW1CLE9BQU8sSUFBSSxDQUFDeUMsK0JBQStCLENBQUNxQyxPQUFPLENBQUM5RTtvQkFDNUUsS0FBSzt3QkFBa0IsT0FBTyxJQUFJLENBQUMwQyw4QkFBOEIsQ0FBQ29DLE9BQU8sQ0FBQzlFO29CQUMxRSxLQUFLO3dCQUFtQixPQUFPLElBQUksQ0FBQzJDLCtCQUErQixDQUFDbUMsT0FBTyxDQUFDOUU7b0JBQzVFLEtBQUs7d0JBQXVCLE9BQU8sSUFBSSxDQUFDMkMsK0JBQStCLENBQUNvRCxTQUFTLENBQUMvRjtvQkFDbEYsS0FBSzt3QkFBZ0IsT0FBTyxJQUFJLENBQUM0Qyw0QkFBNEIsQ0FBQ2tDLE9BQU8sQ0FBQzlFO29CQUN0RSxLQUFLO3dCQUFrQixPQUFPLElBQUksQ0FBQzZDLDhCQUE4QixDQUFDaUMsT0FBTyxDQUFDOUU7b0JBQzFFLEtBQUs7d0JBQXNCLE9BQU8sSUFBSSxDQUFDNkMsOEJBQThCLENBQUNrRCxTQUFTLENBQUMvRjtvQkFDaEYsS0FBSzt3QkFBbUIsT0FBTyxJQUFJLENBQUM4QywrQkFBK0IsQ0FBQ2dDLE9BQU8sQ0FBQzlFO29CQUM1RSxLQUFLO3dCQUFzQixPQUFPLElBQUksQ0FBQytDLGtDQUFrQyxDQUFDK0IsT0FBTyxDQUFDOUU7b0JBQ2xGLEtBQUs7d0JBQWtCLE9BQU8sSUFBSSxDQUFDZ0QsOEJBQThCLENBQUM4QixPQUFPLENBQUM5RTtvQkFDMUUsS0FBSzt3QkFBaUIsT0FBTyxJQUFJLENBQUNpRCw2QkFBNkIsQ0FBQzZCLE9BQU8sQ0FBQzlFO29CQUN4RTt3QkFBUyxNQUFNLElBQUkrRSxNQUFNLENBQUMsc0JBQXNCLEVBQUUvRSxJQUFJaUUsSUFBSSxDQUFDLE9BQU8sQ0FBQztnQkFDcEU7WUFDRDtZQUVBLElBQUksQ0FBQ2pELGFBQWEsR0FBRyxJQUFJcEUsS0FBS29JLE1BQU0sQ0FBQzdGLE1BQU02RyxFQUFFLEVBQUUsQ0FBQ2hHO2dCQUMvQyxJQUFJeUUsVUFBVSxNQUFNO29CQUNuQixPQUFPQSxPQUFPUyxTQUFTLENBQUM7d0JBQUVqQixNQUFNLGdCQUFnQmpFLElBQUlpRSxJQUFJO29CQUFDLEdBQUcsSUFBTVksVUFBVTdFO2dCQUM3RSxPQUFPO29CQUNOLE9BQU82RSxVQUFVN0U7Z0JBQ2xCO1lBQ0QsR0FBRztnQkFDRixHQUFHWixrQkFBa0IsSUFBSSxDQUFDcUMsTUFBTSxFQUFFdEMsTUFBTTZHLEVBQUUsQ0FBQztnQkFDM0NiLFNBQVM7WUFDVjtZQUVBLE1BQU1yRSxTQUFTLElBQUksQ0FBQ0EsTUFBTSxDQUFDc0UsZUFBZSxDQUFDO1lBRTNDLElBQUksQ0FBQ3BFLGFBQWEsQ0FDaEJxRSxFQUFFLENBQUMsVUFBVSxDQUFDckYsTUFBUWMsT0FBT3dFLEtBQUssQ0FBQyxDQUFDLFVBQVUsRUFBRXRGLElBQUlZLEVBQUUsRUFBRSxHQUN4RHlFLEVBQUUsQ0FBQyxhQUFhLENBQUNyRixLQUFLdUYsU0FBV3pFLE9BQU93RSxLQUFLLENBQUMsQ0FBQyxVQUFVLEVBQUVDLE9BQU8sS0FBSyxFQUFFdkYsSUFBSVksRUFBRSxFQUFFLEdBQ2pGeUUsRUFBRSxDQUFDLFVBQVUsQ0FBQ3JGLEtBQUt3RjtnQkFDbkIxRSxPQUFPMkUsS0FBSyxDQUFDLENBQUMsT0FBTyxFQUFFRCxJQUFJdkIsSUFBSSxDQUFDLEVBQUUsRUFBRXVCLElBQUl0QixPQUFPLENBQUMsS0FBSyxFQUFFbEUsS0FBS1ksTUFBTSxLQUFLLEVBQUU7b0JBQUVaLEtBQUtvRSxVQUFVcEU7b0JBQU0rRCxHQUFHRCxZQUFZMEI7Z0JBQUs7Z0JBQ3BILElBQUlmLFVBQVUsTUFBTTtvQkFDbkJBLE9BQU9pQixjQUFjLENBQUMsQ0FBQyxXQUFXLEVBQUUxRixLQUFLaUUsUUFBUSxJQUFJLEVBQUUsRUFBRXVCLElBQUl2QixJQUFJLENBQUMsRUFBRSxFQUFFdUIsSUFBSXRCLE9BQU8sRUFBRSxFQUFFO3dCQUNwRnlCLE9BQU87d0JBQ1BDLE9BQU87NEJBQUU1Rjs0QkFBS3dGO3dCQUFJO29CQUNuQjtnQkFDRDtZQUNELEdBQ0NILEVBQUUsQ0FBQyxTQUFTLENBQUNHLE1BQWUxRSxPQUFPMkUsS0FBSyxDQUFDLENBQUMsTUFBTSxFQUFFRCxJQUFJdkIsSUFBSSxDQUFDLEVBQUUsRUFBRXVCLElBQUl0QixPQUFPLEVBQUUsRUFBRTtvQkFBRUgsR0FBR0QsWUFBWTBCO2dCQUFLLElBQ3BHSCxFQUFFLENBQUMsV0FBVyxDQUFDUSxRQUFVL0UsT0FBT2dGLElBQUksQ0FBQyxDQUFDLFdBQVcsRUFBRUQsT0FBTztRQUM3RDtRQUNBLFlBQVk7UUFFWixpQkFBaUI7UUFDakI7WUFDQyxJQUFJLENBQUM1RSxrQkFBa0IsR0FBRyxJQUFJckUsS0FBS29JLE1BQU0sQ0FBQzdGLE1BQU04RyxPQUFPLEVBQUUsQ0FBQ2pHO2dCQUN6RCxJQUFJeUUsVUFBVSxNQUFNO29CQUNuQixPQUFPQSxPQUFPUyxTQUFTLENBQUM7d0JBQUVqQixNQUFNO29CQUFpQixHQUFHLElBQU0sSUFBSSxDQUFDbEMsdUJBQXVCLENBQUMrQyxPQUFPLENBQUM5RTtnQkFDaEcsT0FBTztvQkFDTixPQUFPLElBQUksQ0FBQytCLHVCQUF1QixDQUFDK0MsT0FBTyxDQUFDOUU7Z0JBQzdDO1lBQ0QsR0FBRztnQkFDRixHQUFHWixrQkFBa0IsSUFBSSxDQUFDcUMsTUFBTSxFQUFFdEMsTUFBTThHLE9BQU8sQ0FBQztnQkFDaERkLFNBQVM7Z0JBQ1RlLGFBQWEsSUFBSSxDQUFDekUsTUFBTSxDQUFDMEUscUJBQXFCLElBQUk7Z0JBQ2xEQyxTQUFTO29CQUNSQyxLQUFLLElBQUksQ0FBQzVFLE1BQU0sQ0FBQzZFLGdCQUFnQixJQUFJO29CQUNyQ0MsVUFBVTtnQkFDWDtnQkFDQUMsVUFBVTtvQkFDVEMsaUJBQWlCcEg7Z0JBQ2xCO1lBQ0Q7WUFFQSxNQUFNeUIsU0FBUyxJQUFJLENBQUNBLE1BQU0sQ0FBQ3NFLGVBQWUsQ0FBQztZQUUzQyxJQUFJLENBQUNuRSxrQkFBa0IsQ0FDckJvRSxFQUFFLENBQUMsVUFBVSxDQUFDckYsTUFBUWMsT0FBT3dFLEtBQUssQ0FBQyxDQUFDLE9BQU8sRUFBRXZGLFdBQVdDLEtBQUssTUFBTSxJQUFJLEVBQUVBLElBQUl3RSxJQUFJLENBQUNrQyxFQUFFLEVBQUUsR0FDdEZyQixFQUFFLENBQUMsYUFBYSxDQUFDckYsS0FBS3VGLFNBQVd6RSxPQUFPd0UsS0FBSyxDQUFDLENBQUMsVUFBVSxFQUFFQyxPQUFPLEVBQUUsRUFBRXhGLFdBQVdDLEtBQUssTUFBTSxJQUFJLEVBQUVBLElBQUl3RSxJQUFJLENBQUNrQyxFQUFFLEVBQUUsR0FDL0dyQixFQUFFLENBQUMsVUFBVSxDQUFDckYsS0FBS3dGO2dCQUNuQjFFLE9BQU8yRSxLQUFLLENBQUMsQ0FBQyxPQUFPLEVBQUVELElBQUl2QixJQUFJLENBQUMsRUFBRSxFQUFFdUIsSUFBSXRCLE9BQU8sQ0FBQyxFQUFFLEVBQUVuRSxXQUFXQyxLQUFLLElBQUksRUFBRUEsTUFBTUEsSUFBSXdFLElBQUksQ0FBQ2tDLEVBQUUsR0FBRyxLQUFLO2dCQUNuRyxJQUFJakMsVUFBVSxNQUFNO29CQUNuQkEsT0FBT2lCLGNBQWMsQ0FBQyxDQUFDLGdCQUFnQixFQUFFRixJQUFJdkIsSUFBSSxDQUFDLEVBQUUsRUFBRXVCLElBQUl0QixPQUFPLEVBQUUsRUFBRTt3QkFDcEV5QixPQUFPO3dCQUNQQyxPQUFPOzRCQUFFNUY7NEJBQUt3Rjt3QkFBSTtvQkFDbkI7Z0JBQ0Q7WUFDRCxHQUNDSCxFQUFFLENBQUMsU0FBUyxDQUFDRyxNQUFlMUUsT0FBTzJFLEtBQUssQ0FBQyxDQUFDLE1BQU0sRUFBRUQsSUFBSXZCLElBQUksQ0FBQyxFQUFFLEVBQUV1QixJQUFJdEIsT0FBTyxFQUFFLEVBQUU7b0JBQUVILEdBQUdELFlBQVkwQjtnQkFBSyxJQUNwR0gsRUFBRSxDQUFDLFdBQVcsQ0FBQ1EsUUFBVS9FLE9BQU9nRixJQUFJLENBQUMsQ0FBQyxXQUFXLEVBQUVELE9BQU87UUFDN0Q7UUFDQSxZQUFZO1FBRVosZUFBZTtRQUNmO1lBQ0MsSUFBSSxDQUFDM0UsZ0JBQWdCLEdBQUcsSUFBSXRFLEtBQUtvSSxNQUFNLENBQUM3RixNQUFNd0gsS0FBSyxFQUFFLENBQUMzRztnQkFDckQsSUFBSXlFLFVBQVUsTUFBTTtvQkFDbkIsT0FBT0EsT0FBT1MsU0FBUyxDQUFDO3dCQUFFakIsTUFBTTtvQkFBZSxHQUFHLElBQU0sSUFBSSxDQUFDakMscUJBQXFCLENBQUM4QyxPQUFPLENBQUM5RTtnQkFDNUYsT0FBTztvQkFDTixPQUFPLElBQUksQ0FBQ2dDLHFCQUFxQixDQUFDOEMsT0FBTyxDQUFDOUU7Z0JBQzNDO1lBQ0QsR0FBRztnQkFDRixHQUFHWixrQkFBa0IsSUFBSSxDQUFDcUMsTUFBTSxFQUFFdEMsTUFBTXdILEtBQUssQ0FBQztnQkFDOUN4QixTQUFTO2dCQUNUZSxhQUFhLElBQUksQ0FBQ3pFLE1BQU0sQ0FBQ21GLG1CQUFtQixJQUFJO2dCQUNoRFIsU0FBUztvQkFDUkMsS0FBSyxJQUFJLENBQUM1RSxNQUFNLENBQUNvRixjQUFjLElBQUk7b0JBQ25DTixVQUFVO2dCQUNYO2dCQUNBQyxVQUFVO29CQUNUQyxpQkFBaUJwSDtnQkFDbEI7WUFDRDtZQUVBLE1BQU15QixTQUFTLElBQUksQ0FBQ0EsTUFBTSxDQUFDc0UsZUFBZSxDQUFDO1lBRTNDLElBQUksQ0FBQ2xFLGdCQUFnQixDQUNuQm1FLEVBQUUsQ0FBQyxVQUFVLENBQUNyRixNQUFRYyxPQUFPd0UsS0FBSyxDQUFDLENBQUMsT0FBTyxFQUFFdkYsV0FBV0MsS0FBSyxPQUFPLEdBQ3BFcUYsRUFBRSxDQUFDLGFBQWEsQ0FBQ3JGLEtBQUt1RixTQUFXekUsT0FBT3dFLEtBQUssQ0FBQyxDQUFDLFVBQVUsRUFBRUMsT0FBTyxFQUFFLEVBQUV4RixXQUFXQyxLQUFLLE9BQU8sR0FDN0ZxRixFQUFFLENBQUMsVUFBVSxDQUFDckYsS0FBS3dGO2dCQUNuQjFFLE9BQU8yRSxLQUFLLENBQUMsQ0FBQyxPQUFPLEVBQUVELElBQUl2QixJQUFJLENBQUMsRUFBRSxFQUFFdUIsSUFBSXRCLE9BQU8sQ0FBQyxFQUFFLEVBQUVuRSxXQUFXQyxLQUFLLFVBQVUsRUFBRUEsTUFBT0EsSUFBSXdFLElBQUksQ0FBQ3NDLFFBQVEsR0FBRzlHLElBQUl3RSxJQUFJLENBQUNzQyxRQUFRLENBQUNsRyxFQUFFLEdBQUcsU0FBVSxLQUFLLEVBQUU7b0JBQUVaLEtBQUtvRSxVQUFVcEU7b0JBQU0rRCxHQUFHRCxZQUFZMEI7Z0JBQUs7Z0JBQzlMLElBQUlmLFVBQVUsTUFBTTtvQkFDbkJBLE9BQU9pQixjQUFjLENBQUMsQ0FBQyxjQUFjLEVBQUVGLElBQUl2QixJQUFJLENBQUMsRUFBRSxFQUFFdUIsSUFBSXRCLE9BQU8sRUFBRSxFQUFFO3dCQUNsRXlCLE9BQU87d0JBQ1BDLE9BQU87NEJBQUU1Rjs0QkFBS3dGO3dCQUFJO29CQUNuQjtnQkFDRDtZQUNELEdBQ0NILEVBQUUsQ0FBQyxTQUFTLENBQUNHLE1BQWUxRSxPQUFPMkUsS0FBSyxDQUFDLENBQUMsTUFBTSxFQUFFRCxJQUFJdkIsSUFBSSxDQUFDLEVBQUUsRUFBRXVCLElBQUl0QixPQUFPLEVBQUUsRUFBRTtvQkFBRUgsR0FBR0QsWUFBWTBCO2dCQUFLLElBQ3BHSCxFQUFFLENBQUMsV0FBVyxDQUFDUSxRQUFVL0UsT0FBT2dGLElBQUksQ0FBQyxDQUFDLFdBQVcsRUFBRUQsT0FBTztRQUM3RDtRQUNBLFlBQVk7UUFFWiw4QkFBOEI7UUFDOUI7WUFDQyxJQUFJLENBQUMxRSw2QkFBNkIsR0FBRyxJQUFJdkUsS0FBS29JLE1BQU0sQ0FBQzdGLE1BQU00SCxvQkFBb0IsRUFBRSxDQUFDL0c7Z0JBQ2pGLElBQUl5RSxVQUFVLE1BQU07b0JBQ25CLE9BQU9BLE9BQU9TLFNBQVMsQ0FBQzt3QkFBRWpCLE1BQU07b0JBQTRCLEdBQUcsSUFBTSxJQUFJLENBQUN0QyxrQ0FBa0MsQ0FBQ21ELE9BQU8sQ0FBQzlFO2dCQUN0SCxPQUFPO29CQUNOLE9BQU8sSUFBSSxDQUFDMkIsa0NBQWtDLENBQUNtRCxPQUFPLENBQUM5RTtnQkFDeEQ7WUFDRCxHQUFHO2dCQUNGLEdBQUdaLGtCQUFrQixJQUFJLENBQUNxQyxNQUFNLEVBQUV0QyxNQUFNNEgsb0JBQW9CLENBQUM7Z0JBQzdENUIsU0FBUztnQkFDVGUsYUFBYTtnQkFDYkUsU0FBUztvQkFDUkMsS0FBSztvQkFDTEUsVUFBVTtnQkFDWDtnQkFDQUMsVUFBVTtvQkFDVEMsaUJBQWlCcEg7Z0JBQ2xCO1lBQ0Q7WUFFQSxNQUFNeUIsU0FBUyxJQUFJLENBQUNBLE1BQU0sQ0FBQ3NFLGVBQWUsQ0FBQztZQUUzQyxJQUFJLENBQUNqRSw2QkFBNkIsQ0FDaENrRSxFQUFFLENBQUMsVUFBVSxDQUFDckYsTUFBUWMsT0FBT3dFLEtBQUssQ0FBQyxDQUFDLE9BQU8sRUFBRXZGLFdBQVdDLEtBQUssTUFBTSxJQUFJLEVBQUVBLElBQUl3RSxJQUFJLENBQUNrQyxFQUFFLEVBQUUsR0FDdEZyQixFQUFFLENBQUMsYUFBYSxDQUFDckYsS0FBS3VGLFNBQVd6RSxPQUFPd0UsS0FBSyxDQUFDLENBQUMsVUFBVSxFQUFFQyxPQUFPLEVBQUUsRUFBRXhGLFdBQVdDLEtBQUssTUFBTSxJQUFJLEVBQUVBLElBQUl3RSxJQUFJLENBQUNrQyxFQUFFLEVBQUUsR0FDL0dyQixFQUFFLENBQUMsVUFBVSxDQUFDckYsS0FBS3dGO2dCQUNuQjFFLE9BQU8yRSxLQUFLLENBQUMsQ0FBQyxPQUFPLEVBQUVELElBQUl2QixJQUFJLENBQUMsRUFBRSxFQUFFdUIsSUFBSXRCLE9BQU8sQ0FBQyxFQUFFLEVBQUVuRSxXQUFXQyxLQUFLLElBQUksRUFBRUEsTUFBTUEsSUFBSXdFLElBQUksQ0FBQ2tDLEVBQUUsR0FBRyxLQUFLO2dCQUNuRyxJQUFJakMsVUFBVSxNQUFNO29CQUNuQkEsT0FBT2lCLGNBQWMsQ0FBQyxDQUFDLDJCQUEyQixFQUFFRixJQUFJdkIsSUFBSSxDQUFDLEVBQUUsRUFBRXVCLElBQUl0QixPQUFPLEVBQUUsRUFBRTt3QkFDL0V5QixPQUFPO3dCQUNQQyxPQUFPOzRCQUFFNUY7NEJBQUt3Rjt3QkFBSTtvQkFDbkI7Z0JBQ0Q7WUFDRCxHQUNDSCxFQUFFLENBQUMsU0FBUyxDQUFDRyxNQUFlMUUsT0FBTzJFLEtBQUssQ0FBQyxDQUFDLE1BQU0sRUFBRUQsSUFBSXZCLElBQUksQ0FBQyxFQUFFLEVBQUV1QixJQUFJdEIsT0FBTyxFQUFFLEVBQUU7b0JBQUVILEdBQUdELFlBQVkwQjtnQkFBSyxJQUNwR0gsRUFBRSxDQUFDLFdBQVcsQ0FBQ1EsUUFBVS9FLE9BQU9nRixJQUFJLENBQUMsQ0FBQyxXQUFXLEVBQUVELE9BQU87UUFDN0Q7UUFDQSxZQUFZO1FBRVosZ0NBQWdDO1FBQ2hDO1lBQ0MsSUFBSSxDQUFDekUsK0JBQStCLEdBQUcsSUFBSXhFLEtBQUtvSSxNQUFNLENBQUM3RixNQUFNNkgsc0JBQXNCLEVBQUUsQ0FBQ2hIO2dCQUNyRixJQUFJeUUsVUFBVSxNQUFNO29CQUNuQixPQUFPQSxPQUFPUyxTQUFTLENBQUM7d0JBQUVqQixNQUFNO29CQUE4QixHQUFHLElBQU0sSUFBSSxDQUFDckMsb0NBQW9DLENBQUNrRCxPQUFPLENBQUM5RTtnQkFDMUgsT0FBTztvQkFDTixPQUFPLElBQUksQ0FBQzRCLG9DQUFvQyxDQUFDa0QsT0FBTyxDQUFDOUU7Z0JBQzFEO1lBQ0QsR0FBRztnQkFDRixHQUFHWixrQkFBa0IsSUFBSSxDQUFDcUMsTUFBTSxFQUFFdEMsTUFBTTZILHNCQUFzQixDQUFDO2dCQUMvRDdCLFNBQVM7Z0JBQ1RlLGFBQWE7Z0JBQ2JFLFNBQVM7b0JBQ1JDLEtBQUs7b0JBQ0xFLFVBQVU7Z0JBQ1g7Z0JBQ0FDLFVBQVU7b0JBQ1RDLGlCQUFpQnBIO2dCQUNsQjtZQUNEO1lBRUEsTUFBTXlCLFNBQVMsSUFBSSxDQUFDQSxNQUFNLENBQUNzRSxlQUFlLENBQUM7WUFFM0MsSUFBSSxDQUFDaEUsK0JBQStCLENBQ2xDaUUsRUFBRSxDQUFDLFVBQVUsQ0FBQ3JGLE1BQVFjLE9BQU93RSxLQUFLLENBQUMsQ0FBQyxPQUFPLEVBQUV2RixXQUFXQyxLQUFLLE1BQU0sSUFBSSxFQUFFQSxJQUFJd0UsSUFBSSxDQUFDa0MsRUFBRSxFQUFFLEdBQ3RGckIsRUFBRSxDQUFDLGFBQWEsQ0FBQ3JGLEtBQUt1RixTQUFXekUsT0FBT3dFLEtBQUssQ0FBQyxDQUFDLFVBQVUsRUFBRUMsT0FBTyxFQUFFLEVBQUV4RixXQUFXQyxLQUFLLE1BQU0sSUFBSSxFQUFFQSxJQUFJd0UsSUFBSSxDQUFDa0MsRUFBRSxFQUFFLEdBQy9HckIsRUFBRSxDQUFDLFVBQVUsQ0FBQ3JGLEtBQUt3RjtnQkFDbkIxRSxPQUFPMkUsS0FBSyxDQUFDLENBQUMsT0FBTyxFQUFFRCxJQUFJdkIsSUFBSSxDQUFDLEVBQUUsRUFBRXVCLElBQUl0QixPQUFPLENBQUMsRUFBRSxFQUFFbkUsV0FBV0MsS0FBSyxJQUFJLEVBQUVBLE1BQU1BLElBQUl3RSxJQUFJLENBQUNrQyxFQUFFLEdBQUcsS0FBSztnQkFDbkcsSUFBSWpDLFVBQVUsTUFBTTtvQkFDbkJBLE9BQU9pQixjQUFjLENBQUMsQ0FBQyw2QkFBNkIsRUFBRUYsSUFBSXZCLElBQUksQ0FBQyxFQUFFLEVBQUV1QixJQUFJdEIsT0FBTyxFQUFFLEVBQUU7d0JBQ2pGeUIsT0FBTzt3QkFDUEMsT0FBTzs0QkFBRTVGOzRCQUFLd0Y7d0JBQUk7b0JBQ25CO2dCQUNEO1lBQ0QsR0FDQ0gsRUFBRSxDQUFDLFNBQVMsQ0FBQ0csTUFBZTFFLE9BQU8yRSxLQUFLLENBQUMsQ0FBQyxNQUFNLEVBQUVELElBQUl2QixJQUFJLENBQUMsRUFBRSxFQUFFdUIsSUFBSXRCLE9BQU8sRUFBRSxFQUFFO29CQUFFSCxHQUFHRCxZQUFZMEI7Z0JBQUssSUFDcEdILEVBQUUsQ0FBQyxXQUFXLENBQUNRLFFBQVUvRSxPQUFPZ0YsSUFBSSxDQUFDLENBQUMsV0FBVyxFQUFFRCxPQUFPO1FBQzdEO1FBQ0EsWUFBWTtRQUVaLHNCQUFzQjtRQUN0QjtZQUNDLE1BQU1oQixZQUFZLENBQUM3RTtnQkFDbEIsT0FBUUEsSUFBSWlFLElBQUk7b0JBQ2YsS0FBSzt3QkFBVSxPQUFPLElBQUksQ0FBQ2IsNEJBQTRCLENBQUM2RCxhQUFhLENBQUNqSDtvQkFDdEUsS0FBSzt3QkFBWSxPQUFPLElBQUksQ0FBQ29ELDRCQUE0QixDQUFDOEQsZUFBZSxDQUFDbEg7b0JBQzFFLEtBQUs7d0JBQVMsT0FBTyxJQUFJLENBQUNvRCw0QkFBNEIsQ0FBQytELFlBQVksQ0FBQ25IO29CQUNwRSxLQUFLO3dCQUFXLE9BQU8sSUFBSSxDQUFDb0QsNEJBQTRCLENBQUNnRSxjQUFjLENBQUNwSDtvQkFDeEU7d0JBQVMsTUFBTSxJQUFJK0UsTUFBTSxDQUFDLHNCQUFzQixFQUFFL0UsSUFBSWlFLElBQUksQ0FBQyxpQkFBaUIsQ0FBQztnQkFDOUU7WUFDRDtZQUVBLElBQUksQ0FBQzVDLHVCQUF1QixHQUFHLElBQUl6RSxLQUFLb0ksTUFBTSxDQUFDN0YsTUFBTWtJLFlBQVksRUFBRSxDQUFDckg7Z0JBQ25FLElBQUl5RSxVQUFVLE1BQU07b0JBQ25CLE9BQU9BLE9BQU9TLFNBQVMsQ0FBQzt3QkFBRWpCLE1BQU0sMEJBQTBCakUsSUFBSWlFLElBQUk7b0JBQUMsR0FBRyxJQUFNWSxVQUFVN0U7Z0JBQ3ZGLE9BQU87b0JBQ04sT0FBTzZFLFVBQVU3RTtnQkFDbEI7WUFDRCxHQUFHO2dCQUNGLEdBQUdaLGtCQUFrQixJQUFJLENBQUNxQyxNQUFNLEVBQUV0QyxNQUFNa0ksWUFBWSxDQUFDO2dCQUNyRGxDLFNBQVM7Z0JBQ1RlLGFBQWEsSUFBSSxDQUFDekUsTUFBTSxDQUFDNkYsMEJBQTBCLElBQUk7Z0JBQ3ZEbEIsU0FBUztvQkFDUkMsS0FBSyxJQUFJLENBQUM1RSxNQUFNLENBQUM4RixxQkFBcUIsSUFBSTtvQkFDMUNoQixVQUFVO2dCQUNYO1lBQ0Q7WUFFQSxNQUFNekYsU0FBUyxJQUFJLENBQUNBLE1BQU0sQ0FBQ3NFLGVBQWUsQ0FBQztZQUUzQyxJQUFJLENBQUMvRCx1QkFBdUIsQ0FDMUJnRSxFQUFFLENBQUMsVUFBVSxDQUFDckYsTUFBUWMsT0FBT3dFLEtBQUssQ0FBQyxDQUFDLFVBQVUsRUFBRXRGLElBQUlZLEVBQUUsRUFBRSxHQUN4RHlFLEVBQUUsQ0FBQyxhQUFhLENBQUNyRixLQUFLdUYsU0FBV3pFLE9BQU93RSxLQUFLLENBQUMsQ0FBQyxVQUFVLEVBQUVDLE9BQU8sS0FBSyxFQUFFdkYsSUFBSVksRUFBRSxFQUFFLEdBQ2pGeUUsRUFBRSxDQUFDLFVBQVUsQ0FBQ3JGLEtBQUt3RjtnQkFDbkIxRSxPQUFPMkUsS0FBSyxDQUFDLENBQUMsT0FBTyxFQUFFRCxJQUFJdkIsSUFBSSxDQUFDLEVBQUUsRUFBRXVCLElBQUl0QixPQUFPLENBQUMsS0FBSyxFQUFFbEUsS0FBS1ksTUFBTSxLQUFLLEVBQUU7b0JBQUVaLEtBQUtvRSxVQUFVcEU7b0JBQU0rRCxHQUFHRCxZQUFZMEI7Z0JBQUs7Z0JBQ3BILElBQUlmLFVBQVUsTUFBTTtvQkFDbkJBLE9BQU9pQixjQUFjLENBQUMsQ0FBQyxxQkFBcUIsRUFBRTFGLEtBQUtpRSxRQUFRLElBQUksRUFBRSxFQUFFdUIsSUFBSXZCLElBQUksQ0FBQyxFQUFFLEVBQUV1QixJQUFJdEIsT0FBTyxFQUFFLEVBQUU7d0JBQzlGeUIsT0FBTzt3QkFDUEMsT0FBTzs0QkFBRTVGOzRCQUFLd0Y7d0JBQUk7b0JBQ25CO2dCQUNEO1lBQ0QsR0FDQ0gsRUFBRSxDQUFDLFNBQVMsQ0FBQ0csTUFBZTFFLE9BQU8yRSxLQUFLLENBQUMsQ0FBQyxNQUFNLEVBQUVELElBQUl2QixJQUFJLENBQUMsRUFBRSxFQUFFdUIsSUFBSXRCLE9BQU8sRUFBRSxFQUFFO29CQUFFSCxHQUFHRCxZQUFZMEI7Z0JBQUssSUFDcEdILEVBQUUsQ0FBQyxXQUFXLENBQUNRLFFBQVUvRSxPQUFPZ0YsSUFBSSxDQUFDLENBQUMsV0FBVyxFQUFFRCxPQUFPO1FBQzdEO1FBQ0EsWUFBWTtRQUVaLHdCQUF3QjtRQUN4QjtZQUNDLE1BQU1oQixZQUFZLENBQUM3RTtnQkFDbEIsT0FBUUEsSUFBSWlFLElBQUk7b0JBQ2YsS0FBSzt3QkFBYyxPQUFPLElBQUksQ0FBQ2YsMEJBQTBCLENBQUM0QixPQUFPLENBQUM5RTtvQkFDbEUsS0FBSzt3QkFBb0IsT0FBTyxJQUFJLENBQUNtRCxnQ0FBZ0MsQ0FBQzJCLE9BQU8sQ0FBQzlFO29CQUM5RTt3QkFBUyxNQUFNLElBQUkrRSxNQUFNLENBQUMsc0JBQXNCLEVBQUUvRSxJQUFJaUUsSUFBSSxDQUFDLGtCQUFrQixDQUFDO2dCQUMvRTtZQUNEO1lBRUEsSUFBSSxDQUFDM0Msd0JBQXdCLEdBQUcsSUFBSTFFLEtBQUtvSSxNQUFNLENBQUM3RixNQUFNcUksY0FBYyxFQUFFLENBQUN4SDtnQkFDdEUsSUFBSXlFLFVBQVUsTUFBTTtvQkFDbkIsT0FBT0EsT0FBT1MsU0FBUyxDQUFDO3dCQUFFakIsTUFBTSwyQkFBMkJqRSxJQUFJaUUsSUFBSTtvQkFBQyxHQUFHLElBQU1ZLFVBQVU3RTtnQkFDeEYsT0FBTztvQkFDTixPQUFPNkUsVUFBVTdFO2dCQUNsQjtZQUNELEdBQUc7Z0JBQ0YsR0FBR1osa0JBQWtCLElBQUksQ0FBQ3FDLE1BQU0sRUFBRXRDLE1BQU1xSSxjQUFjLENBQUM7Z0JBQ3ZEckMsU0FBUztnQkFDVGUsYUFBYTtZQUNkO1lBRUEsTUFBTXBGLFNBQVMsSUFBSSxDQUFDQSxNQUFNLENBQUNzRSxlQUFlLENBQUM7WUFFM0MsSUFBSSxDQUFDOUQsd0JBQXdCLENBQzNCK0QsRUFBRSxDQUFDLFVBQVUsQ0FBQ3JGLE1BQVFjLE9BQU93RSxLQUFLLENBQUMsQ0FBQyxVQUFVLEVBQUV0RixJQUFJWSxFQUFFLEVBQUUsR0FDeER5RSxFQUFFLENBQUMsYUFBYSxDQUFDckYsS0FBS3VGLFNBQVd6RSxPQUFPd0UsS0FBSyxDQUFDLENBQUMsVUFBVSxFQUFFQyxPQUFPLEtBQUssRUFBRXZGLElBQUlZLEVBQUUsRUFBRSxHQUNqRnlFLEVBQUUsQ0FBQyxVQUFVLENBQUNyRixLQUFLd0Y7Z0JBQ25CMUUsT0FBTzJFLEtBQUssQ0FBQyxDQUFDLE9BQU8sRUFBRUQsSUFBSXZCLElBQUksQ0FBQyxFQUFFLEVBQUV1QixJQUFJdEIsT0FBTyxDQUFDLEtBQUssRUFBRWxFLEtBQUtZLE1BQU0sS0FBSyxFQUFFO29CQUFFWixLQUFLb0UsVUFBVXBFO29CQUFNK0QsR0FBR0QsWUFBWTBCO2dCQUFLO2dCQUNwSCxJQUFJZixVQUFVLE1BQU07b0JBQ25CQSxPQUFPaUIsY0FBYyxDQUFDLENBQUMsc0JBQXNCLEVBQUUxRixLQUFLaUUsUUFBUSxJQUFJLEVBQUUsRUFBRXVCLElBQUl2QixJQUFJLENBQUMsRUFBRSxFQUFFdUIsSUFBSXRCLE9BQU8sRUFBRSxFQUFFO3dCQUMvRnlCLE9BQU87d0JBQ1BDLE9BQU87NEJBQUU1Rjs0QkFBS3dGO3dCQUFJO29CQUNuQjtnQkFDRDtZQUNELEdBQ0NILEVBQUUsQ0FBQyxTQUFTLENBQUNHLE1BQWUxRSxPQUFPMkUsS0FBSyxDQUFDLENBQUMsTUFBTSxFQUFFRCxJQUFJdkIsSUFBSSxDQUFDLEVBQUUsRUFBRXVCLElBQUl0QixPQUFPLEVBQUUsRUFBRTtvQkFBRUgsR0FBR0QsWUFBWTBCO2dCQUFLLElBQ3BHSCxFQUFFLENBQUMsV0FBVyxDQUFDUSxRQUFVL0UsT0FBT2dGLElBQUksQ0FBQyxDQUFDLFdBQVcsRUFBRUQsT0FBTztRQUM3RDtRQUNBLFlBQVk7UUFFWixpQ0FBaUM7UUFDakM7WUFDQyxJQUFJLENBQUN0RSxnQ0FBZ0MsR0FBRyxJQUFJM0UsS0FBS29JLE1BQU0sQ0FBQzdGLE1BQU1zSSx1QkFBdUIsRUFBRSxDQUFDekg7Z0JBQ3ZGLElBQUl5RSxVQUFVLE1BQU07b0JBQ25CLE9BQU9BLE9BQU9TLFNBQVMsQ0FBQzt3QkFBRWpCLE1BQU07b0JBQStCLEdBQUcsSUFBTSxJQUFJLENBQUNwQyxxQ0FBcUMsQ0FBQ2lELE9BQU8sQ0FBQzlFO2dCQUM1SCxPQUFPO29CQUNOLE9BQU8sSUFBSSxDQUFDNkIscUNBQXFDLENBQUNpRCxPQUFPLENBQUM5RTtnQkFDM0Q7WUFDRCxHQUFHO2dCQUNGLEdBQUdaLGtCQUFrQixJQUFJLENBQUNxQyxNQUFNLEVBQUV0QyxNQUFNc0ksdUJBQXVCLENBQUM7Z0JBQ2hFdEMsU0FBUztZQUNWO1FBQ0Q7UUFDQSxZQUFZO1FBRVosNkJBQTZCO1FBQzdCO1lBQ0MsSUFBSSxDQUFDM0QsNEJBQTRCLEdBQUcsSUFBSTVFLEtBQUtvSSxNQUFNLENBQUM3RixNQUFNdUksbUJBQW1CLEVBQUUsT0FBTzFIO2dCQUNyRixJQUFJeUUsVUFBVSxNQUFNO29CQUNuQixPQUFPQSxPQUFPUyxTQUFTLENBQUM7d0JBQUVqQixNQUFNO29CQUEyQixHQUFHLElBQU0sSUFBSSxDQUFDbkMsaUNBQWlDLENBQUNnRCxPQUFPLENBQUM5RTtnQkFDcEgsT0FBTztvQkFDTixPQUFPLElBQUksQ0FBQzhCLGlDQUFpQyxDQUFDZ0QsT0FBTyxDQUFDOUU7Z0JBQ3ZEO1lBQ0QsR0FBRztnQkFDRixHQUFHWixrQkFBa0IsSUFBSSxDQUFDcUMsTUFBTSxFQUFFdEMsTUFBTXVJLG1CQUFtQixDQUFDO2dCQUM1RHZDLFNBQVM7WUFDVjtRQUNEO0lBQ0EsWUFBWTtJQUNiO0lBRUEsTUFDYXdDLFFBQXVCO1FBQ25DLE1BQU1DLFFBQVFDLEdBQUcsQ0FBQztZQUNqQixJQUFJLENBQUM5RyxpQkFBaUIsQ0FBQytHLEdBQUc7WUFDMUIsSUFBSSxDQUFDOUcsYUFBYSxDQUFDOEcsR0FBRztZQUN0QixJQUFJLENBQUM3RyxrQkFBa0IsQ0FBQzZHLEdBQUc7WUFDM0IsSUFBSSxDQUFDNUcsZ0JBQWdCLENBQUM0RyxHQUFHO1lBQ3pCLElBQUksQ0FBQzNHLDZCQUE2QixDQUFDMkcsR0FBRztZQUN0QyxJQUFJLENBQUMxRywrQkFBK0IsQ0FBQzBHLEdBQUc7WUFDeEMsSUFBSSxDQUFDekcsdUJBQXVCLENBQUN5RyxHQUFHO1lBQ2hDLElBQUksQ0FBQ3hHLHdCQUF3QixDQUFDd0csR0FBRztZQUNqQyxJQUFJLENBQUN2RyxnQ0FBZ0MsQ0FBQ3VHLEdBQUc7WUFDekMsSUFBSSxDQUFDdEcsNEJBQTRCLENBQUNzRyxHQUFHO1NBQ3JDO0lBQ0Y7SUFFQSxNQUNhQyxPQUFzQjtRQUNsQyxNQUFNSCxRQUFRQyxHQUFHLENBQUM7WUFDakIsSUFBSSxDQUFDOUcsaUJBQWlCLENBQUNpSCxLQUFLO1lBQzVCLElBQUksQ0FBQ2hILGFBQWEsQ0FBQ2dILEtBQUs7WUFDeEIsSUFBSSxDQUFDL0csa0JBQWtCLENBQUMrRyxLQUFLO1lBQzdCLElBQUksQ0FBQzlHLGdCQUFnQixDQUFDOEcsS0FBSztZQUMzQixJQUFJLENBQUM3Ryw2QkFBNkIsQ0FBQzZHLEtBQUs7WUFDeEMsSUFBSSxDQUFDNUcsK0JBQStCLENBQUM0RyxLQUFLO1lBQzFDLElBQUksQ0FBQzNHLHVCQUF1QixDQUFDMkcsS0FBSztZQUNsQyxJQUFJLENBQUMxRyx3QkFBd0IsQ0FBQzBHLEtBQUs7WUFDbkMsSUFBSSxDQUFDekcsZ0NBQWdDLENBQUN5RyxLQUFLO1lBQzNDLElBQUksQ0FBQ3hHLDRCQUE0QixDQUFDd0csS0FBSztTQUN2QztJQUNGO0lBRUEsTUFDYUMsc0JBQXNCQyxNQUEyQixFQUFpQjtRQUM5RSxNQUFNLElBQUksQ0FBQ0gsSUFBSTtJQUNoQjtBQUNEOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OzsyQkE5ZWF0RyJ9