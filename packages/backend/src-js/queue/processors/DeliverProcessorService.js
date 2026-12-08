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
import { Not } from "typeorm";
import { DI } from "../../di-symbols.js";
import { ApRequestService } from "../../core/activitypub/ApRequestService.js";
import { FederatedInstanceService } from "../../core/FederatedInstanceService.js";
import { FetchInstanceMetadataService } from "../../core/FetchInstanceMetadataService.js";
import { MemorySingleCache } from "../../misc/cache.js";
import InstanceChart from "../../core/chart/charts/instance.js";
import ApRequestChart from "../../core/chart/charts/ap-request.js";
import FederationChart from "../../core/chart/charts/federation.js";
import { StatusError } from "../../misc/status-error.js";
import { UtilityService } from "../../core/UtilityService.js";
import { bindThis } from "../../decorators.js";
import { QueueLoggerService } from "../QueueLoggerService.js";
export class DeliverProcessorService {
    meta;
    instancesRepository;
    utilityService;
    federatedInstanceService;
    fetchInstanceMetadataService;
    apRequestService;
    instanceChart;
    apRequestChart;
    federationChart;
    queueLoggerService;
    logger;
    suspendedHostsCache;
    latest;
    constructor(meta, instancesRepository, utilityService, federatedInstanceService, fetchInstanceMetadataService, apRequestService, instanceChart, apRequestChart, federationChart, queueLoggerService){
        this.meta = meta;
        this.instancesRepository = instancesRepository;
        this.utilityService = utilityService;
        this.federatedInstanceService = federatedInstanceService;
        this.fetchInstanceMetadataService = fetchInstanceMetadataService;
        this.apRequestService = apRequestService;
        this.instanceChart = instanceChart;
        this.apRequestChart = apRequestChart;
        this.federationChart = federationChart;
        this.queueLoggerService = queueLoggerService;
        this.logger = this.queueLoggerService.logger.createSubLogger('deliver');
        this.suspendedHostsCache = new MemorySingleCache(1000 * 60 * 60); // 1h
    }
    async process(job) {
        const { host } = new URL(job.data.to);
        if (!this.utilityService.isFederationAllowedUri(job.data.to)) {
            return 'skip (blocked)';
        }
        // isSuspendedなら中断
        let suspendedHosts = this.suspendedHostsCache.get();
        if (suspendedHosts == null) {
            suspendedHosts = await this.instancesRepository.find({
                where: {
                    suspensionState: Not('none')
                }
            });
            this.suspendedHostsCache.set(suspendedHosts);
        }
        if (suspendedHosts.map((x)=>x.host).includes(this.utilityService.toPuny(host))) {
            return 'skip (suspended)';
        }
        const i = await (this.meta.enableStatsForFederatedInstances ? this.federatedInstanceService.fetchOrRegister(host) : this.federatedInstanceService.fetch(host));
        // suspend server by software
        if (i != null && this.utilityService.isDeliverSuspendedSoftware(i)) {
            return 'skip (software suspended)';
        }
        try {
            await this.apRequestService.signedPost(job.data.user, job.data.to, job.data.content, job.data.digest);
            this.apRequestChart.deliverSucc();
            this.federationChart.deliverd(host, true);
            // Update instance stats
            process.nextTick(async ()=>{
                if (i == null) return;
                if (i.isNotResponding) {
                    this.federatedInstanceService.update(i.id, {
                        isNotResponding: false,
                        notRespondingSince: null
                    });
                }
                if (this.meta.enableStatsForFederatedInstances) {
                    this.fetchInstanceMetadataService.fetchInstanceMetadata(i);
                }
                if (this.meta.enableChartsForFederatedInstances) {
                    this.instanceChart.requestSent(i.host, true);
                }
            });
            return 'Success';
        } catch (res) {
            this.apRequestChart.deliverFail();
            this.federationChart.deliverd(host, false);
            // Update instance stats
            this.federatedInstanceService.fetchOrRegister(host).then((i)=>{
                if (!i.isNotResponding) {
                    this.federatedInstanceService.update(i.id, {
                        isNotResponding: true,
                        notRespondingSince: new Date()
                    });
                } else if (i.notRespondingSince) {
                    // 1週間以上不通ならサスペンド
                    if (i.suspensionState === 'none' && i.notRespondingSince.getTime() <= Date.now() - 1000 * 60 * 60 * 24 * 7) {
                        this.federatedInstanceService.update(i.id, {
                            suspensionState: 'autoSuspendedForNotResponding'
                        });
                    }
                } else {
                    // isNotRespondingがtrueでnotRespondingSinceがnullの場合はnotRespondingSinceをセット
                    // notRespondingSinceは新たな機能なので、それ以前のデータにはnotRespondingSinceがない場合がある
                    this.federatedInstanceService.update(i.id, {
                        notRespondingSince: new Date()
                    });
                }
                if (this.meta.enableChartsForFederatedInstances) {
                    this.instanceChart.requestSent(i.host, false);
                }
            });
            if (res instanceof StatusError) {
                // 4xx
                if (!res.isRetryable) {
                    // 相手が閉鎖していることを明示しているため、配送停止する
                    if (job.data.isSharedInbox && res.statusCode === 410) {
                        this.federatedInstanceService.fetchOrRegister(host).then((i)=>{
                            this.federatedInstanceService.update(i.id, {
                                suspensionState: 'goneSuspended'
                            });
                        });
                        throw new Bull.UnrecoverableError(`${host} is gone`);
                    }
                    throw new Bull.UnrecoverableError(`${res.statusCode} ${res.statusMessage}`);
                }
                // 5xx etc.
                throw new Error(`${res.statusCode} ${res.statusMessage}`);
            } else {
                // DNS error, socket error, timeout ...
                throw res;
            }
        }
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Bull === "undefined" || typeof Bull.Job === "undefined" ? Object : Bull.Job
    ]),
    _ts_metadata("design:returntype", Promise)
], DeliverProcessorService.prototype, "process", null);
DeliverProcessorService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.meta)),
    _ts_param(1, Inject(DI.instancesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiMeta === "undefined" ? Object : MiMeta,
        typeof InstancesRepository === "undefined" ? Object : InstancesRepository,
        typeof UtilityService === "undefined" ? Object : UtilityService,
        typeof FederatedInstanceService === "undefined" ? Object : FederatedInstanceService,
        typeof FetchInstanceMetadataService === "undefined" ? Object : FetchInstanceMetadataService,
        typeof ApRequestService === "undefined" ? Object : ApRequestService,
        typeof InstanceChart === "undefined" ? Object : InstanceChart,
        typeof ApRequestChart === "undefined" ? Object : ApRequestChart,
        typeof FederationChart === "undefined" ? Object : FederationChart,
        typeof QueueLoggerService === "undefined" ? Object : QueueLoggerService
    ])
], DeliverProcessorService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9xdWV1ZS9wcm9jZXNzb3JzL0RlbGl2ZXJQcm9jZXNzb3JTZXJ2aWNlLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgKiBhcyBCdWxsIGZyb20gJ2J1bGxtcSc7XG5pbXBvcnQgeyBOb3QgfSBmcm9tICd0eXBlb3JtJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcbmltcG9ydCB0eXBlIHsgSW5zdGFuY2VzUmVwb3NpdG9yeSwgTWlNZXRhIH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgdHlwZSBMb2dnZXIgZnJvbSAnQC9sb2dnZXIuanMnO1xuaW1wb3J0IHsgQXBSZXF1ZXN0U2VydmljZSB9IGZyb20gJ0AvY29yZS9hY3Rpdml0eXB1Yi9BcFJlcXVlc3RTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEZlZGVyYXRlZEluc3RhbmNlU2VydmljZSB9IGZyb20gJ0AvY29yZS9GZWRlcmF0ZWRJbnN0YW5jZVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgRmV0Y2hJbnN0YW5jZU1ldGFkYXRhU2VydmljZSB9IGZyb20gJ0AvY29yZS9GZXRjaEluc3RhbmNlTWV0YWRhdGFTZXJ2aWNlLmpzJztcbmltcG9ydCB7IE1lbW9yeVNpbmdsZUNhY2hlIH0gZnJvbSAnQC9taXNjL2NhY2hlLmpzJztcbmltcG9ydCB0eXBlIHsgTWlJbnN0YW5jZSB9IGZyb20gJ0AvbW9kZWxzL0luc3RhbmNlLmpzJztcbmltcG9ydCBJbnN0YW5jZUNoYXJ0IGZyb20gJ0AvY29yZS9jaGFydC9jaGFydHMvaW5zdGFuY2UuanMnO1xuaW1wb3J0IEFwUmVxdWVzdENoYXJ0IGZyb20gJ0AvY29yZS9jaGFydC9jaGFydHMvYXAtcmVxdWVzdC5qcyc7XG5pbXBvcnQgRmVkZXJhdGlvbkNoYXJ0IGZyb20gJ0AvY29yZS9jaGFydC9jaGFydHMvZmVkZXJhdGlvbi5qcyc7XG5pbXBvcnQgeyBTdGF0dXNFcnJvciB9IGZyb20gJ0AvbWlzYy9zdGF0dXMtZXJyb3IuanMnO1xuaW1wb3J0IHsgVXRpbGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvVXRpbGl0eVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgYmluZFRoaXMgfSBmcm9tICdAL2RlY29yYXRvcnMuanMnO1xuaW1wb3J0IHsgUXVldWVMb2dnZXJTZXJ2aWNlIH0gZnJvbSAnLi4vUXVldWVMb2dnZXJTZXJ2aWNlLmpzJztcbmltcG9ydCB0eXBlIHsgRGVsaXZlckpvYkRhdGEgfSBmcm9tICcuLi90eXBlcy5qcyc7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBjbGFzcyBEZWxpdmVyUHJvY2Vzc29yU2VydmljZSB7XG5cdHByaXZhdGUgbG9nZ2VyOiBMb2dnZXI7XG5cdHByaXZhdGUgc3VzcGVuZGVkSG9zdHNDYWNoZTogTWVtb3J5U2luZ2xlQ2FjaGU8TWlJbnN0YW5jZVtdPjtcblx0cHJpdmF0ZSBsYXRlc3Q6IHN0cmluZyB8IG51bGw7XG5cblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5tZXRhKVxuXHRcdHByaXZhdGUgbWV0YTogTWlNZXRhLFxuXG5cdFx0QEluamVjdChESS5pbnN0YW5jZXNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgaW5zdGFuY2VzUmVwb3NpdG9yeTogSW5zdGFuY2VzUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgdXRpbGl0eVNlcnZpY2U6IFV0aWxpdHlTZXJ2aWNlLFxuXHRcdHByaXZhdGUgZmVkZXJhdGVkSW5zdGFuY2VTZXJ2aWNlOiBGZWRlcmF0ZWRJbnN0YW5jZVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBmZXRjaEluc3RhbmNlTWV0YWRhdGFTZXJ2aWNlOiBGZXRjaEluc3RhbmNlTWV0YWRhdGFTZXJ2aWNlLFxuXHRcdHByaXZhdGUgYXBSZXF1ZXN0U2VydmljZTogQXBSZXF1ZXN0U2VydmljZSxcblx0XHRwcml2YXRlIGluc3RhbmNlQ2hhcnQ6IEluc3RhbmNlQ2hhcnQsXG5cdFx0cHJpdmF0ZSBhcFJlcXVlc3RDaGFydDogQXBSZXF1ZXN0Q2hhcnQsXG5cdFx0cHJpdmF0ZSBmZWRlcmF0aW9uQ2hhcnQ6IEZlZGVyYXRpb25DaGFydCxcblx0XHRwcml2YXRlIHF1ZXVlTG9nZ2VyU2VydmljZTogUXVldWVMb2dnZXJTZXJ2aWNlLFxuXHQpIHtcblx0XHR0aGlzLmxvZ2dlciA9IHRoaXMucXVldWVMb2dnZXJTZXJ2aWNlLmxvZ2dlci5jcmVhdGVTdWJMb2dnZXIoJ2RlbGl2ZXInKTtcblx0XHR0aGlzLnN1c3BlbmRlZEhvc3RzQ2FjaGUgPSBuZXcgTWVtb3J5U2luZ2xlQ2FjaGU8TWlJbnN0YW5jZVtdPigxMDAwICogNjAgKiA2MCk7IC8vIDFoXG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIHByb2Nlc3Moam9iOiBCdWxsLkpvYjxEZWxpdmVySm9iRGF0YT4pOiBQcm9taXNlPHN0cmluZz4ge1xuXHRcdGNvbnN0IHsgaG9zdCB9ID0gbmV3IFVSTChqb2IuZGF0YS50byk7XG5cblx0XHRpZiAoIXRoaXMudXRpbGl0eVNlcnZpY2UuaXNGZWRlcmF0aW9uQWxsb3dlZFVyaShqb2IuZGF0YS50bykpIHtcblx0XHRcdHJldHVybiAnc2tpcCAoYmxvY2tlZCknO1xuXHRcdH1cblxuXHRcdC8vIGlzU3VzcGVuZGVk44Gq44KJ5Lit5patXG5cdFx0bGV0IHN1c3BlbmRlZEhvc3RzID0gdGhpcy5zdXNwZW5kZWRIb3N0c0NhY2hlLmdldCgpO1xuXHRcdGlmIChzdXNwZW5kZWRIb3N0cyA9PSBudWxsKSB7XG5cdFx0XHRzdXNwZW5kZWRIb3N0cyA9IGF3YWl0IHRoaXMuaW5zdGFuY2VzUmVwb3NpdG9yeS5maW5kKHtcblx0XHRcdFx0d2hlcmU6IHtcblx0XHRcdFx0XHRzdXNwZW5zaW9uU3RhdGU6IE5vdCgnbm9uZScpLFxuXHRcdFx0XHR9LFxuXHRcdFx0fSk7XG5cdFx0XHR0aGlzLnN1c3BlbmRlZEhvc3RzQ2FjaGUuc2V0KHN1c3BlbmRlZEhvc3RzKTtcblx0XHR9XG5cdFx0aWYgKHN1c3BlbmRlZEhvc3RzLm1hcCh4ID0+IHguaG9zdCkuaW5jbHVkZXModGhpcy51dGlsaXR5U2VydmljZS50b1B1bnkoaG9zdCkpKSB7XG5cdFx0XHRyZXR1cm4gJ3NraXAgKHN1c3BlbmRlZCknO1xuXHRcdH1cblxuXHRcdGNvbnN0IGkgPSBhd2FpdCAodGhpcy5tZXRhLmVuYWJsZVN0YXRzRm9yRmVkZXJhdGVkSW5zdGFuY2VzXG5cdFx0XHQ/IHRoaXMuZmVkZXJhdGVkSW5zdGFuY2VTZXJ2aWNlLmZldGNoT3JSZWdpc3Rlcihob3N0KVxuXHRcdFx0OiB0aGlzLmZlZGVyYXRlZEluc3RhbmNlU2VydmljZS5mZXRjaChob3N0KSk7XG5cblx0XHQvLyBzdXNwZW5kIHNlcnZlciBieSBzb2Z0d2FyZVxuXHRcdGlmIChpICE9IG51bGwgJiYgdGhpcy51dGlsaXR5U2VydmljZS5pc0RlbGl2ZXJTdXNwZW5kZWRTb2Z0d2FyZShpKSkge1xuXHRcdFx0cmV0dXJuICdza2lwIChzb2Z0d2FyZSBzdXNwZW5kZWQpJztcblx0XHR9XG5cblx0XHR0cnkge1xuXHRcdFx0YXdhaXQgdGhpcy5hcFJlcXVlc3RTZXJ2aWNlLnNpZ25lZFBvc3Qoam9iLmRhdGEudXNlciwgam9iLmRhdGEudG8sIGpvYi5kYXRhLmNvbnRlbnQsIGpvYi5kYXRhLmRpZ2VzdCk7XG5cblx0XHRcdHRoaXMuYXBSZXF1ZXN0Q2hhcnQuZGVsaXZlclN1Y2MoKTtcblx0XHRcdHRoaXMuZmVkZXJhdGlvbkNoYXJ0LmRlbGl2ZXJkKGhvc3QsIHRydWUpO1xuXG5cdFx0XHQvLyBVcGRhdGUgaW5zdGFuY2Ugc3RhdHNcblx0XHRcdHByb2Nlc3MubmV4dFRpY2soYXN5bmMgKCkgPT4ge1xuXHRcdFx0XHRpZiAoaSA9PSBudWxsKSByZXR1cm47XG5cblx0XHRcdFx0aWYgKGkuaXNOb3RSZXNwb25kaW5nKSB7XG5cdFx0XHRcdFx0dGhpcy5mZWRlcmF0ZWRJbnN0YW5jZVNlcnZpY2UudXBkYXRlKGkuaWQsIHtcblx0XHRcdFx0XHRcdGlzTm90UmVzcG9uZGluZzogZmFsc2UsXG5cdFx0XHRcdFx0XHRub3RSZXNwb25kaW5nU2luY2U6IG51bGwsXG5cdFx0XHRcdFx0fSk7XG5cdFx0XHRcdH1cblxuXHRcdFx0XHRpZiAodGhpcy5tZXRhLmVuYWJsZVN0YXRzRm9yRmVkZXJhdGVkSW5zdGFuY2VzKSB7XG5cdFx0XHRcdFx0dGhpcy5mZXRjaEluc3RhbmNlTWV0YWRhdGFTZXJ2aWNlLmZldGNoSW5zdGFuY2VNZXRhZGF0YShpKTtcblx0XHRcdFx0fVxuXG5cdFx0XHRcdGlmICh0aGlzLm1ldGEuZW5hYmxlQ2hhcnRzRm9yRmVkZXJhdGVkSW5zdGFuY2VzKSB7XG5cdFx0XHRcdFx0dGhpcy5pbnN0YW5jZUNoYXJ0LnJlcXVlc3RTZW50KGkuaG9zdCwgdHJ1ZSk7XG5cdFx0XHRcdH1cblx0XHRcdH0pO1xuXG5cdFx0XHRyZXR1cm4gJ1N1Y2Nlc3MnO1xuXHRcdH0gY2F0Y2ggKHJlcykge1xuXHRcdFx0dGhpcy5hcFJlcXVlc3RDaGFydC5kZWxpdmVyRmFpbCgpO1xuXHRcdFx0dGhpcy5mZWRlcmF0aW9uQ2hhcnQuZGVsaXZlcmQoaG9zdCwgZmFsc2UpO1xuXG5cdFx0XHQvLyBVcGRhdGUgaW5zdGFuY2Ugc3RhdHNcblx0XHRcdHRoaXMuZmVkZXJhdGVkSW5zdGFuY2VTZXJ2aWNlLmZldGNoT3JSZWdpc3Rlcihob3N0KS50aGVuKGkgPT4ge1xuXHRcdFx0XHRpZiAoIWkuaXNOb3RSZXNwb25kaW5nKSB7XG5cdFx0XHRcdFx0dGhpcy5mZWRlcmF0ZWRJbnN0YW5jZVNlcnZpY2UudXBkYXRlKGkuaWQsIHtcblx0XHRcdFx0XHRcdGlzTm90UmVzcG9uZGluZzogdHJ1ZSxcblx0XHRcdFx0XHRcdG5vdFJlc3BvbmRpbmdTaW5jZTogbmV3IERhdGUoKSxcblx0XHRcdFx0XHR9KTtcblx0XHRcdFx0fSBlbHNlIGlmIChpLm5vdFJlc3BvbmRpbmdTaW5jZSkge1xuXHRcdFx0XHRcdC8vIDHpgLHplpPku6XkuIrkuI3pgJrjgarjgonjgrXjgrnjg5rjg7Pjg4lcblx0XHRcdFx0XHRpZiAoaS5zdXNwZW5zaW9uU3RhdGUgPT09ICdub25lJyAmJiBpLm5vdFJlc3BvbmRpbmdTaW5jZS5nZXRUaW1lKCkgPD0gRGF0ZS5ub3coKSAtIDEwMDAgKiA2MCAqIDYwICogMjQgKiA3KSB7XG5cdFx0XHRcdFx0XHR0aGlzLmZlZGVyYXRlZEluc3RhbmNlU2VydmljZS51cGRhdGUoaS5pZCwge1xuXHRcdFx0XHRcdFx0XHRzdXNwZW5zaW9uU3RhdGU6ICdhdXRvU3VzcGVuZGVkRm9yTm90UmVzcG9uZGluZycsXG5cdFx0XHRcdFx0XHR9KTtcblx0XHRcdFx0XHR9XG5cdFx0XHRcdH0gZWxzZSB7XG5cdFx0XHRcdFx0Ly8gaXNOb3RSZXNwb25kaW5n44GMdHJ1ZeOBp25vdFJlc3BvbmRpbmdTaW5jZeOBjG51bGzjga7loLTlkIjjga9ub3RSZXNwb25kaW5nU2luY2XjgpLjgrvjg4Pjg4hcblx0XHRcdFx0XHQvLyBub3RSZXNwb25kaW5nU2luY2Xjga/mlrDjgZ/jgarmqZ/og73jgarjga7jgafjgIHjgZ3jgozku6XliY3jga7jg4fjg7zjgr/jgavjga9ub3RSZXNwb25kaW5nU2luY2XjgYzjgarjgYTloLTlkIjjgYzjgYLjgotcblx0XHRcdFx0XHR0aGlzLmZlZGVyYXRlZEluc3RhbmNlU2VydmljZS51cGRhdGUoaS5pZCwge1xuXHRcdFx0XHRcdFx0bm90UmVzcG9uZGluZ1NpbmNlOiBuZXcgRGF0ZSgpLFxuXHRcdFx0XHRcdH0pO1xuXHRcdFx0XHR9XG5cblx0XHRcdFx0aWYgKHRoaXMubWV0YS5lbmFibGVDaGFydHNGb3JGZWRlcmF0ZWRJbnN0YW5jZXMpIHtcblx0XHRcdFx0XHR0aGlzLmluc3RhbmNlQ2hhcnQucmVxdWVzdFNlbnQoaS5ob3N0LCBmYWxzZSk7XG5cdFx0XHRcdH1cblx0XHRcdH0pO1xuXG5cdFx0XHRpZiAocmVzIGluc3RhbmNlb2YgU3RhdHVzRXJyb3IpIHtcblx0XHRcdFx0Ly8gNHh4XG5cdFx0XHRcdGlmICghcmVzLmlzUmV0cnlhYmxlKSB7XG5cdFx0XHRcdFx0Ly8g55u45omL44GM6ZaJ6Y6W44GX44Gm44GE44KL44GT44Go44KS5piO56S644GX44Gm44GE44KL44Gf44KB44CB6YWN6YCB5YGc5q2i44GZ44KLXG5cdFx0XHRcdFx0aWYgKGpvYi5kYXRhLmlzU2hhcmVkSW5ib3ggJiYgcmVzLnN0YXR1c0NvZGUgPT09IDQxMCkge1xuXHRcdFx0XHRcdFx0dGhpcy5mZWRlcmF0ZWRJbnN0YW5jZVNlcnZpY2UuZmV0Y2hPclJlZ2lzdGVyKGhvc3QpLnRoZW4oaSA9PiB7XG5cdFx0XHRcdFx0XHRcdHRoaXMuZmVkZXJhdGVkSW5zdGFuY2VTZXJ2aWNlLnVwZGF0ZShpLmlkLCB7XG5cdFx0XHRcdFx0XHRcdFx0c3VzcGVuc2lvblN0YXRlOiAnZ29uZVN1c3BlbmRlZCcsXG5cdFx0XHRcdFx0XHRcdH0pO1xuXHRcdFx0XHRcdFx0fSk7XG5cdFx0XHRcdFx0XHR0aHJvdyBuZXcgQnVsbC5VbnJlY292ZXJhYmxlRXJyb3IoYCR7aG9zdH0gaXMgZ29uZWApO1xuXHRcdFx0XHRcdH1cblx0XHRcdFx0XHR0aHJvdyBuZXcgQnVsbC5VbnJlY292ZXJhYmxlRXJyb3IoYCR7cmVzLnN0YXR1c0NvZGV9ICR7cmVzLnN0YXR1c01lc3NhZ2V9YCk7XG5cdFx0XHRcdH1cblxuXHRcdFx0XHQvLyA1eHggZXRjLlxuXHRcdFx0XHR0aHJvdyBuZXcgRXJyb3IoYCR7cmVzLnN0YXR1c0NvZGV9ICR7cmVzLnN0YXR1c01lc3NhZ2V9YCk7XG5cdFx0XHR9IGVsc2Uge1xuXHRcdFx0XHQvLyBETlMgZXJyb3IsIHNvY2tldCBlcnJvciwgdGltZW91dCAuLi5cblx0XHRcdFx0dGhyb3cgcmVzO1xuXHRcdFx0fVxuXHRcdH1cblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdCIsIkluamVjdGFibGUiLCJCdWxsIiwiTm90IiwiREkiLCJBcFJlcXVlc3RTZXJ2aWNlIiwiRmVkZXJhdGVkSW5zdGFuY2VTZXJ2aWNlIiwiRmV0Y2hJbnN0YW5jZU1ldGFkYXRhU2VydmljZSIsIk1lbW9yeVNpbmdsZUNhY2hlIiwiSW5zdGFuY2VDaGFydCIsIkFwUmVxdWVzdENoYXJ0IiwiRmVkZXJhdGlvbkNoYXJ0IiwiU3RhdHVzRXJyb3IiLCJVdGlsaXR5U2VydmljZSIsImJpbmRUaGlzIiwiUXVldWVMb2dnZXJTZXJ2aWNlIiwiRGVsaXZlclByb2Nlc3NvclNlcnZpY2UiLCJsb2dnZXIiLCJzdXNwZW5kZWRIb3N0c0NhY2hlIiwibGF0ZXN0IiwibWV0YSIsImluc3RhbmNlc1JlcG9zaXRvcnkiLCJ1dGlsaXR5U2VydmljZSIsImZlZGVyYXRlZEluc3RhbmNlU2VydmljZSIsImZldGNoSW5zdGFuY2VNZXRhZGF0YVNlcnZpY2UiLCJhcFJlcXVlc3RTZXJ2aWNlIiwiaW5zdGFuY2VDaGFydCIsImFwUmVxdWVzdENoYXJ0IiwiZmVkZXJhdGlvbkNoYXJ0IiwicXVldWVMb2dnZXJTZXJ2aWNlIiwiY3JlYXRlU3ViTG9nZ2VyIiwicHJvY2VzcyIsImpvYiIsImhvc3QiLCJVUkwiLCJkYXRhIiwidG8iLCJpc0ZlZGVyYXRpb25BbGxvd2VkVXJpIiwic3VzcGVuZGVkSG9zdHMiLCJnZXQiLCJmaW5kIiwid2hlcmUiLCJzdXNwZW5zaW9uU3RhdGUiLCJzZXQiLCJtYXAiLCJ4IiwiaW5jbHVkZXMiLCJ0b1B1bnkiLCJpIiwiZW5hYmxlU3RhdHNGb3JGZWRlcmF0ZWRJbnN0YW5jZXMiLCJmZXRjaE9yUmVnaXN0ZXIiLCJmZXRjaCIsImlzRGVsaXZlclN1c3BlbmRlZFNvZnR3YXJlIiwic2lnbmVkUG9zdCIsInVzZXIiLCJjb250ZW50IiwiZGlnZXN0IiwiZGVsaXZlclN1Y2MiLCJkZWxpdmVyZCIsIm5leHRUaWNrIiwiaXNOb3RSZXNwb25kaW5nIiwidXBkYXRlIiwiaWQiLCJub3RSZXNwb25kaW5nU2luY2UiLCJmZXRjaEluc3RhbmNlTWV0YWRhdGEiLCJlbmFibGVDaGFydHNGb3JGZWRlcmF0ZWRJbnN0YW5jZXMiLCJyZXF1ZXN0U2VudCIsInJlcyIsImRlbGl2ZXJGYWlsIiwidGhlbiIsIkRhdGUiLCJnZXRUaW1lIiwibm93IiwiaXNSZXRyeWFibGUiLCJpc1NoYXJlZEluYm94Iiwic3RhdHVzQ29kZSIsIlVucmVjb3ZlcmFibGVFcnJvciIsInN0YXR1c01lc3NhZ2UiLCJFcnJvciJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsWUFBWUMsVUFBVSxTQUFTO0FBQy9CLFNBQVNDLEdBQUcsUUFBUSxVQUFVO0FBQzlCLFNBQVNDLEVBQUUsUUFBUSxzQkFBa0I7QUFHckMsU0FBU0MsZ0JBQWdCLFFBQVEsNkNBQXlDO0FBQzFFLFNBQVNDLHdCQUF3QixRQUFRLHlDQUFxQztBQUM5RSxTQUFTQyw0QkFBNEIsUUFBUSw2Q0FBeUM7QUFDdEYsU0FBU0MsaUJBQWlCLFFBQVEsc0JBQWtCO0FBRXBELE9BQU9DLG1CQUFtQixzQ0FBa0M7QUFDNUQsT0FBT0Msb0JBQW9CLHdDQUFvQztBQUMvRCxPQUFPQyxxQkFBcUIsd0NBQW9DO0FBQ2hFLFNBQVNDLFdBQVcsUUFBUSw2QkFBeUI7QUFDckQsU0FBU0MsY0FBYyxRQUFRLCtCQUEyQjtBQUMxRCxTQUFTQyxRQUFRLFFBQVEsc0JBQWtCO0FBQzNDLFNBQVNDLGtCQUFrQixRQUFRLDJCQUEyQjtBQUk5RCxPQUFPLE1BQU1DOzs7Ozs7Ozs7OztJQUNKQyxPQUFlO0lBQ2ZDLG9CQUFxRDtJQUNyREMsT0FBc0I7SUFFOUIsWUFDQyxBQUNRQyxJQUFZLEVBRXBCLEFBQ1FDLG1CQUF3QyxFQUVoRCxBQUFRQyxjQUE4QixFQUN0QyxBQUFRQyx3QkFBa0QsRUFDMUQsQUFBUUMsNEJBQTBELEVBQ2xFLEFBQVFDLGdCQUFrQyxFQUMxQyxBQUFRQyxhQUE0QixFQUNwQyxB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