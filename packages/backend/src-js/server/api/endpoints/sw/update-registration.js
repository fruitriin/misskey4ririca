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
import { ApiError } from "../../error.js";
export const meta = {
    tags: [
        'account'
    ],
    requireCredential: true,
    secure: true,
    description: 'Update push notification registration.',
    res: {
        type: 'object',
        optional: false,
        nullable: false,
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
    },
    errors: {
        noSuchRegistration: {
            message: 'No such registration.',
            code: 'NO_SUCH_REGISTRATION',
            id: ' b09d8066-8064-5613-efb6-0e963b21d012'
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        endpoint: {
            type: 'string'
        },
        sendReadMessage: {
            type: 'boolean'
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
            const swSubscription = await this.swSubscriptionsRepository.findOneBy({
                userId: me.id,
                endpoint: ps.endpoint
            });
            if (swSubscription === null) {
                throw new ApiError(meta.errors.noSuchRegistration);
            }
            if (ps.sendReadMessage !== undefined) {
                swSubscription.sendReadMessage = ps.sendReadMessage;
            }
            await this.swSubscriptionsRepository.update(swSubscription.id, {
                sendReadMessage: swSubscription.sendReadMessage
            });
            this.pushNotificationService.refreshCache(me.id);
            return {
                userId: swSubscription.userId,
                endpoint: swSubscription.endpoint,
                sendReadMessage: swSubscription.sendReadMessage
            };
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

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9zdy91cGRhdGUtcmVnaXN0cmF0aW9uLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgdHlwZSB7IFN3U3Vic2NyaXB0aW9uc1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHsgUHVzaE5vdGlmaWNhdGlvblNlcnZpY2UgfSBmcm9tICdAL2NvcmUvUHVzaE5vdGlmaWNhdGlvblNlcnZpY2UuanMnO1xuaW1wb3J0IHsgQXBpRXJyb3IgfSBmcm9tICcuLi8uLi9lcnJvci5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ2FjY291bnQnXSxcblxuXHRyZXF1aXJlQ3JlZGVudGlhbDogdHJ1ZSxcblx0c2VjdXJlOiB0cnVlLFxuXG5cdGRlc2NyaXB0aW9uOiAnVXBkYXRlIHB1c2ggbm90aWZpY2F0aW9uIHJlZ2lzdHJhdGlvbi4nLFxuXG5cdHJlczoge1xuXHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdHByb3BlcnRpZXM6IHtcblx0XHRcdHVzZXJJZDoge1xuXHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHR9LFxuXHRcdFx0ZW5kcG9pbnQ6IHtcblx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0fSxcblx0XHRcdHNlbmRSZWFkTWVzc2FnZToge1xuXHRcdFx0XHR0eXBlOiAnYm9vbGVhbicsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0fSxcblx0XHR9LFxuXHR9LFxuXHRlcnJvcnM6IHtcblx0XHRub1N1Y2hSZWdpc3RyYXRpb246IHtcblx0XHRcdG1lc3NhZ2U6ICdObyBzdWNoIHJlZ2lzdHJhdGlvbi4nLFxuXHRcdFx0Y29kZTogJ05PX1NVQ0hfUkVHSVNUUkFUSU9OJyxcblx0XHRcdGlkOiAnIGIwOWQ4MDY2LTgwNjQtNTYxMy1lZmI2LTBlOTYzYjIxZDAxMicsXG5cdFx0fSxcblx0fSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHRlbmRwb2ludDogeyB0eXBlOiAnc3RyaW5nJyB9LFxuXHRcdHNlbmRSZWFkTWVzc2FnZTogeyB0eXBlOiAnYm9vbGVhbicgfSxcblx0fSxcblx0cmVxdWlyZWQ6IFsnZW5kcG9pbnQnXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLnN3U3Vic2NyaXB0aW9uc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBzd1N1YnNjcmlwdGlvbnNSZXBvc2l0b3J5OiBTd1N1YnNjcmlwdGlvbnNSZXBvc2l0b3J5LFxuXG5cdFx0cHJpdmF0ZSBwdXNoTm90aWZpY2F0aW9uU2VydmljZTogUHVzaE5vdGlmaWNhdGlvblNlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHRjb25zdCBzd1N1YnNjcmlwdGlvbiA9IGF3YWl0IHRoaXMuc3dTdWJzY3JpcHRpb25zUmVwb3NpdG9yeS5maW5kT25lQnkoe1xuXHRcdFx0XHR1c2VySWQ6IG1lLmlkLFxuXHRcdFx0XHRlbmRwb2ludDogcHMuZW5kcG9pbnQsXG5cdFx0XHR9KTtcblxuXHRcdFx0aWYgKHN3U3Vic2NyaXB0aW9uID09PSBudWxsKSB7XG5cdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5ub1N1Y2hSZWdpc3RyYXRpb24pO1xuXHRcdFx0fVxuXG5cdFx0XHRpZiAocHMuc2VuZFJlYWRNZXNzYWdlICE9PSB1bmRlZmluZWQpIHtcblx0XHRcdFx0c3dTdWJzY3JpcHRpb24uc2VuZFJlYWRNZXNzYWdlID0gcHMuc2VuZFJlYWRNZXNzYWdlO1xuXHRcdFx0fVxuXG5cdFx0XHRhd2FpdCB0aGlzLnN3U3Vic2NyaXB0aW9uc1JlcG9zaXRvcnkudXBkYXRlKHN3U3Vic2NyaXB0aW9uLmlkLCB7XG5cdFx0XHRcdHNlbmRSZWFkTWVzc2FnZTogc3dTdWJzY3JpcHRpb24uc2VuZFJlYWRNZXNzYWdlLFxuXHRcdFx0fSk7XG5cblx0XHRcdHRoaXMucHVzaE5vdGlmaWNhdGlvblNlcnZpY2UucmVmcmVzaENhY2hlKG1lLmlkKTtcblxuXHRcdFx0cmV0dXJuIHtcblx0XHRcdFx0dXNlcklkOiBzd1N1YnNjcmlwdGlvbi51c2VySWQsXG5cdFx0XHRcdGVuZHBvaW50OiBzd1N1YnNjcmlwdGlvbi5lbmRwb2ludCxcblx0XHRcdFx0c2VuZFJlYWRNZXNzYWdlOiBzd1N1YnNjcmlwdGlvbi5zZW5kUmVhZE1lc3NhZ2UsXG5cdFx0XHR9O1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIkVuZHBvaW50IiwiREkiLCJQdXNoTm90aWZpY2F0aW9uU2VydmljZSIsIkFwaUVycm9yIiwibWV0YSIsInRhZ3MiLCJyZXF1aXJlQ3JlZGVudGlhbCIsInNlY3VyZSIsImRlc2NyaXB0aW9uIiwicmVzIiwidHlwZSIsIm9wdGlvbmFsIiwibnVsbGFibGUiLCJwcm9wZXJ0aWVzIiwidXNlcklkIiwiZW5kcG9pbnQiLCJzZW5kUmVhZE1lc3NhZ2UiLCJlcnJvcnMiLCJub1N1Y2hSZWdpc3RyYXRpb24iLCJtZXNzYWdlIiwiY29kZSIsImlkIiwicGFyYW1EZWYiLCJyZXF1aXJlZCIsInN3U3Vic2NyaXB0aW9uc1JlcG9zaXRvcnkiLCJwdXNoTm90aWZpY2F0aW9uU2VydmljZSIsInBzIiwibWUiLCJzd1N1YnNjcmlwdGlvbiIsImZpbmRPbmVCeSIsInVuZGVmaW5lZCIsInVwZGF0ZSIsInJlZnJlc2hDYWNoZSJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFFcEQsU0FBU0MsUUFBUSxRQUFRLHlCQUFnQztBQUN6RCxTQUFTQyxFQUFFLFFBQVEsNEJBQWtCO0FBQ3JDLFNBQVNDLHVCQUF1QixRQUFRLDhDQUFvQztBQUM1RSxTQUFTQyxRQUFRLFFBQVEsaUJBQWlCO0FBRTFDLE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsTUFBTTtRQUFDO0tBQVU7SUFFakJDLG1CQUFtQjtJQUNuQkMsUUFBUTtJQUVSQyxhQUFhO0lBRWJDLEtBQUs7UUFDSkMsTUFBTTtRQUNOQyxVQUFVO1FBQU9DLFVBQVU7UUFDM0JDLFlBQVk7WUFDWEMsUUFBUTtnQkFDUEosTUFBTTtnQkFDTkMsVUFBVTtnQkFBT0MsVUFBVTtZQUM1QjtZQUNBRyxVQUFVO2dCQUNUTCxNQUFNO2dCQUNOQyxVQUFVO2dCQUFPQyxVQUFVO1lBQzVCO1lBQ0FJLGlCQUFpQjtnQkFDaEJOLE1BQU07Z0JBQ05DLFVBQVU7Z0JBQU9DLFVBQVU7WUFDNUI7UUFDRDtJQUNEO0lBQ0FLLFFBQVE7UUFDUEMsb0JBQW9CO1lBQ25CQyxTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtRQUNMO0lBQ0Q7QUFDRCxFQUFXO0FBRVgsT0FBTyxNQUFNQyxXQUFXO0lBQ3ZCWixNQUFNO0lBQ05HLFlBQVk7UUFDWEUsVUFBVTtZQUFFTCxNQUFNO1FBQVM7UUFDM0JNLGlCQUFpQjtZQUFFTixNQUFNO1FBQVU7SUFDcEM7SUFDQWEsVUFBVTtRQUFDO0tBQVc7QUFDdkIsRUFBVztBQUdYLGVBQWUscUJBQWN2Qjs7O0lBQzVCLFlBQ0MsQUFDUXdCLHlCQUFvRCxFQUU1RCxBQUFRQyx1QkFBZ0QsQ0FDdkQ7UUFDRCxLQUFLLENBQUNyQixNQUFNa0IsVUFBVSxPQUFPSSxJQUFJQztZQUNoQyxNQUFNQyxpQkFBaUIsTUFBTSxJQUFJLENBQUNKLHlCQUF5QixDQUFDSyxTQUFTLENBQUM7Z0JBQ3JFZixRQUFRYSxHQUFHTixFQUFFO2dCQUNiTixVQUFVVyxHQUFHWCxRQUFRO1lBQ3RCO1lBRUEsSUFBSWEsbUJBQW1CLE1BQU07Z0JBQzVCLE1BQU0sSUFBSXpCLFNBQVNDLEtBQUthLE1BQU0sQ0FBQ0Msa0JBQWtCO1lBQ2xEO1lBRUEsSUFBSVEsR0FBR1YsZUFBZSxLQUFLYyxXQUFXO2dCQUNyQ0YsZUFBZVosZUFBZSxHQUFHVSxHQUFHVixlQUFlO1lBQ3BEO1lBRUEsTUFBTSxJQUFJLENBQUNRLHlCQUF5QixDQUFDTyxNQUFNLENBQUNILGVBQWVQLEVBQUUsRUFBRTtnQkFDOURMLGlCQUFpQlksZUFBZVosZUFBZTtZQUNoRDtZQUVBLElBQUksQ0FBQ1MsdUJBQXVCLENBQUNPLFlBQVksQ0FBQ0wsR0FBR04sRUFBRTtZQUUvQyxPQUFPO2dCQUNOUCxRQUFRYyxlQUFlZCxNQUFNO2dCQUM3QkMsVUFBVWEsZUFBZWIsUUFBUTtnQkFDakNDLGlCQUFpQlksZUFBZVosZUFBZTtZQUNoRDtRQUNELFNBN0JRUSw0QkFBQUEsZ0NBRUFDLDBCQUFBQTtJQTRCVDtBQUNEOzs7MkJBaENhRCJ9