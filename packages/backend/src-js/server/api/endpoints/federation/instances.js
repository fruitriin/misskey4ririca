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
import { Endpoint } from "../../endpoint-base.js";
import { InstanceEntityService } from "../../../../core/entities/InstanceEntityService.js";
import { MetaService } from "../../../../core/MetaService.js";
import { DI } from "../../../../di-symbols.js";
import { sqlLikeEscape } from "../../../../misc/sql-like-escape.js";
export const meta = {
    tags: [
        'federation'
    ],
    requireCredential: false,
    allowGet: true,
    cacheSec: 3600,
    res: {
        type: 'array',
        optional: false,
        nullable: false,
        items: {
            type: 'object',
            optional: false,
            nullable: false,
            ref: 'FederationInstance'
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        host: {
            type: 'string',
            nullable: true,
            description: 'Omit or use `null` to not filter by host.'
        },
        blocked: {
            type: 'boolean',
            nullable: true
        },
        notResponding: {
            type: 'boolean',
            nullable: true
        },
        suspended: {
            type: 'boolean',
            nullable: true
        },
        silenced: {
            type: 'boolean',
            nullable: true
        },
        federating: {
            type: 'boolean',
            nullable: true
        },
        subscribing: {
            type: 'boolean',
            nullable: true
        },
        publishing: {
            type: 'boolean',
            nullable: true
        },
        limit: {
            type: 'integer',
            minimum: 1,
            maximum: 100,
            default: 30
        },
        offset: {
            type: 'integer',
            default: 0
        },
        sort: {
            type: 'string',
            nullable: true,
            enum: [
                '+pubSub',
                '-pubSub',
                '+notes',
                '-notes',
                '+users',
                '-users',
                '+following',
                '-following',
                '+followers',
                '-followers',
                '+firstRetrievedAt',
                '-firstRetrievedAt',
                '+latestRequestReceivedAt',
                '-latestRequestReceivedAt',
                null
            ]
        }
    },
    required: []
};
export default class _class extends Endpoint {
    instancesRepository;
    instanceEntityService;
    metaService;
    constructor(instancesRepository, instanceEntityService, metaService){
        super(meta, paramDef, async (ps, me)=>{
            const query = this.instancesRepository.createQueryBuilder('instance');
            switch(ps.sort){
                case '+pubSub':
                    query.orderBy('instance.followingCount', 'DESC').orderBy('instance.followersCount', 'DESC');
                    break;
                case '-pubSub':
                    query.orderBy('instance.followingCount', 'ASC').orderBy('instance.followersCount', 'ASC');
                    break;
                case '+notes':
                    query.orderBy('instance.notesCount', 'DESC');
                    break;
                case '-notes':
                    query.orderBy('instance.notesCount', 'ASC');
                    break;
                case '+users':
                    query.orderBy('instance.usersCount', 'DESC');
                    break;
                case '-users':
                    query.orderBy('instance.usersCount', 'ASC');
                    break;
                case '+following':
                    query.orderBy('instance.followingCount', 'DESC');
                    break;
                case '-following':
                    query.orderBy('instance.followingCount', 'ASC');
                    break;
                case '+followers':
                    query.orderBy('instance.followersCount', 'DESC');
                    break;
                case '-followers':
                    query.orderBy('instance.followersCount', 'ASC');
                    break;
                case '+firstRetrievedAt':
                    query.orderBy('instance.firstRetrievedAt', 'DESC');
                    break;
                case '-firstRetrievedAt':
                    query.orderBy('instance.firstRetrievedAt', 'ASC');
                    break;
                case '+latestRequestReceivedAt':
                    query.orderBy('instance.latestRequestReceivedAt', 'DESC', 'NULLS LAST');
                    break;
                case '-latestRequestReceivedAt':
                    query.orderBy('instance.latestRequestReceivedAt', 'ASC', 'NULLS FIRST');
                    break;
                default:
                    query.orderBy('instance.id', 'DESC');
                    break;
            }
            if (typeof ps.blocked === 'boolean') {
                const meta = await this.metaService.fetch(true);
                if (ps.blocked) {
                    query.andWhere(meta.blockedHosts.length === 0 ? '1=0' : 'instance.host IN (:...blocks)', {
                        blocks: meta.blockedHosts
                    });
                } else {
                    query.andWhere(meta.blockedHosts.length === 0 ? '1=1' : 'instance.host NOT IN (:...blocks)', {
                        blocks: meta.blockedHosts
                    });
                }
            }
            if (typeof ps.notResponding === 'boolean') {
                if (ps.notResponding) {
                    query.andWhere('instance.isNotResponding = TRUE');
                } else {
                    query.andWhere('instance.isNotResponding = FALSE');
                }
            }
            if (typeof ps.suspended === 'boolean') {
                if (ps.suspended) {
                    query.andWhere('instance.suspensionState != \'none\'');
                } else {
                    query.andWhere('instance.suspensionState = \'none\'');
                }
            }
            if (typeof ps.silenced === 'boolean') {
                const meta = await this.metaService.fetch(true);
                if (ps.silenced) {
                    if (meta.silencedHosts.length === 0) {
                        return [];
                    }
                    query.andWhere('instance.host IN (:...silences)', {
                        silences: meta.silencedHosts
                    });
                } else if (meta.silencedHosts.length > 0) {
                    query.andWhere('instance.host NOT IN (:...silences)', {
                        silences: meta.silencedHosts
                    });
                }
            }
            if (typeof ps.federating === 'boolean') {
                if (ps.federating) {
                    query.andWhere('((instance.followingCount > 0) OR (instance.followersCount > 0))');
                } else {
                    query.andWhere('((instance.followingCount = 0) AND (instance.followersCount = 0))');
                }
            }
            if (typeof ps.subscribing === 'boolean') {
                if (ps.subscribing) {
                    query.andWhere('instance.followersCount > 0');
                } else {
                    query.andWhere('instance.followersCount = 0');
                }
            }
            if (typeof ps.publishing === 'boolean') {
                if (ps.publishing) {
                    query.andWhere('instance.followingCount > 0');
                } else {
                    query.andWhere('instance.followingCount = 0');
                }
            }
            if (ps.host) {
                query.andWhere('instance.host like :host', {
                    host: '%' + sqlLikeEscape(ps.host.toLowerCase()) + '%'
                });
            }
            const instances = await query.limit(ps.limit).offset(ps.offset).getMany();
            return await this.instanceEntityService.packMany(instances, me);
        }), this.instancesRepository = instancesRepository, this.instanceEntityService = instanceEntityService, this.metaService = metaService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.instancesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof InstancesRepository === "undefined" ? Object : InstancesRepository,
        typeof InstanceEntityService === "undefined" ? Object : InstanceEntityService,
        typeof MetaService === "undefined" ? Object : MetaService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9mZWRlcmF0aW9uL2luc3RhbmNlcy50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgdHlwZSB7IEluc3RhbmNlc1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB7IEluc3RhbmNlRW50aXR5U2VydmljZSB9IGZyb20gJ0AvY29yZS9lbnRpdGllcy9JbnN0YW5jZUVudGl0eVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgTWV0YVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvTWV0YVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHsgc3FsTGlrZUVzY2FwZSB9IGZyb20gJ0AvbWlzYy9zcWwtbGlrZS1lc2NhcGUuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0dGFnczogWydmZWRlcmF0aW9uJ10sXG5cblx0cmVxdWlyZUNyZWRlbnRpYWw6IGZhbHNlLFxuXHRhbGxvd0dldDogdHJ1ZSxcblx0Y2FjaGVTZWM6IDM2MDAsXG5cblx0cmVzOiB7XG5cdFx0dHlwZTogJ2FycmF5Jyxcblx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRpdGVtczoge1xuXHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdHJlZjogJ0ZlZGVyYXRpb25JbnN0YW5jZScsXG5cdFx0fSxcblx0fSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHRob3N0OiB7IHR5cGU6ICdzdHJpbmcnLCBudWxsYWJsZTogdHJ1ZSwgZGVzY3JpcHRpb246ICdPbWl0IG9yIHVzZSBgbnVsbGAgdG8gbm90IGZpbHRlciBieSBob3N0LicgfSxcblx0XHRibG9ja2VkOiB7IHR5cGU6ICdib29sZWFuJywgbnVsbGFibGU6IHRydWUgfSxcblx0XHRub3RSZXNwb25kaW5nOiB7IHR5cGU6ICdib29sZWFuJywgbnVsbGFibGU6IHRydWUgfSxcblx0XHRzdXNwZW5kZWQ6IHsgdHlwZTogJ2Jvb2xlYW4nLCBudWxsYWJsZTogdHJ1ZSB9LFxuXHRcdHNpbGVuY2VkOiB7IHR5cGU6ICdib29sZWFuJywgbnVsbGFibGU6IHRydWUgfSxcblx0XHRmZWRlcmF0aW5nOiB7IHR5cGU6ICdib29sZWFuJywgbnVsbGFibGU6IHRydWUgfSxcblx0XHRzdWJzY3JpYmluZzogeyB0eXBlOiAnYm9vbGVhbicsIG51bGxhYmxlOiB0cnVlIH0sXG5cdFx0cHVibGlzaGluZzogeyB0eXBlOiAnYm9vbGVhbicsIG51bGxhYmxlOiB0cnVlIH0sXG5cdFx0bGltaXQ6IHsgdHlwZTogJ2ludGVnZXInLCBtaW5pbXVtOiAxLCBtYXhpbXVtOiAxMDAsIGRlZmF1bHQ6IDMwIH0sXG5cdFx0b2Zmc2V0OiB7IHR5cGU6ICdpbnRlZ2VyJywgZGVmYXVsdDogMCB9LFxuXHRcdHNvcnQ6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0bnVsbGFibGU6IHRydWUsXG5cdFx0XHRlbnVtOiBbXG5cdFx0XHRcdCcrcHViU3ViJyxcblx0XHRcdFx0Jy1wdWJTdWInLFxuXHRcdFx0XHQnK25vdGVzJyxcblx0XHRcdFx0Jy1ub3RlcycsXG5cdFx0XHRcdCcrdXNlcnMnLFxuXHRcdFx0XHQnLXVzZXJzJyxcblx0XHRcdFx0Jytmb2xsb3dpbmcnLFxuXHRcdFx0XHQnLWZvbGxvd2luZycsXG5cdFx0XHRcdCcrZm9sbG93ZXJzJyxcblx0XHRcdFx0Jy1mb2xsb3dlcnMnLFxuXHRcdFx0XHQnK2ZpcnN0UmV0cmlldmVkQXQnLFxuXHRcdFx0XHQnLWZpcnN0UmV0cmlldmVkQXQnLFxuXHRcdFx0XHQnK2xhdGVzdFJlcXVlc3RSZWNlaXZlZEF0Jyxcblx0XHRcdFx0Jy1sYXRlc3RSZXF1ZXN0UmVjZWl2ZWRBdCcsXG5cdFx0XHRcdG51bGwsXG5cdFx0XHRdLFxuXHRcdH0sXG5cdH0sXG5cdHJlcXVpcmVkOiBbXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLmluc3RhbmNlc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBpbnN0YW5jZXNSZXBvc2l0b3J5OiBJbnN0YW5jZXNSZXBvc2l0b3J5LFxuXG5cdFx0cHJpdmF0ZSBpbnN0YW5jZUVudGl0eVNlcnZpY2U6IEluc3RhbmNlRW50aXR5U2VydmljZSxcblx0XHRwcml2YXRlIG1ldGFTZXJ2aWNlOiBNZXRhU2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdGNvbnN0IHF1ZXJ5ID0gdGhpcy5pbnN0YW5jZXNSZXBvc2l0b3J5LmNyZWF0ZVF1ZXJ5QnVpbGRlcignaW5zdGFuY2UnKTtcblxuXHRcdFx0c3dpdGNoIChwcy5zb3J0KSB7XG5cdFx0XHRcdGNhc2UgJytwdWJTdWInOiBxdWVyeS5vcmRlckJ5KCdpbnN0YW5jZS5mb2xsb3dpbmdDb3VudCcsICdERVNDJykub3JkZXJCeSgnaW5zdGFuY2UuZm9sbG93ZXJzQ291bnQnLCAnREVTQycpOyBicmVhaztcblx0XHRcdFx0Y2FzZSAnLXB1YlN1Yic6IHF1ZXJ5Lm9yZGVyQnkoJ2luc3RhbmNlLmZvbGxvd2luZ0NvdW50JywgJ0FTQycpLm9yZGVyQnkoJ2luc3RhbmNlLmZvbGxvd2Vyc0NvdW50JywgJ0FTQycpOyBicmVhaztcblx0XHRcdFx0Y2FzZSAnK25vdGVzJzogcXVlcnkub3JkZXJCeSgnaW5zdGFuY2Uubm90ZXNDb3VudCcsICdERVNDJyk7IGJyZWFrO1xuXHRcdFx0XHRjYXNlICctbm90ZXMnOiBxdWVyeS5vcmRlckJ5KCdpbnN0YW5jZS5ub3Rlc0NvdW50JywgJ0FTQycpOyBicmVhaztcblx0XHRcdFx0Y2FzZSAnK3VzZXJzJzogcXVlcnkub3JkZXJCeSgnaW5zdGFuY2UudXNlcnNDb3VudCcsICdERVNDJyk7IGJyZWFrO1xuXHRcdFx0XHRjYXNlICctdXNlcnMnOiBxdWVyeS5vcmRlckJ5KCdpbnN0YW5jZS51c2Vyc0NvdW50JywgJ0FTQycpOyBicmVhaztcblx0XHRcdFx0Y2FzZSAnK2ZvbGxvd2luZyc6IHF1ZXJ5Lm9yZGVyQnkoJ2luc3RhbmNlLmZvbGxvd2luZ0NvdW50JywgJ0RFU0MnKTsgYnJlYWs7XG5cdFx0XHRcdGNhc2UgJy1mb2xsb3dpbmcnOiBxdWVyeS5vcmRlckJ5KCdpbnN0YW5jZS5mb2xsb3dpbmdDb3VudCcsICdBU0MnKTsgYnJlYWs7XG5cdFx0XHRcdGNhc2UgJytmb2xsb3dlcnMnOiBxdWVyeS5vcmRlckJ5KCdpbnN0YW5jZS5mb2xsb3dlcnNDb3VudCcsICdERVNDJyk7IGJyZWFrO1xuXHRcdFx0XHRjYXNlICctZm9sbG93ZXJzJzogcXVlcnkub3JkZXJCeSgnaW5zdGFuY2UuZm9sbG93ZXJzQ291bnQnLCAnQVNDJyk7IGJyZWFrO1xuXHRcdFx0XHRjYXNlICcrZmlyc3RSZXRyaWV2ZWRBdCc6IHF1ZXJ5Lm9yZGVyQnkoJ2luc3RhbmNlLmZpcnN0UmV0cmlldmVkQXQnLCAnREVTQycpOyBicmVhaztcblx0XHRcdFx0Y2FzZSAnLWZpcnN0UmV0cmlldmVkQXQnOiBxdWVyeS5vcmRlckJ5KCdpbnN0YW5jZS5maXJzdFJldHJpZXZlZEF0JywgJ0FTQycpOyBicmVhaztcblx0XHRcdFx0Y2FzZSAnK2xhdGVzdFJlcXVlc3RSZWNlaXZlZEF0JzogcXVlcnkub3JkZXJCeSgnaW5zdGFuY2UubGF0ZXN0UmVxdWVzdFJlY2VpdmVkQXQnLCAnREVTQycsICdOVUxMUyBMQVNUJyk7IGJyZWFrO1xuXHRcdFx0XHRjYXNlICctbGF0ZXN0UmVxdWVzdFJlY2VpdmVkQXQnOiBxdWVyeS5vcmRlckJ5KCdpbnN0YW5jZS5sYXRlc3RSZXF1ZXN0UmVjZWl2ZWRBdCcsICdBU0MnLCAnTlVMTFMgRklSU1QnKTsgYnJlYWs7XG5cblx0XHRcdFx0ZGVmYXVsdDogcXVlcnkub3JkZXJCeSgnaW5zdGFuY2UuaWQnLCAnREVTQycpOyBicmVhaztcblx0XHRcdH1cblxuXHRcdFx0aWYgKHR5cGVvZiBwcy5ibG9ja2VkID09PSAnYm9vbGVhbicpIHtcblx0XHRcdFx0Y29uc3QgbWV0YSA9IGF3YWl0IHRoaXMubWV0YVNlcnZpY2UuZmV0Y2godHJ1ZSk7XG5cdFx0XHRcdGlmIChwcy5ibG9ja2VkKSB7XG5cdFx0XHRcdFx0cXVlcnkuYW5kV2hlcmUobWV0YS5ibG9ja2VkSG9zdHMubGVuZ3RoID09PSAwID8gJzE9MCcgOiAnaW5zdGFuY2UuaG9zdCBJTiAoOi4uLmJsb2NrcyknLCB7IGJsb2NrczogbWV0YS5ibG9ja2VkSG9zdHMgfSk7XG5cdFx0XHRcdH0gZWxzZSB7XG5cdFx0XHRcdFx0cXVlcnkuYW5kV2hlcmUobWV0YS5ibG9ja2VkSG9zdHMubGVuZ3RoID09PSAwID8gJzE9MScgOiAnaW5zdGFuY2UuaG9zdCBOT1QgSU4gKDouLi5ibG9ja3MpJywgeyBibG9ja3M6IG1ldGEuYmxvY2tlZEhvc3RzIH0pO1xuXHRcdFx0XHR9XG5cdFx0XHR9XG5cblx0XHRcdGlmICh0eXBlb2YgcHMubm90UmVzcG9uZGluZyA9PT0gJ2Jvb2xlYW4nKSB7XG5cdFx0XHRcdGlmIChwcy5ub3RSZXNwb25kaW5nKSB7XG5cdFx0XHRcdFx0cXVlcnkuYW5kV2hlcmUoJ2luc3RhbmNlLmlzTm90UmVzcG9uZGluZyA9IFRSVUUnKTtcblx0XHRcdFx0fSBlbHNlIHtcblx0XHRcdFx0XHRxdWVyeS5hbmRXaGVyZSgnaW5zdGFuY2UuaXNOb3RSZXNwb25kaW5nID0gRkFMU0UnKTtcblx0XHRcdFx0fVxuXHRcdFx0fVxuXG5cdFx0XHRpZiAodHlwZW9mIHBzLnN1c3BlbmRlZCA9PT0gJ2Jvb2xlYW4nKSB7XG5cdFx0XHRcdGlmIChwcy5zdXNwZW5kZWQpIHtcblx0XHRcdFx0XHRxdWVyeS5hbmRXaGVyZSgnaW5zdGFuY2Uuc3VzcGVuc2lvblN0YXRlICE9IFxcJ25vbmVcXCcnKTtcblx0XHRcdFx0fSBlbHNlIHtcblx0XHRcdFx0XHRxdWVyeS5hbmRXaGVyZSgnaW5zdGFuY2Uuc3VzcGVuc2lvblN0YXRlID0gXFwnbm9uZVxcJycpO1xuXHRcdFx0XHR9XG5cdFx0XHR9XG5cblx0XHRcdGlmICh0eXBlb2YgcHMuc2lsZW5jZWQgPT09ICdib29sZWFuJykge1xuXHRcdFx0XHRjb25zdCBtZXRhID0gYXdhaXQgdGhpcy5tZXRhU2VydmljZS5mZXRjaCh0cnVlKTtcblxuXHRcdFx0XHRpZiAocHMuc2lsZW5jZWQpIHtcblx0XHRcdFx0XHRpZiAobWV0YS5zaWxlbmNlZEhvc3RzLmxlbmd0aCA9PT0gMCkge1xuXHRcdFx0XHRcdFx0cmV0dXJuIFtdO1xuXHRcdFx0XHRcdH1cblx0XHRcdFx0XHRxdWVyeS5hbmRXaGVyZSgnaW5zdGFuY2UuaG9zdCBJTiAoOi4uLnNpbGVuY2VzKScsIHtcblx0XHRcdFx0XHRcdHNpbGVuY2VzOiBtZXRhLnNpbGVuY2VkSG9zdHMsXG5cdFx0XHRcdFx0fSk7XG5cdFx0XHRcdH0gZWxzZSBpZiAobWV0YS5zaWxlbmNlZEhvc3RzLmxlbmd0aCA+IDApIHtcblx0XHRcdFx0XHRxdWVyeS5hbmRXaGVyZSgnaW5zdGFuY2UuaG9zdCBOT1QgSU4gKDouLi5zaWxlbmNlcyknLCB7XG5cdFx0XHRcdFx0XHRzaWxlbmNlczogbWV0YS5zaWxlbmNlZEhvc3RzLFxuXHRcdFx0XHRcdH0pO1xuXHRcdFx0XHR9XG5cdFx0XHR9XG5cblx0XHRcdGlmICh0eXBlb2YgcHMuZmVkZXJhdGluZyA9PT0gJ2Jvb2xlYW4nKSB7XG5cdFx0XHRcdGlmIChwcy5mZWRlcmF0aW5nKSB7XG5cdFx0XHRcdFx0cXVlcnkuYW5kV2hlcmUoJygoaW5zdGFuY2UuZm9sbG93aW5nQ291bnQgPiAwKSBPUiAoaW5zdGFuY2UuZm9sbG93ZXJzQ291bnQgPiAwKSknKTtcblx0XHRcdFx0fSBlbHNlIHtcblx0XHRcdFx0XHRxdWVyeS5hbmRXaGVyZSgnKChpbnN0YW5jZS5mb2xsb3dpbmdDb3VudCA9IDApIEFORCAoaW5zdGFuY2UuZm9sbG93ZXJzQ291bnQgPSAwKSknKTtcblx0XHRcdFx0fVxuXHRcdFx0fVxuXG5cdFx0XHRpZiAodHlwZW9mIHBzLnN1YnNjcmliaW5nID09PSAnYm9vbGVhbicpIHtcblx0XHRcdFx0aWYgKHBzLnN1YnNjcmliaW5nKSB7XG5cdFx0XHRcdFx0cXVlcnkuYW5kV2hlcmUoJ2luc3RhbmNlLmZvbGxvd2Vyc0NvdW50ID4gMCcpO1xuXHRcdFx0XHR9IGVsc2Uge1xuXHRcdFx0XHRcdHF1ZXJ5LmFuZFdoZXJlKCdpbnN0YW5jZS5mb2xsb3dlcnNDb3VudCA9IDAnKTtcblx0XHRcdFx0fVxuXHRcdFx0fVxuXG5cdFx0XHRpZiAodHlwZW9mIHBzLnB1Ymxpc2hpbmcgPT09ICdib29sZWFuJykge1xuXHRcdFx0XHRpZiAocHMucHVibGlzaGluZykge1xuXHRcdFx0XHRcdHF1ZXJ5LmFuZFdoZXJlKCdpbnN0YW5jZS5mb2xsb3dpbmdDb3VudCA+IDAnKTtcblx0XHRcdFx0fSBlbHNlIHtcblx0XHRcdFx0XHRxdWVyeS5hbmRXaGVyZSgnaW5zdGFuY2UuZm9sbG93aW5nQ291bnQgPSAwJyk7XG5cdFx0XHRcdH1cblx0XHRcdH1cblxuXHRcdFx0aWYgKHBzLmhvc3QpIHtcblx0XHRcdFx0cXVlcnkuYW5kV2hlcmUoJ2luc3RhbmNlLmhvc3QgbGlrZSA6aG9zdCcsIHsgaG9zdDogJyUnICsgc3FsTGlrZUVzY2FwZShwcy5ob3N0LnRvTG93ZXJDYXNlKCkpICsgJyUnIH0pO1xuXHRcdFx0fVxuXG5cdFx0XHRjb25zdCBpbnN0YW5jZXMgPSBhd2FpdCBxdWVyeS5saW1pdChwcy5saW1pdCkub2Zmc2V0KHBzLm9mZnNldCkuZ2V0TWFueSgpO1xuXG5cdFx0XHRyZXR1cm4gYXdhaXQgdGhpcy5pbnN0YW5jZUVudGl0eVNlcnZpY2UucGFja01hbnkoaW5zdGFuY2VzLCBtZSk7XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwiRW5kcG9pbnQiLCJJbnN0YW5jZUVudGl0eVNlcnZpY2UiLCJNZXRhU2VydmljZSIsIkRJIiwic3FsTGlrZUVzY2FwZSIsIm1ldGEiLCJ0YWdzIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJhbGxvd0dldCIsImNhY2hlU2VjIiwicmVzIiwidHlwZSIsIm9wdGlvbmFsIiwibnVsbGFibGUiLCJpdGVtcyIsInJlZiIsInBhcmFtRGVmIiwicHJvcGVydGllcyIsImhvc3QiLCJkZXNjcmlwdGlvbiIsImJsb2NrZWQiLCJub3RSZXNwb25kaW5nIiwic3VzcGVuZGVkIiwic2lsZW5jZWQiLCJmZWRlcmF0aW5nIiwic3Vic2NyaWJpbmciLCJwdWJsaXNoaW5nIiwibGltaXQiLCJtaW5pbXVtIiwibWF4aW11bSIsImRlZmF1bHQiLCJvZmZzZXQiLCJzb3J0IiwiZW51bSIsInJlcXVpcmVkIiwiaW5zdGFuY2VzUmVwb3NpdG9yeSIsImluc3RhbmNlRW50aXR5U2VydmljZSIsIm1ldGFTZXJ2aWNlIiwicHMiLCJtZSIsInF1ZXJ5IiwiY3JlYXRlUXVlcnlCdWlsZGVyIiwib3JkZXJCeSIsImZldGNoIiwiYW5kV2hlcmUiLCJibG9ja2VkSG9zdHMiLCJsZW5ndGgiLCJibG9ja3MiLCJzaWxlbmNlZEhvc3RzIiwic2lsZW5jZXMiLCJ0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