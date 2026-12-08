function _ts_decorate(decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for(var i = decorators.length - 1; i >= 0; i--)if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
}
function _ts_metadata(k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
}
/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ import { Injectable } from "@nestjs/common";
import { Endpoint } from "../../../endpoint-base.js";
import { GetterService } from "../../../GetterService.js";
import { ChatService } from "../../../../../core/ChatService.js";
import { ChatEntityService } from "../../../../../core/entities/ChatEntityService.js";
import { ApiError } from "../../../error.js";
import { IdService } from "../../../../../core/IdService.js";
export const meta = {
    tags: [
        'chat'
    ],
    requireCredential: true,
    kind: 'read:chat',
    res: {
        type: 'array',
        optional: false,
        nullable: false,
        items: {
            type: 'object',
            optional: false,
            nullable: false,
            ref: 'ChatMessageLiteFor1on1'
        }
    },
    errors: {
        noSuchUser: {
            message: 'No such user.',
            code: 'NO_SUCH_USER',
            id: '11795c64-40ea-4198-b06e-3c873ed9039d'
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
        },
        sinceId: {
            type: 'string',
            format: 'misskey:id'
        },
        untilId: {
            type: 'string',
            format: 'misskey:id'
        },
        sinceDate: {
            type: 'integer'
        },
        untilDate: {
            type: 'integer'
        },
        userId: {
            type: 'string',
            format: 'misskey:id'
        }
    },
    required: [
        'userId'
    ]
};
export default class _class extends Endpoint {
    chatEntityService;
    chatService;
    getterService;
    idService;
    constructor(chatEntityService, chatService, getterService, idService){
        super(meta, paramDef, async (ps, me)=>{
            const untilId = ps.untilId ?? (ps.untilDate ? this.idService.gen(ps.untilDate) : null);
            const sinceId = ps.sinceId ?? (ps.sinceDate ? this.idService.gen(ps.sinceDate) : null);
            await this.chatService.checkChatAvailability(me.id, 'read');
            const other = await this.getterService.getUser(ps.userId).catch((err)=>{
                if (err.id === '15348ddd-432d-49c2-8a5a-8069753becff') throw new ApiError(meta.errors.noSuchUser);
                throw err;
            });
            const messages = await this.chatService.userTimeline(me.id, other.id, ps.limit, sinceId, untilId);
            this.chatService.readUserChatMessage(me.id, other.id);
            return await this.chatEntityService.packMessagesLiteFor1on1(messages);
        }), this.chatEntityService = chatEntityService, this.chatService = chatService, this.getterService = getterService, this.idService = idService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof ChatEntityService === "undefined" ? Object : ChatEntityService,
        typeof ChatService === "undefined" ? Object : ChatService,
        typeof GetterService === "undefined" ? Object : GetterService,
        typeof IdService === "undefined" ? Object : IdService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9jaGF0L21lc3NhZ2VzL3VzZXItdGltZWxpbmUudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHsgR2V0dGVyU2VydmljZSB9IGZyb20gJ0Avc2VydmVyL2FwaS9HZXR0ZXJTZXJ2aWNlLmpzJztcbmltcG9ydCB7IENoYXRTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0NoYXRTZXJ2aWNlLmpzJztcbmltcG9ydCB7IENoYXRFbnRpdHlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL2VudGl0aWVzL0NoYXRFbnRpdHlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEFwaUVycm9yIH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2Vycm9yLmpzJztcbmltcG9ydCB7IElkU2VydmljZSB9IGZyb20gJ0AvY29yZS9JZFNlcnZpY2UuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0dGFnczogWydjaGF0J10sXG5cblx0cmVxdWlyZUNyZWRlbnRpYWw6IHRydWUsXG5cblx0a2luZDogJ3JlYWQ6Y2hhdCcsXG5cblx0cmVzOiB7XG5cdFx0dHlwZTogJ2FycmF5Jyxcblx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRpdGVtczoge1xuXHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdHJlZjogJ0NoYXRNZXNzYWdlTGl0ZUZvcjFvbjEnLFxuXHRcdH0sXG5cdH0sXG5cblx0ZXJyb3JzOiB7XG5cdFx0bm9TdWNoVXNlcjoge1xuXHRcdFx0bWVzc2FnZTogJ05vIHN1Y2ggdXNlci4nLFxuXHRcdFx0Y29kZTogJ05PX1NVQ0hfVVNFUicsXG5cdFx0XHRpZDogJzExNzk1YzY0LTQwZWEtNDE5OC1iMDZlLTNjODczZWQ5MDM5ZCcsXG5cdFx0fSxcblx0fSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHRsaW1pdDogeyB0eXBlOiAnaW50ZWdlcicsIG1pbmltdW06IDEsIG1heGltdW06IDEwMCwgZGVmYXVsdDogMTAgfSxcblx0XHRzaW5jZUlkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJyB9LFxuXHRcdHVudGlsSWQ6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnIH0sXG5cdFx0c2luY2VEYXRlOiB7IHR5cGU6ICdpbnRlZ2VyJyB9LFxuXHRcdHVudGlsRGF0ZTogeyB0eXBlOiAnaW50ZWdlcicgfSxcblx0XHR1c2VySWQ6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnIH0sXG5cdH0sXG5cdHJlcXVpcmVkOiBbJ3VzZXJJZCddLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdHByaXZhdGUgY2hhdEVudGl0eVNlcnZpY2U6IENoYXRFbnRpdHlTZXJ2aWNlLFxuXHRcdHByaXZhdGUgY2hhdFNlcnZpY2U6IENoYXRTZXJ2aWNlLFxuXHRcdHByaXZhdGUgZ2V0dGVyU2VydmljZTogR2V0dGVyU2VydmljZSxcblx0XHRwcml2YXRlIGlkU2VydmljZTogSWRTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzLCBtZSkgPT4ge1xuXHRcdFx0Y29uc3QgdW50aWxJZCA9IHBzLnVudGlsSWQgPz8gKHBzLnVudGlsRGF0ZSA/IHRoaXMuaWRTZXJ2aWNlLmdlbihwcy51bnRpbERhdGUhKSA6IG51bGwpO1xuXHRcdFx0Y29uc3Qgc2luY2VJZCA9IHBzLnNpbmNlSWQgPz8gKHBzLnNpbmNlRGF0ZSA/IHRoaXMuaWRTZXJ2aWNlLmdlbihwcy5zaW5jZURhdGUhKSA6IG51bGwpO1xuXG5cdFx0XHRhd2FpdCB0aGlzLmNoYXRTZXJ2aWNlLmNoZWNrQ2hhdEF2YWlsYWJpbGl0eShtZS5pZCwgJ3JlYWQnKTtcblxuXHRcdFx0Y29uc3Qgb3RoZXIgPSBhd2FpdCB0aGlzLmdldHRlclNlcnZpY2UuZ2V0VXNlcihwcy51c2VySWQpLmNhdGNoKGVyciA9PiB7XG5cdFx0XHRcdGlmIChlcnIuaWQgPT09ICcxNTM0OGRkZC00MzJkLTQ5YzItOGE1YS04MDY5NzUzYmVjZmYnKSB0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMubm9TdWNoVXNlcik7XG5cdFx0XHRcdHRocm93IGVycjtcblx0XHRcdH0pO1xuXG5cdFx0XHRjb25zdCBtZXNzYWdlcyA9IGF3YWl0IHRoaXMuY2hhdFNlcnZpY2UudXNlclRpbWVsaW5lKG1lLmlkLCBvdGhlci5pZCwgcHMubGltaXQsIHNpbmNlSWQsIHVudGlsSWQpO1xuXG5cdFx0XHR0aGlzLmNoYXRTZXJ2aWNlLnJlYWRVc2VyQ2hhdE1lc3NhZ2UobWUuaWQsIG90aGVyLmlkKTtcblxuXHRcdFx0cmV0dXJuIGF3YWl0IHRoaXMuY2hhdEVudGl0eVNlcnZpY2UucGFja01lc3NhZ2VzTGl0ZUZvcjFvbjEobWVzc2FnZXMpO1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0YWJsZSIsIkVuZHBvaW50IiwiR2V0dGVyU2VydmljZSIsIkNoYXRTZXJ2aWNlIiwiQ2hhdEVudGl0eVNlcnZpY2UiLCJBcGlFcnJvciIsIklkU2VydmljZSIsIm1ldGEiLCJ0YWdzIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJraW5kIiwicmVzIiwidHlwZSIsIm9wdGlvbmFsIiwibnVsbGFibGUiLCJpdGVtcyIsInJlZiIsImVycm9ycyIsIm5vU3VjaFVzZXIiLCJtZXNzYWdlIiwiY29kZSIsImlkIiwicGFyYW1EZWYiLCJwcm9wZXJ0aWVzIiwibGltaXQiLCJtaW5pbXVtIiwibWF4aW11bSIsImRlZmF1bHQiLCJzaW5jZUlkIiwiZm9ybWF0IiwidW50aWxJZCIsInNpbmNlRGF0ZSIsInVudGlsRGF0ZSIsInVzZXJJZCIsInJlcXVpcmVkIiwiY2hhdEVudGl0eVNlcnZpY2UiLCJjaGF0U2VydmljZSIsImdldHRlclNlcnZpY2UiLCJpZFNlcnZpY2UiLCJwcyIsIm1lIiwiZ2VuIiwiY2hlY2tDaGF0QXZhaWxhYmlsaXR5Iiwib3RoZXIiLCJnZXRVc2VyIiwiY2F0Y2giLCJlcnIiLCJtZXNzYWdlcyIsInVzZXJUaW1lbGluZSIsInJlYWRVc2VyQ2hhdE1lc3NhZ2UiLCJwYWNrTWVzc2FnZXNMaXRlRm9yMW9uMSJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBaUJBLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsU0FBU0MsUUFBUSxRQUFRLDRCQUFnQztBQUV6RCxTQUFTQyxhQUFhLFFBQVEsNEJBQWdDO0FBQzlELFNBQVNDLFdBQVcsUUFBUSxxQ0FBd0I7QUFDcEQsU0FBU0MsaUJBQWlCLFFBQVEsb0RBQXVDO0FBQ3pFLFNBQVNDLFFBQVEsUUFBUSxvQkFBd0I7QUFDakQsU0FBU0MsU0FBUyxRQUFRLG1DQUFzQjtBQUVoRCxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLE1BQU07UUFBQztLQUFPO0lBRWRDLG1CQUFtQjtJQUVuQkMsTUFBTTtJQUVOQyxLQUFLO1FBQ0pDLE1BQU07UUFDTkMsVUFBVTtRQUFPQyxVQUFVO1FBQzNCQyxPQUFPO1lBQ05ILE1BQU07WUFDTkMsVUFBVTtZQUFPQyxVQUFVO1lBQzNCRSxLQUFLO1FBQ047SUFDRDtJQUVBQyxRQUFRO1FBQ1BDLFlBQVk7WUFDWEMsU0FBUztZQUNUQyxNQUFNO1lBQ05DLElBQUk7UUFDTDtJQUNEO0FBQ0QsRUFBVztBQUVYLE9BQU8sTUFBTUMsV0FBVztJQUN2QlYsTUFBTTtJQUNOVyxZQUFZO1FBQ1hDLE9BQU87WUFBRVosTUFBTTtZQUFXYSxTQUFTO1lBQUdDLFNBQVM7WUFBS0MsU0FBUztRQUFHO1FBQ2hFQyxTQUFTO1lBQUVoQixNQUFNO1lBQVVpQixRQUFRO1FBQWE7UUFDaERDLFNBQVM7WUFBRWxCLE1BQU07WUFBVWlCLFFBQVE7UUFBYTtRQUNoREUsV0FBVztZQUFFbkIsTUFBTTtRQUFVO1FBQzdCb0IsV0FBVztZQUFFcEIsTUFBTTtRQUFVO1FBQzdCcUIsUUFBUTtZQUFFckIsTUFBTTtZQUFVaUIsUUFBUTtRQUFhO0lBQ2hEO0lBQ0FLLFVBQVU7UUFBQztLQUFTO0FBQ3JCLEVBQVc7QUFHWCxlQUFlLHFCQUFjakM7Ozs7O0lBQzVCLFlBQ0MsQUFBUWtDLGlCQUFvQyxFQUM1QyxBQUFRQyxXQUF3QixFQUNoQyxBQUFRQyxhQUE0QixFQUNwQyxBQUFRQyxTQUFvQixDQUMzQjtRQUNELEtBQUssQ0FBQy9CLE1BQU1lLFVBQVUsT0FBT2lCLElBQUlDO1lBQ2hDLE1BQU1WLFVBQVVTLEdBQUdULE9BQU8sSUFBS1MsQ0FBQUEsR0FBR1AsU0FBUyxHQUFHLElBQUksQ0FBQ00sU0FBUyxDQUFDRyxHQUFHLENBQUNGLEdBQUdQLFNBQVMsSUFBSyxJQUFHO1lBQ3JGLE1BQU1KLFVBQVVXLEdBQUdYLE9BQU8sSUFBS1csQ0FBQUEsR0FBR1IsU0FBUyxHQUFHLElBQUksQ0FBQ08sU0FBUyxDQUFDRyxHQUFHLENBQUNGLEdBQUdSLFNBQVMsSUFBSyxJQUFHO1lBRXJGLE1BQU0sSUFBSSxDQUFDSyxXQUFXLENBQUNNLHFCQUFxQixDQUFDRixHQUFHbkIsRUFBRSxFQUFFO1lBRXBELE1BQU1zQixRQUFRLE1BQU0sSUFBSSxDQUFDTixhQUFhLENBQUNPLE9BQU8sQ0FBQ0wsR0FBR04sTUFBTSxFQUFFWSxLQUFLLENBQUNDLENBQUFBO2dCQUMvRCxJQUFJQSxJQUFJekIsRUFBRSxLQUFLLHdDQUF3QyxNQUFNLElBQUloQixTQUFTRSxLQUFLVSxNQUFNLENBQUNDLFVBQVU7Z0JBQ2hHLE1BQU00QjtZQUNQO1lBRUEsTUFBTUMsV0FBVyxNQUFNLElBQUksQ0FBQ1gsV0FBVyxDQUFDWSxZQUFZLENBQUNSLEdBQUduQixFQUFFLEVBQUVzQixNQUFNdEIsRUFBRSxFQUFFa0IsR0FBR2YsS0FBSyxFQUFFSSxTQUFTRTtZQUV6RixJQUFJLENBQUNNLFdBQVcsQ0FBQ2EsbUJBQW1CLENBQUNULEdBQUduQixFQUFFLEVBQUVzQixNQUFNdEIsRUFBRTtZQUVwRCxPQUFPLE1BQU0sSUFBSSxDQUFDYyxpQkFBaUIsQ0FBQ2UsdUJBQXVCLENBQUNIO1FBQzdELFNBckJRWixvQkFBQUEsd0JBQ0FDLGNBQUFBLGtCQUNBQyxnQkFBQUEsb0JBQ0FDLFlBQUFBO0lBbUJUO0FBQ0QifQ==