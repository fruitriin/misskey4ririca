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
 */ import { randomUUID } from "node:crypto";
import { Inject, Injectable } from "@nestjs/common";
import { Endpoint } from "../../../endpoint-base.js";
import { IdService } from "../../../../../core/IdService.js";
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
            token: {
                type: 'string',
                optional: false,
                nullable: false
            },
            url: {
                type: 'string',
                optional: false,
                nullable: false,
                format: 'url'
            }
        }
    },
    errors: {
        noSuchApp: {
            message: 'No such app.',
            code: 'NO_SUCH_APP',
            id: '92f93e63-428e-4f2f-a5a4-39e1407fe998'
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        appSecret: {
            type: 'string'
        }
    },
    required: [
        'appSecret'
    ]
};
export default class _class extends Endpoint {
    config;
    appsRepository;
    authSessionsRepository;
    idService;
    constructor(config, appsRepository, authSessionsRepository, idService){
        super(meta, paramDef, async (ps, me)=>{
            // Lookup app
            const app = await this.appsRepository.findOneBy({
                secret: ps.appSecret
            });
            if (app == null) {
                throw new ApiError(meta.errors.noSuchApp);
            }
            // Generate token
            const token = randomUUID();
            // Create session token document
            const doc = await this.authSessionsRepository.insertOne({
                id: this.idService.gen(),
                appId: app.id,
                token: token
            });
            return {
                token: doc.token,
                url: `${this.config.authUrl}/${doc.token}`
            };
        }), this.config = config, this.appsRepository = appsRepository, this.authSessionsRepository = authSessionsRepository, this.idService = idService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.config)),
    _ts_param(1, Inject(DI.appsRepository)),
    _ts_param(2, Inject(DI.authSessionsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Config === "undefined" ? Object : Config,
        typeof AppsRepository === "undefined" ? Object : AppsRepository,
        typeof AuthSessionsRepository === "undefined" ? Object : AuthSessionsRepository,
        typeof IdService === "undefined" ? Object : IdService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9hdXRoL3Nlc3Npb24vZ2VuZXJhdGUudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IHJhbmRvbVVVSUQgfSBmcm9tICdub2RlOmNyeXB0byc7XG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBFbmRwb2ludCB9IGZyb20gJ0Avc2VydmVyL2FwaS9lbmRwb2ludC1iYXNlLmpzJztcbmltcG9ydCB0eXBlIHsgQXBwc1JlcG9zaXRvcnksIEF1dGhTZXNzaW9uc1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB7IElkU2VydmljZSB9IGZyb20gJ0AvY29yZS9JZFNlcnZpY2UuanMnO1xuaW1wb3J0IHR5cGUgeyBDb25maWcgfSBmcm9tICdAL2NvbmZpZy5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgeyBBcGlFcnJvciB9IGZyb20gJy4uLy4uLy4uL2Vycm9yLmpzJztcblxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdHRhZ3M6IFsnYXV0aCddLFxuXG5cdHJlcXVpcmVDcmVkZW50aWFsOiBmYWxzZSxcblxuXHRyZXM6IHtcblx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRwcm9wZXJ0aWVzOiB7XG5cdFx0XHR0b2tlbjoge1xuXHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHR9LFxuXHRcdFx0dXJsOiB7XG5cdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdFx0Zm9ybWF0OiAndXJsJyxcblx0XHRcdH0sXG5cdFx0fSxcblx0fSxcblxuXHRlcnJvcnM6IHtcblx0XHRub1N1Y2hBcHA6IHtcblx0XHRcdG1lc3NhZ2U6ICdObyBzdWNoIGFwcC4nLFxuXHRcdFx0Y29kZTogJ05PX1NVQ0hfQVBQJyxcblx0XHRcdGlkOiAnOTJmOTNlNjMtNDI4ZS00ZjJmLWE1YTQtMzllMTQwN2ZlOTk4Jyxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdGFwcFNlY3JldDogeyB0eXBlOiAnc3RyaW5nJyB9LFxuXHR9LFxuXHRyZXF1aXJlZDogWydhcHBTZWNyZXQnXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLmNvbmZpZylcblx0XHRwcml2YXRlIGNvbmZpZzogQ29uZmlnLFxuXG5cdFx0QEluamVjdChESS5hcHBzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIGFwcHNSZXBvc2l0b3J5OiBBcHBzUmVwb3NpdG9yeSxcblxuXHRcdEBJbmplY3QoREkuYXV0aFNlc3Npb25zUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIGF1dGhTZXNzaW9uc1JlcG9zaXRvcnk6IEF1dGhTZXNzaW9uc1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIGlkU2VydmljZTogSWRTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzLCBtZSkgPT4ge1xuXHRcdFx0Ly8gTG9va3VwIGFwcFxuXHRcdFx0Y29uc3QgYXBwID0gYXdhaXQgdGhpcy5hcHBzUmVwb3NpdG9yeS5maW5kT25lQnkoe1xuXHRcdFx0XHRzZWNyZXQ6IHBzLmFwcFNlY3JldCxcblx0XHRcdH0pO1xuXG5cdFx0XHRpZiAoYXBwID09IG51bGwpIHtcblx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLm5vU3VjaEFwcCk7XG5cdFx0XHR9XG5cblx0XHRcdC8vIEdlbmVyYXRlIHRva2VuXG5cdFx0XHRjb25zdCB0b2tlbiA9IHJhbmRvbVVVSUQoKTtcblxuXHRcdFx0Ly8gQ3JlYXRlIHNlc3Npb24gdG9rZW4gZG9jdW1lbnRcblx0XHRcdGNvbnN0IGRvYyA9IGF3YWl0IHRoaXMuYXV0aFNlc3Npb25zUmVwb3NpdG9yeS5pbnNlcnRPbmUoe1xuXHRcdFx0XHRpZDogdGhpcy5pZFNlcnZpY2UuZ2VuKCksXG5cdFx0XHRcdGFwcElkOiBhcHAuaWQsXG5cdFx0XHRcdHRva2VuOiB0b2tlbixcblx0XHRcdH0pO1xuXG5cdFx0XHRyZXR1cm4ge1xuXHRcdFx0XHR0b2tlbjogZG9jLnRva2VuLFxuXHRcdFx0XHR1cmw6IGAke3RoaXMuY29uZmlnLmF1dGhVcmx9LyR7ZG9jLnRva2VufWAsXG5cdFx0XHR9O1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsicmFuZG9tVVVJRCIsIkluamVjdCIsIkluamVjdGFibGUiLCJFbmRwb2ludCIsIklkU2VydmljZSIsIkRJIiwiQXBpRXJyb3IiLCJtZXRhIiwidGFncyIsInJlcXVpcmVDcmVkZW50aWFsIiwicmVzIiwidHlwZSIsIm9wdGlvbmFsIiwibnVsbGFibGUiLCJwcm9wZXJ0aWVzIiwidG9rZW4iLCJ1cmwiLCJmb3JtYXQiLCJlcnJvcnMiLCJub1N1Y2hBcHAiLCJtZXNzYWdlIiwiY29kZSIsImlkIiwicGFyYW1EZWYiLCJhcHBTZWNyZXQiLCJyZXF1aXJlZCIsImNvbmZpZyIsImFwcHNSZXBvc2l0b3J5IiwiYXV0aFNlc3Npb25zUmVwb3NpdG9yeSIsImlkU2VydmljZSIsInBzIiwibWUiLCJhcHAiLCJmaW5kT25lQnkiLCJzZWNyZXQiLCJkb2MiLCJpbnNlcnRPbmUiLCJnZW4iLCJhcHBJZCIsImF1dGhVcmwiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsVUFBVSxRQUFRLGNBQWM7QUFDekMsU0FBU0MsTUFBTSxFQUFFQyxVQUFVLFFBQVEsaUJBQWlCO0FBQ3BELFNBQVNDLFFBQVEsUUFBUSw0QkFBZ0M7QUFFekQsU0FBU0MsU0FBUyxRQUFRLG1DQUFzQjtBQUVoRCxTQUFTQyxFQUFFLFFBQVEsK0JBQWtCO0FBQ3JDLFNBQVNDLFFBQVEsUUFBUSxvQkFBb0I7QUFFN0MsT0FBTyxNQUFNQyxPQUFPO0lBQ25CQyxNQUFNO1FBQUM7S0FBTztJQUVkQyxtQkFBbUI7SUFFbkJDLEtBQUs7UUFDSkMsTUFBTTtRQUNOQyxVQUFVO1FBQU9DLFVBQVU7UUFDM0JDLFlBQVk7WUFDWEMsT0FBTztnQkFDTkosTUFBTTtnQkFDTkMsVUFBVTtnQkFBT0MsVUFBVTtZQUM1QjtZQUNBRyxLQUFLO2dCQUNKTCxNQUFNO2dCQUNOQyxVQUFVO2dCQUFPQyxVQUFVO2dCQUMzQkksUUFBUTtZQUNUO1FBQ0Q7SUFDRDtJQUVBQyxRQUFRO1FBQ1BDLFdBQVc7WUFDVkMsU0FBUztZQUNUQyxNQUFNO1lBQ05DLElBQUk7UUFDTDtJQUNEO0FBQ0QsRUFBVztBQUVYLE9BQU8sTUFBTUMsV0FBVztJQUN2QlosTUFBTTtJQUNORyxZQUFZO1FBQ1hVLFdBQVc7WUFBRWIsTUFBTTtRQUFTO0lBQzdCO0lBQ0FjLFVBQVU7UUFBQztLQUFZO0FBQ3hCLEVBQVc7QUFHWCxlQUFlLHFCQUFjdEI7Ozs7O0lBQzVCLFlBQ0MsQUFDUXVCLE1BQWMsRUFFdEIsQUFDUUMsY0FBOEIsRUFFdEMsQUFDUUMsc0JBQThDLEVBRXRELEFBQVFDLFNBQW9CLENBQzNCO1FBQ0QsS0FBSyxDQUFDdEIsTUFBTWdCLFVBQVUsT0FBT08sSUFBSUM7WUFDaEMsYUFBYTtZQUNiLE1BQU1DLE1BQU0sTUFBTSxJQUFJLENBQUNMLGNBQWMsQ0FBQ00sU0FBUyxDQUFDO2dCQUMvQ0MsUUFBUUosR0FBR04sU0FBUztZQUNyQjtZQUVBLElBQUlRLE9BQU8sTUFBTTtnQkFDaEIsTUFBTSxJQUFJMUIsU0FBU0MsS0FBS1csTUFBTSxDQUFDQyxTQUFTO1lBQ3pDO1lBRUEsaUJBQWlCO1lBQ2pCLE1BQU1KLFFBQVFmO1lBRWQsZ0NBQWdDO1lBQ2hDLE1BQU1tQyxNQUFNLE1BQU0sSUFBSSxDQUFDUCxzQkFBc0IsQ0FBQ1EsU0FBUyxDQUFDO2dCQUN2RGQsSUFBSSxJQUFJLENBQUNPLFNBQVMsQ0FBQ1EsR0FBRztnQkFDdEJDLE9BQU9OLElBQUlWLEVBQUU7Z0JBQ2JQLE9BQU9BO1lBQ1I7WUFFQSxPQUFPO2dCQUNOQSxPQUFPb0IsSUFBSXBCLEtBQUs7Z0JBQ2hCQyxLQUFLLEdBQUcsSUFBSSxDQUFDVSxNQUFNLENBQUNhLE9BQU8sQ0FBQyxDQUFDLEVBQUVKLElBQUlwQixLQUFLLEVBQUU7WUFDM0M7UUFDRCxTQWxDUVcsU0FBQUEsYUFHQUMsaUJBQUFBLHFCQUdBQyx5QkFBQUEsNkJBRUFDLFlBQUFBO0lBMkJUO0FBQ0Q7OzsyQkFyQ2FIOzJCQUdBQzsyQkFHQUMifQ==