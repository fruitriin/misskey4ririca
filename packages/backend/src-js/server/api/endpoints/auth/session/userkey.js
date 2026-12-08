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
import { UserEntityService } from "../../../../../core/entities/UserEntityService.js";
import { DI } from "../../../../../di-symbols.js";
import { ApiError } from "../../../error.js";
export const meta = {
    tags: [
        'auth'
    ],
    requireCredential: false,
    res: {
        type: 'object',
        optional: false,
        nullable: false,
        properties: {
            accessToken: {
                type: 'string',
                optional: false,
                nullable: false
            },
            user: {
                type: 'object',
                optional: false,
                nullable: false,
                ref: 'UserDetailedNotMe'
            }
        }
    },
    errors: {
        noSuchApp: {
            message: 'No such app.',
            code: 'NO_SUCH_APP',
            id: 'fcab192a-2c5a-43b7-8ad8-9b7054d8d40d'
        },
        noSuchSession: {
            message: 'No such session.',
            code: 'NO_SUCH_SESSION',
            id: '5b5a1503-8bc8-4bd0-8054-dc189e8cdcb3'
        },
        pendingSession: {
            message: 'This session is not completed yet.',
            code: 'PENDING_SESSION',
            id: '8c8a4145-02cc-4cca-8e66-29ba60445a8e'
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        appSecret: {
            type: 'string'
        },
        token: {
            type: 'string'
        }
    },
    required: [
        'appSecret',
        'token'
    ]
};
export default class _class extends Endpoint {
    appsRepository;
    authSessionsRepository;
    accessTokensRepository;
    userEntityService;
    constructor(appsRepository, authSessionsRepository, accessTokensRepository, userEntityService){
        super(meta, paramDef, async (ps, me)=>{
            // Lookup app
            const app = await this.appsRepository.findOneBy({
                secret: ps.appSecret
            });
            if (app == null) {
                throw new ApiError(meta.errors.noSuchApp);
            }
            // Fetch token
            const session = await this.authSessionsRepository.findOneBy({
                token: ps.token,
                appId: app.id
            });
            if (session == null) {
                throw new ApiError(meta.errors.noSuchSession);
            }
            if (session.userId == null) {
                throw new ApiError(meta.errors.pendingSession);
            }
            // Lookup access token
            const accessToken = await this.accessTokensRepository.findOneByOrFail({
                appId: app.id,
                userId: session.userId
            });
            // Delete session
            this.authSessionsRepository.delete(session.id);
            return {
                accessToken: accessToken.token,
                user: await this.userEntityService.pack(session.userId, null, {
                    schema: 'UserDetailedNotMe'
                })
            };
        }), this.appsRepository = appsRepository, this.authSessionsRepository = authSessionsRepository, this.accessTokensRepository = accessTokensRepository, this.userEntityService = userEntityService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.appsRepository)),
    _ts_param(1, Inject(DI.authSessionsRepository)),
    _ts_param(2, Inject(DI.accessTokensRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof AppsRepository === "undefined" ? Object : AppsRepository,
        typeof AuthSessionsRepository === "undefined" ? Object : AuthSessionsRepository,
        typeof AccessTokensRepository === "undefined" ? Object : AccessTokensRepository,
        typeof UserEntityService === "undefined" ? Object : UserEntityService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9hdXRoL3Nlc3Npb24vdXNlcmtleS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgdHlwZSB7IEFwcHNSZXBvc2l0b3J5LCBBY2Nlc3NUb2tlbnNSZXBvc2l0b3J5LCBBdXRoU2Vzc2lvbnNSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgeyBVc2VyRW50aXR5U2VydmljZSB9IGZyb20gJ0AvY29yZS9lbnRpdGllcy9Vc2VyRW50aXR5U2VydmljZS5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgeyBBcGlFcnJvciB9IGZyb20gJy4uLy4uLy4uL2Vycm9yLmpzJztcblxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdHRhZ3M6IFsnYXV0aCddLFxuXG5cdHJlcXVpcmVDcmVkZW50aWFsOiBmYWxzZSxcblxuXHRyZXM6IHtcblx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRwcm9wZXJ0aWVzOiB7XG5cdFx0XHRhY2Nlc3NUb2tlbjoge1xuXHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHR9LFxuXG5cdFx0XHR1c2VyOiB7XG5cdFx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdFx0cmVmOiAnVXNlckRldGFpbGVkTm90TWUnLFxuXHRcdFx0fSxcblx0XHR9LFxuXHR9LFxuXG5cdGVycm9yczoge1xuXHRcdG5vU3VjaEFwcDoge1xuXHRcdFx0bWVzc2FnZTogJ05vIHN1Y2ggYXBwLicsXG5cdFx0XHRjb2RlOiAnTk9fU1VDSF9BUFAnLFxuXHRcdFx0aWQ6ICdmY2FiMTkyYS0yYzVhLTQzYjctOGFkOC05YjcwNTRkOGQ0MGQnLFxuXHRcdH0sXG5cblx0XHRub1N1Y2hTZXNzaW9uOiB7XG5cdFx0XHRtZXNzYWdlOiAnTm8gc3VjaCBzZXNzaW9uLicsXG5cdFx0XHRjb2RlOiAnTk9fU1VDSF9TRVNTSU9OJyxcblx0XHRcdGlkOiAnNWI1YTE1MDMtOGJjOC00YmQwLTgwNTQtZGMxODllOGNkY2IzJyxcblx0XHR9LFxuXG5cdFx0cGVuZGluZ1Nlc3Npb246IHtcblx0XHRcdG1lc3NhZ2U6ICdUaGlzIHNlc3Npb24gaXMgbm90IGNvbXBsZXRlZCB5ZXQuJyxcblx0XHRcdGNvZGU6ICdQRU5ESU5HX1NFU1NJT04nLFxuXHRcdFx0aWQ6ICc4YzhhNDE0NS0wMmNjLTRjY2EtOGU2Ni0yOWJhNjA0NDVhOGUnLFxuXHRcdH0sXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0YXBwU2VjcmV0OiB7IHR5cGU6ICdzdHJpbmcnIH0sXG5cdFx0dG9rZW46IHsgdHlwZTogJ3N0cmluZycgfSxcblx0fSxcblx0cmVxdWlyZWQ6IFsnYXBwU2VjcmV0JywgJ3Rva2VuJ10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5hcHBzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIGFwcHNSZXBvc2l0b3J5OiBBcHBzUmVwb3NpdG9yeSxcblxuXHRcdEBJbmplY3QoREkuYXV0aFNlc3Npb25zUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIGF1dGhTZXNzaW9uc1JlcG9zaXRvcnk6IEF1dGhTZXNzaW9uc1JlcG9zaXRvcnksXG5cblx0XHRASW5qZWN0KERJLmFjY2Vzc1Rva2Vuc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBhY2Nlc3NUb2tlbnNSZXBvc2l0b3J5OiBBY2Nlc3NUb2tlbnNSZXBvc2l0b3J5LFxuXG5cdFx0cHJpdmF0ZSB1c2VyRW50aXR5U2VydmljZTogVXNlckVudGl0eVNlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHQvLyBMb29rdXAgYXBwXG5cdFx0XHRjb25zdCBhcHAgPSBhd2FpdCB0aGlzLmFwcHNSZXBvc2l0b3J5LmZpbmRPbmVCeSh7XG5cdFx0XHRcdHNlY3JldDogcHMuYXBwU2VjcmV0LFxuXHRcdFx0fSk7XG5cblx0XHRcdGlmIChhcHAgPT0gbnVsbCkge1xuXHRcdFx0XHR0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMubm9TdWNoQXBwKTtcblx0XHRcdH1cblxuXHRcdFx0Ly8gRmV0Y2ggdG9rZW5cblx0XHRcdGNvbnN0IHNlc3Npb24gPSBhd2FpdCB0aGlzLmF1dGhTZXNzaW9uc1JlcG9zaXRvcnkuZmluZE9uZUJ5KHtcblx0XHRcdFx0dG9rZW46IHBzLnRva2VuLFxuXHRcdFx0XHRhcHBJZDogYXBwLmlkLFxuXHRcdFx0fSk7XG5cblx0XHRcdGlmIChzZXNzaW9uID09IG51bGwpIHtcblx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLm5vU3VjaFNlc3Npb24pO1xuXHRcdFx0fVxuXG5cdFx0XHRpZiAoc2Vzc2lvbi51c2VySWQgPT0gbnVsbCkge1xuXHRcdFx0XHR0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMucGVuZGluZ1Nlc3Npb24pO1xuXHRcdFx0fVxuXG5cdFx0XHQvLyBMb29rdXAgYWNjZXNzIHRva2VuXG5cdFx0XHRjb25zdCBhY2Nlc3NUb2tlbiA9IGF3YWl0IHRoaXMuYWNjZXNzVG9rZW5zUmVwb3NpdG9yeS5maW5kT25lQnlPckZhaWwoe1xuXHRcdFx0XHRhcHBJZDogYXBwLmlkLFxuXHRcdFx0XHR1c2VySWQ6IHNlc3Npb24udXNlcklkLFxuXHRcdFx0fSk7XG5cblx0XHRcdC8vIERlbGV0ZSBzZXNzaW9uXG5cdFx0XHR0aGlzLmF1dGhTZXNzaW9uc1JlcG9zaXRvcnkuZGVsZXRlKHNlc3Npb24uaWQpO1xuXG5cdFx0XHRyZXR1cm4ge1xuXHRcdFx0XHRhY2Nlc3NUb2tlbjogYWNjZXNzVG9rZW4udG9rZW4sXG5cdFx0XHRcdHVzZXI6IGF3YWl0IHRoaXMudXNlckVudGl0eVNlcnZpY2UucGFjayhzZXNzaW9uLnVzZXJJZCwgbnVsbCwge1xuXHRcdFx0XHRcdHNjaGVtYTogJ1VzZXJEZXRhaWxlZE5vdE1lJyxcblx0XHRcdFx0fSksXG5cdFx0XHR9O1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIkVuZHBvaW50IiwiVXNlckVudGl0eVNlcnZpY2UiLCJESSIsIkFwaUVycm9yIiwibWV0YSIsInRhZ3MiLCJyZXF1aXJlQ3JlZGVudGlhbCIsInJlcyIsInR5cGUiLCJvcHRpb25hbCIsIm51bGxhYmxlIiwicHJvcGVydGllcyIsImFjY2Vzc1Rva2VuIiwidXNlciIsInJlZiIsImVycm9ycyIsIm5vU3VjaEFwcCIsIm1lc3NhZ2UiLCJjb2RlIiwiaWQiLCJub1N1Y2hTZXNzaW9uIiwicGVuZGluZ1Nlc3Npb24iLCJwYXJhbURlZiIsImFwcFNlY3JldCIsInRva2VuIiwicmVxdWlyZWQiLCJhcHBzUmVwb3NpdG9yeSIsImF1dGhTZXNzaW9uc1JlcG9zaXRvcnkiLCJhY2Nlc3NUb2tlbnNSZXBvc2l0b3J5IiwidXNlckVudGl0eVNlcnZpY2UiLCJwcyIsIm1lIiwiYXBwIiwiZmluZE9uZUJ5Iiwic2VjcmV0Iiwic2Vzc2lvbiIsImFwcElkIiwidXNlcklkIiwiZmluZE9uZUJ5T3JGYWlsIiwiZGVsZXRlIiwicGFjayIsInNjaGVtYSJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsU0FBU0MsUUFBUSxRQUFRLDRCQUFnQztBQUV6RCxTQUFTQyxpQkFBaUIsUUFBUSxvREFBdUM7QUFDekUsU0FBU0MsRUFBRSxRQUFRLCtCQUFrQjtBQUNyQyxTQUFTQyxRQUFRLFFBQVEsb0JBQW9CO0FBRTdDLE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsTUFBTTtRQUFDO0tBQU87SUFFZEMsbUJBQW1CO0lBRW5CQyxLQUFLO1FBQ0pDLE1BQU07UUFDTkMsVUFBVTtRQUFPQyxVQUFVO1FBQzNCQyxZQUFZO1lBQ1hDLGFBQWE7Z0JBQ1pKLE1BQU07Z0JBQ05DLFVBQVU7Z0JBQU9DLFVBQVU7WUFDNUI7WUFFQUcsTUFBTTtnQkFDTEwsTUFBTTtnQkFDTkMsVUFBVTtnQkFBT0MsVUFBVTtnQkFDM0JJLEtBQUs7WUFDTjtRQUNEO0lBQ0Q7SUFFQUMsUUFBUTtRQUNQQyxXQUFXO1lBQ1ZDLFNBQVM7WUFDVEMsTUFBTTtZQUNOQyxJQUFJO1FBQ0w7UUFFQUMsZUFBZTtZQUNkSCxTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtRQUNMO1FBRUFFLGdCQUFnQjtZQUNmSixTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtRQUNMO0lBQ0Q7QUFDRCxFQUFXO0FBRVgsT0FBTyxNQUFNRyxXQUFXO0lBQ3ZCZCxNQUFNO0lBQ05HLFlBQVk7UUFDWFksV0FBVztZQUFFZixNQUFNO1FBQVM7UUFDNUJnQixPQUFPO1lBQUVoQixNQUFNO1FBQVM7SUFDekI7SUFDQWlCLFVBQVU7UUFBQztRQUFhO0tBQVE7QUFDakMsRUFBVztBQUdYLGVBQWUscUJBQWN6Qjs7Ozs7SUFDNUIsWUFDQyxBQUNRMEIsY0FBOEIsRUFFdEMsQUFDUUMsc0JBQThDLEVBRXRELEFBQ1FDLHNCQUE4QyxFQUV0RCxBQUFRQyxpQkFBb0MsQ0FDM0M7UUFDRCxLQUFLLENBQUN6QixNQUFNa0IsVUFBVSxPQUFPUSxJQUFJQztZQUNoQyxhQUFhO1lBQ2IsTUFBTUMsTUFBTSxNQUFNLElBQUksQ0FBQ04sY0FBYyxDQUFDTyxTQUFTLENBQUM7Z0JBQy9DQyxRQUFRSixHQUFHUCxTQUFTO1lBQ3JCO1lBRUEsSUFBSVMsT0FBTyxNQUFNO2dCQUNoQixNQUFNLElBQUk3QixTQUFTQyxLQUFLVyxNQUFNLENBQUNDLFNBQVM7WUFDekM7WUFFQSxjQUFjO1lBQ2QsTUFBTW1CLFVBQVUsTUFBTSxJQUFJLENBQUNSLHNCQUFzQixDQUFDTSxTQUFTLENBQUM7Z0JBQzNEVCxPQUFPTSxHQUFHTixLQUFLO2dCQUNmWSxPQUFPSixJQUFJYixFQUFFO1lBQ2Q7WUFFQSxJQUFJZ0IsV0FBVyxNQUFNO2dCQUNwQixNQUFNLElBQUloQyxTQUFTQyxLQUFLVyxNQUFNLENBQUNLLGFBQWE7WUFDN0M7WUFFQSxJQUFJZSxRQUFRRSxNQUFNLElBQUksTUFBTTtnQkFDM0IsTUFBTSxJQUFJbEMsU0FBU0MsS0FBS1csTUFBTSxDQUFDTSxjQUFjO1lBQzlDO1lBRUEsc0JBQXNCO1lBQ3RCLE1BQU1ULGNBQWMsTUFBTSxJQUFJLENBQUNnQixzQkFBc0IsQ0FBQ1UsZUFBZSxDQUFDO2dCQUNyRUYsT0FBT0osSUFBSWIsRUFBRTtnQkFDYmtCLFFBQVFGLFFBQVFFLE1BQU07WUFDdkI7WUFFQSxpQkFBaUI7WUFDakIsSUFBSSxDQUFDVixzQkFBc0IsQ0FBQ1ksTUFBTSxDQUFDSixRQUFRaEIsRUFBRTtZQUU3QyxPQUFPO2dCQUNOUCxhQUFhQSxZQUFZWSxLQUFLO2dCQUM5QlgsTUFBTSxNQUFNLElBQUksQ0FBQ2dCLGlCQUFpQixDQUFDVyxJQUFJLENBQUNMLFFBQVFFLE1BQU0sRUFBRSxNQUFNO29CQUM3REksUUFBUTtnQkFDVDtZQUNEO1FBQ0QsU0FqRFFmLGlCQUFBQSxxQkFHQUMseUJBQUFBLDZCQUdBQyx5QkFBQUEsNkJBRUFDLG9CQUFBQTtJQTBDVDtBQUNEOzs7MkJBcERhSDsyQkFHQUM7MkJBR0FDIn0=