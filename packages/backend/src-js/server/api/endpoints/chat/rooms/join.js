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
            id: '84416476-5ce8-4a2c-b568-9569f1b10733'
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
            await this.chatService.joinToRoom(me.id, ps.roomId);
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

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9jaGF0L3Jvb21zL2pvaW4udHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHsgQ2hhdFNlcnZpY2UgfSBmcm9tICdAL2NvcmUvQ2hhdFNlcnZpY2UuanMnO1xuaW1wb3J0IHsgQXBpRXJyb3IgfSBmcm9tICdAL3NlcnZlci9hcGkvZXJyb3IuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0dGFnczogWydjaGF0J10sXG5cblx0cmVxdWlyZUNyZWRlbnRpYWw6IHRydWUsXG5cblx0a2luZDogJ3dyaXRlOmNoYXQnLFxuXG5cdGVycm9yczoge1xuXHRcdG5vU3VjaFJvb206IHtcblx0XHRcdG1lc3NhZ2U6ICdObyBzdWNoIHJvb20uJyxcblx0XHRcdGNvZGU6ICdOT19TVUNIX1JPT00nLFxuXHRcdFx0aWQ6ICc4NDQxNjQ3Ni01Y2U4LTRhMmMtYjU2OC05NTY5ZjFiMTA3MzMnLFxuXHRcdH0sXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0cm9vbUlkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJyB9LFxuXHR9LFxuXHRyZXF1aXJlZDogWydyb29tSWQnXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRwcml2YXRlIGNoYXRTZXJ2aWNlOiBDaGF0U2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdGF3YWl0IHRoaXMuY2hhdFNlcnZpY2UuY2hlY2tDaGF0QXZhaWxhYmlsaXR5KG1lLmlkLCAnd3JpdGUnKTtcblxuXHRcdFx0YXdhaXQgdGhpcy5jaGF0U2VydmljZS5qb2luVG9Sb29tKG1lLmlkLCBwcy5yb29tSWQpO1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0YWJsZSIsIkVuZHBvaW50IiwiQ2hhdFNlcnZpY2UiLCJtZXRhIiwidGFncyIsInJlcXVpcmVDcmVkZW50aWFsIiwia2luZCIsImVycm9ycyIsIm5vU3VjaFJvb20iLCJtZXNzYWdlIiwiY29kZSIsImlkIiwicGFyYW1EZWYiLCJ0eXBlIiwicHJvcGVydGllcyIsInJvb21JZCIsImZvcm1hdCIsInJlcXVpcmVkIiwiY2hhdFNlcnZpY2UiLCJwcyIsIm1lIiwiY2hlY2tDaGF0QXZhaWxhYmlsaXR5Iiwiam9pblRvUm9vbSJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBaUJBLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsU0FBU0MsUUFBUSxRQUFRLDRCQUFnQztBQUV6RCxTQUFTQyxXQUFXLFFBQVEscUNBQXdCO0FBR3BELE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsTUFBTTtRQUFDO0tBQU87SUFFZEMsbUJBQW1CO0lBRW5CQyxNQUFNO0lBRU5DLFFBQVE7UUFDUEMsWUFBWTtZQUNYQyxTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtRQUNMO0lBQ0Q7QUFDRCxFQUFXO0FBRVgsT0FBTyxNQUFNQyxXQUFXO0lBQ3ZCQyxNQUFNO0lBQ05DLFlBQVk7UUFDWEMsUUFBUTtZQUFFRixNQUFNO1lBQVVHLFFBQVE7UUFBYTtJQUNoRDtJQUNBQyxVQUFVO1FBQUM7S0FBUztBQUNyQixFQUFXO0FBR1gsZUFBZSxxQkFBY2hCOztJQUM1QixZQUNDLEFBQVFpQixXQUF3QixDQUMvQjtRQUNELEtBQUssQ0FBQ2YsTUFBTVMsVUFBVSxPQUFPTyxJQUFJQztZQUNoQyxNQUFNLElBQUksQ0FBQ0YsV0FBVyxDQUFDRyxxQkFBcUIsQ0FBQ0QsR0FBR1QsRUFBRSxFQUFFO1lBRXBELE1BQU0sSUFBSSxDQUFDTyxXQUFXLENBQUNJLFVBQVUsQ0FBQ0YsR0FBR1QsRUFBRSxFQUFFUSxHQUFHSixNQUFNO1FBQ25ELFNBTlFHLGNBQUFBO0lBT1Q7QUFDRCJ9