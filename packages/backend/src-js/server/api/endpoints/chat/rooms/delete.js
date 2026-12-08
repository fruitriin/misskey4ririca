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
import { ApiError } from "../../../error.js";
export const meta = {
    tags: [
        'chat'
    ],
    requireCredential: true,
    kind: 'write:chat',
    errors: {
        noSuchRoom: {
            message: 'No such room.',
            code: 'NO_SUCH_ROOM',
            id: 'd4e3753d-97bf-4a19-ab8e-21080fbc0f4b'
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        roomId: {
            type: 'string',
            format: 'misskey:id'
        }
    },
    required: [
        'roomId'
    ]
};
export default class _class extends Endpoint {
    chatService;
    constructor(chatService){
        super(meta, paramDef, async (ps, me)=>{
            await this.chatService.checkChatAvailability(me.id, 'write');
            const room = await this.chatService.findRoomById(ps.roomId);
            if (room == null) {
                throw new ApiError(meta.errors.noSuchRoom);
            }
            if (!await this.chatService.hasPermissionToDeleteRoom(me.id, room)) {
                throw new ApiError(meta.errors.noSuchRoom);
            }
            await this.chatService.deleteRoom(room, me);
        }), this.chatService = chatService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof ChatService === "undefined" ? Object : ChatService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9jaGF0L3Jvb21zL2RlbGV0ZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgeyBDaGF0U2VydmljZSB9IGZyb20gJ0AvY29yZS9DaGF0U2VydmljZS5qcyc7XG5pbXBvcnQgeyBBcGlFcnJvciB9IGZyb20gJ0Avc2VydmVyL2FwaS9lcnJvci5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ2NoYXQnXSxcblxuXHRyZXF1aXJlQ3JlZGVudGlhbDogdHJ1ZSxcblxuXHRraW5kOiAnd3JpdGU6Y2hhdCcsXG5cblx0ZXJyb3JzOiB7XG5cdFx0bm9TdWNoUm9vbToge1xuXHRcdFx0bWVzc2FnZTogJ05vIHN1Y2ggcm9vbS4nLFxuXHRcdFx0Y29kZTogJ05PX1NVQ0hfUk9PTScsXG5cdFx0XHRpZDogJ2Q0ZTM3NTNkLTk3YmYtNGExOS1hYjhlLTIxMDgwZmJjMGY0YicsXG5cdFx0fSxcblx0fSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHRyb29tSWQ6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnIH0sXG5cdH0sXG5cdHJlcXVpcmVkOiBbJ3Jvb21JZCddLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdHByaXZhdGUgY2hhdFNlcnZpY2U6IENoYXRTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzLCBtZSkgPT4ge1xuXHRcdFx0YXdhaXQgdGhpcy5jaGF0U2VydmljZS5jaGVja0NoYXRBdmFpbGFiaWxpdHkobWUuaWQsICd3cml0ZScpO1xuXG5cdFx0XHRjb25zdCByb29tID0gYXdhaXQgdGhpcy5jaGF0U2VydmljZS5maW5kUm9vbUJ5SWQocHMucm9vbUlkKTtcblx0XHRcdGlmIChyb29tID09IG51bGwpIHtcblx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLm5vU3VjaFJvb20pO1xuXHRcdFx0fVxuXG5cdFx0XHRpZiAoIWF3YWl0IHRoaXMuY2hhdFNlcnZpY2UuaGFzUGVybWlzc2lvblRvRGVsZXRlUm9vbShtZS5pZCwgcm9vbSkpIHtcblx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLm5vU3VjaFJvb20pO1xuXHRcdFx0fVxuXG5cdFx0XHRhd2FpdCB0aGlzLmNoYXRTZXJ2aWNlLmRlbGV0ZVJvb20ocm9vbSwgbWUpO1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0YWJsZSIsIkVuZHBvaW50IiwiQ2hhdFNlcnZpY2UiLCJBcGlFcnJvciIsIm1ldGEiLCJ0YWdzIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJraW5kIiwiZXJyb3JzIiwibm9TdWNoUm9vbSIsIm1lc3NhZ2UiLCJjb2RlIiwiaWQiLCJwYXJhbURlZiIsInR5cGUiLCJwcm9wZXJ0aWVzIiwicm9vbUlkIiwiZm9ybWF0IiwicmVxdWlyZWQiLCJjaGF0U2VydmljZSIsInBzIiwibWUiLCJjaGVja0NoYXRBdmFpbGFiaWxpdHkiLCJyb29tIiwiZmluZFJvb21CeUlkIiwiaGFzUGVybWlzc2lvblRvRGVsZXRlUm9vbSIsImRlbGV0ZVJvb20iXSwibWFwcGluZ3MiOiI7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQWlCQSxVQUFVLFFBQVEsaUJBQWlCO0FBQ3BELFNBQVNDLFFBQVEsUUFBUSw0QkFBZ0M7QUFFekQsU0FBU0MsV0FBVyxRQUFRLHFDQUF3QjtBQUNwRCxTQUFTQyxRQUFRLFFBQVEsb0JBQXdCO0FBRWpELE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsTUFBTTtRQUFDO0tBQU87SUFFZEMsbUJBQW1CO0lBRW5CQyxNQUFNO0lBRU5DLFFBQVE7UUFDUEMsWUFBWTtZQUNYQyxTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtRQUNMO0lBQ0Q7QUFDRCxFQUFXO0FBRVgsT0FBTyxNQUFNQyxXQUFXO0lBQ3ZCQyxNQUFNO0lBQ05DLFlBQVk7UUFDWEMsUUFBUTtZQUFFRixNQUFNO1lBQVVHLFFBQVE7UUFBYTtJQUNoRDtJQUNBQyxVQUFVO1FBQUM7S0FBUztBQUNyQixFQUFXO0FBR1gsZUFBZSxxQkFBY2pCOztJQUM1QixZQUNDLEFBQVFrQixXQUF3QixDQUMvQjtRQUNELEtBQUssQ0FBQ2YsTUFBTVMsVUFBVSxPQUFPTyxJQUFJQztZQUNoQyxNQUFNLElBQUksQ0FBQ0YsV0FBVyxDQUFDRyxxQkFBcUIsQ0FBQ0QsR0FBR1QsRUFBRSxFQUFFO1lBRXBELE1BQU1XLE9BQU8sTUFBTSxJQUFJLENBQUNKLFdBQVcsQ0FBQ0ssWUFBWSxDQUFDSixHQUFHSixNQUFNO1lBQzFELElBQUlPLFFBQVEsTUFBTTtnQkFDakIsTUFBTSxJQUFJcEIsU0FBU0MsS0FBS0ksTUFBTSxDQUFDQyxVQUFVO1lBQzFDO1lBRUEsSUFBSSxDQUFDLE1BQU0sSUFBSSxDQUFDVSxXQUFXLENBQUNNLHlCQUF5QixDQUFDSixHQUFHVCxFQUFFLEVBQUVXLE9BQU87Z0JBQ25FLE1BQU0sSUFBSXBCLFNBQVNDLEtBQUtJLE1BQU0sQ0FBQ0MsVUFBVTtZQUMxQztZQUVBLE1BQU0sSUFBSSxDQUFDVSxXQUFXLENBQUNPLFVBQVUsQ0FBQ0gsTUFBTUY7UUFDekMsU0FmUUYsY0FBQUE7SUFnQlQ7QUFDRCJ9