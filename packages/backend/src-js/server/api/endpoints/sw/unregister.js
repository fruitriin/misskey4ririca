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
import { DI } from "../../../../di-symbols.js";
import { PushNotificationService } from "../../../../core/PushNotificationService.js";
export const meta = {
    tags: [
        'account'
    ],
    requireCredential: false,
    description: 'Unregister from receiving push notifications.'
};
export const paramDef = {
    type: 'object',
    properties: {
        endpoint: {
            type: 'string'
        }
    },
    required: [
        'endpoint'
    ]
};
export default class _class extends Endpoint {
    swSubscriptionsRepository;
    pushNotificationService;
    constructor(swSubscriptionsRepository, pushNotificationService){
        super(meta, paramDef, async (ps, me)=>{
            await this.swSubscriptionsRepository.delete({
                ...me ? {
                    userId: me.id
                } : {},
                endpoint: ps.endpoint
            });
            if (me) {
                this.pushNotificationService.refreshCache(me.id);
            }
        }), this.swSubscriptionsRepository = swSubscriptionsRepository, this.pushNotificationService = pushNotificationService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.swSubscriptionsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof SwSubscriptionsRepository === "undefined" ? Object : SwSubscriptionsRepository,
        typeof PushNotificationService === "undefined" ? Object : PushNotificationService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9zdy91bnJlZ2lzdGVyLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgdHlwZSB7IFN3U3Vic2NyaXB0aW9uc1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHsgUHVzaE5vdGlmaWNhdGlvblNlcnZpY2UgfSBmcm9tICdAL2NvcmUvUHVzaE5vdGlmaWNhdGlvblNlcnZpY2UuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0dGFnczogWydhY2NvdW50J10sXG5cblx0cmVxdWlyZUNyZWRlbnRpYWw6IGZhbHNlLFxuXG5cdGRlc2NyaXB0aW9uOiAnVW5yZWdpc3RlciBmcm9tIHJlY2VpdmluZyBwdXNoIG5vdGlmaWNhdGlvbnMuJyxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHRlbmRwb2ludDogeyB0eXBlOiAnc3RyaW5nJyB9LFxuXHR9LFxuXHRyZXF1aXJlZDogWydlbmRwb2ludCddLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkuc3dTdWJzY3JpcHRpb25zUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIHN3U3Vic2NyaXB0aW9uc1JlcG9zaXRvcnk6IFN3U3Vic2NyaXB0aW9uc1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIHB1c2hOb3RpZmljYXRpb25TZXJ2aWNlOiBQdXNoTm90aWZpY2F0aW9uU2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdGF3YWl0IHRoaXMuc3dTdWJzY3JpcHRpb25zUmVwb3NpdG9yeS5kZWxldGUoe1xuXHRcdFx0XHQuLi4obWUgPyB7IHVzZXJJZDogbWUuaWQgfSA6IHt9KSxcblx0XHRcdFx0ZW5kcG9pbnQ6IHBzLmVuZHBvaW50LFxuXHRcdFx0fSk7XG5cblx0XHRcdGlmIChtZSkge1xuXHRcdFx0XHR0aGlzLnB1c2hOb3RpZmljYXRpb25TZXJ2aWNlLnJlZnJlc2hDYWNoZShtZS5pZCk7XG5cdFx0XHR9XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwiRW5kcG9pbnQiLCJESSIsIlB1c2hOb3RpZmljYXRpb25TZXJ2aWNlIiwibWV0YSIsInRhZ3MiLCJyZXF1aXJlQ3JlZGVudGlhbCIsImRlc2NyaXB0aW9uIiwicGFyYW1EZWYiLCJ0eXBlIiwicHJvcGVydGllcyIsImVuZHBvaW50IiwicmVxdWlyZWQiLCJzd1N1YnNjcmlwdGlvbnNSZXBvc2l0b3J5IiwicHVzaE5vdGlmaWNhdGlvblNlcnZpY2UiLCJwcyIsIm1lIiwiZGVsZXRlIiwidXNlcklkIiwiaWQiLCJyZWZyZXNoQ2FjaGUiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsTUFBTSxFQUFFQyxVQUFVLFFBQVEsaUJBQWlCO0FBRXBELFNBQVNDLFFBQVEsUUFBUSx5QkFBZ0M7QUFDekQsU0FBU0MsRUFBRSxRQUFRLDRCQUFrQjtBQUNyQyxTQUFTQyx1QkFBdUIsUUFBUSw4Q0FBb0M7QUFFNUUsT0FBTyxNQUFNQyxPQUFPO0lBQ25CQyxNQUFNO1FBQUM7S0FBVTtJQUVqQkMsbUJBQW1CO0lBRW5CQyxhQUFhO0FBQ2QsRUFBVztBQUVYLE9BQU8sTUFBTUMsV0FBVztJQUN2QkMsTUFBTTtJQUNOQyxZQUFZO1FBQ1hDLFVBQVU7WUFBRUYsTUFBTTtRQUFTO0lBQzVCO0lBQ0FHLFVBQVU7UUFBQztLQUFXO0FBQ3ZCLEVBQVc7QUFHWCxlQUFlLHFCQUFjWDs7O0lBQzVCLFlBQ0MsQUFDUVkseUJBQW9ELEVBRTVELEFBQVFDLHVCQUFnRCxDQUN2RDtRQUNELEtBQUssQ0FBQ1YsTUFBTUksVUFBVSxPQUFPTyxJQUFJQztZQUNoQyxNQUFNLElBQUksQ0FBQ0gseUJBQXlCLENBQUNJLE1BQU0sQ0FBQztnQkFDM0MsR0FBSUQsS0FBSztvQkFBRUUsUUFBUUYsR0FBR0csRUFBRTtnQkFBQyxJQUFJLENBQUMsQ0FBQztnQkFDL0JSLFVBQVVJLEdBQUdKLFFBQVE7WUFDdEI7WUFFQSxJQUFJSyxJQUFJO2dCQUNQLElBQUksQ0FBQ0YsdUJBQXVCLENBQUNNLFlBQVksQ0FBQ0osR0FBR0csRUFBRTtZQUNoRDtRQUNELFNBYlFOLDRCQUFBQSxnQ0FFQUMsMEJBQUFBO0lBWVQ7QUFDRDs7OzJCQWhCYUQifQ==