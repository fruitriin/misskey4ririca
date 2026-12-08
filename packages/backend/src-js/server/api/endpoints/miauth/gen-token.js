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
import { IdService } from "../../../../core/IdService.js";
import { NotificationService } from "../../../../core/NotificationService.js";
import { secureRndstr } from "../../../../misc/secure-rndstr.js";
import { DI } from "../../../../di-symbols.js";
export const meta = {
    tags: [
        'auth'
    ],
    requireCredential: true,
    secure: true,
    res: {
        type: 'object',
        optional: false,
        nullable: false,
        properties: {
            token: {
                type: 'string',
                optional: false,
                nullable: false
            }
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        session: {
            type: 'string',
            nullable: true
        },
        name: {
            type: 'string',
            nullable: true
        },
        description: {
            type: 'string',
            nullable: true
        },
        iconUrl: {
            type: 'string',
            nullable: true
        },
        permission: {
            type: 'array',
            uniqueItems: true,
            items: {
                type: 'string'
            }
        }
    },
    required: [
        'session',
        'permission'
    ]
};
export default class _class extends Endpoint {
    accessTokensRepository;
    idService;
    notificationService;
    constructor(accessTokensRepository, idService, notificationService){
        super(meta, paramDef, async (ps, me)=>{
            // Generate access token
            const accessToken = secureRndstr(32);
            const now = new Date();
            // Insert access token doc
            await this.accessTokensRepository.insert({
                id: this.idService.gen(now.getTime()),
                lastUsedAt: now,
                session: ps.session,
                userId: me.id,
                token: accessToken,
                hash: accessToken,
                name: ps.name,
                description: ps.description,
                iconUrl: ps.iconUrl,
                permission: ps.permission
            });
            // アクセストークンが生成されたことを通知
            this.notificationService.createNotification(me.id, 'createToken', {});
            return {
                token: accessToken
            };
        }), this.accessTokensRepository = accessTokensRepository, this.idService = idService, this.notificationService = notificationService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.accessTokensRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof AccessTokensRepository === "undefined" ? Object : AccessTokensRepository,
        typeof IdService === "undefined" ? Object : IdService,
        typeof NotificationService === "undefined" ? Object : NotificationService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9taWF1dGgvZ2VuLXRva2VuLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBFbmRwb2ludCB9IGZyb20gJ0Avc2VydmVyL2FwaS9lbmRwb2ludC1iYXNlLmpzJztcbmltcG9ydCB0eXBlIHsgQWNjZXNzVG9rZW5zUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHsgSWRTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0lkU2VydmljZS5qcyc7XG5pbXBvcnQgeyBOb3RpZmljYXRpb25TZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL05vdGlmaWNhdGlvblNlcnZpY2UuanMnO1xuaW1wb3J0IHsgc2VjdXJlUm5kc3RyIH0gZnJvbSAnQC9taXNjL3NlY3VyZS1ybmRzdHIuanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0dGFnczogWydhdXRoJ10sXG5cblx0cmVxdWlyZUNyZWRlbnRpYWw6IHRydWUsXG5cblx0c2VjdXJlOiB0cnVlLFxuXG5cdHJlczoge1xuXHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdHByb3BlcnRpZXM6IHtcblx0XHRcdHRva2VuOiB7XG5cdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdH0sXG5cdFx0fSxcblx0fSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHRzZXNzaW9uOiB7IHR5cGU6ICdzdHJpbmcnLCBudWxsYWJsZTogdHJ1ZSB9LFxuXHRcdG5hbWU6IHsgdHlwZTogJ3N0cmluZycsIG51bGxhYmxlOiB0cnVlIH0sXG5cdFx0ZGVzY3JpcHRpb246IHsgdHlwZTogJ3N0cmluZycsIG51bGxhYmxlOiB0cnVlIH0sXG5cdFx0aWNvblVybDogeyB0eXBlOiAnc3RyaW5nJywgbnVsbGFibGU6IHRydWUgfSxcblx0XHRwZXJtaXNzaW9uOiB7IHR5cGU6ICdhcnJheScsIHVuaXF1ZUl0ZW1zOiB0cnVlLCBpdGVtczoge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0fSB9LFxuXHR9LFxuXHRyZXF1aXJlZDogWydzZXNzaW9uJywgJ3Blcm1pc3Npb24nXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLmFjY2Vzc1Rva2Vuc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBhY2Nlc3NUb2tlbnNSZXBvc2l0b3J5OiBBY2Nlc3NUb2tlbnNSZXBvc2l0b3J5LFxuXG5cdFx0cHJpdmF0ZSBpZFNlcnZpY2U6IElkU2VydmljZSxcblx0XHRwcml2YXRlIG5vdGlmaWNhdGlvblNlcnZpY2U6IE5vdGlmaWNhdGlvblNlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHQvLyBHZW5lcmF0ZSBhY2Nlc3MgdG9rZW5cblx0XHRcdGNvbnN0IGFjY2Vzc1Rva2VuID0gc2VjdXJlUm5kc3RyKDMyKTtcblxuXHRcdFx0Y29uc3Qgbm93ID0gbmV3IERhdGUoKTtcblxuXHRcdFx0Ly8gSW5zZXJ0IGFjY2VzcyB0b2tlbiBkb2Ncblx0XHRcdGF3YWl0IHRoaXMuYWNjZXNzVG9rZW5zUmVwb3NpdG9yeS5pbnNlcnQoe1xuXHRcdFx0XHRpZDogdGhpcy5pZFNlcnZpY2UuZ2VuKG5vdy5nZXRUaW1lKCkpLFxuXHRcdFx0XHRsYXN0VXNlZEF0OiBub3csXG5cdFx0XHRcdHNlc3Npb246IHBzLnNlc3Npb24sXG5cdFx0XHRcdHVzZXJJZDogbWUuaWQsXG5cdFx0XHRcdHRva2VuOiBhY2Nlc3NUb2tlbixcblx0XHRcdFx0aGFzaDogYWNjZXNzVG9rZW4sXG5cdFx0XHRcdG5hbWU6IHBzLm5hbWUsXG5cdFx0XHRcdGRlc2NyaXB0aW9uOiBwcy5kZXNjcmlwdGlvbixcblx0XHRcdFx0aWNvblVybDogcHMuaWNvblVybCxcblx0XHRcdFx0cGVybWlzc2lvbjogcHMucGVybWlzc2lvbixcblx0XHRcdH0pO1xuXG5cdFx0XHQvLyDjgqLjgq/jgrvjgrnjg4jjg7zjgq/jg7PjgYznlJ/miJDjgZXjgozjgZ/jgZPjgajjgpLpgJrnn6Vcblx0XHRcdHRoaXMubm90aWZpY2F0aW9uU2VydmljZS5jcmVhdGVOb3RpZmljYXRpb24obWUuaWQsICdjcmVhdGVUb2tlbicsIHt9KTtcblxuXHRcdFx0cmV0dXJuIHtcblx0XHRcdFx0dG9rZW46IGFjY2Vzc1Rva2VuLFxuXHRcdFx0fTtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdCIsIkluamVjdGFibGUiLCJFbmRwb2ludCIsIklkU2VydmljZSIsIk5vdGlmaWNhdGlvblNlcnZpY2UiLCJzZWN1cmVSbmRzdHIiLCJESSIsIm1ldGEiLCJ0YWdzIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJzZWN1cmUiLCJyZXMiLCJ0eXBlIiwib3B0aW9uYWwiLCJudWxsYWJsZSIsInByb3BlcnRpZXMiLCJ0b2tlbiIsInBhcmFtRGVmIiwic2Vzc2lvbiIsIm5hbWUiLCJkZXNjcmlwdGlvbiIsImljb25VcmwiLCJwZXJtaXNzaW9uIiwidW5pcXVlSXRlbXMiLCJpdGVtcyIsInJlcXVpcmVkIiwiYWNjZXNzVG9rZW5zUmVwb3NpdG9yeSIsImlkU2VydmljZSIsIm5vdGlmaWNhdGlvblNlcnZpY2UiLCJwcyIsIm1lIiwiYWNjZXNzVG9rZW4iLCJub3ciLCJEYXRlIiwiaW5zZXJ0IiwiaWQiLCJnZW4iLCJnZXRUaW1lIiwibGFzdFVzZWRBdCIsInVzZXJJZCIsImhhc2giLCJjcmVhdGVOb3RpZmljYXRpb24iXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsTUFBTSxFQUFFQyxVQUFVLFFBQVEsaUJBQWlCO0FBQ3BELFNBQVNDLFFBQVEsUUFBUSx5QkFBZ0M7QUFFekQsU0FBU0MsU0FBUyxRQUFRLGdDQUFzQjtBQUNoRCxTQUFTQyxtQkFBbUIsUUFBUSwwQ0FBZ0M7QUFDcEUsU0FBU0MsWUFBWSxRQUFRLG9DQUEwQjtBQUN2RCxTQUFTQyxFQUFFLFFBQVEsNEJBQWtCO0FBRXJDLE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsTUFBTTtRQUFDO0tBQU87SUFFZEMsbUJBQW1CO0lBRW5CQyxRQUFRO0lBRVJDLEtBQUs7UUFDSkMsTUFBTTtRQUNOQyxVQUFVO1FBQU9DLFVBQVU7UUFDM0JDLFlBQVk7WUFDWEMsT0FBTztnQkFDTkosTUFBTTtnQkFDTkMsVUFBVTtnQkFBT0MsVUFBVTtZQUM1QjtRQUNEO0lBQ0Q7QUFDRCxFQUFXO0FBRVgsT0FBTyxNQUFNRyxXQUFXO0lBQ3ZCTCxNQUFNO0lBQ05HLFlBQVk7UUFDWEcsU0FBUztZQUFFTixNQUFNO1lBQVVFLFVBQVU7UUFBSztRQUMxQ0ssTUFBTTtZQUFFUCxNQUFNO1lBQVVFLFVBQVU7UUFBSztRQUN2Q00sYUFBYTtZQUFFUixNQUFNO1lBQVVFLFVBQVU7UUFBSztRQUM5Q08sU0FBUztZQUFFVCxNQUFNO1lBQVVFLFVBQVU7UUFBSztRQUMxQ1EsWUFBWTtZQUFFVixNQUFNO1lBQVNXLGFBQWE7WUFBTUMsT0FBTztnQkFDdERaLE1BQU07WUFDUDtRQUFFO0lBQ0g7SUFDQWEsVUFBVTtRQUFDO1FBQVc7S0FBYTtBQUNwQyxFQUFXO0FBR1gsZUFBZSxxQkFBY3ZCOzs7O0lBQzVCLFlBQ0MsQUFDUXdCLHNCQUE4QyxFQUV0RCxBQUFRQyxTQUFvQixFQUM1QixBQUFRQyxtQkFBd0MsQ0FDL0M7UUFDRCxLQUFLLENBQUNyQixNQUFNVSxVQUFVLE9BQU9ZLElBQUlDO1lBQ2hDLHdCQUF3QjtZQUN4QixNQUFNQyxjQUFjMUIsYUFBYTtZQUVqQyxNQUFNMkIsTUFBTSxJQUFJQztZQUVoQiwwQkFBMEI7WUFDMUIsTUFBTSxJQUFJLENBQUNQLHNCQUFzQixDQUFDUSxNQUFNLENBQUM7Z0JBQ3hDQyxJQUFJLElBQUksQ0FBQ1IsU0FBUyxDQUFDUyxHQUFHLENBQUNKLElBQUlLLE9BQU87Z0JBQ2xDQyxZQUFZTjtnQkFDWmQsU0FBU1csR0FBR1gsT0FBTztnQkFDbkJxQixRQUFRVCxHQUFHSyxFQUFFO2dCQUNibkIsT0FBT2U7Z0JBQ1BTLE1BQU1UO2dCQUNOWixNQUFNVSxHQUFHVixJQUFJO2dCQUNiQyxhQUFhUyxHQUFHVCxXQUFXO2dCQUMzQkMsU0FBU1EsR0FBR1IsT0FBTztnQkFDbkJDLFlBQVlPLEdBQUdQLFVBQVU7WUFDMUI7WUFFQSxzQkFBc0I7WUFDdEIsSUFBSSxDQUFDTSxtQkFBbUIsQ0FBQ2Esa0JBQWtCLENBQUNYLEdBQUdLLEVBQUUsRUFBRSxlQUFlLENBQUM7WUFFbkUsT0FBTztnQkFDTm5CLE9BQU9lO1lBQ1I7UUFDRCxTQS9CUUwseUJBQUFBLDZCQUVBQyxZQUFBQSxnQkFDQUMsc0JBQUFBO0lBNkJUO0FBQ0Q7OzsyQkFsQ2FGIn0=