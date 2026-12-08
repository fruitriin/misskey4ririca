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
        noSuchMessage: {
            message: 'No such message.',
            code: 'NO_SUCH_MESSAGE',
            id: '36b67f0e-66a6-414b-83df-992a55294f17'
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
    constructor(chatService){
        super(meta, paramDef, async (ps, me)=>{
            await this.chatService.checkChatAvailability(me.id, 'write');
            const message = await this.chatService.findMyMessageById(me.id, ps.messageId);
            if (message == null) {
                throw new ApiError(meta.errors.noSuchMessage);
            }
            await this.chatService.deleteMessage(message);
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

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9jaGF0L21lc3NhZ2VzL2RlbGV0ZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgeyBDaGF0U2VydmljZSB9IGZyb20gJ0AvY29yZS9DaGF0U2VydmljZS5qcyc7XG5pbXBvcnQgeyBBcGlFcnJvciB9IGZyb20gJ0Avc2VydmVyL2FwaS9lcnJvci5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ2NoYXQnXSxcblxuXHRyZXF1aXJlQ3JlZGVudGlhbDogdHJ1ZSxcblxuXHRraW5kOiAnd3JpdGU6Y2hhdCcsXG5cblx0ZXJyb3JzOiB7XG5cdFx0bm9TdWNoTWVzc2FnZToge1xuXHRcdFx0bWVzc2FnZTogJ05vIHN1Y2ggbWVzc2FnZS4nLFxuXHRcdFx0Y29kZTogJ05PX1NVQ0hfTUVTU0FHRScsXG5cdFx0XHRpZDogJzM2YjY3ZjBlLTY2YTYtNDE0Yi04M2RmLTk5MmE1NTI5NGYxNycsXG5cdFx0fSxcblx0fSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHRtZXNzYWdlSWQ6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnIH0sXG5cdH0sXG5cdHJlcXVpcmVkOiBbJ21lc3NhZ2VJZCddLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdHByaXZhdGUgY2hhdFNlcnZpY2U6IENoYXRTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzLCBtZSkgPT4ge1xuXHRcdFx0YXdhaXQgdGhpcy5jaGF0U2VydmljZS5jaGVja0NoYXRBdmFpbGFiaWxpdHkobWUuaWQsICd3cml0ZScpO1xuXG5cdFx0XHRjb25zdCBtZXNzYWdlID0gYXdhaXQgdGhpcy5jaGF0U2VydmljZS5maW5kTXlNZXNzYWdlQnlJZChtZS5pZCwgcHMubWVzc2FnZUlkKTtcblx0XHRcdGlmIChtZXNzYWdlID09IG51bGwpIHtcblx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLm5vU3VjaE1lc3NhZ2UpO1xuXHRcdFx0fVxuXHRcdFx0YXdhaXQgdGhpcy5jaGF0U2VydmljZS5kZWxldGVNZXNzYWdlKG1lc3NhZ2UpO1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0YWJsZSIsIkVuZHBvaW50IiwiQ2hhdFNlcnZpY2UiLCJBcGlFcnJvciIsIm1ldGEiLCJ0YWdzIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJraW5kIiwiZXJyb3JzIiwibm9TdWNoTWVzc2FnZSIsIm1lc3NhZ2UiLCJjb2RlIiwiaWQiLCJwYXJhbURlZiIsInR5cGUiLCJwcm9wZXJ0aWVzIiwibWVzc2FnZUlkIiwiZm9ybWF0IiwicmVxdWlyZWQiLCJjaGF0U2VydmljZSIsInBzIiwibWUiLCJjaGVja0NoYXRBdmFpbGFiaWxpdHkiLCJmaW5kTXlNZXNzYWdlQnlJZCIsImRlbGV0ZU1lc3NhZ2UiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQWlCQSxVQUFVLFFBQVEsaUJBQWlCO0FBQ3BELFNBQVNDLFFBQVEsUUFBUSw0QkFBZ0M7QUFFekQsU0FBU0MsV0FBVyxRQUFRLHFDQUF3QjtBQUNwRCxTQUFTQyxRQUFRLFFBQVEsb0JBQXdCO0FBRWpELE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsTUFBTTtRQUFDO0tBQU87SUFFZEMsbUJBQW1CO0lBRW5CQyxNQUFNO0lBRU5DLFFBQVE7UUFDUEMsZUFBZTtZQUNkQyxTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtRQUNMO0lBQ0Q7QUFDRCxFQUFXO0FBRVgsT0FBTyxNQUFNQyxXQUFXO0lBQ3ZCQyxNQUFNO0lBQ05DLFlBQVk7UUFDWEMsV0FBVztZQUFFRixNQUFNO1lBQVVHLFFBQVE7UUFBYTtJQUNuRDtJQUNBQyxVQUFVO1FBQUM7S0FBWTtBQUN4QixFQUFXO0FBR1gsZUFBZSxxQkFBY2pCOztJQUM1QixZQUNDLEFBQVFrQixXQUF3QixDQUMvQjtRQUNELEtBQUssQ0FBQ2YsTUFBTVMsVUFBVSxPQUFPTyxJQUFJQztZQUNoQyxNQUFNLElBQUksQ0FBQ0YsV0FBVyxDQUFDRyxxQkFBcUIsQ0FBQ0QsR0FBR1QsRUFBRSxFQUFFO1lBRXBELE1BQU1GLFVBQVUsTUFBTSxJQUFJLENBQUNTLFdBQVcsQ0FBQ0ksaUJBQWlCLENBQUNGLEdBQUdULEVBQUUsRUFBRVEsR0FBR0osU0FBUztZQUM1RSxJQUFJTixXQUFXLE1BQU07Z0JBQ3BCLE1BQU0sSUFBSVAsU0FBU0MsS0FBS0ksTUFBTSxDQUFDQyxhQUFhO1lBQzdDO1lBQ0EsTUFBTSxJQUFJLENBQUNVLFdBQVcsQ0FBQ0ssYUFBYSxDQUFDZDtRQUN0QyxTQVZRUyxjQUFBQTtJQVdUO0FBQ0QifQ==