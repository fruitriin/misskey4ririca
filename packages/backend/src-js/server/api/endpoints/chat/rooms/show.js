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
import { ChatEntityService } from "../../../../../core/entities/ChatEntityService.js";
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
        ref: 'ChatRoom'
    },
    errors: {
        noSuchRoom: {
            message: 'No such room.',
            code: 'NO_SUCH_ROOM',
            id: '857ae02f-8759-4d20-9adb-6e95fffe4fd7'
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
    chatEntityService;
    constructor(chatService, chatEntityService){
        super(meta, paramDef, async (ps, me)=>{
            await this.chatService.checkChatAvailability(me.id, 'read');
            const room = await this.chatService.findRoomById(ps.roomId);
            if (room == null) {
                throw new ApiError(meta.errors.noSuchRoom);
            }
            return this.chatEntityService.packRoom(room, me);
        }), this.chatService = chatService, this.chatEntityService = chatEntityService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof ChatService === "undefined" ? Object : ChatService,
        typeof ChatEntityService === "undefined" ? Object : ChatEntityService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9jaGF0L3Jvb21zL3Nob3cudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHsgQ2hhdFNlcnZpY2UgfSBmcm9tICdAL2NvcmUvQ2hhdFNlcnZpY2UuanMnO1xuaW1wb3J0IHsgQXBpRXJyb3IgfSBmcm9tICdAL3NlcnZlci9hcGkvZXJyb3IuanMnO1xuaW1wb3J0IHsgQ2hhdEVudGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvZW50aXRpZXMvQ2hhdEVudGl0eVNlcnZpY2UuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0dGFnczogWydjaGF0J10sXG5cblx0cmVxdWlyZUNyZWRlbnRpYWw6IHRydWUsXG5cblx0a2luZDogJ3JlYWQ6Y2hhdCcsXG5cblx0cmVzOiB7XG5cdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0cmVmOiAnQ2hhdFJvb20nLFxuXHR9LFxuXG5cdGVycm9yczoge1xuXHRcdG5vU3VjaFJvb206IHtcblx0XHRcdG1lc3NhZ2U6ICdObyBzdWNoIHJvb20uJyxcblx0XHRcdGNvZGU6ICdOT19TVUNIX1JPT00nLFxuXHRcdFx0aWQ6ICc4NTdhZTAyZi04NzU5LTRkMjAtOWFkYi02ZTk1ZmZmZTRmZDcnLFxuXHRcdH0sXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0cm9vbUlkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJyB9LFxuXHR9LFxuXHRyZXF1aXJlZDogWydyb29tSWQnXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRwcml2YXRlIGNoYXRTZXJ2aWNlOiBDaGF0U2VydmljZSxcblx0XHRwcml2YXRlIGNoYXRFbnRpdHlTZXJ2aWNlOiBDaGF0RW50aXR5U2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdGF3YWl0IHRoaXMuY2hhdFNlcnZpY2UuY2hlY2tDaGF0QXZhaWxhYmlsaXR5KG1lLmlkLCAncmVhZCcpO1xuXG5cdFx0XHRjb25zdCByb29tID0gYXdhaXQgdGhpcy5jaGF0U2VydmljZS5maW5kUm9vbUJ5SWQocHMucm9vbUlkKTtcblx0XHRcdGlmIChyb29tID09IG51bGwpIHtcblx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLm5vU3VjaFJvb20pO1xuXHRcdFx0fVxuXG5cdFx0XHRyZXR1cm4gdGhpcy5jaGF0RW50aXR5U2VydmljZS5wYWNrUm9vbShyb29tLCBtZSk7XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3RhYmxlIiwiRW5kcG9pbnQiLCJDaGF0U2VydmljZSIsIkFwaUVycm9yIiwiQ2hhdEVudGl0eVNlcnZpY2UiLCJtZXRhIiwidGFncyIsInJlcXVpcmVDcmVkZW50aWFsIiwia2luZCIsInJlcyIsInR5cGUiLCJvcHRpb25hbCIsIm51bGxhYmxlIiwicmVmIiwiZXJyb3JzIiwibm9TdWNoUm9vbSIsIm1lc3NhZ2UiLCJjb2RlIiwiaWQiLCJwYXJhbURlZiIsInByb3BlcnRpZXMiLCJyb29tSWQiLCJmb3JtYXQiLCJyZXF1aXJlZCIsImNoYXRTZXJ2aWNlIiwiY2hhdEVudGl0eVNlcnZpY2UiLCJwcyIsIm1lIiwiY2hlY2tDaGF0QXZhaWxhYmlsaXR5Iiwicm9vbSIsImZpbmRSb29tQnlJZCIsInBhY2tSb29tIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFpQkEsVUFBVSxRQUFRLGlCQUFpQjtBQUNwRCxTQUFTQyxRQUFRLFFBQVEsNEJBQWdDO0FBRXpELFNBQVNDLFdBQVcsUUFBUSxxQ0FBd0I7QUFDcEQsU0FBU0MsUUFBUSxRQUFRLG9CQUF3QjtBQUNqRCxTQUFTQyxpQkFBaUIsUUFBUSxvREFBdUM7QUFFekUsT0FBTyxNQUFNQyxPQUFPO0lBQ25CQyxNQUFNO1FBQUM7S0FBTztJQUVkQyxtQkFBbUI7SUFFbkJDLE1BQU07SUFFTkMsS0FBSztRQUNKQyxNQUFNO1FBQ05DLFVBQVU7UUFBT0MsVUFBVTtRQUMzQkMsS0FBSztJQUNOO0lBRUFDLFFBQVE7UUFDUEMsWUFBWTtZQUNYQyxTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtRQUNMO0lBQ0Q7QUFDRCxFQUFXO0FBRVgsT0FBTyxNQUFNQyxXQUFXO0lBQ3ZCVCxNQUFNO0lBQ05VLFlBQVk7UUFDWEMsUUFBUTtZQUFFWCxNQUFNO1lBQVVZLFFBQVE7UUFBYTtJQUNoRDtJQUNBQyxVQUFVO1FBQUM7S0FBUztBQUNyQixFQUFXO0FBR1gsZUFBZSxxQkFBY3RCOzs7SUFDNUIsWUFDQyxBQUFRdUIsV0FBd0IsRUFDaEMsQUFBUUMsaUJBQW9DLENBQzNDO1FBQ0QsS0FBSyxDQUFDcEIsTUFBTWMsVUFBVSxPQUFPTyxJQUFJQztZQUNoQyxNQUFNLElBQUksQ0FBQ0gsV0FBVyxDQUFDSSxxQkFBcUIsQ0FBQ0QsR0FBR1QsRUFBRSxFQUFFO1lBRXBELE1BQU1XLE9BQU8sTUFBTSxJQUFJLENBQUNMLFdBQVcsQ0FBQ00sWUFBWSxDQUFDSixHQUFHTCxNQUFNO1lBQzFELElBQUlRLFFBQVEsTUFBTTtnQkFDakIsTUFBTSxJQUFJMUIsU0FBU0UsS0FBS1MsTUFBTSxDQUFDQyxVQUFVO1lBQzFDO1lBRUEsT0FBTyxJQUFJLENBQUNVLGlCQUFpQixDQUFDTSxRQUFRLENBQUNGLE1BQU1GO1FBQzlDLFNBWlFILGNBQUFBLGtCQUNBQyxvQkFBQUE7SUFZVDtBQUNEIn0=