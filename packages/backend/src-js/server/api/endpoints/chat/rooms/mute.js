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
            id: 'c2cde4eb-8d0f-42f1-8f2f-c4d6bfc8e5df'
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
        mute: {
            type: 'boolean'
        }
    },
    required: [
        'roomId',
        'mute'
    ]
};
export default class _class extends Endpoint {
    chatService;
    constructor(chatService){
        super(meta, paramDef, async (ps, me)=>{
            await this.chatService.checkChatAvailability(me.id, 'write');
            await this.chatService.muteRoom(me.id, ps.roomId, ps.mute);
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

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9jaGF0L3Jvb21zL211dGUudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHsgQ2hhdFNlcnZpY2UgfSBmcm9tICdAL2NvcmUvQ2hhdFNlcnZpY2UuanMnO1xuaW1wb3J0IHsgQXBpRXJyb3IgfSBmcm9tICdAL3NlcnZlci9hcGkvZXJyb3IuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0dGFnczogWydjaGF0J10sXG5cblx0cmVxdWlyZUNyZWRlbnRpYWw6IHRydWUsXG5cblx0a2luZDogJ3dyaXRlOmNoYXQnLFxuXG5cdGVycm9yczoge1xuXHRcdG5vU3VjaFJvb206IHtcblx0XHRcdG1lc3NhZ2U6ICdObyBzdWNoIHJvb20uJyxcblx0XHRcdGNvZGU6ICdOT19TVUNIX1JPT00nLFxuXHRcdFx0aWQ6ICdjMmNkZTRlYi04ZDBmLTQyZjEtOGYyZi1jNGQ2YmZjOGU1ZGYnLFxuXHRcdH0sXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0cm9vbUlkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJyB9LFxuXHRcdG11dGU6IHsgdHlwZTogJ2Jvb2xlYW4nIH0sXG5cdH0sXG5cdHJlcXVpcmVkOiBbJ3Jvb21JZCcsICdtdXRlJ10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0cHJpdmF0ZSBjaGF0U2VydmljZTogQ2hhdFNlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHRhd2FpdCB0aGlzLmNoYXRTZXJ2aWNlLmNoZWNrQ2hhdEF2YWlsYWJpbGl0eShtZS5pZCwgJ3dyaXRlJyk7XG5cblx0XHRcdGF3YWl0IHRoaXMuY2hhdFNlcnZpY2UubXV0ZVJvb20obWUuaWQsIHBzLnJvb21JZCwgcHMubXV0ZSk7XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3RhYmxlIiwiRW5kcG9pbnQiLCJDaGF0U2VydmljZSIsIm1ldGEiLCJ0YWdzIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJraW5kIiwiZXJyb3JzIiwibm9TdWNoUm9vbSIsIm1lc3NhZ2UiLCJjb2RlIiwiaWQiLCJwYXJhbURlZiIsInR5cGUiLCJwcm9wZXJ0aWVzIiwicm9vbUlkIiwiZm9ybWF0IiwibXV0ZSIsInJlcXVpcmVkIiwiY2hhdFNlcnZpY2UiLCJwcyIsIm1lIiwiY2hlY2tDaGF0QXZhaWxhYmlsaXR5IiwibXV0ZVJvb20iXSwibWFwcGluZ3MiOiI7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQWlCQSxVQUFVLFFBQVEsaUJBQWlCO0FBQ3BELFNBQVNDLFFBQVEsUUFBUSw0QkFBZ0M7QUFFekQsU0FBU0MsV0FBVyxRQUFRLHFDQUF3QjtBQUdwRCxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLE1BQU07UUFBQztLQUFPO0lBRWRDLG1CQUFtQjtJQUVuQkMsTUFBTTtJQUVOQyxRQUFRO1FBQ1BDLFlBQVk7WUFDWEMsU0FBUztZQUNUQyxNQUFNO1lBQ05DLElBQUk7UUFDTDtJQUNEO0FBQ0QsRUFBVztBQUVYLE9BQU8sTUFBTUMsV0FBVztJQUN2QkMsTUFBTTtJQUNOQyxZQUFZO1FBQ1hDLFFBQVE7WUFBRUYsTUFBTTtZQUFVRyxRQUFRO1FBQWE7UUFDL0NDLE1BQU07WUFBRUosTUFBTTtRQUFVO0lBQ3pCO0lBQ0FLLFVBQVU7UUFBQztRQUFVO0tBQU87QUFDN0IsRUFBVztBQUdYLGVBQWUscUJBQWNqQjs7SUFDNUIsWUFDQyxBQUFRa0IsV0FBd0IsQ0FDL0I7UUFDRCxLQUFLLENBQUNoQixNQUFNUyxVQUFVLE9BQU9RLElBQUlDO1lBQ2hDLE1BQU0sSUFBSSxDQUFDRixXQUFXLENBQUNHLHFCQUFxQixDQUFDRCxHQUFHVixFQUFFLEVBQUU7WUFFcEQsTUFBTSxJQUFJLENBQUNRLFdBQVcsQ0FBQ0ksUUFBUSxDQUFDRixHQUFHVixFQUFFLEVBQUVTLEdBQUdMLE1BQU0sRUFBRUssR0FBR0gsSUFBSTtRQUMxRCxTQU5RRSxjQUFBQTtJQU9UO0FBQ0QifQ==