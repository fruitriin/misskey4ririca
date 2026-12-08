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
import { ChatService } from "../../../../../core/ChatService.js";
import { ChatEntityService } from "../../../../../core/entities/ChatEntityService.js";
import { ApiError } from "../../../error.js";
import { RoleService } from "../../../../../core/RoleService.js";
export const meta = {
    tags: [
        'chat'
    ],
    requireCredential: true,
    kind: 'read:chat',
    res: {
        type: 'object',
        optional: false,
        nullable: false,
        ref: 'ChatMessage'
    },
    errors: {
        noSuchMessage: {
            message: 'No such message.',
            code: 'NO_SUCH_MESSAGE',
            id: '3710865b-1848-4da9-8d61-cfed15510b93'
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        messageId: {
            type: 'string',
            format: 'misskey:id'
        }
    },
    required: [
        'messageId'
    ]
};
export default class _class extends Endpoint {
    chatService;
    roleService;
    chatEntityService;
    constructor(chatService, roleService, chatEntityService){
        super(meta, paramDef, async (ps, me)=>{
            await this.chatService.checkChatAvailability(me.id, 'read');
            const message = await this.chatService.findMessageById(ps.messageId);
            if (message == null) {
                throw new ApiError(meta.errors.noSuchMessage);
            }
            if (message.fromUserId !== me.id && message.toUserId !== me.id && !await this.roleService.isModerator(me)) {
                throw new ApiError(meta.errors.noSuchMessage);
            }
            return this.chatEntityService.packMessageDetailed(message, me);
        }), this.chatService = chatService, this.roleService = roleService, this.chatEntityService = chatEntityService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof ChatService === "undefined" ? Object : ChatService,
        typeof RoleService === "undefined" ? Object : RoleService,
        typeof ChatEntityService === "undefined" ? Object : ChatEntityService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9jaGF0L21lc3NhZ2VzL3Nob3cudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHsgR2V0dGVyU2VydmljZSB9IGZyb20gJ0Avc2VydmVyL2FwaS9HZXR0ZXJTZXJ2aWNlLmpzJztcbmltcG9ydCB7IENoYXRTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0NoYXRTZXJ2aWNlLmpzJztcbmltcG9ydCB7IENoYXRFbnRpdHlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL2VudGl0aWVzL0NoYXRFbnRpdHlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEFwaUVycm9yIH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2Vycm9yLmpzJztcbmltcG9ydCB7IFJvbGVTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1JvbGVTZXJ2aWNlLmpzJztcblxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdHRhZ3M6IFsnY2hhdCddLFxuXG5cdHJlcXVpcmVDcmVkZW50aWFsOiB0cnVlLFxuXG5cdGtpbmQ6ICdyZWFkOmNoYXQnLFxuXG5cdHJlczoge1xuXHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdHJlZjogJ0NoYXRNZXNzYWdlJyxcblx0fSxcblxuXHRlcnJvcnM6IHtcblx0XHRub1N1Y2hNZXNzYWdlOiB7XG5cdFx0XHRtZXNzYWdlOiAnTm8gc3VjaCBtZXNzYWdlLicsXG5cdFx0XHRjb2RlOiAnTk9fU1VDSF9NRVNTQUdFJyxcblx0XHRcdGlkOiAnMzcxMDg2NWItMTg0OC00ZGE5LThkNjEtY2ZlZDE1NTEwYjkzJyxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdG1lc3NhZ2VJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcgfSxcblx0fSxcblx0cmVxdWlyZWQ6IFsnbWVzc2FnZUlkJ10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0cHJpdmF0ZSBjaGF0U2VydmljZTogQ2hhdFNlcnZpY2UsXG5cdFx0cHJpdmF0ZSByb2xlU2VydmljZTogUm9sZVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBjaGF0RW50aXR5U2VydmljZTogQ2hhdEVudGl0eVNlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHRhd2FpdCB0aGlzLmNoYXRTZXJ2aWNlLmNoZWNrQ2hhdEF2YWlsYWJpbGl0eShtZS5pZCwgJ3JlYWQnKTtcblxuXHRcdFx0Y29uc3QgbWVzc2FnZSA9IGF3YWl0IHRoaXMuY2hhdFNlcnZpY2UuZmluZE1lc3NhZ2VCeUlkKHBzLm1lc3NhZ2VJZCk7XG5cdFx0XHRpZiAobWVzc2FnZSA9PSBudWxsKSB7XG5cdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5ub1N1Y2hNZXNzYWdlKTtcblx0XHRcdH1cblx0XHRcdGlmIChtZXNzYWdlLmZyb21Vc2VySWQgIT09IG1lLmlkICYmIG1lc3NhZ2UudG9Vc2VySWQgIT09IG1lLmlkICYmICEoYXdhaXQgdGhpcy5yb2xlU2VydmljZS5pc01vZGVyYXRvcihtZSkpKSB7XG5cdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5ub1N1Y2hNZXNzYWdlKTtcblx0XHRcdH1cblx0XHRcdHJldHVybiB0aGlzLmNoYXRFbnRpdHlTZXJ2aWNlLnBhY2tNZXNzYWdlRGV0YWlsZWQobWVzc2FnZSwgbWUpO1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0YWJsZSIsIkVuZHBvaW50IiwiQ2hhdFNlcnZpY2UiLCJDaGF0RW50aXR5U2VydmljZSIsIkFwaUVycm9yIiwiUm9sZVNlcnZpY2UiLCJtZXRhIiwidGFncyIsInJlcXVpcmVDcmVkZW50aWFsIiwia2luZCIsInJlcyIsInR5cGUiLCJvcHRpb25hbCIsIm51bGxhYmxlIiwicmVmIiwiZXJyb3JzIiwibm9TdWNoTWVzc2FnZSIsIm1lc3NhZ2UiLCJjb2RlIiwiaWQiLCJwYXJhbURlZiIsInByb3BlcnRpZXMiLCJtZXNzYWdlSWQiLCJmb3JtYXQiLCJyZXF1aXJlZCIsImNoYXRTZXJ2aWNlIiwicm9sZVNlcnZpY2UiLCJjaGF0RW50aXR5U2VydmljZSIsInBzIiwibWUiLCJjaGVja0NoYXRBdmFpbGFiaWxpdHkiLCJmaW5kTWVzc2FnZUJ5SWQiLCJmcm9tVXNlcklkIiwidG9Vc2VySWQiLCJpc01vZGVyYXRvciIsInBhY2tNZXNzYWdlRGV0YWlsZWQiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQWlCQSxVQUFVLFFBQVEsaUJBQWlCO0FBQ3BELFNBQVNDLFFBQVEsUUFBUSw0QkFBZ0M7QUFHekQsU0FBU0MsV0FBVyxRQUFRLHFDQUF3QjtBQUNwRCxTQUFTQyxpQkFBaUIsUUFBUSxvREFBdUM7QUFDekUsU0FBU0MsUUFBUSxRQUFRLG9CQUF3QjtBQUNqRCxTQUFTQyxXQUFXLFFBQVEscUNBQXdCO0FBRXBELE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsTUFBTTtRQUFDO0tBQU87SUFFZEMsbUJBQW1CO0lBRW5CQyxNQUFNO0lBRU5DLEtBQUs7UUFDSkMsTUFBTTtRQUNOQyxVQUFVO1FBQU9DLFVBQVU7UUFDM0JDLEtBQUs7SUFDTjtJQUVBQyxRQUFRO1FBQ1BDLGVBQWU7WUFDZEMsU0FBUztZQUNUQyxNQUFNO1lBQ05DLElBQUk7UUFDTDtJQUNEO0FBQ0QsRUFBVztBQUVYLE9BQU8sTUFBTUMsV0FBVztJQUN2QlQsTUFBTTtJQUNOVSxZQUFZO1FBQ1hDLFdBQVc7WUFBRVgsTUFBTTtZQUFVWSxRQUFRO1FBQWE7SUFDbkQ7SUFDQUMsVUFBVTtRQUFDO0tBQVk7QUFDeEIsRUFBVztBQUdYLGVBQWUscUJBQWN2Qjs7OztJQUM1QixZQUNDLEFBQVF3QixXQUF3QixFQUNoQyxBQUFRQyxXQUF3QixFQUNoQyxBQUFRQyxpQkFBb0MsQ0FDM0M7UUFDRCxLQUFLLENBQUNyQixNQUFNYyxVQUFVLE9BQU9RLElBQUlDO1lBQ2hDLE1BQU0sSUFBSSxDQUFDSixXQUFXLENBQUNLLHFCQUFxQixDQUFDRCxHQUFHVixFQUFFLEVBQUU7WUFFcEQsTUFBTUYsVUFBVSxNQUFNLElBQUksQ0FBQ1EsV0FBVyxDQUFDTSxlQUFlLENBQUNILEdBQUdOLFNBQVM7WUFDbkUsSUFBSUwsV0FBVyxNQUFNO2dCQUNwQixNQUFNLElBQUliLFNBQVNFLEtBQUtTLE1BQU0sQ0FBQ0MsYUFBYTtZQUM3QztZQUNBLElBQUlDLFFBQVFlLFVBQVUsS0FBS0gsR0FBR1YsRUFBRSxJQUFJRixRQUFRZ0IsUUFBUSxLQUFLSixHQUFHVixFQUFFLElBQUksQ0FBRSxNQUFNLElBQUksQ0FBQ08sV0FBVyxDQUFDUSxXQUFXLENBQUNMLEtBQU07Z0JBQzVHLE1BQU0sSUFBSXpCLFNBQVNFLEtBQUtTLE1BQU0sQ0FBQ0MsYUFBYTtZQUM3QztZQUNBLE9BQU8sSUFBSSxDQUFDVyxpQkFBaUIsQ0FBQ1EsbUJBQW1CLENBQUNsQixTQUFTWTtRQUM1RCxTQWZRSixjQUFBQSxrQkFDQUMsY0FBQUEsa0JBQ0FDLG9CQUFBQTtJQWNUO0FBQ0QifQ==