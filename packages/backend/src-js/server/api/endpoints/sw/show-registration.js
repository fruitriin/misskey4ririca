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
export const meta = {
    tags: [
        'account'
    ],
    requireCredential: true,
    secure: true,
    description: 'Check push notification registration exists.',
    res: {
        type: 'object',
        optional: false,
        nullable: true,
        properties: {
            userId: {
                type: 'string',
                optional: false,
                nullable: false
            },
            endpoint: {
                type: 'string',
                optional: false,
                nullable: false
            },
            sendReadMessage: {
                type: 'boolean',
                optional: false,
                nullable: false
            }
        }
    }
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
    constructor(swSubscriptionsRepository){
        super(meta, paramDef, async (ps, me)=>{
            // if already subscribed
            const exist = await this.swSubscriptionsRepository.findOneBy({
                userId: me.id,
                endpoint: ps.endpoint
            });
            if (exist != null) {
                return {
                    userId: exist.userId,
                    endpoint: exist.endpoint,
                    sendReadMessage: exist.sendReadMessage
                };
            }
            return null;
        }), this.swSubscriptionsRepository = swSubscriptionsRepository;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.swSubscriptionsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof SwSubscriptionsRepository === "undefined" ? Object : SwSubscriptionsRepository
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9zdy9zaG93LXJlZ2lzdHJhdGlvbi50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHR5cGUgeyBTd1N1YnNjcmlwdGlvbnNSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgeyBFbmRwb2ludCB9IGZyb20gJ0Avc2VydmVyL2FwaS9lbmRwb2ludC1iYXNlLmpzJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcblxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdHRhZ3M6IFsnYWNjb3VudCddLFxuXG5cdHJlcXVpcmVDcmVkZW50aWFsOiB0cnVlLFxuXHRzZWN1cmU6IHRydWUsXG5cblx0ZGVzY3JpcHRpb246ICdDaGVjayBwdXNoIG5vdGlmaWNhdGlvbiByZWdpc3RyYXRpb24gZXhpc3RzLicsXG5cblx0cmVzOiB7XG5cdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogdHJ1ZSxcblx0XHRwcm9wZXJ0aWVzOiB7XG5cdFx0XHR1c2VySWQ6IHtcblx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0fSxcblx0XHRcdGVuZHBvaW50OiB7XG5cdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdH0sXG5cdFx0XHRzZW5kUmVhZE1lc3NhZ2U6IHtcblx0XHRcdFx0dHlwZTogJ2Jvb2xlYW4nLFxuXHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdH0sXG5cdFx0fSxcblx0fSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHRlbmRwb2ludDogeyB0eXBlOiAnc3RyaW5nJyB9LFxuXHR9LFxuXHRyZXF1aXJlZDogWydlbmRwb2ludCddLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkuc3dTdWJzY3JpcHRpb25zUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIHN3U3Vic2NyaXB0aW9uc1JlcG9zaXRvcnk6IFN3U3Vic2NyaXB0aW9uc1JlcG9zaXRvcnksXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHQvLyBpZiBhbHJlYWR5IHN1YnNjcmliZWRcblx0XHRcdGNvbnN0IGV4aXN0ID0gYXdhaXQgdGhpcy5zd1N1YnNjcmlwdGlvbnNSZXBvc2l0b3J5LmZpbmRPbmVCeSh7XG5cdFx0XHRcdHVzZXJJZDogbWUuaWQsXG5cdFx0XHRcdGVuZHBvaW50OiBwcy5lbmRwb2ludCxcblx0XHRcdH0pO1xuXG5cdFx0XHRpZiAoZXhpc3QgIT0gbnVsbCkge1xuXHRcdFx0XHRyZXR1cm4ge1xuXHRcdFx0XHRcdHVzZXJJZDogZXhpc3QudXNlcklkLFxuXHRcdFx0XHRcdGVuZHBvaW50OiBleGlzdC5lbmRwb2ludCxcblx0XHRcdFx0XHRzZW5kUmVhZE1lc3NhZ2U6IGV4aXN0LnNlbmRSZWFkTWVzc2FnZSxcblx0XHRcdFx0fTtcblx0XHRcdH1cblxuXHRcdFx0cmV0dXJuIG51bGw7XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwiRW5kcG9pbnQiLCJESSIsIm1ldGEiLCJ0YWdzIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJzZWN1cmUiLCJkZXNjcmlwdGlvbiIsInJlcyIsInR5cGUiLCJvcHRpb25hbCIsIm51bGxhYmxlIiwicHJvcGVydGllcyIsInVzZXJJZCIsImVuZHBvaW50Iiwic2VuZFJlYWRNZXNzYWdlIiwicGFyYW1EZWYiLCJyZXF1aXJlZCIsInN3U3Vic2NyaXB0aW9uc1JlcG9zaXRvcnkiLCJwcyIsIm1lIiwiZXhpc3QiLCJmaW5kT25lQnkiLCJpZCJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFFcEQsU0FBU0MsUUFBUSxRQUFRLHlCQUFnQztBQUN6RCxTQUFTQyxFQUFFLFFBQVEsNEJBQWtCO0FBRXJDLE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsTUFBTTtRQUFDO0tBQVU7SUFFakJDLG1CQUFtQjtJQUNuQkMsUUFBUTtJQUVSQyxhQUFhO0lBRWJDLEtBQUs7UUFDSkMsTUFBTTtRQUNOQyxVQUFVO1FBQU9DLFVBQVU7UUFDM0JDLFlBQVk7WUFDWEMsUUFBUTtnQkFDUEosTUFBTTtnQkFDTkMsVUFBVTtnQkFBT0MsVUFBVTtZQUM1QjtZQUNBRyxVQUFVO2dCQUNUTCxNQUFNO2dCQUNOQyxVQUFVO2dCQUFPQyxVQUFVO1lBQzVCO1lBQ0FJLGlCQUFpQjtnQkFDaEJOLE1BQU07Z0JBQ05DLFVBQVU7Z0JBQU9DLFVBQVU7WUFDNUI7UUFDRDtJQUNEO0FBQ0QsRUFBVztBQUVYLE9BQU8sTUFBTUssV0FBVztJQUN2QlAsTUFBTTtJQUNORyxZQUFZO1FBQ1hFLFVBQVU7WUFBRUwsTUFBTTtRQUFTO0lBQzVCO0lBQ0FRLFVBQVU7UUFBQztLQUFXO0FBQ3ZCLEVBQVc7QUFHWCxlQUFlLHFCQUFjaEI7O0lBQzVCLFlBQ0MsQUFDUWlCLHlCQUFvRCxDQUMzRDtRQUNELEtBQUssQ0FBQ2YsTUFBTWEsVUFBVSxPQUFPRyxJQUFJQztZQUNoQyx3QkFBd0I7WUFDeEIsTUFBTUMsUUFBUSxNQUFNLElBQUksQ0FBQ0gseUJBQXlCLENBQUNJLFNBQVMsQ0FBQztnQkFDNURULFFBQVFPLEdBQUdHLEVBQUU7Z0JBQ2JULFVBQVVLLEdBQUdMLFFBQVE7WUFDdEI7WUFFQSxJQUFJTyxTQUFTLE1BQU07Z0JBQ2xCLE9BQU87b0JBQ05SLFFBQVFRLE1BQU1SLE1BQU07b0JBQ3BCQyxVQUFVTyxNQUFNUCxRQUFRO29CQUN4QkMsaUJBQWlCTSxNQUFNTixlQUFlO2dCQUN2QztZQUNEO1lBRUEsT0FBTztRQUNSLFNBbEJRRyw0QkFBQUE7SUFtQlQ7QUFDRDs7OzJCQXJCYUEifQ==