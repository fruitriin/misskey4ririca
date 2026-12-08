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
import { Endpoint } from "../../../endpoint-base.js";
import { UtilityService } from "../../../../../core/UtilityService.js";
import { DI } from "../../../../../di-symbols.js";
import { FederatedInstanceService } from "../../../../../core/FederatedInstanceService.js";
import { ModerationLogService } from "../../../../../core/ModerationLogService.js";
export const meta = {
    tags: [
        'admin'
    ],
    requireCredential: true,
    requireModerator: true,
    kind: 'write:admin:federation'
};
export const paramDef = {
    type: 'object',
    properties: {
        host: {
            type: 'string'
        },
        isSuspended: {
            type: 'boolean'
        },
        moderationNote: {
            type: 'string'
        }
    },
    required: [
        'host'
    ]
};
export default class _class extends Endpoint {
    instancesRepository;
    utilityService;
    federatedInstanceService;
    moderationLogService;
    constructor(instancesRepository, utilityService, federatedInstanceService, moderationLogService){
        super(meta, paramDef, async (ps, me)=>{
            const instance = await this.instancesRepository.findOneBy({
                host: this.utilityService.toPuny(ps.host)
            });
            if (instance == null) {
                throw new Error('instance not found');
            }
            const isSuspendedBefore = instance.suspensionState !== 'none';
            let suspensionState;
            if (ps.isSuspended != null && isSuspendedBefore !== ps.isSuspended) {
                suspensionState = ps.isSuspended ? 'manuallySuspended' : 'none';
            }
            await this.federatedInstanceService.update(instance.id, {
                suspensionState,
                moderationNote: ps.moderationNote
            });
            if (ps.isSuspended != null && isSuspendedBefore !== ps.isSuspended) {
                if (ps.isSuspended) {
                    this.moderationLogService.log(me, 'suspendRemoteInstance', {
                        id: instance.id,
                        host: instance.host
                    });
                } else {
                    this.moderationLogService.log(me, 'unsuspendRemoteInstance', {
                        id: instance.id,
                        host: instance.host
                    });
                }
            }
            if (ps.moderationNote != null && instance.moderationNote !== ps.moderationNote) {
                this.moderationLogService.log(me, 'updateRemoteInstanceNote', {
                    id: instance.id,
                    host: instance.host,
                    before: instance.moderationNote,
                    after: ps.moderationNote
                });
            }
        }), this.instancesRepository = instancesRepository, this.utilityService = utilityService, this.federatedInstanceService = federatedInstanceService, this.moderationLogService = moderationLogService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.instancesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof InstancesRepository === "undefined" ? Object : InstancesRepository,
        typeof UtilityService === "undefined" ? Object : UtilityService,
        typeof FederatedInstanceService === "undefined" ? Object : FederatedInstanceService,
        typeof ModerationLogService === "undefined" ? Object : ModerationLogService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9hZG1pbi9mZWRlcmF0aW9uL3VwZGF0ZS1pbnN0YW5jZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgdHlwZSB7IEluc3RhbmNlc1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB7IFV0aWxpdHlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1V0aWxpdHlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcbmltcG9ydCB7IEZlZGVyYXRlZEluc3RhbmNlU2VydmljZSB9IGZyb20gJ0AvY29yZS9GZWRlcmF0ZWRJbnN0YW5jZVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgTW9kZXJhdGlvbkxvZ1NlcnZpY2UgfSBmcm9tICdAL2NvcmUvTW9kZXJhdGlvbkxvZ1NlcnZpY2UuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0dGFnczogWydhZG1pbiddLFxuXG5cdHJlcXVpcmVDcmVkZW50aWFsOiB0cnVlLFxuXHRyZXF1aXJlTW9kZXJhdG9yOiB0cnVlLFxuXHRraW5kOiAnd3JpdGU6YWRtaW46ZmVkZXJhdGlvbicsXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0aG9zdDogeyB0eXBlOiAnc3RyaW5nJyB9LFxuXHRcdGlzU3VzcGVuZGVkOiB7IHR5cGU6ICdib29sZWFuJyB9LFxuXHRcdG1vZGVyYXRpb25Ob3RlOiB7IHR5cGU6ICdzdHJpbmcnIH0sXG5cdH0sXG5cdHJlcXVpcmVkOiBbJ2hvc3QnXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLmluc3RhbmNlc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBpbnN0YW5jZXNSZXBvc2l0b3J5OiBJbnN0YW5jZXNSZXBvc2l0b3J5LFxuXG5cdFx0cHJpdmF0ZSB1dGlsaXR5U2VydmljZTogVXRpbGl0eVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBmZWRlcmF0ZWRJbnN0YW5jZVNlcnZpY2U6IEZlZGVyYXRlZEluc3RhbmNlU2VydmljZSxcblx0XHRwcml2YXRlIG1vZGVyYXRpb25Mb2dTZXJ2aWNlOiBNb2RlcmF0aW9uTG9nU2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdGNvbnN0IGluc3RhbmNlID0gYXdhaXQgdGhpcy5pbnN0YW5jZXNSZXBvc2l0b3J5LmZpbmRPbmVCeSh7IGhvc3Q6IHRoaXMudXRpbGl0eVNlcnZpY2UudG9QdW55KHBzLmhvc3QpIH0pO1xuXG5cdFx0XHRpZiAoaW5zdGFuY2UgPT0gbnVsbCkge1xuXHRcdFx0XHR0aHJvdyBuZXcgRXJyb3IoJ2luc3RhbmNlIG5vdCBmb3VuZCcpO1xuXHRcdFx0fVxuXG5cdFx0XHRjb25zdCBpc1N1c3BlbmRlZEJlZm9yZSA9IGluc3RhbmNlLnN1c3BlbnNpb25TdGF0ZSAhPT0gJ25vbmUnO1xuXHRcdFx0bGV0IHN1c3BlbnNpb25TdGF0ZTogdW5kZWZpbmVkIHwgJ21hbnVhbGx5U3VzcGVuZGVkJyB8ICdub25lJztcblxuXHRcdFx0aWYgKHBzLmlzU3VzcGVuZGVkICE9IG51bGwgJiYgaXNTdXNwZW5kZWRCZWZvcmUgIT09IHBzLmlzU3VzcGVuZGVkKSB7XG5cdFx0XHRcdHN1c3BlbnNpb25TdGF0ZSA9IHBzLmlzU3VzcGVuZGVkID8gJ21hbnVhbGx5U3VzcGVuZGVkJyA6ICdub25lJztcblx0XHRcdH1cblxuXHRcdFx0YXdhaXQgdGhpcy5mZWRlcmF0ZWRJbnN0YW5jZVNlcnZpY2UudXBkYXRlKGluc3RhbmNlLmlkLCB7XG5cdFx0XHRcdHN1c3BlbnNpb25TdGF0ZSxcblx0XHRcdFx0bW9kZXJhdGlvbk5vdGU6IHBzLm1vZGVyYXRpb25Ob3RlLFxuXHRcdFx0fSk7XG5cblx0XHRcdGlmIChwcy5pc1N1c3BlbmRlZCAhPSBudWxsICYmIGlzU3VzcGVuZGVkQmVmb3JlICE9PSBwcy5pc1N1c3BlbmRlZCkge1xuXHRcdFx0XHRpZiAocHMuaXNTdXNwZW5kZWQpIHtcblx0XHRcdFx0XHR0aGlzLm1vZGVyYXRpb25Mb2dTZXJ2aWNlLmxvZyhtZSwgJ3N1c3BlbmRSZW1vdGVJbnN0YW5jZScsIHtcblx0XHRcdFx0XHRcdGlkOiBpbnN0YW5jZS5pZCxcblx0XHRcdFx0XHRcdGhvc3Q6IGluc3RhbmNlLmhvc3QsXG5cdFx0XHRcdFx0fSk7XG5cdFx0XHRcdH0gZWxzZSB7XG5cdFx0XHRcdFx0dGhpcy5tb2RlcmF0aW9uTG9nU2VydmljZS5sb2cobWUsICd1bnN1c3BlbmRSZW1vdGVJbnN0YW5jZScsIHtcblx0XHRcdFx0XHRcdGlkOiBpbnN0YW5jZS5pZCxcblx0XHRcdFx0XHRcdGhvc3Q6IGluc3RhbmNlLmhvc3QsXG5cdFx0XHRcdFx0fSk7XG5cdFx0XHRcdH1cblx0XHRcdH1cblxuXHRcdFx0aWYgKHBzLm1vZGVyYXRpb25Ob3RlICE9IG51bGwgJiYgaW5zdGFuY2UubW9kZXJhdGlvbk5vdGUgIT09IHBzLm1vZGVyYXRpb25Ob3RlKSB7XG5cdFx0XHRcdHRoaXMubW9kZXJhdGlvbkxvZ1NlcnZpY2UubG9nKG1lLCAndXBkYXRlUmVtb3RlSW5zdGFuY2VOb3RlJywge1xuXHRcdFx0XHRcdGlkOiBpbnN0YW5jZS5pZCxcblx0XHRcdFx0XHRob3N0OiBpbnN0YW5jZS5ob3N0LFxuXHRcdFx0XHRcdGJlZm9yZTogaW5zdGFuY2UubW9kZXJhdGlvbk5vdGUsXG5cdFx0XHRcdFx0YWZ0ZXI6IHBzLm1vZGVyYXRpb25Ob3RlLFxuXHRcdFx0XHR9KTtcblx0XHRcdH1cblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdCIsIkluamVjdGFibGUiLCJFbmRwb2ludCIsIlV0aWxpdHlTZXJ2aWNlIiwiREkiLCJGZWRlcmF0ZWRJbnN0YW5jZVNlcnZpY2UiLCJNb2RlcmF0aW9uTG9nU2VydmljZSIsIm1ldGEiLCJ0YWdzIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJyZXF1aXJlTW9kZXJhdG9yIiwia2luZCIsInBhcmFtRGVmIiwidHlwZSIsInByb3BlcnRpZXMiLCJob3N0IiwiaXNTdXNwZW5kZWQiLCJtb2RlcmF0aW9uTm90ZSIsInJlcXVpcmVkIiwiaW5zdGFuY2VzUmVwb3NpdG9yeSIsInV0aWxpdHlTZXJ2aWNlIiwiZmVkZXJhdGVkSW5zdGFuY2VTZXJ2aWNlIiwibW9kZXJhdGlvbkxvZ1NlcnZpY2UiLCJwcyIsIm1lIiwiaW5zdGFuY2UiLCJmaW5kT25lQnkiLCJ0b1B1bnkiLCJFcnJvciIsImlzU3VzcGVuZGVkQmVmb3JlIiwic3VzcGVuc2lvblN0YXRlIiwidXBkYXRlIiwiaWQiLCJsb2ciLCJiZWZvcmUiLCJhZnRlciJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsU0FBU0MsUUFBUSxRQUFRLDRCQUFnQztBQUV6RCxTQUFTQyxjQUFjLFFBQVEsd0NBQTJCO0FBQzFELFNBQVNDLEVBQUUsUUFBUSwrQkFBa0I7QUFDckMsU0FBU0Msd0JBQXdCLFFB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