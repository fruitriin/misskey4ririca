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
import { Endpoint } from "../../../../endpoint-base.js";
import { ApiError } from "../../../../error.js";
import { ChatService } from "../../../../../../core/ChatService.js";
import { ChatEntityService } from "../../../../../../core/entities/ChatEntityService.js";
import { IdService } from "../../../../../../core/IdService.js";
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
            ref: 'ChatRoomInvitation'
        }
    },
    errors: {
        noSuchRoom: {
            message: 'No such room.',
            code: 'NO_SUCH_ROOM',
            id: 'a3c6b309-9717-4316-ae94-a69b53437237'
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        roomId: {
            type: 'string',
            format: 'misskey:id'
        },
        limit: {
            type: 'integer',
            minimum: 1,
            maximum: 100,
            default: 30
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
        }
    },
    required: [
        'roomId'
    ]
};
export default class _class extends Endpoint {
    chatService;
    chatEntityService;
    idService;
    constructor(chatService, chatEntityService, idService){
        super(meta, paramDef, async (ps, me)=>{
            const untilId = ps.untilId ?? (ps.untilDate ? this.idService.gen(ps.untilDate) : null);
            const sinceId = ps.sinceId ?? (ps.sinceDate ? this.idService.gen(ps.sinceDate) : null);
            await this.chatService.checkChatAvailability(me.id, 'read');
            const room = await this.chatService.findMyRoomById(me.id, ps.roomId);
            if (room == null) {
                throw new ApiError(meta.errors.noSuchRoom);
            }
            const invitations = await this.chatService.getSentRoomInvitationsWithPagination(ps.roomId, ps.limit, sinceId, untilId);
            return this.chatEntityService.packRoomInvitations(invitations, me);
        }), this.chatService = chatService, this.chatEntityService = chatEntityService, this.idService = idService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof ChatService === "undefined" ? Object : ChatService,
        typeof ChatEntityService === "undefined" ? Object : ChatEntityService,
        typeof IdService === "undefined" ? Object : IdService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9jaGF0L3Jvb21zL2ludml0YXRpb25zL291dGJveC50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IG1zIGZyb20gJ21zJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHsgQXBpRXJyb3IgfSBmcm9tICdAL3NlcnZlci9hcGkvZXJyb3IuanMnO1xuaW1wb3J0IHsgQ2hhdFNlcnZpY2UgfSBmcm9tICdAL2NvcmUvQ2hhdFNlcnZpY2UuanMnO1xuaW1wb3J0IHsgQ2hhdEVudGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvZW50aXRpZXMvQ2hhdEVudGl0eVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgSWRTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0lkU2VydmljZS5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ2NoYXQnXSxcblxuXHRyZXF1aXJlQ3JlZGVudGlhbDogdHJ1ZSxcblxuXHRraW5kOiAncmVhZDpjaGF0JyxcblxuXHRyZXM6IHtcblx0XHR0eXBlOiAnYXJyYXknLFxuXHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdGl0ZW1zOiB7XG5cdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0cmVmOiAnQ2hhdFJvb21JbnZpdGF0aW9uJyxcblx0XHR9LFxuXHR9LFxuXG5cdGVycm9yczoge1xuXHRcdG5vU3VjaFJvb206IHtcblx0XHRcdG1lc3NhZ2U6ICdObyBzdWNoIHJvb20uJyxcblx0XHRcdGNvZGU6ICdOT19TVUNIX1JPT00nLFxuXHRcdFx0aWQ6ICdhM2M2YjMwOS05NzE3LTQzMTYtYWU5NC1hNjliNTM0MzcyMzcnLFxuXHRcdH0sXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0cm9vbUlkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJyB9LFxuXHRcdGxpbWl0OiB7IHR5cGU6ICdpbnRlZ2VyJywgbWluaW11bTogMSwgbWF4aW11bTogMTAwLCBkZWZhdWx0OiAzMCB9LFxuXHRcdHNpbmNlSWQ6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnIH0sXG5cdFx0dW50aWxJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcgfSxcblx0XHRzaW5jZURhdGU6IHsgdHlwZTogJ2ludGVnZXInIH0sXG5cdFx0dW50aWxEYXRlOiB7IHR5cGU6ICdpbnRlZ2VyJyB9LFxuXHR9LFxuXHRyZXF1aXJlZDogWydyb29tSWQnXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRwcml2YXRlIGNoYXRTZXJ2aWNlOiBDaGF0U2VydmljZSxcblx0XHRwcml2YXRlIGNoYXRFbnRpdHlTZXJ2aWNlOiBDaGF0RW50aXR5U2VydmljZSxcblx0XHRwcml2YXRlIGlkU2VydmljZTogSWRTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzLCBtZSkgPT4ge1xuXHRcdFx0Y29uc3QgdW50aWxJZCA9IHBzLnVudGlsSWQgPz8gKHBzLnVudGlsRGF0ZSA/IHRoaXMuaWRTZXJ2aWNlLmdlbihwcy51bnRpbERhdGUhKSA6IG51bGwpO1xuXHRcdFx0Y29uc3Qgc2luY2VJZCA9IHBzLnNpbmNlSWQgPz8gKHBzLnNpbmNlRGF0ZSA/IHRoaXMuaWRTZXJ2aWNlLmdlbihwcy5zaW5jZURhdGUhKSA6IG51bGwpO1xuXG5cdFx0XHRhd2FpdCB0aGlzLmNoYXRTZXJ2aWNlLmNoZWNrQ2hhdEF2YWlsYWJpbGl0eShtZS5pZCwgJ3JlYWQnKTtcblxuXHRcdFx0Y29uc3Qgcm9vbSA9IGF3YWl0IHRoaXMuY2hhdFNlcnZpY2UuZmluZE15Um9vbUJ5SWQobWUuaWQsIHBzLnJvb21JZCk7XG5cdFx0XHRpZiAocm9vbSA9PSBudWxsKSB7XG5cdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5ub1N1Y2hSb29tKTtcblx0XHRcdH1cblxuXHRcdFx0Y29uc3QgaW52aXRhdGlvbnMgPSBhd2FpdCB0aGlzLmNoYXRTZXJ2aWNlLmdldFNlbnRSb29tSW52aXRhdGlvbnNXaXRoUGFnaW5hdGlvbihwcy5yb29tSWQsIHBzLmxpbWl0LCBzaW5jZUlkLCB1bnRpbElkKTtcblx0XHRcdHJldHVybiB0aGlzLmNoYXRFbnRpdHlTZXJ2aWNlLnBhY2tSb29tSW52aXRhdGlvbnMoaW52aXRhdGlvbnMsIG1lKTtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdGFibGUiLCJFbmRwb2ludCIsIkFwaUVycm9yIiwiQ2hhdFNlcnZpY2UiLCJDaGF0RW50aXR5U2VydmljZSIsIklkU2VydmljZSIsIm1ldGEiLCJ0YWdzIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJraW5kIiwicmVzIiwidHlwZSIsIm9wdGlvbmFsIiwibnVsbGFibGUiLCJpdGVtcyIsInJlZiIsImVycm9ycyIsIm5vU3VjaFJvb20iLCJtZXNzYWdlIiwiY29kZSIsImlkIiwicGFyYW1EZWYiLCJwcm9wZXJ0aWVzIiwicm9vbUlkIiwiZm9ybWF0IiwibGltaXQiLCJtaW5pbXVtIiwibWF4aW11bSIsImRlZmF1bHQiLCJzaW5jZUlkIiwidW50aWxJZCIsInNpbmNlRGF0ZSIsInVudGlsRGF0ZSIsInJlcXVpcmVkIiwiY2hhdFNlcnZpY2UiLCJjaGF0RW50aXR5U2VydmljZSIsImlkU2VydmljZSIsInBzIiwibWUiLCJnZW4iLCJjaGVja0NoYXRBdmFpbGFiaWxpdHkiLCJyb29tIiwiZmluZE15Um9vbUJ5SWQiLCJpbnZpdGF0aW9ucyIsImdldFNlbnRSb29tSW52aXRhdGlvbnNXaXRoUGFnaW5hdGlvbiIsInBhY2tSb29tSW52aXRhdGlvbnMiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQWlCQSxVQUFVLFFBQVEsaUJBQWlCO0FBRXBELFNBQVNDLFFBQVEsUUFBUSwrQkFBZ0M7QUFFekQsU0FBU0MsUUFBUSxRQUFRLHVCQUF3QjtBQUNqRCxTQUFTQyxXQUFXLFFBQVEsd0NBQXdCO0FBQ3BELFNBQVNDLGlCQUFpQixRQUFRLHVEQUF1QztBQUN6RSxTQUFTQyxTQUFTLFFBQVEsc0NBQXNCO0FBRWhELE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsTUFBTTtRQUFDO0tBQU87SUFFZEMsbUJBQW1CO0lBRW5CQyxNQUFNO0lBRU5DLEtBQUs7UUFDSkMsTUFBTTtRQUNOQyxVQUFVO1FBQU9DLFVBQVU7UUFDM0JDLE9BQU87WUFDTkgsTUFBTTtZQUNOQyxVQUFVO1lBQU9DLFVBQVU7WUFDM0JFLEtBQUs7UUFDTjtJQUNEO0lBRUFDLFFBQVE7UUFDUEMsWUFBWTtZQUNYQyxTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtRQUNMO0lBQ0Q7QUFDRCxFQUFXO0FBRVgsT0FBTyxNQUFNQyxXQUFXO0lBQ3ZCVixNQUFNO0lBQ05XLFlBQVk7UUFDWEMsUUFBUTtZQUFFWixNQUFNO1lBQVVhLFFBQVE7UUFBYTtRQUMvQ0MsT0FBTztZQUFFZCxNQUFNO1lBQVdlLFNBQVM7WUFBR0MsU0FBUztZQUFLQyxTQUFTO1FBQUc7UUFDaEVDLFNBQVM7WUFBRWxCLE1BQU07WUFBVWEsUUFBUTtRQUFhO1FBQ2hETSxTQUFTO1lBQUVuQixNQUFNO1lBQVVhLFFBQVE7UUFBYTtRQUNoRE8sV0FBVztZQUFFcEIsTUFBTTtRQUFVO1FBQzdCcUIsV0FBVztZQUFFckIsTUFBTTtRQUFVO0lBQzlCO0lBQ0FzQixVQUFVO1FBQUM7S0FBUztBQUNyQixFQUFXO0FBR1gsZUFBZSxxQkFBY2hDOzs7O0lBQzVCLFlBQ0MsQUFBUWlDLFdBQXdCLEVBQ2hDLEFBQVFDLGlCQUFvQyxFQUM1QyxBQUFRQyxTQUFvQixDQUMzQjtRQUNELEtBQUssQ0FBQzlCLE1BQU1lLFVBQVUsT0FBT2dCLElBQUlDO1lBQ2hDLE1BQU1SLFVBQVVPLEdBQUdQLE9BQU8sSUFBS08sQ0FBQUEsR0FBR0wsU0FBUyxHQUFHLElBQUksQ0FBQ0ksU0FBUyxDQUFDRyxHQUFHLENBQUNGLEdBQUdMLFNBQVMsSUFBSyxJQUFHO1lBQ3JGLE1BQU1ILFVBQVVRLEdBQUdSLE9BQU8sSUFBS1EsQ0FBQUEsR0FBR04sU0FBUyxHQUFHLElBQUksQ0FBQ0ssU0FBUyxDQUFDRyxHQUFHLENBQUNGLEdBQUdOLFNBQVMsSUFBSyxJQUFHO1lBRXJGLE1BQU0sSUFBSSxDQUFDRyxXQUFXLENBQUNNLHFCQUFxQixDQUFDRixHQUFHbEIsRUFBRSxFQUFFO1lBRXBELE1BQU1xQixPQUFPLE1BQU0sSUFBSSxDQUFDUCxXQUFXLENBQUNRLGNBQWMsQ0FBQ0osR0FBR2xCLEVBQUUsRUFBRWlCLEdBQUdkLE1BQU07WUFDbkUsSUFBSWtCLFFBQVEsTUFBTTtnQkFDakIsTUFBTSxJQUFJdkMsU0FBU0ksS0FBS1UsTUFBTSxDQUFDQyxVQUFVO1lBQzFDO1lBRUEsTUFBTTBCLGNBQWMsTUFBTSxJQUFJLENBQUNULFdBQVcsQ0FBQ1Usb0NBQW9DLENBQUNQLEdBQUdkLE1BQU0sRUFBRWMsR0FBR1osS0FBSyxFQUFFSSxTQUFTQztZQUM5RyxPQUFPLElBQUksQ0FBQ0ssaUJBQWlCLENBQUNVLG1CQUFtQixDQUFDRixhQUFhTDtRQUNoRSxTQWpCUUosY0FBQUEsa0JBQ0FDLG9CQUFBQSx3QkFDQUMsWUFBQUE7SUFnQlQ7QUFDRCJ9