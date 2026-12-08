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
 */ import { IsNull, MoreThan, Not } from "typeorm";
import { Inject, Injectable } from "@nestjs/common";
import { awaitAll } from "../../../../misc/prelude/await-all.js";
import { Endpoint } from "../../endpoint-base.js";
import { InstanceEntityService } from "../../../../core/entities/InstanceEntityService.js";
import { DI } from "../../../../di-symbols.js";
export const meta = {
    tags: [
        'federation'
    ],
    requireCredential: false,
    allowGet: true,
    cacheSec: 60 * 60,
    res: {
        type: 'object',
        optional: false,
        nullable: false,
        properties: {
            topSubInstances: {
                type: 'array',
                optional: false,
                nullable: false,
                items: {
                    type: 'object',
                    optional: false,
                    nullable: false,
                    ref: 'FederationInstance'
                }
            },
            otherFollowersCount: {
                type: 'number'
            },
            topPubInstances: {
                type: 'array',
                optional: false,
                nullable: false,
                items: {
                    type: 'object',
                    optional: false,
                    nullable: false,
                    ref: 'FederationInstance'
                }
            },
            otherFollowingCount: {
                type: 'number'
            }
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        limit: {
            type: 'integer',
            minimum: 1,
            maximum: 100,
            default: 10
        }
    },
    required: []
};
export default class _class extends Endpoint {
    instancesRepository;
    followingsRepository;
    instanceEntityService;
    constructor(instancesRepository, followingsRepository, instanceEntityService){
        super(meta, paramDef, async (ps, me)=>{
            const [topSubInstances, topPubInstances, allSubCount, allPubCount] = await Promise.all([
                this.instancesRepository.find({
                    where: {
                        followersCount: MoreThan(0)
                    },
                    order: {
                        followersCount: 'DESC'
                    },
                    take: ps.limit
                }),
                this.instancesRepository.find({
                    where: {
                        followingCount: MoreThan(0)
                    },
                    order: {
                        followingCount: 'DESC'
                    },
                    take: ps.limit
                }),
                this.followingsRepository.count({
                    where: {
                        followeeHost: Not(IsNull())
                    }
                }),
                this.followingsRepository.count({
                    where: {
                        followerHost: Not(IsNull())
                    }
                })
            ]);
            const gotSubCount = topSubInstances.map((x)=>x.followersCount).reduce((a, b)=>a + b, 0);
            const gotPubCount = topPubInstances.map((x)=>x.followingCount).reduce((a, b)=>a + b, 0);
            return await awaitAll({
                topSubInstances: this.instanceEntityService.packMany(topSubInstances, me),
                otherFollowersCount: Math.max(0, allSubCount - gotSubCount),
                topPubInstances: this.instanceEntityService.packMany(topPubInstances, me),
                otherFollowingCount: Math.max(0, allPubCount - gotPubCount)
            });
        }), this.instancesRepository = instancesRepository, this.followingsRepository = followingsRepository, this.instanceEntityService = instanceEntityService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.instancesRepository)),
    _ts_param(1, Inject(DI.followingsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof InstancesRepository === "undefined" ? Object : InstancesRepository,
        typeof FollowingsRepository === "undefined" ? Object : FollowingsRepository,
        typeof InstanceEntityService === "undefined" ? Object : InstanceEntityService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9mZWRlcmF0aW9uL3N0YXRzLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJc051bGwsIE1vcmVUaGFuLCBOb3QgfSBmcm9tICd0eXBlb3JtJztcbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB0eXBlIHsgRm9sbG93aW5nc1JlcG9zaXRvcnksIEluc3RhbmNlc1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB7IGF3YWl0QWxsIH0gZnJvbSAnQC9taXNjL3ByZWx1ZGUvYXdhaXQtYWxsLmpzJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHsgSW5zdGFuY2VFbnRpdHlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL2VudGl0aWVzL0luc3RhbmNlRW50aXR5U2VydmljZS5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ2ZlZGVyYXRpb24nXSxcblxuXHRyZXF1aXJlQ3JlZGVudGlhbDogZmFsc2UsXG5cblx0YWxsb3dHZXQ6IHRydWUsXG5cdGNhY2hlU2VjOiA2MCAqIDYwLFxuXG5cdHJlczoge1xuXHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdG9wdGlvbmFsOiBmYWxzZSxcblx0XHRudWxsYWJsZTogZmFsc2UsXG5cdFx0cHJvcGVydGllczoge1xuXHRcdFx0dG9wU3ViSW5zdGFuY2VzOiB7XG5cdFx0XHRcdHR5cGU6ICdhcnJheScsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSxcblx0XHRcdFx0bnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0XHRpdGVtczoge1xuXHRcdFx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSxcblx0XHRcdFx0XHRudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdFx0cmVmOiAnRmVkZXJhdGlvbkluc3RhbmNlJyxcblx0XHRcdFx0fSxcblx0XHRcdH0sXG5cdFx0XHRvdGhlckZvbGxvd2Vyc0NvdW50OiB7IHR5cGU6ICdudW1iZXInIH0sXG5cdFx0XHR0b3BQdWJJbnN0YW5jZXM6IHtcblx0XHRcdFx0dHlwZTogJ2FycmF5Jyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLFxuXHRcdFx0XHRudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdGl0ZW1zOiB7XG5cdFx0XHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLFxuXHRcdFx0XHRcdG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdFx0XHRyZWY6ICdGZWRlcmF0aW9uSW5zdGFuY2UnLFxuXHRcdFx0XHR9LFxuXHRcdFx0fSxcblx0XHRcdG90aGVyRm9sbG93aW5nQ291bnQ6IHsgdHlwZTogJ251bWJlcicgfSxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdGxpbWl0OiB7IHR5cGU6ICdpbnRlZ2VyJywgbWluaW11bTogMSwgbWF4aW11bTogMTAwLCBkZWZhdWx0OiAxMCB9LFxuXHR9LFxuXHRyZXF1aXJlZDogW10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5pbnN0YW5jZXNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgaW5zdGFuY2VzUmVwb3NpdG9yeTogSW5zdGFuY2VzUmVwb3NpdG9yeSxcblxuXHRcdEBJbmplY3QoREkuZm9sbG93aW5nc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBmb2xsb3dpbmdzUmVwb3NpdG9yeTogRm9sbG93aW5nc1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIGluc3RhbmNlRW50aXR5U2VydmljZTogSW5zdGFuY2VFbnRpdHlTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzLCBtZSkgPT4ge1xuXHRcdFx0Y29uc3QgW3RvcFN1Ykluc3RhbmNlcywgdG9wUHViSW5zdGFuY2VzLCBhbGxTdWJDb3VudCwgYWxsUHViQ291bnRdID0gYXdhaXQgUHJvbWlzZS5hbGwoW1xuXHRcdFx0XHR0aGlzLmluc3RhbmNlc1JlcG9zaXRvcnkuZmluZCh7XG5cdFx0XHRcdFx0d2hlcmU6IHtcblx0XHRcdFx0XHRcdGZvbGxvd2Vyc0NvdW50OiBNb3JlVGhhbigwKSxcblx0XHRcdFx0XHR9LFxuXHRcdFx0XHRcdG9yZGVyOiB7XG5cdFx0XHRcdFx0XHRmb2xsb3dlcnNDb3VudDogJ0RFU0MnLFxuXHRcdFx0XHRcdH0sXG5cdFx0XHRcdFx0dGFrZTogcHMubGltaXQsXG5cdFx0XHRcdH0pLFxuXHRcdFx0XHR0aGlzLmluc3RhbmNlc1JlcG9zaXRvcnkuZmluZCh7XG5cdFx0XHRcdFx0d2hlcmU6IHtcblx0XHRcdFx0XHRcdGZvbGxvd2luZ0NvdW50OiBNb3JlVGhhbigwKSxcblx0XHRcdFx0XHR9LFxuXHRcdFx0XHRcdG9yZGVyOiB7XG5cdFx0XHRcdFx0XHRmb2xsb3dpbmdDb3VudDogJ0RFU0MnLFxuXHRcdFx0XHRcdH0sXG5cdFx0XHRcdFx0dGFrZTogcHMubGltaXQsXG5cdFx0XHRcdH0pLFxuXHRcdFx0XHR0aGlzLmZvbGxvd2luZ3NSZXBvc2l0b3J5LmNvdW50KHtcblx0XHRcdFx0XHR3aGVyZToge1xuXHRcdFx0XHRcdFx0Zm9sbG93ZWVIb3N0OiBOb3QoSXNOdWxsKCkpLFxuXHRcdFx0XHRcdH0sXG5cdFx0XHRcdH0pLFxuXHRcdFx0XHR0aGlzLmZvbGxvd2luZ3NSZXBvc2l0b3J5LmNvdW50KHtcblx0XHRcdFx0XHR3aGVyZToge1xuXHRcdFx0XHRcdFx0Zm9sbG93ZXJIb3N0OiBOb3QoSXNOdWxsKCkpLFxuXHRcdFx0XHRcdH0sXG5cdFx0XHRcdH0pLFxuXHRcdFx0XSk7XG5cblx0XHRcdGNvbnN0IGdvdFN1YkNvdW50ID0gdG9wU3ViSW5zdGFuY2VzLm1hcCh4ID0+IHguZm9sbG93ZXJzQ291bnQpLnJlZHVjZSgoYSwgYikgPT4gYSArIGIsIDApO1xuXHRcdFx0Y29uc3QgZ290UHViQ291bnQgPSB0b3BQdWJJbnN0YW5jZXMubWFwKHggPT4geC5mb2xsb3dpbmdDb3VudCkucmVkdWNlKChhLCBiKSA9PiBhICsgYiwgMCk7XG5cblx0XHRcdHJldHVybiBhd2FpdCBhd2FpdEFsbCh7XG5cdFx0XHRcdHRvcFN1Ykluc3RhbmNlczogdGhpcy5pbnN0YW5jZUVudGl0eVNlcnZpY2UucGFja01hbnkodG9wU3ViSW5zdGFuY2VzLCBtZSksXG5cdFx0XHRcdG90aGVyRm9sbG93ZXJzQ291bnQ6IE1hdGgubWF4KDAsIGFsbFN1YkNvdW50IC0gZ290U3ViQ291bnQpLFxuXHRcdFx0XHR0b3BQdWJJbnN0YW5jZXM6IHRoaXMuaW5zdGFuY2VFbnRpdHlTZXJ2aWNlLnBhY2tNYW55KHRvcFB1Ykluc3RhbmNlcywgbWUpLFxuXHRcdFx0XHRvdGhlckZvbGxvd2luZ0NvdW50OiBNYXRoLm1heCgwLCBhbGxQdWJDb3VudCAtIGdvdFB1YkNvdW50KSxcblx0XHRcdH0pO1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSXNOdWxsIiwiTW9yZVRoYW4iLCJOb3QiLCJJbmplY3QiLCJJbmplY3RhYmxlIiwiYXdhaXRBbGwiLCJFbmRwb2ludCIsIkluc3RhbmNlRW50aXR5U2VydmljZSIsIkRJIiwibWV0YSIsInRhZ3MiLCJyZXF1aXJlQ3JlZGVudGlhbCIsImFsbG93R2V0IiwiY2FjaGVTZWMiLCJyZXMiLCJ0eXBlIiwib3B0aW9uYWwiLCJudWxsYWJsZSIsInByb3BlcnRpZXMiLCJ0b3BTdWJJbnN0YW5jZXMiLCJpdGVtcyIsInJlZiIsIm90aGVyRm9sbG93ZXJzQ291bnQiLCJ0b3BQdWJJbnN0YW5jZXMiLCJvdGhlckZvbGxvd2luZ0NvdW50IiwicGFyYW1EZWYiLCJsaW1pdCIsIm1pbmltdW0iLCJtYXhpbXVtIiwiZGVmYXVsdCIsInJlcXVpcmVkIiwiaW5zdGFuY2VzUmVwb3NpdG9yeSIsImZvbGxvd2luZ3NSZXBvc2l0b3J5IiwiaW5zdGFuY2VFbnRpdHlTZXJ2aWNlIiwicHMiLCJtZSIsImFsbFN1YkNvdW50IiwiYWxsUHViQ291bnQiLCJQcm9taXNlIiwiYWxsIiwiZmluZCIsIndoZXJlIiwiZm9sbG93ZXJzQ291bnQiLCJvcmRlciIsInRha2UiLCJmb2xsb3dpbmdDb3VudCIsImNvdW50IiwiZm9sbG93ZWVIb3N0IiwiZm9sbG93ZXJIb3N0IiwiZ290U3ViQ291bnQiLCJtYXAiLCJ4IiwicmVkdWNlIiwiYSIsImIiLCJnb3RQdWJDb3VudCIsInBhY2tNYW55IiwiTWF0aCIsIm1heCJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFFBQVEsRUFBRUMsR0FBRyxRQUFRLFVBQVU7QUFDaEQsU0FBU0MsTUFBTSxFQUFFQyxVQUFVLFFBQVEsaUJBQWlCO0FBRXBELFNBQVNDLFFBQVEsUUFBUSx3Q0FBOEI7QUFDdkQsU0FBU0MsUUFBUSxRQUFRLHlCQUFnQztBQUN6RCxTQUFTQyxxQkFBcUIsUUFBUSxxREFBMkM7QUFDakYsU0FBU0MsRUFBRSxRQUFRLDRCQUFrQjtBQUVyQyxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLE1BQU07UUFBQztLQUFhO0lBRXBCQyxtQkFBbUI7SUFFbkJDLFVBQVU7SUFDVkMsVUFBVSxLQUFLO0lBRWZDLEtBQUs7UUFDSkMsTUFBTTtRQUNOQyxVQUFVO1FBQ1ZDLFVBQVU7UUFDVkMsWUFBWTtZQUNYQyxpQkFBaUI7Z0JBQ2hCSixNQUFNO2dCQUNOQyxVQUFVO2dCQUNWQyxVQUFVO2dCQUNWRyxPQUFPO29CQUNOTCxNQUFNO29CQUNOQyxVQUFVO29CQUNWQyxVQUFVO29CQUNWSSxLQUFLO2dCQUNOO1lBQ0Q7WUFDQUMscUJBQXFCO2dCQUFFUCxNQUFNO1lBQVM7WUFDdENRLGlCQUFpQjtnQkFDaEJSLE1BQU07Z0JBQ05DLFVBQVU7Z0JBQ1ZDLFVBQVU7Z0JBQ1ZHLE9BQU87b0JBQ05MLE1BQU07b0JBQ05DLFVBQVU7b0JBQ1ZDLFVBQVU7b0JBQ1ZJLEtBQUs7Z0JBQ047WUFDRDtZQUNBRyxxQkFBcUI7Z0JBQUVULE1BQU07WUFBUztRQUN2QztJQUNEO0FBQ0QsRUFBVztBQUVYLE9BQU8sTUFBTVUsV0FBVztJQUN2QlYsTUFBTTtJQUNORyxZQUFZO1FBQ1hRLE9BQU87WUFBRVgsTUFBTTtZQUFXWSxTQUFTO1lBQUdDLFNBQVM7WUFBS0MsU0FBUztRQUFHO0lBQ2pFO0lBQ0FDLFVBQVUsRUFBRTtBQUNiLEVBQVc7QUFHWCxlQUFlLHFCQUFjeEI7Ozs7SUFDNUIsWUFDQyxBQUNReUIsbUJBQXdDLEVBRWhELEFBQ1FDLG9CQUEwQyxFQUVsRCxBQUFRQyxxQkFBNEMsQ0FDbkQ7UUFDRCxLQUFLLENBQUN4QixNQUFNZ0IsVUFBVSxPQUFPUyxJQUFJQztZQUNoQyxNQUFNLENBQUNoQixpQkFBaUJJLGlCQUFpQmEsYUFBYUMsWUFBWSxHQUFHLE1BQU1DLFFBQVFDLEdBQUcsQ0FBQztnQkFDdEYsSUFBSSxDQUFDUixtQkFBbUIsQ0FBQ1MsSUFBSSxDQUFDO29CQUM3QkMsT0FBTzt3QkFDTkMsZ0JBQWdCekMsU0FBUztvQkFDMUI7b0JBQ0EwQyxPQUFPO3dCQUNORCxnQkFBZ0I7b0JBQ2pCO29CQUNBRSxNQUFNVixHQUFHUixLQUFLO2dCQUNmO2dCQUNBLElBQUksQ0FBQ0ssbUJBQW1CLENBQUNTLElBQUksQ0FBQztvQkFDN0JDLE9BQU87d0JBQ05JLGdCQUFnQjVDLFNBQVM7b0JBQzFCO29CQUNBMEMsT0FBTzt3QkFDTkUsZ0JBQWdCO29CQUNqQjtvQkFDQUQsTUFBTVYsR0FBR1IsS0FBSztnQkFDZjtnQkFDQSxJQUFJLENBQUNNLG9CQUFvQixDQUFDYyxLQUFLLENBQUM7b0JBQy9CTCxPQUFPO3dCQUNOTSxjQUFjN0MsSUFBSUY7b0JBQ25CO2dCQUNEO2dCQUNBLElBQUksQ0FBQ2dDLG9CQUFvQixDQUFDYyxLQUFLLENBQUM7b0JBQy9CTCxPQUFPO3dCQUNOTyxjQUFjOUMsSUFBSUY7b0JBQ25CO2dCQUNEO2FBQ0E7WUFFRCxNQUFNaUQsY0FBYzlCLGdCQUFnQitCLEdBQUcsQ0FBQ0MsQ0FBQUEsSUFBS0EsRUFBRVQsY0FBYyxFQUFFVSxNQUFNLENBQUMsQ0FBQ0MsR0FBR0MsSUFBTUQsSUFBSUMsR0FBRztZQUN2RixNQUFNQyxjQUFjaEMsZ0JBQWdCMkIsR0FBRyxDQUFDQyxDQUFBQSxJQUFLQSxFQUFFTixjQUFjLEVBQUVPLE1BQU0sQ0FBQyxDQUFDQyxHQUFHQyxJQUFNRCxJQUFJQyxHQUFHO1lBRXZGLE9BQU8sTUFBTWpELFNBQVM7Z0JBQ3JCYyxpQkFBaUIsSUFBSSxDQUFDYyxxQkFBcUIsQ0FBQ3VCLFFBQVEsQ0FBQ3JDLGlCQUFpQmdCO2dCQUN0RWIscUJBQXFCbUMsS0FBS0MsR0FBRyxDQUFDLEdBQUd0QixjQUFjYTtnQkFDL0MxQixpQkFBaUIsSUFBSSxDQUFDVSxxQkFBcUIsQ0FBQ3VCLFFBQVEsQ0FBQ2pDLGlCQUFpQlk7Z0JBQ3RFWCxxQkFBcUJpQyxLQUFLQyxHQUFHLENBQUMsR0FBR3JCLGNBQWNrQjtZQUNoRDtRQUNELFNBaERReEIsc0JBQUFBLDBCQUdBQyx1QkFBQUEsMkJBRUFDLHdCQUFBQTtJQTRDVDtBQUNEOzs7MkJBbkRhRjsyQkFHQUMifQ==