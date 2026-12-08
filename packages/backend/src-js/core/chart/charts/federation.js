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
 */ import { Injectable, Inject } from "@nestjs/common";
import { DataSource } from "typeorm";
import * as Redis from "ioredis";
import { DI } from "../../../di-symbols.js";
import { bindThis } from "../../../decorators.js";
import { acquireChartInsertLock } from "../../../misc/distributed-lock.js";
import Chart from "../core.js";
import { ChartLoggerService } from "../ChartLoggerService.js";
import { name, schema } from "./entities/federation.js";
export default class FederationChart extends Chart {
    db;
    meta;
    redisClient;
    followingsRepository;
    instancesRepository;
    chartLoggerService;
    constructor(db, meta, redisClient, followingsRepository, instancesRepository, chartLoggerService){
        super(db, (k)=>acquireChartInsertLock(redisClient, k), chartLoggerService.logger, name, schema), this.db = db, this.meta = meta, this.redisClient = redisClient, this.followingsRepository = followingsRepository, this.instancesRepository = instancesRepository, this.chartLoggerService = chartLoggerService;
    }
    async tickMajor() {
        return {};
    }
    async tickMinor() {
        const suspendedInstancesQuery = this.instancesRepository.createQueryBuilder('instance').select('instance.host').where('instance.suspensionState != \'none\'');
        const pubsubSubQuery = this.followingsRepository.createQueryBuilder('f').select('f.followerHost').where('f.followerHost IS NOT NULL');
        const subInstancesQuery = this.followingsRepository.createQueryBuilder('f').select('f.followeeHost').where('f.followeeHost IS NOT NULL');
        const pubInstancesQuery = this.followingsRepository.createQueryBuilder('f').select('f.followerHost').where('f.followerHost IS NOT NULL');
        const [sub, pub, pubsub, subActive, pubActive] = await Promise.all([
            this.followingsRepository.createQueryBuilder('following').select('COUNT(DISTINCT following.followeeHost)').where('following.followeeHost IS NOT NULL').andWhere(this.meta.blockedHosts.length === 0 ? '1=1' : 'following.followeeHost NOT ILIKE ALL(ARRAY[:...blocked])', {
                blocked: this.meta.blockedHosts.flatMap((x)=>[
                        x,
                        `%.${x}`
                    ])
            }).andWhere(`following.followeeHost NOT IN (${suspendedInstancesQuery.getQuery()})`).getRawOne().then((x)=>parseInt(x.count, 10)),
            this.followingsRepository.createQueryBuilder('following').select('COUNT(DISTINCT following.followerHost)').where('following.followerHost IS NOT NULL').andWhere(this.meta.blockedHosts.length === 0 ? '1=1' : 'following.followerHost NOT ILIKE ALL(ARRAY[:...blocked])', {
                blocked: this.meta.blockedHosts.flatMap((x)=>[
                        x,
                        `%.${x}`
                    ])
            }).andWhere(`following.followerHost NOT IN (${suspendedInstancesQuery.getQuery()})`).getRawOne().then((x)=>parseInt(x.count, 10)),
            this.followingsRepository.createQueryBuilder('following').select('COUNT(DISTINCT following.followeeHost)').where('following.followeeHost IS NOT NULL').andWhere(this.meta.blockedHosts.length === 0 ? '1=1' : 'following.followeeHost NOT ILIKE ALL(ARRAY[:...blocked])', {
                blocked: this.meta.blockedHosts.flatMap((x)=>[
                        x,
                        `%.${x}`
                    ])
            }).andWhere(`following.followeeHost NOT IN (${suspendedInstancesQuery.getQuery()})`).andWhere(`following.followeeHost IN (${pubsubSubQuery.getQuery()})`).setParameters(pubsubSubQuery.getParameters()).getRawOne().then((x)=>parseInt(x.count, 10)),
            this.instancesRepository.createQueryBuilder('instance').select('COUNT(instance.id)').where(`instance.host IN (${subInstancesQuery.getQuery()})`).andWhere(this.meta.blockedHosts.length === 0 ? '1=1' : 'instance.host NOT ILIKE ALL(ARRAY[:...blocked])', {
                blocked: this.meta.blockedHosts.flatMap((x)=>[
                        x,
                        `%.${x}`
                    ])
            }).andWhere('instance.suspensionState = \'none\'').andWhere('instance.isNotResponding = false').getRawOne().then((x)=>parseInt(x.count, 10)),
            this.instancesRepository.createQueryBuilder('instance').select('COUNT(instance.id)').where(`instance.host IN (${pubInstancesQuery.getQuery()})`).andWhere(this.meta.blockedHosts.length === 0 ? '1=1' : 'instance.host NOT ILIKE ALL(ARRAY[:...blocked])', {
                blocked: this.meta.blockedHosts.flatMap((x)=>[
                        x,
                        `%.${x}`
                    ])
            }).andWhere('instance.suspensionState = \'none\'').andWhere('instance.isNotResponding = false').getRawOne().then((x)=>parseInt(x.count, 10))
        ]);
        return {
            'sub': sub,
            'pub': pub,
            'pubsub': pubsub,
            'subActive': subActive,
            'pubActive': pubActive
        };
    }
    async deliverd(host, succeeded) {
        await this.commit(succeeded ? {
            'deliveredInstances': [
                host
            ]
        } : {
            'stalled': [
                host
            ]
        });
    }
    async inbox(host) {
        await this.commit({
            'inboxInstances': [
                host
            ]
        });
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String,
        Boolean
    ]),
    _ts_metadata("design:returntype", Promise)
], FederationChart.prototype, "deliverd", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String
    ]),
    _ts_metadata("design:returntype", Promise)
], FederationChart.prototype, "inbox", null);
FederationChart = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.db)),
    _ts_param(1, Inject(DI.meta)),
    _ts_param(2, Inject(DI.redis)),
    _ts_param(3, Inject(DI.followingsRepository)),
    _ts_param(4, Inject(DI.instancesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof DataSource === "undefined" ? Object : DataSource,
        typeof MiMeta === "undefined" ? Object : MiMeta,
        typeof Redis === "undefined" || typeof Redis.Redis === "undefined" ? Object : Redis.Redis,
        typeof FollowingsRepository === "undefined" ? Object : FollowingsRepository,
        typeof InstancesRepository === "undefined" ? Object : InstancesRepository,
        typeof ChartLoggerService === "undefined" ? Object : ChartLoggerService
    ])
], FederationChart);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9jb3JlL2NoYXJ0L2NoYXJ0cy9mZWRlcmF0aW9uLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3RhYmxlLCBJbmplY3QgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBEYXRhU291cmNlIH0gZnJvbSAndHlwZW9ybSc7XG5pbXBvcnQgKiBhcyBSZWRpcyBmcm9tICdpb3JlZGlzJztcbmltcG9ydCB0eXBlIHsgRm9sbG93aW5nc1JlcG9zaXRvcnksIEluc3RhbmNlc1JlcG9zaXRvcnksIE1pTWV0YSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHsgYmluZFRoaXMgfSBmcm9tICdAL2RlY29yYXRvcnMuanMnO1xuaW1wb3J0IHsgYWNxdWlyZUNoYXJ0SW5zZXJ0TG9jayB9IGZyb20gJ0AvbWlzYy9kaXN0cmlidXRlZC1sb2NrLmpzJztcbmltcG9ydCBDaGFydCBmcm9tICcuLi9jb3JlLmpzJztcbmltcG9ydCB7IENoYXJ0TG9nZ2VyU2VydmljZSB9IGZyb20gJy4uL0NoYXJ0TG9nZ2VyU2VydmljZS5qcyc7XG5pbXBvcnQgeyBuYW1lLCBzY2hlbWEgfSBmcm9tICcuL2VudGl0aWVzL2ZlZGVyYXRpb24uanMnO1xuaW1wb3J0IHR5cGUgeyBLVnMgfSBmcm9tICcuLi9jb3JlLmpzJztcblxuLyoqXG4gKiDjg5Xjgqfjg4fjg6zjg7zjgrfjg6fjg7PjgavplqLjgZnjgovjg4Hjg6Pjg7zjg4hcbiAqL1xuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgRmVkZXJhdGlvbkNoYXJ0IGV4dGVuZHMgQ2hhcnQ8dHlwZW9mIHNjaGVtYT4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLmRiKVxuXHRcdHByaXZhdGUgZGI6IERhdGFTb3VyY2UsXG5cblx0XHRASW5qZWN0KERJLm1ldGEpXG5cdFx0cHJpdmF0ZSBtZXRhOiBNaU1ldGEsXG5cblx0XHRASW5qZWN0KERJLnJlZGlzKVxuXHRcdHByaXZhdGUgcmVkaXNDbGllbnQ6IFJlZGlzLlJlZGlzLFxuXG5cdFx0QEluamVjdChESS5mb2xsb3dpbmdzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIGZvbGxvd2luZ3NSZXBvc2l0b3J5OiBGb2xsb3dpbmdzUmVwb3NpdG9yeSxcblxuXHRcdEBJbmplY3QoREkuaW5zdGFuY2VzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIGluc3RhbmNlc1JlcG9zaXRvcnk6IEluc3RhbmNlc1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIGNoYXJ0TG9nZ2VyU2VydmljZTogQ2hhcnRMb2dnZXJTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihkYiwgKGspID0+IGFjcXVpcmVDaGFydEluc2VydExvY2socmVkaXNDbGllbnQsIGspLCBjaGFydExvZ2dlclNlcnZpY2UubG9nZ2VyLCBuYW1lLCBzY2hlbWEpO1xuXHR9XG5cblx0cHJvdGVjdGVkIGFzeW5jIHRpY2tNYWpvcigpOiBQcm9taXNlPFBhcnRpYWw8S1ZzPHR5cGVvZiBzY2hlbWE+Pj4ge1xuXHRcdHJldHVybiB7XG5cdFx0fTtcblx0fVxuXG5cdHByb3RlY3RlZCBhc3luYyB0aWNrTWlub3IoKTogUHJvbWlzZTxQYXJ0aWFsPEtWczx0eXBlb2Ygc2NoZW1hPj4+IHtcblx0XHRjb25zdCBzdXNwZW5kZWRJbnN0YW5jZXNRdWVyeSA9IHRoaXMuaW5zdGFuY2VzUmVwb3NpdG9yeS5jcmVhdGVRdWVyeUJ1aWxkZXIoJ2luc3RhbmNlJylcblx0XHRcdC5zZWxlY3QoJ2luc3RhbmNlLmhvc3QnKVxuXHRcdFx0LndoZXJlKCdpbnN0YW5jZS5zdXNwZW5zaW9uU3RhdGUgIT0gXFwnbm9uZVxcJycpO1xuXG5cdFx0Y29uc3QgcHVic3ViU3ViUXVlcnkgPSB0aGlzLmZvbGxvd2luZ3NSZXBvc2l0b3J5LmNyZWF0ZVF1ZXJ5QnVpbGRlcignZicpXG5cdFx0XHQuc2VsZWN0KCdmLmZvbGxvd2VySG9zdCcpXG5cdFx0XHQud2hlcmUoJ2YuZm9sbG93ZXJIb3N0IElTIE5PVCBOVUxMJyk7XG5cblx0XHRjb25zdCBzdWJJbnN0YW5jZXNRdWVyeSA9IHRoaXMuZm9sbG93aW5nc1JlcG9zaXRvcnkuY3JlYXRlUXVlcnlCdWlsZGVyKCdmJylcblx0XHRcdC5zZWxlY3QoJ2YuZm9sbG93ZWVIb3N0Jylcblx0XHRcdC53aGVyZSgnZi5mb2xsb3dlZUhvc3QgSVMgTk9UIE5VTEwnKTtcblxuXHRcdGNvbnN0IHB1Ykluc3RhbmNlc1F1ZXJ5ID0gdGhpcy5mb2xsb3dpbmdzUmVwb3NpdG9yeS5jcmVhdGVRdWVyeUJ1aWxkZXIoJ2YnKVxuXHRcdFx0LnNlbGVjdCgnZi5mb2xsb3dlckhvc3QnKVxuXHRcdFx0LndoZXJlKCdmLmZvbGxvd2VySG9zdCBJUyBOT1QgTlVMTCcpO1xuXG5cdFx0Y29uc3QgW3N1YiwgcHViLCBwdWJzdWIsIHN1YkFjdGl2ZSwgcHViQWN0aXZlXSA9IGF3YWl0IFByb21pc2UuYWxsKFtcblx0XHRcdHRoaXMuZm9sbG93aW5nc1JlcG9zaXRvcnkuY3JlYXRlUXVlcnlCdWlsZGVyKCdmb2xsb3dpbmcnKVxuXHRcdFx0XHQuc2VsZWN0KCdDT1VOVChESVNUSU5DVCBmb2xsb3dpbmcuZm9sbG93ZWVIb3N0KScpXG5cdFx0XHRcdC53aGVyZSgnZm9sbG93aW5nLmZvbGxvd2VlSG9zdCBJUyBOT1QgTlVMTCcpXG5cdFx0XHRcdC5hbmRXaGVyZSh0aGlzLm1ldGEuYmxvY2tlZEhvc3RzLmxlbmd0aCA9PT0gMCA/ICcxPTEnIDogJ2ZvbGxvd2luZy5mb2xsb3dlZUhvc3QgTk9UIElMSUtFIEFMTChBUlJBWVs6Li4uYmxvY2tlZF0pJywgeyBibG9ja2VkOiB0aGlzLm1ldGEuYmxvY2tlZEhvc3RzLmZsYXRNYXAoeCA9PiBbeCwgYCUuJHt4fWBdKSB9KVxuXHRcdFx0XHQuYW5kV2hlcmUoYGZvbGxvd2luZy5mb2xsb3dlZUhvc3QgTk9UIElOICgkeyBzdXNwZW5kZWRJbnN0YW5jZXNRdWVyeS5nZXRRdWVyeSgpIH0pYClcblx0XHRcdFx0LmdldFJhd09uZSgpXG5cdFx0XHRcdC50aGVuKHggPT4gcGFyc2VJbnQoeC5jb3VudCwgMTApKSxcblx0XHRcdHRoaXMuZm9sbG93aW5nc1JlcG9zaXRvcnkuY3JlYXRlUXVlcnlCdWlsZGVyKCdmb2xsb3dpbmcnKVxuXHRcdFx0XHQuc2VsZWN0KCdDT1VOVChESVNUSU5DVCBmb2xsb3dpbmcuZm9sbG93ZXJIb3N0KScpXG5cdFx0XHRcdC53aGVyZSgnZm9sbG93aW5nLmZvbGxvd2VySG9zdCBJUyBOT1QgTlVMTCcpXG5cdFx0XHRcdC5hbmRXaGVyZSh0aGlzLm1ldGEuYmxvY2tlZEhvc3RzLmxlbmd0aCA9PT0gMCA/ICcxPTEnIDogJ2ZvbGxvd2luZy5mb2xsb3dlckhvc3QgTk9UIElMSUtFIEFMTChBUlJBWVs6Li4uYmxvY2tlZF0pJywgeyBibG9ja2VkOiB0aGlzLm1ldGEuYmxvY2tlZEhvc3RzLmZsYXRNYXAoeCA9PiBbeCwgYCUuJHt4fWBdKSB9KVxuXHRcdFx0XHQuYW5kV2hlcmUoYGZvbGxvd2luZy5mb2xsb3dlckhvc3QgTk9UIElOICgkeyBzdXNwZW5kZWRJbnN0YW5jZXNRdWVyeS5nZXRRdWVyeSgpIH0pYClcblx0XHRcdFx0LmdldFJhd09uZSgpXG5cdFx0XHRcdC50aGVuKHggPT4gcGFyc2VJbnQoeC5jb3VudCwgMTApKSxcblx0XHRcdHRoaXMuZm9sbG93aW5nc1JlcG9zaXRvcnkuY3JlYXRlUXVlcnlCdWlsZGVyKCdmb2xsb3dpbmcnKVxuXHRcdFx0XHQuc2VsZWN0KCdDT1VOVChESVNUSU5DVCBmb2xsb3dpbmcuZm9sbG93ZWVIb3N0KScpXG5cdFx0XHRcdC53aGVyZSgnZm9sbG93aW5nLmZvbGxvd2VlSG9zdCBJUyBOT1QgTlVMTCcpXG5cdFx0XHRcdC5hbmRXaGVyZSh0aGlzLm1ldGEuYmxvY2tlZEhvc3RzLmxlbmd0aCA9PT0gMCA/ICcxPTEnIDogJ2ZvbGxvd2luZy5mb2xsb3dlZUhvc3QgTk9UIElMSUtFIEFMTChBUlJBWVs6Li4uYmxvY2tlZF0pJywgeyBibG9ja2VkOiB0aGlzLm1ldGEuYmxvY2tlZEhvc3RzLmZsYXRNYXAoeCA9PiBbeCwgYCUuJHt4fWBdKSB9KVxuXHRcdFx0XHQuYW5kV2hlcmUoYGZvbGxvd2luZy5mb2xsb3dlZUhvc3QgTk9UIElOICgkeyBzdXNwZW5kZWRJbnN0YW5jZXNRdWVyeS5nZXRRdWVyeSgpIH0pYClcblx0XHRcdFx0LmFuZFdoZXJlKGBmb2xsb3dpbmcuZm9sbG93ZWVIb3N0IElOICgkeyBwdWJzdWJTdWJRdWVyeS5nZXRRdWVyeSgpIH0pYClcblx0XHRcdFx0LnNldFBhcmFtZXRlcnMocHVic3ViU3ViUXVlcnkuZ2V0UGFyYW1ldGVycygpKVxuXHRcdFx0XHQuZ2V0UmF3T25lKClcblx0XHRcdFx0LnRoZW4oeCA9PiBwYXJzZUludCh4LmNvdW50LCAxMCkpLFxuXHRcdFx0dGhpcy5pbnN0YW5jZXNSZXBvc2l0b3J5LmNyZWF0ZVF1ZXJ5QnVpbGRlcignaW5zdGFuY2UnKVxuXHRcdFx0XHQuc2VsZWN0KCdDT1VOVChpbnN0YW5jZS5pZCknKVxuXHRcdFx0XHQud2hlcmUoYGluc3RhbmNlLmhvc3QgSU4gKCR7IHN1Ykluc3RhbmNlc1F1ZXJ5LmdldFF1ZXJ5KCkgfSlgKVxuXHRcdFx0XHQuYW5kV2hlcmUodGhpcy5tZXRhLmJsb2NrZWRIb3N0cy5sZW5ndGggPT09IDAgPyAnMT0xJyA6ICdpbnN0YW5jZS5ob3N0IE5PVCBJTElLRSBBTEwoQVJSQVlbOi4uLmJsb2NrZWRdKScsIHsgYmxvY2tlZDogdGhpcy5tZXRhLmJsb2NrZWRIb3N0cy5mbGF0TWFwKHggPT4gW3gsIGAlLiR7eH1gXSkgfSlcblx0XHRcdFx0LmFuZFdoZXJlKCdpbnN0YW5jZS5zdXNwZW5zaW9uU3RhdGUgPSBcXCdub25lXFwnJylcblx0XHRcdFx0LmFuZFdoZXJlKCdpbnN0YW5jZS5pc05vdFJlc3BvbmRpbmcgPSBmYWxzZScpXG5cdFx0XHRcdC5nZXRSYXdPbmUoKVxuXHRcdFx0XHQudGhlbih4ID0+IHBhcnNlSW50KHguY291bnQsIDEwKSksXG5cdFx0XHR0aGlzLmluc3RhbmNlc1JlcG9zaXRvcnkuY3JlYXRlUXVlcnlCdWlsZGVyKCdpbnN0YW5jZScpXG5cdFx0XHRcdC5zZWxlY3QoJ0NPVU5UKGluc3RhbmNlLmlkKScpXG5cdFx0XHRcdC53aGVyZShgaW5zdGFuY2UuaG9zdCBJTiAoJHsgcHViSW5zdGFuY2VzUXVlcnkuZ2V0UXVlcnkoKSB9KWApXG5cdFx0XHRcdC5hbmRXaGVyZSh0aGlzLm1ldGEuYmxvY2tlZEhvc3RzLmxlbmd0aCA9PT0gMCA/ICcxPTEnIDogJ2luc3RhbmNlLmhvc3QgTk9UIElMSUtFIEFMTChBUlJBWVs6Li4uYmxvY2tlZF0pJywgeyBibG9ja2VkOiB0aGlzLm1ldGEuYmxvY2tlZEhvc3RzLmZsYXRNYXAoeCA9PiBbeCwgYCUuJHt4fWBdKSB9KVxuXHRcdFx0XHQuYW5kV2hlcmUoJ2luc3RhbmNlLnN1c3BlbnNpb25TdGF0ZSA9IFxcJ25vbmVcXCcnKVxuXHRcdFx0XHQuYW5kV2hlcmUoJ2luc3RhbmNlLmlzTm90UmVzcG9uZGluZyA9IGZhbHNlJylcblx0XHRcdFx0LmdldFJhd09uZSgpXG5cdFx0XHRcdC50aGVuKHggPT4gcGFyc2VJbnQoeC5jb3VudCwgMTApKSxcblx0XHRdKTtcblxuXHRcdHJldHVybiB7XG5cdFx0XHQnc3ViJzogc3ViLFxuXHRcdFx0J3B1Yic6IHB1Yixcblx0XHRcdCdwdWJzdWInOiBwdWJzdWIsXG5cdFx0XHQnc3ViQWN0aXZlJzogc3ViQWN0aXZlLFxuXHRcdFx0J3B1YkFjdGl2ZSc6IHB1YkFjdGl2ZSxcblx0XHR9O1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBkZWxpdmVyZChob3N0OiBzdHJpbmcsIHN1Y2NlZWRlZDogYm9vbGVhbik6IFByb21pc2U8dm9pZD4ge1xuXHRcdGF3YWl0IHRoaXMuY29tbWl0KHN1Y2NlZWRlZCA/IHtcblx0XHRcdCdkZWxpdmVyZWRJbnN0YW5jZXMnOiBbaG9zdF0sXG5cdFx0fSA6IHtcblx0XHRcdCdzdGFsbGVkJzogW2hvc3RdLFxuXHRcdH0pO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBpbmJveChob3N0OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcblx0XHRhd2FpdCB0aGlzLmNvbW1pdCh7XG5cdFx0XHQnaW5ib3hJbnN0YW5jZXMnOiBbaG9zdF0sXG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3RhYmxlIiwiSW5qZWN0IiwiRGF0YVNvdXJjZSIsIlJlZGlzIiwiREkiLCJiaW5kVGhpcyIsImFjcXVpcmVDaGFydEluc2VydExvY2siLCJDaGFydCIsIkNoYXJ0TG9nZ2VyU2VydmljZSIsIm5hbWUiLCJzY2hlbWEiLCJGZWRlcmF0aW9uQ2hhcnQiLCJkYiIsIm1ldGEiLCJyZWRpc0NsaWVudCIsImZvbGxvd2luZ3NSZXBvc2l0b3J5IiwiaW5zdGFuY2VzUmVwb3NpdG9yeSIsImNoYXJ0TG9nZ2VyU2VydmljZSIsImsiLCJsb2dnZXIiLCJ0aWNrTWFqb3IiLCJ0aWNrTWlub3IiLCJzdXNwZW5kZWRJbnN0YW5jZXNRdWVyeSIsImNyZWF0ZVF1ZXJ5QnVpbGRlciIsInNlbGVjdCIsIndoZXJlIiwicHVic3ViU3ViUXVlcnkiLCJzdWJJbnN0YW5jZXNRdWVyeSIsInB1Ykluc3RhbmNlc1F1ZXJ5Iiwic3ViIiwicHViIiwicHVic3ViIiwic3ViQWN0aXZlIiwicHViQWN0aXZlIiwiUHJvbWlzZSIsImFsbCIsImFuZFdoZXJlIiwiYmxvY2tlZEhvc3RzIiwibGVuZ3RoIiwiYmxvY2tlZCIsImZsYXRNYXAiLCJ4IiwiZ2V0UXVlcnkiLCJnZXRSYXdPbmUiLCJ0aGVuIiwicGFyc2VJbnQiLCJjb3VudCIsInNldFBhcmFtZXRlcnMiLCJnZXRQYXJhbWV0ZXJzIiwiZGVsaXZlcmQiLCJob3N0Iiwic3VjY2VlZGVkIiwiY29tbWl0IiwiaW5ib3giLCJyZWRpcyJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxVQUFVLEVBQUVDLE1BQU0sUUFBUSxpQkFBaUI7QUFDcEQsU0FBU0MsVUFBVSxRQUFRLFVBQVU7QUFDckMsWUFBWUMsV0FBVyxVQUFVO0FBRWpDLFNBQVNDLEVBQUUsUUFBUSx5QkFBa0I7QUFDckMsU0FBU0MsUUFBUSxRQUFRLHlCQUFrQjtBQUMzQyxTQUFTQyxzQkFBc0IsUUFBUSxvQ0FBNkI7QUFDcEUsT0FBT0MsV0FBVyxhQUFhO0FBQy9CLFNBQVNDLGtCQUFrQixRQUFRLDJCQUEyQjtBQUM5RCxTQUFTQyxJQUFJLEVBQUVDLE1BQU0sUUFBUSwyQkFBMkI7QUFPeEQsZUFBZSxNQUFNQyx3QkFBd0JKOzs7Ozs7O0lBQzVDLFlBQ0MsQUFDUUssRUFBYyxFQUV0QixBQUNRQyxJQUFZLEVBRXBCLEFBQ1FDLFdBQXdCLEVBRWhDLEFBQ1FDLG9CQUEwQyxFQUVsRCxBQUNRQyxtQkFBd0MsRUFFaEQsQUFBUUMsa0JBQXNDLENBQzdDO1FBQ0QsS0FBSyxDQUFDTCxJQUFJLENBQUNNLElBQU1aLHVCQUF1QlEsYUFBYUksSUFBSUQsbUJBQW1CRSxNQUFNLEVBQUVWLE1BQU1DLGNBaEJsRkUsS0FBQUEsU0FHQUMsT0FBQUEsV0FHQUMsY0FBQUEsa0JBR0FDLHVCQUFBQSwyQkFHQUMsc0JBQUFBLDBCQUVBQyxxQkFBQUE7SUFHVDtJQUVBLE1BQWdCRyxZQUFrRDtRQUNqRSxPQUFPLENBQ1A7SUFDRDtJQUVBLE1BQWdCQyxZQUFrRDtRQUNqRSxNQUFNQywwQkFBMEIsSUFBSSxDQUFDTixtQkFBbUIsQ0FBQ08sa0JBQWtCLENBQUMsWUFDMUVDLE1BQU0sQ0FBQyxpQkFDUEMsS0FBSyxDQUFDO1FBRVIsTUFBTUMsaUJBQWlCLElBQUksQ0FBQ1gsb0JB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