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
 */ import { URL } from "node:url";
import { Inject, Injectable } from "@nestjs/common";
import httpSignature from "@peertube/http-signature";
import * as Bull from "bullmq";
import { FederatedInstanceService } from "../../core/FederatedInstanceService.js";
import { FetchInstanceMetadataService } from "../../core/FetchInstanceMetadataService.js";
import InstanceChart from "../../core/chart/charts/instance.js";
import ApRequestChart from "../../core/chart/charts/ap-request.js";
import FederationChart from "../../core/chart/charts/federation.js";
import { getApId } from "../../core/activitypub/type.js";
import { ApDbResolverService } from "../../core/activitypub/ApDbResolverService.js";
import { StatusError } from "../../misc/status-error.js";
import { UtilityService } from "../../core/UtilityService.js";
import { ApPersonService } from "../../core/activitypub/models/ApPersonService.js";
import { JsonLdService } from "../../core/activitypub/JsonLdService.js";
import { ApInboxService } from "../../core/activitypub/ApInboxService.js";
import { bindThis } from "../../decorators.js";
import { IdentifiableError } from "../../misc/identifiable-error.js";
import { CollapsedQueue } from "../../misc/collapsed-queue.js";
import { MiMeta } from "../../models/Meta.js";
import { DI } from "../../di-symbols.js";
import { QueueLoggerService } from "../QueueLoggerService.js";
export class InboxProcessorService {
    meta;
    utilityService;
    apInboxService;
    federatedInstanceService;
    fetchInstanceMetadataService;
    jsonLdService;
    apPersonService;
    apDbResolverService;
    instanceChart;
    apRequestChart;
    federationChart;
    queueLoggerService;
    logger;
    updateInstanceQueue;
    constructor(meta, utilityService, apInboxService, federatedInstanceService, fetchInstanceMetadataService, jsonLdService, apPersonService, apDbResolverService, instanceChart, apRequestChart, federationChart, queueLoggerService){
        this.meta = meta;
        this.utilityService = utilityService;
        this.apInboxService = apInboxService;
        this.federatedInstanceService = federatedInstanceService;
        this.fetchInstanceMetadataService = fetchInstanceMetadataService;
        this.jsonLdService = jsonLdService;
        this.apPersonService = apPersonService;
        this.apDbResolverService = apDbResolverService;
        this.instanceChart = instanceChart;
        this.apRequestChart = apRequestChart;
        this.federationChart = federationChart;
        this.queueLoggerService = queueLoggerService;
        this.logger = this.queueLoggerService.logger.createSubLogger('inbox');
        this.updateInstanceQueue = new CollapsedQueue(process.env.NODE_ENV !== 'test' ? 60 * 1000 * 5 : 0, this.collapseUpdateInstanceJobs, this.performUpdateInstance);
    }
    async process(job) {
        const signature = job.data.signature; // HTTP-signature
        let activity = job.data.activity;
        //#region Log
        const info = Object.assign({}, activity);
        delete info['@context'];
        this.logger.debug(JSON.stringify(info, null, 2));
        //#endregion
        const host = this.utilityService.toPuny(new URL(signature.keyId).hostname);
        if (!this.utilityService.isFederationAllowedHost(host)) {
            return `Blocked request: ${host}`;
        }
        const keyIdLower = signature.keyId.toLowerCase();
        if (keyIdLower.startsWith('acct:')) {
            return `Old keyId is no longer supported. ${keyIdLower}`;
        }
        // HTTP-Signature keyIdを元にDBから取得
        let authUser = await this.apDbResolverService.getAuthUserFromKeyId(signature.keyId);
        // keyIdでわからなければ、activity.actorを元にDBから取得 || activity.actorを元にリモートから取得
        if (authUser == null) {
            try {
                authUser = await this.apDbResolverService.getAuthUserFromApId(getApId(activity.actor));
            } catch (err) {
                // 対象が4xxならスキップ
                if (err instanceof StatusError) {
                    if (!err.isRetryable) {
                        throw new Bull.UnrecoverableError(`skip: Ignored deleted actors on both ends ${activity.actor} - ${err.statusCode}`);
                    }
                    throw new Error(`Error in actor ${activity.actor} - ${err.statusCode}`);
                }
            }
        }
        // それでもわからなければ終了
        if (authUser == null) {
            throw new Bull.UnrecoverableError(`skip: failed to resolve user ${getApId(activity.actor)}`);
        }
        // publicKey がなくても終了
        if (authUser.key == null) {
            throw new Bull.UnrecoverableError(`skip: failed to resolve user publicKey ${getApId(activity.actor)}`);
        }
        // HTTP-Signatureの検証
        const httpSignatureValidated = httpSignature.verifySignature(signature, authUser.key.keyPem);
        // また、signatureのsignerは、activity.actorと一致する必要がある
        if (!httpSignatureValidated || authUser.user.uri !== activity.actor) {
            // 一致しなくても、でもLD-Signatureがありそうならそっちも見る
            const ldSignature = activity.signature;
            if (ldSignature) {
                if (ldSignature.type !== 'RsaSignature2017') {
                    throw new Bull.UnrecoverableError(`skip: unsupported LD-signature type ${ldSignature.type}`);
                }
                // ldSignature.creator: https://example.oom/users/user#main-key
                // みたいになっててUserを引っ張れば公開キーも入ることを期待する
                if (ldSignature.creator) {
                    const candicate = ldSignature.creator.replace(/#.*/, '');
                    await this.apPersonService.resolvePerson(candicate).catch(()=>null);
                }
                // keyIdからLD-Signatureのユーザーを取得
                authUser = await this.apDbResolverService.getAuthUserFromKeyId(ldSignature.creator);
                if (authUser == null) {
                    throw new Bull.UnrecoverableError('skip: LD-Signatureのユーザーが取得できませんでした');
                }
                if (authUser.key == null) {
                    throw new Bull.UnrecoverableError('skip: LD-SignatureのユーザーはpublicKeyを持っていませんでした');
                }
                const jsonLd = this.jsonLdService.use();
                // LD-Signature検証
                const verified = await jsonLd.verifyRsaSignature2017(activity, authUser.key.keyPem).catch(()=>false);
                if (!verified) {
                    throw new Bull.UnrecoverableError('skip: LD-Signatureの検証に失敗しました');
                }
                // アクティビティを正規化
                delete activity.signature;
                try {
                    activity = await jsonLd.compact(activity);
                } catch (e) {
                    throw new Bull.UnrecoverableError(`skip: failed to compact activity: ${e}`);
                }
                // TODO: 元のアクティビティと非互換な形に正規化される場合は転送をスキップする
                // https://github.com/mastodon/mastodon/blob/664b0ca/app/services/activitypub/process_collection_service.rb#L24-L29
                activity.signature = ldSignature;
                //#region Log
                const compactedInfo = Object.assign({}, activity);
                delete compactedInfo['@context'];
                this.logger.debug(`compacted: ${JSON.stringify(compactedInfo, null, 2)}`);
                //#endregion
                // もう一度actorチェック
                if (authUser.user.uri !== activity.actor) {
                    throw new Bull.UnrecoverableError(`skip: LD-Signature user(${authUser.user.uri}) !== activity.actor(${activity.actor})`);
                }
                const ldHost = this.utilityService.extractDbHost(authUser.user.uri);
                if (!this.utilityService.isFederationAllowedHost(ldHost)) {
                    throw new Bull.UnrecoverableError(`Blocked request: ${ldHost}`);
                }
            } else {
                throw new Bull.UnrecoverableError(`skip: http-signature verification failed and no LD-Signature. keyId=${signature.keyId}`);
            }
        }
        // activity.idがあればホストが署名者のホストであることを確認する
        if (typeof activity.id === 'string') {
            const signerHost = this.utilityService.extractDbHost(authUser.user.uri);
            const activityIdHost = this.utilityService.extractDbHost(activity.id);
            if (signerHost !== activityIdHost) {
                throw new Bull.UnrecoverableError(`skip: signerHost(${signerHost}) !== activity.id host(${activityIdHost}`);
            }
        } else {
            throw new Bull.UnrecoverableError('skip: activity id is not a string');
        }
        this.apRequestChart.inbox();
        this.federationChart.inbox(authUser.user.host);
        // Update instance stats
        process.nextTick(async ()=>{
            const i = await (this.meta.enableStatsForFederatedInstances ? this.federatedInstanceService.fetchOrRegister(authUser.user.host) : this.federatedInstanceService.fetch(authUser.user.host));
            if (i == null) return;
            this.updateInstanceQueue.enqueue(i.id, {
                latestRequestReceivedAt: new Date(),
                shouldUnsuspend: i.suspensionState === 'autoSuspendedForNotResponding'
            });
            if (this.meta.enableChartsForFederatedInstances) {
                this.instanceChart.requestReceived(i.host);
            }
            this.fetchInstanceMetadataService.fetchInstanceMetadata(i);
        });
        // アクティビティを処理
        try {
            const result = await this.apInboxService.performActivity(authUser.user, activity);
            if (result && !result.startsWith('ok')) {
                this.logger.warn(`inbox activity ignored (maybe): id=${activity.id} reason=${result}`);
                return result;
            }
        } catch (e) {
            if (e instanceof IdentifiableError) {
                if (e.id === '689ee33f-f97c-479a-ac49-1b9f8140af99') {
                    return 'blocked notes with prohibited words';
                }
                if (e.id === '85ab9bd7-3a41-4530-959d-f07073900109') {
                    return 'actor has been suspended';
                }
                if (e.id === 'd450b8a9-48e4-4dab-ae36-f4db763fda7c') {
                    return e.message;
                }
            }
            throw e;
        }
        return 'ok';
    }
    collapseUpdateInstanceJobs(oldJob, newJob) {
        const latestRequestReceivedAt = oldJob.latestRequestReceivedAt < newJob.latestRequestReceivedAt ? newJob.latestRequestReceivedAt : oldJob.latestRequestReceivedAt;
        const shouldUnsuspend = oldJob.shouldUnsuspend || newJob.shouldUnsuspend;
        return {
            latestRequestReceivedAt,
            shouldUnsuspend
        };
    }
    async performUpdateInstance(id, job) {
        await this.federatedInstanceService.update(id, {
            latestRequestReceivedAt: new Date(),
            isNotResponding: false,
            // もしサーバーが死んでるために配信が止まっていた場合には自動的に復活させてあげる
            suspensionState: job.shouldUnsuspend ? 'none' : undefined
        });
    }
    async dispose() {
        await this.updateInstanceQueue.performAllNow();
    }
    async onApplicationShutdown(signal) {
        await this.dispose();
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Bull === "undefined" || typeof Bull.Job === "undefined" ? Object : Bull.Job
    ]),
    _ts_metadata("design:returntype", Promise)
], InboxProcessorService.prototype, "process", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof UpdateInstanceJob === "undefined" ? Object : UpdateInstanceJob,
        typeof UpdateInstanceJob === "undefined" ? Object : UpdateInstanceJob
    ]),
    _ts_metadata("design:returntype", void 0)
], InboxProcessorService.prototype, "collapseUpdateInstanceJobs", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String,
        typeof UpdateInstanceJob === "undefined" ? Object : UpdateInstanceJob
    ]),
    _ts_metadata("design:returntype", Promise)
], InboxProcessorService.prototype, "performUpdateInstance", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", Promise)
], InboxProcessorService.prototype, "dispose", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String
    ]),
    _ts_metadata("design:returntype", Promise)
], InboxProcessorService.prototype, "onApplicationShutdown", null);
InboxProcessorService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.meta)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiMeta === "undefined" ? Object : MiMeta,
        typeof UtilityService === "undefined" ? Object : UtilityService,
        typeof ApInboxService === "undefined" ? Object : ApInboxService,
        typeof FederatedInstanceService === "undefined" ? Object : FederatedInstanceService,
        typeof FetchInstanceMetadataService === "undefined" ? Object : FetchInstanceMetadataService,
        typeof JsonLdService === "undefined" ? Object : JsonLdService,
        typeof ApPersonService === "undefined" ? Object : ApPersonService,
        typeof ApDbResolverService === "undefined" ? Object : ApDbResolverService,
        typeof InstanceChart === "undefined" ? Object : InstanceChart,
        typeof ApRequestChart === "undefined" ? Object : ApRequestChart,
        typeof FederationChart === "undefined" ? Object : FederationChart,
        typeof QueueLoggerService === "undefined" ? Object : QueueLoggerService
    ])
], InboxProcessorService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9xdWV1ZS9wcm9jZXNzb3JzL0luYm94UHJvY2Vzc29yU2VydmljZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgVVJMIH0gZnJvbSAnbm9kZTp1cmwnO1xuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlLCBPbkFwcGxpY2F0aW9uU2h1dGRvd24gfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgaHR0cFNpZ25hdHVyZSBmcm9tICdAcGVlcnR1YmUvaHR0cC1zaWduYXR1cmUnO1xuaW1wb3J0ICogYXMgQnVsbCBmcm9tICdidWxsbXEnO1xuaW1wb3J0IHR5cGUgTG9nZ2VyIGZyb20gJ0AvbG9nZ2VyLmpzJztcbmltcG9ydCB7IEZlZGVyYXRlZEluc3RhbmNlU2VydmljZSB9IGZyb20gJ0AvY29yZS9GZWRlcmF0ZWRJbnN0YW5jZVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgRmV0Y2hJbnN0YW5jZU1ldGFkYXRhU2VydmljZSB9IGZyb20gJ0AvY29yZS9GZXRjaEluc3RhbmNlTWV0YWRhdGFTZXJ2aWNlLmpzJztcbmltcG9ydCBJbnN0YW5jZUNoYXJ0IGZyb20gJ0AvY29yZS9jaGFydC9jaGFydHMvaW5zdGFuY2UuanMnO1xuaW1wb3J0IEFwUmVxdWVzdENoYXJ0IGZyb20gJ0AvY29yZS9jaGFydC9jaGFydHMvYXAtcmVxdWVzdC5qcyc7XG5pbXBvcnQgRmVkZXJhdGlvbkNoYXJ0IGZyb20gJ0AvY29yZS9jaGFydC9jaGFydHMvZmVkZXJhdGlvbi5qcyc7XG5pbXBvcnQgeyBnZXRBcElkIH0gZnJvbSAnQC9jb3JlL2FjdGl2aXR5cHViL3R5cGUuanMnO1xuaW1wb3J0IHR5cGUgeyBJQWN0aXZpdHkgfSBmcm9tICdAL2NvcmUvYWN0aXZpdHlwdWIvdHlwZS5qcyc7XG5pbXBvcnQgdHlwZSB7IE1pUmVtb3RlVXNlciB9IGZyb20gJ0AvbW9kZWxzL1VzZXIuanMnO1xuaW1wb3J0IHR5cGUgeyBNaVVzZXJQdWJsaWNrZXkgfSBmcm9tICdAL21vZGVscy9Vc2VyUHVibGlja2V5LmpzJztcbmltcG9ydCB7IEFwRGJSZXNvbHZlclNlcnZpY2UgfSBmcm9tICdAL2NvcmUvYWN0aXZpdHlwdWIvQXBEYlJlc29sdmVyU2VydmljZS5qcyc7XG5pbXBvcnQgeyBTdGF0dXNFcnJvciB9IGZyb20gJ0AvbWlzYy9zdGF0dXMtZXJyb3IuanMnO1xuaW1wb3J0IHsgVXRpbGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvVXRpbGl0eVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgQXBQZXJzb25TZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL2FjdGl2aXR5cHViL21vZGVscy9BcFBlcnNvblNlcnZpY2UuanMnO1xuaW1wb3J0IHsgSnNvbkxkU2VydmljZSB9IGZyb20gJ0AvY29yZS9hY3Rpdml0eXB1Yi9Kc29uTGRTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEFwSW5ib3hTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL2FjdGl2aXR5cHViL0FwSW5ib3hTZXJ2aWNlLmpzJztcbmltcG9ydCB7IGJpbmRUaGlzIH0gZnJvbSAnQC9kZWNvcmF0b3JzLmpzJztcbmltcG9ydCB7IElkZW50aWZpYWJsZUVycm9yIH0gZnJvbSAnQC9taXNjL2lkZW50aWZpYWJsZS1lcnJvci5qcyc7XG5pbXBvcnQgeyBDb2xsYXBzZWRRdWV1ZSB9IGZyb20gJ0AvbWlzYy9jb2xsYXBzZWQtcXVldWUuanMnO1xuaW1wb3J0IHsgTWlOb3RlIH0gZnJvbSAnQC9tb2RlbHMvTm90ZS5qcyc7XG5pbXBvcnQgeyBNaU1ldGEgfSBmcm9tICdAL21vZGVscy9NZXRhLmpzJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcbmltcG9ydCB7IFF1ZXVlTG9nZ2VyU2VydmljZSB9IGZyb20gJy4uL1F1ZXVlTG9nZ2VyU2VydmljZS5qcyc7XG5pbXBvcnQgdHlwZSB7IEluYm94Sm9iRGF0YSB9IGZyb20gJy4uL3R5cGVzLmpzJztcblxudHlwZSBVcGRhdGVJbnN0YW5jZUpvYiA9IHtcblx0bGF0ZXN0UmVxdWVzdFJlY2VpdmVkQXQ6IERhdGUsXG5cdHNob3VsZFVuc3VzcGVuZDogYm9vbGVhbixcbn07XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBjbGFzcyBJbmJveFByb2Nlc3NvclNlcnZpY2UgaW1wbGVtZW50cyBPbkFwcGxpY2F0aW9uU2h1dGRvd24ge1xuXHRwcml2YXRlIGxvZ2dlcjogTG9nZ2VyO1xuXHRwcml2YXRlIHVwZGF0ZUluc3RhbmNlUXVldWU6IENvbGxhcHNlZFF1ZXVlPE1pTm90ZVsnaWQnXSwgVXBkYXRlSW5zdGFuY2VKb2I+O1xuXG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkubWV0YSlcblx0XHRwcml2YXRlIG1ldGE6IE1pTWV0YSxcblxuXHRcdHByaXZhdGUgdXRpbGl0eVNlcnZpY2U6IFV0aWxpdHlTZXJ2aWNlLFxuXHRcdHByaXZhdGUgYXBJbmJveFNlcnZpY2U6IEFwSW5ib3hTZXJ2aWNlLFxuXHRcdHByaXZhdGUgZmVkZXJhdGVkSW5zdGFuY2VTZXJ2aWNlOiBGZWRlcmF0ZWRJbnN0YW5jZVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBmZXRjaEluc3RhbmNlTWV0YWRhdGFTZXJ2aWNlOiBGZXRjaEluc3RhbmNlTWV0YWRhdGFTZXJ2aWNlLFxuXHRcdHByaXZhdGUganNvbkxkU2VydmljZTogSnNvbkxkU2VydmljZSxcblx0XHRwcml2YXRlIGFwUGVyc29uU2VydmljZTogQXBQZXJzb25TZXJ2aWNlLFxuXHRcdHByaXZhdGUgYXBEYlJlc29sdmVyU2VydmljZTogQXBEYlJlc29sdmVyU2VydmljZSxcblx0XHRwcml2YXRlIGluc3RhbmNlQ2hhcnQ6IEluc3RhbmNlQ2hhcnQsXG5cdFx0cHJpdmF0ZSBhcFJlcXVlc3RDaGFydDogQXBSZXF1ZXN0Q2hhcnQsXG5cdFx0cHJpdmF0ZSBmZWRlcmF0aW9uQ2hhcnQ6IEZlZGVyYXRpb25DaGFydCxcblx0XHRwcml2YXRlIHF1ZXVlTG9nZ2VyU2VydmljZTogUXVldWVMb2dnZXJTZXJ2aWNlLFxuXHQpIHtcblx0XHR0aGlzLmxvZ2dlciA9IHRoaXMucXVldWVMb2dnZXJTZXJ2aWNlLmxvZ2dlci5jcmVhdGVTdWJMb2dnZXIoJ2luYm94Jyk7XG5cdFx0dGhpcy51cGRhdGVJbnN0YW5jZVF1ZXVlID0gbmV3IENvbGxhcHNlZFF1ZXVlKHByb2Nlc3MuZW52Lk5PREVfRU5WICE9PSAndGVzdCcgPyA2MCAqIDEwMDAgKiA1IDogMCwgdGhpcy5jb2xsYXBzZVVwZGF0ZUluc3RhbmNlSm9icywgdGhpcy5wZXJmb3JtVXBkYXRlSW5zdGFuY2UpO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBwcm9jZXNzKGpvYjogQnVsbC5Kb2I8SW5ib3hKb2JEYXRhPik6IFByb21pc2U8c3RyaW5nPiB7XG5cdFx0Y29uc3Qgc2lnbmF0dXJlID0gam9iLmRhdGEuc2lnbmF0dXJlO1x0Ly8gSFRUUC1zaWduYXR1cmVcblx0XHRsZXQgYWN0aXZpdHkgPSBqb2IuZGF0YS5hY3Rpdml0eTtcblxuXHRcdC8vI3JlZ2lvbiBMb2dcblx0XHRjb25zdCBpbmZvID0gT2JqZWN0LmFzc2lnbih7fSwgYWN0aXZpdHkpO1xuXHRcdGRlbGV0ZSBpbmZvWydAY29udGV4dCddO1xuXHRcdHRoaXMubG9nZ2VyLmRlYnVnKEpTT04uc3RyaW5naWZ5KGluZm8sIG51bGwsIDIpKTtcblx0XHQvLyNlbmRyZWdpb25cblxuXHRcdGNvbnN0IGhvc3QgPSB0aGlzLnV0aWxpdHlTZXJ2aWNlLnRvUHVueShuZXcgVVJMKHNpZ25hdHVyZS5rZXlJZCkuaG9zdG5hbWUpO1xuXG5cdFx0aWYgKCF0aGlzLnV0aWxpdHlTZXJ2aWNlLmlzRmVkZXJhdGlvbkFsbG93ZWRIb3N0KGhvc3QpKSB7XG5cdFx0XHRyZXR1cm4gYEJsb2NrZWQgcmVxdWVzdDogJHtob3N0fWA7XG5cdFx0fVxuXG5cdFx0Y29uc3Qga2V5SWRMb3dlciA9IHNpZ25hdHVyZS5rZXlJZC50b0xvd2VyQ2FzZSgpO1xuXHRcdGlmIChrZXlJZExvd2VyLnN0YXJ0c1dpdGgoJ2FjY3Q6JykpIHtcblx0XHRcdHJldHVybiBgT2xkIGtleUlkIGlzIG5vIGxvbmdlciBzdXBwb3J0ZWQuICR7a2V5SWRMb3dlcn1gO1xuXHRcdH1cblxuXHRcdC8vIEhUVFAtU2lnbmF0dXJlIGtleUlk44KS5YWD44GrRELjgYvjgonlj5blvpdcblx0XHRsZXQgYXV0aFVzZXI6IHtcblx0XHRcdHVzZXI6IE1pUmVtb3RlVXNlcjtcblx0XHRcdGtleTogTWlVc2VyUHVibGlja2V5IHwgbnVsbDtcblx0XHR9IHwgbnVsbCA9IGF3YWl0IHRoaXMuYXBEYlJlc29sdmVyU2VydmljZS5nZXRBdXRoVXNlckZyb21LZXlJZChzaWduYXR1cmUua2V5SWQpO1xuXG5cdFx0Ly8ga2V5SWTjgafjgo/jgYvjgonjgarjgZHjgozjgbDjgIFhY3Rpdml0eS5hY3RvcuOCkuWFg+OBq0RC44GL44KJ5Y+W5b6XIHx8IGFjdGl2aXR5LmFjdG9y44KS5YWD44Gr44Oq44Oi44O844OI44GL44KJ5Y+W5b6XXG5cdFx0aWYgKGF1dGhVc2VyID09IG51bGwpIHtcblx0XHRcdHRyeSB7XG5cdFx0XHRcdGF1dGhVc2VyID0gYXdhaXQgdGhpcy5hcERiUmVzb2x2ZXJTZXJ2aWNlLmdldEF1dGhVc2VyRnJvbUFwSWQoZ2V0QXBJZChhY3Rpdml0eS5hY3RvcikpO1xuXHRcdFx0fSBjYXRjaCAoZXJyKSB7XG5cdFx0XHRcdC8vIOWvvuixoeOBjDR4eOOBquOCieOCueOCreODg+ODl1xuXHRcdFx0XHRpZiAoZXJyIGluc3RhbmNlb2YgU3RhdHVzRXJyb3IpIHtcblx0XHRcdFx0XHRpZiAoIWVyci5pc1JldHJ5YWJsZSkge1xuXHRcdFx0XHRcdFx0dGhyb3cgbmV3IEJ1bGwuVW5yZWNvdmVyYWJsZUVycm9yKGBza2lwOiBJZ25vcmVkIGRlbGV0ZWQgYWN0b3JzIG9uIGJvdGggZW5kcyAke2FjdGl2aXR5LmFjdG9yfSAtICR7ZXJyLnN0YXR1c0NvZGV9YCk7XG5cdFx0XHRcdFx0fVxuXHRcdFx0XHRcdHRocm93IG5ldyBFcnJvcihgRXJyb3IgaW4gYWN0b3IgJHthY3Rpdml0eS5hY3Rvcn0gLSAke2Vyci5zdGF0dXNDb2RlfWApO1xuXHRcdFx0XHR9XG5cdFx0XHR9XG5cdFx0fVxuXG5cdFx0Ly8g44Gd44KM44Gn44KC44KP44GL44KJ44Gq44GR44KM44Gw57WC5LqGXG5cdFx0aWYgKGF1dGhVc2VyID09IG51bGwpIHtcblx0XHRcdHRocm93IG5ldyBCdWxsLlVucmVjb3ZlcmFibGVFcnJvcihgc2tpcDogZmFpbGVkIHRvIHJlc29sdmUgdXNlciAke2dldEFwSWQoYWN0aXZpdHkuYWN0b3IpfWApO1xuXHRcdH1cblxuXHRcdC8vIHB1YmxpY0tleSDjgYzjgarjgY/jgabjgoLntYLkuoZcblx0XHRpZiAoYXV0aFVzZXIua2V5ID09IG51bGwpIHtcblx0XHRcdHRocm93IG5ldyBCdWxsLlVucmVjb3ZlcmFibGVFcnJvcihgc2tpcDogZmFpbGVkIHRvIHJlc29sdmUgdXNlciBwdWJsaWNLZXkgJHtnZXRBcElkKGFjdGl2aXR5LmFjdG9yKX1gKTtcblx0XHR9XG5cblx0XHQvLyBIVFRQLVNpZ25hdHVyZeOBruaknOiovFxuXHRcdGNvbnN0IGh0dHBTaWduYXR1cmVWYWxpZGF0ZWQgPSBodHRwU2lnbmF0dXJlLnZlcmlmeVNpZ25hdHVyZShzaWduYXR1cmUsIGF1dGhVc2VyLmtleS5rZXlQZW0pO1xuXG5cdFx0Ly8g44G+44Gf44CBc2lnbmF0dXJl44Guc2lnbmVy44Gv44CBYWN0aXZpdHkuYWN0b3LjgajkuIDoh7TjgZnjgovlv4XopoHjgYzjgYLjgotcblx0XHRpZiAoIWh0dHBTaWduYXR1cmVWYWxpZGF0ZWQgfHwgYXV0aFVzZXIudXNlci51cmkgIT09IGFjdGl2aXR5LmFjdG9yKSB7XG5cdFx0XHQvLyDkuIDoh7TjgZfjgarjgY/jgabjgoLjgIHjgafjgoJMRC1TaWduYXR1cmXjgYzjgYLjgorjgZ3jgYbjgarjgonjgZ3jgaPjgaHjgoLopovjgotcblx0XHRcdGNvbnN0IGxkU2lnbmF0dXJlID0gYWN0aXZpdHkuc2lnbmF0dXJlO1xuXHRcdFx0aWYgKGxkU2lnbmF0dXJlKSB7XG5cdFx0XHRcdGlmIChsZFNpZ25hdHVyZS50eXBlICE9PSAnUnNhU2lnbmF0dXJlMjAxNycpIHtcblx0XHRcdFx0XHR0aHJvdyBuZXcgQnVsbC5VbnJlY292ZXJhYmxlRXJyb3IoYHNraXA6IHVuc3VwcG9ydGVkIExELXNpZ25hdHVyZSB0eXBlICR7bGRTaWduYXR1cmUudHlwZX1gKTtcblx0XHRcdFx0fVxuXG5cdFx0XHRcdC8vIGxkU2lnbmF0dXJlLmNyZWF0b3I6IGh0dHBzOi8vZXhhbXBsZS5vb20vdXNlcnMvdXNlciNtYWluLWtleVxuXHRcdFx0XHQvLyDjgb/jgZ/jgYTjgavjgarjgaPjgabjgaZVc2Vy44KS5byV44Gj5by144KM44Gw5YWs6ZaL44Kt44O844KC5YWl44KL44GT44Go44KS5pyf5b6F44GZ44KLXG5cdFx0XHRcdGlmIChsZFNpZ25hdHVyZS5jcmVhdG9yKSB7XG5cdFx0XHRcdFx0Y29uc3QgY2FuZGljYXRlID0gbGRTaWduYXR1cmUuY3JlYXRvci5yZXBsYWNlKC8jLiovLCAnJyk7XG5cdFx0XHRcdFx0YXdhaXQgdGhpcy5hcFBlcnNvblNlcnZpY2UucmVzb2x2ZVBlcnNvbihjYW5kaWNhdGUpLmNhdGNoKCgpID0+IG51bGwpO1xuXHRcdFx0XHR9XG5cblx0XHRcdFx0Ly8ga2V5SWTjgYvjgolMRC1TaWduYXR1cmXjga7jg6bjg7zjgrbjg7zjgpLlj5blvpdcblx0XHRcdFx0YXV0aFVzZXIgPSBhd2FpdCB0aGlzLmFwRGJSZXNvbHZlclNlcnZpY2UuZ2V0QXV0aFVzZXJGcm9tS2V5SWQobGRTaWduYXR1cmUuY3JlYXRvcik7XG5cdFx0XHRcdGlmIChhdXRoVXNlciA9PSBudWxsKSB7XG5cdFx0XHRcdFx0dGhyb3cgbmV3IEJ1bGwuVW5yZWNvdmVyYWJsZUVycm9yKCdza2lwOiBMRC1TaWduYXR1cmXjga7jg6bjg7zjgrbjg7zjgYzlj5blvpfjgafjgY3jgb7jgZvjgpPjgafjgZfjgZ8nKTtcblx0XHRcdFx0fVxuXG5cdFx0XHRcdGlmIChhdXRoVXNlci5rZXkgPT0gbnVsbCkge1xuXHRcdFx0XHRcdHRocm93IG5ldyBCdWxsLlVucmVjb3ZlcmFibGVFcnJvcignc2tpcDogTEQtU2lnbmF0dXJl44Gu44Om44O844K244O844GvcHVibGljS2V544KS5oyB44Gj44Gm44GE44G+44Gb44KT44Gn44GX44GfJyk7XG5cdFx0XHRcdH1cblxuXHRcdFx0XHRjb25zdCBqc29uTGQgPSB0aGlzLmpzb25MZFNlcnZpY2UudXNlKCk7XG5cblx0XHRcdFx0Ly8gTEQtU2lnbmF0dXJl5qSc6Ki8XG5cdFx0XHRcdGNvbnN0IHZlcmlmaWVkID0gYXdhaXQganNvbkxkLnZlcmlmeVJzYVNpZ25hdHVyZTIwMTcoYWN0aXZpdHksIGF1dGhVc2VyLmtleS5rZXlQZW0pLmNhdGNoKCgpID0+IGZhbHNlKTtcblx0XHRcdFx0aWYgKCF2ZXJpZmllZCkge1xuXHRcdFx0XHRcdHRocm93IG5ldyBCdWxsLlVucmVjb3ZlcmFibGVFcnJvcignc2tpcDogTEQtU2lnbmF0dXJl44Gu5qSc6Ki844Gr5aSx5pWX44GX44G+44GX44GfJyk7XG5cdFx0XHRcdH1cblxuXHRcdFx0XHQvLyDjgqLjgq/jg4bjgqPjg5Pjg4bjgqPjgpLmraPopo/ljJZcblx0XHRcdFx0ZGVsZXRlIGFjdGl2aXR5LnNpZ25hdHVyZTtcblx0XHRcdFx0dHJ5IHtcblx0XHRcdFx0XHRhY3Rpdml0eSA9IGF3YWl0IGpzb25MZC5jb21wYWN0KGFjdGl2aXR5KSBhcyBJQWN0aXZpdHk7XG5cdFx0XHRcdH0gY2F0Y2ggKGUpIHtcblx0XHRcdFx0XHR0aHJvdyBuZXcgQnVsbC5VbnJlY292ZXJhYmxlRXJyb3IoYHNraXA6IGZhaWxlZCB0byBjb21wYWN0IGFjdGl2aXR5OiAke2V9YCk7XG5cdFx0XHRcdH1cblx0XHRcdFx0Ly8gVE9ETzog5YWD44Gu44Ki44Kv44OG44Kj44OT44OG44Kj44Go6Z2e5LqS5o+b44Gq5b2i44Gr5q2j6KaP5YyW44GV44KM44KL5aC05ZCI44Gv6Lui6YCB44KS44K544Kt44OD44OX44GZ44KLXG5cdFx0XHRcdC8vIGh0dHBzOi8vZ2l0aHViLmNvbS9tYXN0b2Rvbi9tYXN0b2Rvbi9ibG9iLzY2NGIwY2EvYXBwL3NlcnZpY2VzL2FjdGl2aXR5cHViL3Byb2Nlc3NfY29sbGVjdGlvbl9zZXJ2aWNlLnJiI0wyNC1MMjlcblx0XHRcdFx0YWN0aXZpdHkuc2lnbmF0dXJlID0gbGRTaWduYXR1cmU7XG5cblx0XHRcdFx0Ly8jcmVnaW9uIExvZ1xuXHRcdFx0XHRjb25zdCBjb21wYWN0ZWRJbmZvID0gT2JqZWN0LmFzc2lnbih7fSwgYWN0aXZpdHkpO1xuXHRcdFx0XHRkZWxldGUgY29tcGFjdGVkSW5mb1snQGNvbnRleHQnXTtcblx0XHRcdFx0dGhpcy5sb2dnZXIuZGVidWcoYGNvbXBhY3RlZDogJHtKU09OLnN0cmluZ2lmeShjb21wYWN0ZWRJbmZvLCBudWxsLCAyKX1gKTtcblx0XHRcdFx0Ly8jZW5kcmVnaW9uXG5cblx0XHRcdFx0Ly8g44KC44GG5LiA5bqmYWN0b3Ljg4Hjgqfjg4Pjgq9cblx0XHRcdFx0aWYgKGF1dGhVc2VyLnVzZXIudXJpICE9PSBhY3Rpdml0eS5hY3Rvcikge1xuXHRcdFx0XHRcdHRocm93IG5ldyBCdWxsLlVucmVjb3ZlcmFibGVFcnJvcihgc2tpcDogTEQtU2lnbmF0dXJlIHVzZXIoJHthdXRoVXNlci51c2VyLnVyaX0pICE9PSBhY3Rpdml0eS5hY3Rvcigke2FjdGl2aXR5LmFjdG9yfSlgKTtcblx0XHRcdFx0fVxuXG5cdFx0XHRcdGNvbnN0IGxkSG9zdCA9IHRoaXMudXRpbGl0eVNlcnZpY2UuZXh0cmFjdERiSG9zdChhdXRoVXNlci51c2VyLnVyaSk7XG5cdFx0XHRcdGlmICghdGhpcy51dGlsaXR5U2VydmljZS5pc0ZlZGVyYXRpb25BbGxvd2VkSG9zdChsZEhvc3QpKSB7XG5cdFx0XHRcdFx0dGhyb3cgbmV3IEJ1bGwuVW5yZWNvdmVyYWJsZUVycm9yKGBCbG9ja2VkIHJlcXVlc3Q6ICR7bGRIb3N0fWApO1xuXHRcdFx0XHR9XG5cdFx0XHR9IGVsc2Uge1xuXHRcdFx0XHR0aHJvdyBuZXcgQnVsbC5VbnJlY292ZXJhYmxlRXJyb3IoYHNraXA6IGh0dHAtc2lnbmF0dXJlIHZlcmlmaWNhdGlvbiBmYWlsZWQgYW5kIG5vIExELVNpZ25hdHVyZS4ga2V5SWQ9JHtzaWduYXR1cmUua2V5SWR9YCk7XG5cdFx0XHR9XG5cdFx0fVxuXG5cdFx0Ly8gYWN0aXZpdHkuaWTjgYzjgYLjgozjgbDjg5vjgrnjg4jjgYznvbLlkI3ogIXjga7jg5vjgrnjg4jjgafjgYLjgovjgZPjgajjgpLnorroqo3jgZnjgotcblx0XHRpZiAodHlwZW9mIGFjdGl2aXR5LmlkID09PSAnc3RyaW5nJykge1xuXHRcdFx0Y29uc3Qgc2lnbmVySG9zdCA9IHRoaXMudXRpbGl0eVNlcnZpY2UuZXh0cmFjdERiSG9zdChhdXRoVXNlci51c2VyLnVyaSEpO1xuXHRcdFx0Y29uc3QgYWN0aXZpdHlJZEhvc3QgPSB0aGlzLnV0aWxpdHlTZXJ2aWNlLmV4dHJhY3REYkhvc3QoYWN0aXZpdHkuaWQpO1xuXHRcdFx0aWYgKHNpZ25lckhvc3QgIT09IGFjdGl2aXR5SWRIb3N0KSB7XG5cdFx0XHRcdHRocm93IG5ldyBCdWxsLlVucmVjb3ZlcmFibGVFcnJvcihgc2tpcDogc2lnbmVySG9zdCgke3NpZ25lckhvc3R9KSAhPT0gYWN0aXZpdHkuaWQgaG9zdCgke2FjdGl2aXR5SWRIb3N0fWApO1xuXHRcdFx0fVxuXHRcdH0gZWxzZSB7XG5cdFx0XHR0aHJvdyBuZXcgQnVsbC5VbnJlY292ZXJhYmxlRXJyb3IoJ3NraXA6IGFjdGl2aXR5IGlkIGlzIG5vdCBhIHN0cmluZycpO1xuXHRcdH1cblxuXHRcdHRoaXMuYXBSZXF1ZXN0Q2hhcnQuaW5ib3goKTtcblx0XHR0aGlzLmZlZGVyYXRpb25DaGFydC5pbmJveChhdXRoVXNlci51c2VyLmhvc3QpO1xuXG5cdFx0Ly8gVXBkYXRlIGluc3RhbmNlIHN0YXRzXG5cdFx0cHJvY2Vzcy5uZXh0VGljayhhc3luYyAoKSA9PiB7XG5cdFx0XHRjb25zdCBpID0gYXdhaXQgKHRoaXMubWV0YS5lbmFibGVTdGF0c0ZvckZlZGVyYXRlZEluc3RhbmNlc1xuXHRcdFx0XHQ/IHRoaXMuZmVkZXJhdGVkSW5zdGFuY2VTZXJ2aWNlLmZldGNoT3JSZWdpc3RlcihhdXRoVXNlci51c2VyLmhvc3QpXG5cdFx0XHRcdDogdGhpcy5mZWRlcmF0ZWRJbnN0YW5jZVNlcnZpY2UuZmV0Y2goYXV0aFVzZXIudXNlci5ob3N0KSk7XG5cblx0XHRcdGlmIChpID09IG51bGwpIHJldHVybjtcblxuXHRcdFx0dGhpcy51cGRhdGVJbnN0YW5jZVF1ZXVlLmVucXVldWUoaS5pZCwge1xuXHRcdFx0XHRsYXRlc3RSZXF1ZXN0UmVjZWl2ZWRBdDogbmV3IERhdGUoKSxcblx0XHRcdFx0c2hvdWxkVW5zdXNwZW5kOiBpLnN1c3BlbnNpb25TdGF0ZSA9PT0gJ2F1dG9TdXNwZW5kZWRGb3JOb3RSZXNwb25kaW5nJyxcblx0XHRcdH0pO1xuXG5cdFx0XHRpZiAodGhpcy5tZXRhLmVuYWJsZUNoYXJ0c0ZvckZlZGVyYXRlZEluc3RhbmNlcykge1xuXHRcdFx0XHR0aGlzLmluc3RhbmNlQ2hhcnQucmVxdWVzdFJlY2VpdmVkKGkuaG9zdCk7XG5cdFx0XHR9XG5cblx0XHRcdHRoaXMuZmV0Y2hJbnN0YW5jZU1ldGFkYXRhU2VydmljZS5mZXRjaEluc3RhbmNlTWV0YWRhdGEoaSk7XG5cdFx0fSk7XG5cblx0XHQvLyDjgqLjgq/jg4bjgqPjg5Pjg4bjgqPjgpLlh6bnkIZcblx0XHR0cnkge1xuXHRcdFx0Y29uc3QgcmVzdWx0ID0gYXdhaXQgdGhpcy5hcEluYm94U2VydmljZS5wZXJmb3JtQWN0aXZpdHkoYXV0aFVzZXIudXNlciwgYWN0aXZpdHkpO1xuXHRcdFx0aWYgKHJlc3VsdCAmJiAhcmVzdWx0LnN0YXJ0c1dpdGgoJ29rJykpIHtcblx0XHRcdFx0dGhpcy5sb2dnZXIud2FybihgaW5ib3ggYWN0aXZpdHkgaWdub3JlZCAobWF5YmUpOiBpZD0ke2FjdGl2aXR5LmlkfSByZWFzb249JHtyZXN1bHR9YCk7XG5cdFx0XHRcdHJldHVybiByZXN1bHQ7XG5cdFx0XHR9XG5cdFx0fSBjYXRjaCAoZSkge1xuXHRcdFx0aWYgKGUgaW5zdGFuY2VvZiBJZGVudGlmaWFibGVFcnJvcikge1xuXHRcdFx0XHRpZiAoZS5pZCA9PT0gJzY4OWVlMzNmLWY5N2MtNDc5YS1hYzQ5LTFiOWY4MTQwYWY5OScpIHtcblx0XHRcdFx0XHRyZXR1cm4gJ2Jsb2NrZWQgbm90ZXMgd2l0aCBwcm9oaWJpdGVkIHdvcmRzJztcblx0XHRcdFx0fVxuXHRcdFx0XHRpZiAoZS5pZCA9PT0gJzg1YWI5YmQ3LTNhNDEtNDUzMC05NTlkLWYwNzA3MzkwMDEwOScpIHtcblx0XHRcdFx0XHRyZXR1cm4gJ2FjdG9yIGhhcyBiZWVuIHN1c3BlbmRlZCc7XG5cdFx0XHRcdH1cblx0XHRcdFx0aWYgKGUuaWQgPT09ICdkNDUwYjhhOS00OGU0LTRkYWItYWUzNi1mNGRiNzYzZmRhN2MnKSB7IC8vIGludmFsaWQgTm90ZVxuXHRcdFx0XHRcdHJldHVybiBlLm1lc3NhZ2U7XG5cdFx0XHRcdH1cblx0XHRcdH1cblx0XHRcdHRocm93IGU7XG5cdFx0fVxuXHRcdHJldHVybiAnb2snO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBjb2xsYXBzZVVwZGF0ZUluc3RhbmNlSm9icyhvbGRKb2I6IFVwZGF0ZUluc3RhbmNlSm9iLCBuZXdKb2I6IFVwZGF0ZUluc3RhbmNlSm9iKSB7XG5cdFx0Y29uc3QgbGF0ZXN0UmVxdWVzdFJlY2VpdmVkQXQgPSBvbGRKb2IubGF0ZXN0UmVxdWVzdFJlY2VpdmVkQXQgPCBuZXdKb2IubGF0ZXN0UmVxdWVzdFJlY2VpdmVkQXRcblx0XHRcdD8gbmV3Sm9iLmxhdGVzdFJlcXVlc3RSZWNlaXZlZEF0XG5cdFx0XHQ6IG9sZEpvYi5sYXRlc3RSZXF1ZXN0UmVjZWl2ZWRBdDtcblx0XHRjb25zdCBzaG91bGRVbnN1c3BlbmQgPSBvbGRKb2Iuc2hvdWxkVW5zdXNwZW5kIHx8IG5ld0pvYi5zaG91bGRVbnN1c3BlbmQ7XG5cdFx0cmV0dXJuIHtcblx0XHRcdGxhdGVzdFJlcXVlc3RSZWNlaXZlZEF0LFxuXHRcdFx0c2hvdWxkVW5zdXNwZW5kLFxuXHRcdH07XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIHBlcmZvcm1VcGRhdGVJbnN0YW5jZShpZDogc3RyaW5nLCBqb2I6IFVwZGF0ZUluc3RhbmNlSm9iKSB7XG5cdFx0YXdhaXQgdGhpcy5mZWRlcmF0ZWRJbnN0YW5jZVNlcnZpY2UudXBkYXRlKGlkLCB7XG5cdFx0XHRsYXRlc3RSZXF1ZXN0UmVjZWl2ZWRBdDogbmV3IERhdGUoKSxcblx0XHRcdGlzTm90UmVzcG9uZGluZzogZmFsc2UsXG5cdFx0XHQvLyDjgoLjgZfjgrXjg7zjg5Djg7zjgYzmrbvjgpPjgafjgovjgZ/jgoHjgavphY3kv6HjgYzmraLjgb7jgaPjgabjgYTjgZ/loLTlkIjjgavjga/oh6rli5XnmoTjgavlvqnmtLvjgZXjgZvjgabjgYLjgZLjgotcblx0XHRcdHN1c3BlbnNpb25TdGF0ZTogam9iLnNob3VsZFVuc3VzcGVuZCA/ICdub25lJyA6IHVuZGVmaW5lZCxcblx0XHR9KTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgZGlzcG9zZSgpOiBQcm9taXNlPHZvaWQ+IHtcblx0XHRhd2FpdCB0aGlzLnVwZGF0ZUluc3RhbmNlUXVldWUucGVyZm9ybUFsbE5vdygpO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdGFzeW5jIG9uQXBwbGljYXRpb25TaHV0ZG93bihzaWduYWw/OiBzdHJpbmcpIHtcblx0XHRhd2FpdCB0aGlzLmRpc3Bvc2UoKTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIlVSTCIsIkluamVjdCIsIkluamVjdGFibGUiLCJodHRwU2lnbmF0dXJlIiwiQnVsbCIsIkZlZGVyYXRlZEluc3RhbmNlU2VydmljZSIsIkZldGNoSW5zdGFuY2VNZXRhZGF0YVNlcnZpY2UiLCJJbnN0YW5jZUNoYXJ0IiwiQXBSZXF1ZXN0Q2hhcnQiLCJGZWRlcmF0aW9uQ2hhcnQiLCJnZXRBcElkIiwiQXBEYlJlc29sdmVyU2VydmljZSIsIlN0YXR1c0Vycm9yIiwiVXRpbGl0eVNlcnZpY2UiLCJBcFBlcnNvblNlcnZpY2UiLCJKc29uTGRTZXJ2aWNlIiwiQXBJbmJveFNlcnZpY2UiLCJiaW5kVGhpcyIsIklkZW50aWZpYWJsZUVycm9yIiwiQ29sbGFwc2VkUXVldWUiLCJNaU1ldGEiLCJESSIsIlF1ZXVlTG9nZ2VyU2VydmljZSIsIkluYm94UHJvY2Vzc29yU2VydmljZSIsImxvZ2dlciIsInVwZGF0ZUluc3RhbmNlUXVldWUiLCJtZXRhIiwidXRpbGl0eVNlcnZpY2UiLCJhcEluYm94U2VydmljZSIsImZlZGVyYXRlZEluc3RhbmNlU2VydmljZSIsImZldGNoSW5zdGFuY2VNZXRhZGF0YVNlcnZpY2UiLCJqc29uTGRTZXJ2aWNlIiwiYXBQZXJzb25TZXJ2aWNlIiwiYXBEYlJlc29sdmVyU2VydmljZSIsImluc3RhbmNlQ2hhcnQiLCJhcFJlcXVlc3RDaGFydCIsImZlZGVyYXRpb25DaGFydCIsInF1ZXVlTG9nZ2VyU2VydmljZSIsImNyZWF0ZVN1YkxvZ2dlciIsInByb2Nlc3MiLCJlbnYiLCJOT0RFX0VOViIsImNvbGxhcHNlVXBkYXRlSW5zdGFuY2VKb2JzIiwicGVyZm9ybVVwZGF0ZUluc3RhbmNlIiwiam9iIiwic2lnbmF0dXJlIiwiZGF0YSIsImFjdGl2aXR5IiwiaW5mbyIsIk9iamVjdCIsImFzc2lnbiIsImRlYnVnIiwiSlNPTiIsInN0cmluZ2lmeSIsImhvc3QiLCJ0b1B1bnkiLCJrZXlJZCIsImhvc3RuYW1lIiwiaXNGZWRlcmF0aW9uQWxsb3dlZEhvc3QiLCJrZXlJZExvd2VyIiwidG9Mb3dlckNhc2UiLCJzdGFydHNXaXRoIiwiYXV0aFVzZXIiLCJnZXRBdXRoVXNlckZyb21LZXlJZCIsImdldEF1dGhVc2VyRnJvbUFwSWQiLCJhY3RvciIsImVyciIsImlzUmV0cnlhYmxlIiwiVW5yZWNvdmVyYWJsZUVycm9yIiwic3RhdHVzQ29kZSIsIkVycm9yIiwia2V5IiwiaHR0cFNpZ25hdHVyZVZhbGlkYXRlZCIsInZlcmlmeVNpZ25hdHVyZSIsImtleVBlbSIsInVzZXIiLCJ1cmkiLCJsZFNpZ25hdHVyZSIsInR5cGUiLCJjcmVhdG9yIiwiY2FuZGljYXRlIiwicmVwbGFjZSIsInJlc29sdmVQZXJzb24iLCJjYXRjaCIsImpzb25MZCIsInVzZSIsInZlcmlmaWVkIiwidmVyaWZ5UnNhU2lnbmF0dXJlMjAxNyIsImNvbXBhY3QiLCJlIiwiY29tcGFjdGVkSW5mbyIsImxkSG9zdCIsImV4dHJhY3REYkhvc3QiLCJpZCIsInNpZ25lckhvc3QiLCJhY3Rpdml0eUlkSG9zdCIsImluYm94IiwibmV4dFRpY2siLCJpIiwiZW5hYmxlU3RhdHNGb3JGZWRlcmF0ZWRJbnN0YW5jZXMiLCJmZXRjaE9yUmVnaXN0ZXIiLCJmZXRjaCIsImVucXVldWUiLCJsYXRlc3RSZXF1ZXN0UmVjZWl2ZWRBdCIsIkRhdGUiLCJzaG91bGRVbnN1c3BlbmQiLCJzdXNwZW5zaW9uU3RhdGUiLCJlbmFibGVDaGFydHNGb3JGZWRlcmF0ZWRJbnN0YW5jZXMiLCJyZXF1ZXN0UmVjZWl2ZWQiLCJmZXRjaEluc3RhbmNlTWV0YWRhdGEiLCJyZXN1bHQiLCJwZXJmb3JtQWN0aXZpdHkiLCJ3YXJuIiwibWVzc2FnZSIsIm9sZEpvYiIsIm5ld0pvYiIsInVwZGF0ZSIsImlzTm90UmVzcG9uZGluZyIsInVuZGVmaW5lZCIsImRpc3Bvc2UiLCJwZXJmb3JtQWxsTm93Iiwib25BcHBsaWNhdGlvblNodXRkb3duIiwic2lnbmFsIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLEdBQUcsUUFBUSxXQUFXO0FBQy9CLFNBQVNDLE1BQU0sRUFBRUMsVUFBVSxRQUErQixpQkFBaUI7QUFDM0UsT0FBT0MsbUJBQW1CLDJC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