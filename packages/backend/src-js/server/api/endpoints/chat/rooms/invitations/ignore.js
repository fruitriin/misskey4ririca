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
import { ChatService } from "../../../../../../core/ChatService.js";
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
            id: '5130557e-5a11-4cfb-9cc5-fe60cda5de0d'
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
            await this.chatService.ignoreRoomInvitation(me.id, ps.roomId);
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

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9jaGF0L3Jvb21zL2ludml0YXRpb25zL2lnbm9yZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgeyBDaGF0U2VydmljZSB9IGZyb20gJ0AvY29yZS9DaGF0U2VydmljZS5qcyc7XG5pbXBvcnQgeyBBcGlFcnJvciB9IGZyb20gJ0Avc2VydmVyL2FwaS9lcnJvci5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ2NoYXQnXSxcblxuXHRyZXF1aXJlQ3JlZGVudGlhbDogdHJ1ZSxcblxuXHRraW5kOiAnd3JpdGU6Y2hhdCcsXG5cblx0ZXJyb3JzOiB7XG5cdFx0bm9TdWNoUm9vbToge1xuXHRcdFx0bWVzc2FnZTogJ05vIHN1Y2ggcm9vbS4nLFxuXHRcdFx0Y29kZTogJ05PX1NVQ0hfUk9PTScsXG5cdFx0XHRpZDogJzUxMzA1NTdlLTVhMTEtNGNmYi05Y2M1LWZlNjBjZGE1ZGUwZCcsXG5cdFx0fSxcblx0fSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHRyb29tSWQ6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnIH0sXG5cdH0sXG5cdHJlcXVpcmVkOiBbJ3Jvb21JZCddLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdHByaXZhdGUgY2hhdFNlcnZpY2U6IENoYXRTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzLCBtZSkgPT4ge1xuXHRcdFx0YXdhaXQgdGhpcy5jaGF0U2VydmljZS5jaGVja0NoYXRBdmFpbGFiaWxpdHkobWUuaWQsICd3cml0ZScpO1xuXG5cdFx0XHRhd2FpdCB0aGlzLmNoYXRTZXJ2aWNlLmlnbm9yZVJvb21JbnZpdGF0aW9uKG1lLmlkLCBwcy5yb29tSWQpO1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0YWJsZSIsIkVuZHBvaW50IiwiQ2hhdFNlcnZpY2UiLCJtZXRhIiwidGFncyIsInJlcXVpcmVDcmVkZW50aWFsIiwia2luZCIsImVycm9ycyIsIm5vU3VjaFJvb20iLCJtZXNzYWdlIiwiY29kZSIsImlkIiwicGFyYW1EZWYiLCJ0eXBlIiwicHJvcGVydGllcyIsInJvb21JZCIsImZvcm1hdCIsInJlcXVpcmVkIiwiY2hhdFNlcnZpY2UiLCJwcyIsIm1lIiwiY2hlY2tDaGF0QXZhaWxhYmlsaXR5IiwiaWdub3JlUm9vbUludml0YXRpb24iXSwibWFwcGluZ3MiOiI7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQWlCQSxVQUFVLFFBQVEsaUJBQWlCO0FBQ3BELFNBQVNDLFFBQVEsUUFBUSwrQkFBZ0M7QUFFekQsU0FBU0MsV0FBVyxRQUFRLHdDQUF3QjtBQUdwRCxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLE1BQU07UUFBQztLQUFPO0lBRWRDLG1CQUFtQjtJQUVuQkMsTUFBTTtJQUVOQyxRQUFRO1FBQ1BDLFlBQVk7WUFDWEMsU0FBUztZQUNUQyxNQUFNO1lBQ05DLElBQUk7UUFDTDtJQUNEO0FBQ0QsRUFBVztBQUVYLE9BQU8sTUFBTUMsV0FBVztJQUN2QkMsTUFBTTtJQUNOQyxZQUFZO1FBQ1hDLFFBQVE7WUFBRUYsTUFBTTtZQUFVRyxRQUFRO1FBQWE7SUFDaEQ7SUFDQUMsVUFBVTtRQUFDO0tBQVM7QUFDckIsRUFBVztBQUdYLGVBQWUscUJBQWNoQjs7SUFDNUIsWUFDQyxBQUFRaUIsV0FBd0IsQ0FDL0I7UUFDRCxLQUFLLENBQUNmLE1BQU1TLFVBQVUsT0FBT08sSUFBSUM7WUFDaEMsTUFBTSxJQUFJLENBQUNGLFdBQVcsQ0FBQ0cscUJBQXFCLENBQUNELEdBQUdULEVBQUUsRUFBRTtZQUVwRCxNQUFNLElBQUksQ0FBQ08sV0FBVyxDQUFDSSxvQkFBb0IsQ0FBQ0YsR0FBR1QsRUFBRSxFQUFFUSxHQUFHSixNQUFNO1FBQzdELFNBTlFHLGNBQUFBO0lBT1Q7QUFDRCJ9