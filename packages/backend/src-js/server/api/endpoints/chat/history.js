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
import { Endpoint } from "../../endpoint-base.js";
import { ChatService } from "../../../../core/ChatService.js";
import { ChatEntityService } from "../../../../core/entities/ChatEntityService.js";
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
            ref: 'ChatMessage'
        }
    },
    errors: {}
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
        room: {
            type: 'boolean',
            default: false
        }
    }
};
export default class _class extends Endpoint {
    chatEntityService;
    chatService;
    constructor(chatEntityService, chatService){
        super(meta, paramDef, async (ps, me)=>{
            await this.chatService.checkChatAvailability(me.id, 'read');
            const history = ps.room ? await this.chatService.roomHistory(me.id, ps.limit) : await this.chatService.userHistory(me.id, ps.limit);
            const packedMessages = await this.chatEntityService.packMessagesDetailed(history, me);
            if (ps.room) {
                const roomIds = history.map((m)=>m.toRoomId);
                const readStateMap = await this.chatService.getRoomReadStateMap(me.id, roomIds);
                for (const message of packedMessages){
                    message.isRead = readStateMap[message.toRoomId] ?? false;
                }
            } else {
                const otherIds = history.map((m)=>m.fromUserId === me.id ? m.toUserId : m.fromUserId);
                const readStateMap = await this.chatService.getUserReadStateMap(me.id, otherIds);
                for (const message of packedMessages){
                    const otherId = message.fromUserId === me.id ? message.toUserId : message.fromUserId;
                    message.isRead = readStateMap[otherId] ?? false;
                }
            }
            return packedMessages;
        }), this.chatEntityService = chatEntityService, this.chatService = chatService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof ChatEntityService === "undefined" ? Object : ChatEntityService,
        typeof ChatService === "undefined" ? Object : ChatService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9jaGF0L2hpc3RvcnkudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHsgQ2hhdFNlcnZpY2UgfSBmcm9tICdAL2NvcmUvQ2hhdFNlcnZpY2UuanMnO1xuaW1wb3J0IHsgQ2hhdEVudGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvZW50aXRpZXMvQ2hhdEVudGl0eVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgQXBpRXJyb3IgfSBmcm9tICdAL3NlcnZlci9hcGkvZXJyb3IuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0dGFnczogWydjaGF0J10sXG5cblx0cmVxdWlyZUNyZWRlbnRpYWw6IHRydWUsXG5cblx0a2luZDogJ3JlYWQ6Y2hhdCcsXG5cblx0cmVzOiB7XG5cdFx0dHlwZTogJ2FycmF5Jyxcblx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRpdGVtczoge1xuXHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdHJlZjogJ0NoYXRNZXNzYWdlJyxcblx0XHR9LFxuXHR9LFxuXG5cdGVycm9yczoge1xuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdGxpbWl0OiB7IHR5cGU6ICdpbnRlZ2VyJywgbWluaW11bTogMSwgbWF4aW11bTogMTAwLCBkZWZhdWx0OiAxMCB9LFxuXHRcdHJvb206IHsgdHlwZTogJ2Jvb2xlYW4nLCBkZWZhdWx0OiBmYWxzZSB9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdHByaXZhdGUgY2hhdEVudGl0eVNlcnZpY2U6IENoYXRFbnRpdHlTZXJ2aWNlLFxuXHRcdHByaXZhdGUgY2hhdFNlcnZpY2U6IENoYXRTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzLCBtZSkgPT4ge1xuXHRcdFx0YXdhaXQgdGhpcy5jaGF0U2VydmljZS5jaGVja0NoYXRBdmFpbGFiaWxpdHkobWUuaWQsICdyZWFkJyk7XG5cblx0XHRcdGNvbnN0IGhpc3RvcnkgPSBwcy5yb29tID8gYXdhaXQgdGhpcy5jaGF0U2VydmljZS5yb29tSGlzdG9yeShtZS5pZCwgcHMubGltaXQpIDogYXdhaXQgdGhpcy5jaGF0U2VydmljZS51c2VySGlzdG9yeShtZS5pZCwgcHMubGltaXQpO1xuXG5cdFx0XHRjb25zdCBwYWNrZWRNZXNzYWdlcyA9IGF3YWl0IHRoaXMuY2hhdEVudGl0eVNlcnZpY2UucGFja01lc3NhZ2VzRGV0YWlsZWQoaGlzdG9yeSwgbWUpO1xuXG5cdFx0XHRpZiAocHMucm9vbSkge1xuXHRcdFx0XHRjb25zdCByb29tSWRzID0gaGlzdG9yeS5tYXAobSA9PiBtLnRvUm9vbUlkISk7XG5cdFx0XHRcdGNvbnN0IHJlYWRTdGF0ZU1hcCA9IGF3YWl0IHRoaXMuY2hhdFNlcnZpY2UuZ2V0Um9vbVJlYWRTdGF0ZU1hcChtZS5pZCwgcm9vbUlkcyk7XG5cblx0XHRcdFx0Zm9yIChjb25zdCBtZXNzYWdlIG9mIHBhY2tlZE1lc3NhZ2VzKSB7XG5cdFx0XHRcdFx0bWVzc2FnZS5pc1JlYWQgPSByZWFkU3RhdGVNYXBbbWVzc2FnZS50b1Jvb21JZCFdID8/IGZhbHNlO1xuXHRcdFx0XHR9XG5cdFx0XHR9IGVsc2Uge1xuXHRcdFx0XHRjb25zdCBvdGhlcklkcyA9IGhpc3RvcnkubWFwKG0gPT4gbS5mcm9tVXNlcklkID09PSBtZS5pZCA/IG0udG9Vc2VySWQhIDogbS5mcm9tVXNlcklkISk7XG5cdFx0XHRcdGNvbnN0IHJlYWRTdGF0ZU1hcCA9IGF3YWl0IHRoaXMuY2hhdFNlcnZpY2UuZ2V0VXNlclJlYWRTdGF0ZU1hcChtZS5pZCwgb3RoZXJJZHMpO1xuXG5cdFx0XHRcdGZvciAoY29uc3QgbWVzc2FnZSBvZiBwYWNrZWRNZXNzYWdlcykge1xuXHRcdFx0XHRcdGNvbnN0IG90aGVySWQgPSBtZXNzYWdlLmZyb21Vc2VySWQgPT09IG1lLmlkID8gbWVzc2FnZS50b1VzZXJJZCEgOiBtZXNzYWdlLmZyb21Vc2VySWQhO1xuXHRcdFx0XHRcdG1lc3NhZ2UuaXNSZWFkID0gcmVhZFN0YXRlTWFwW290aGVySWRdID8/IGZhbHNlO1xuXHRcdFx0XHR9XG5cdFx0XHR9XG5cblx0XHRcdHJldHVybiBwYWNrZWRNZXNzYWdlcztcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdGFibGUiLCJFbmRwb2ludCIsIkNoYXRTZXJ2aWNlIiwiQ2hhdEVudGl0eVNlcnZpY2UiLCJtZXRhIiwidGFncyIsInJlcXVpcmVDcmVkZW50aWFsIiwia2luZCIsInJlcyIsInR5cGUiLCJvcHRpb25hbCIsIm51bGxhYmxlIiwiaXRlbXMiLCJyZWYiLCJlcnJvcnMiLCJwYXJhbURlZiIsInByb3BlcnRpZXMiLCJsaW1pdCIsIm1pbmltdW0iLCJtYXhpbXVtIiwiZGVmYXVsdCIsInJvb20iLCJjaGF0RW50aXR5U2VydmljZSIsImNoYXRTZXJ2aWNlIiwicHMiLCJtZSIsImNoZWNrQ2hhdEF2YWlsYWJpbGl0eSIsImlkIiwiaGlzdG9yeSIsInJvb21IaXN0b3J5IiwidXNlckhpc3RvcnkiLCJwYWNrZWRNZXNzYWdlcyIsInBhY2tNZXNzYWdlc0RldGFpbGVkIiwicm9vbUlkcyIsIm1hcCIsIm0iLCJ0b1Jvb21JZCIsInJlYWRTdGF0ZU1hcCIsImdldFJvb21SZWFkU3RhdGVNYXAiLCJtZXNzYWdlIiwiaXNSZWFkIiwib3RoZXJJZHMiLCJmcm9tVXNlcklkIiwidG9Vc2VySWQiLCJnZXRVc2VyUmVhZFN0YXRlTWFwIiwib3RoZXJJZCJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBaUJBLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsU0FBU0MsUUFBUSxRQUFRLHlCQUFnQztBQUV6RCxTQUFTQyxXQUFXLFFBQVEsa0NBQXdCO0FBQ3BELFNBQVNDLGlCQUFpQixRQUFRLGlEQUF1QztBQUd6RSxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLE1BQU07UUFBQztLQUFPO0lBRWRDLG1CQUFtQjtJQUVuQkMsTUFBTTtJQUVOQyxLQUFLO1FBQ0pDLE1BQU07UUFDTkMsVUFBVTtRQUFPQyxVQUFVO1FBQzNCQyxPQUFPO1lBQ05ILE1BQU07WUFDTkMsVUFBVTtZQUFPQyxVQUFVO1lBQzNCRSxLQUFLO1FBQ047SUFDRDtJQUVBQyxRQUFRLENBQ1I7QUFDRCxFQUFXO0FBRVgsT0FBTyxNQUFNQyxXQUFXO0lBQ3ZCTixNQUFNO0lBQ05PLFlBQVk7UUFDWEMsT0FBTztZQUFFUixNQUFNO1lBQVdTLFNBQVM7WUFBR0MsU0FBUztZQUFLQyxTQUFTO1FBQUc7UUFDaEVDLE1BQU07WUFBRVosTUFBTTtZQUFXVyxTQUFTO1FBQU07SUFDekM7QUFDRCxFQUFXO0FBR1gsZUFBZSxxQkFBY25COzs7SUFDNUIsWUFDQyxBQUFRcUIsaUJBQW9DLEVBQzVDLEFBQVFDLFdBQXdCLENBQy9CO1FBQ0QsS0FBSyxDQUFDbkIsTUFBTVcsVUFBVSxPQUFPUyxJQUFJQztZQUNoQyxNQUFNLElBQUksQ0FBQ0YsV0FBVyxDQUFDRyxxQkFBcUIsQ0FBQ0QsR0FBR0UsRUFBRSxFQUFFO1lBRXBELE1BQU1DLFVBQVVKLEdBQUdILElBQUksR0FBRyxNQUFNLElBQUksQ0FBQ0UsV0FBVyxDQUFDTSxXQUFXLENBQUNKLEdBQUdFLEVBQUUsRUFBRUgsR0FBR1AsS0FBSyxJQUFJLE1BQU0sSUFBSSxDQUFDTSxXQUFXLENBQUNPLFdBQVcsQ0FBQ0wsR0FBR0UsRUFBRSxFQUFFSCxHQUFHUCxLQUFLO1lBRWxJLE1BQU1jLGlCQUFpQixNQUFNLElBQUksQ0FBQ1QsaUJBQWlCLENBQUNVLG9CQUFvQixDQUFDSixTQUFTSDtZQUVsRixJQUFJRCxHQUFHSCxJQUFJLEVBQUU7Z0JBQ1osTUFBTVksVUFBVUwsUUFBUU0sR0FBRyxDQUFDQyxDQUFBQSxJQUFLQSxFQUFFQyxRQUFRO2dCQUMzQyxNQUFNQyxlQUFlLE1BQU0sSUFBSSxDQUFDZCxXQUFXLENBQUNlLG1CQUFtQixDQUFDYixHQUFHRSxFQUFFLEVBQUVNO2dCQUV2RSxLQUFLLE1BQU1NLFdBQVdSLGVBQWdCO29CQUNyQ1EsUUFBUUMsTUFBTSxHQUFHSCxZQUFZLENBQUNFLFFBQVFILFFBQVEsQ0FBRSxJQUFJO2dCQUNyRDtZQUNELE9BQU87Z0JBQ04sTUFBTUssV0FBV2IsUUFBUU0sR0FBRyxDQUFDQyxDQUFBQSxJQUFLQSxFQUFFTyxVQUFVLEtBQUtqQixHQUFHRSxFQUFFLEdBQUdRLEVBQUVRLFFBQVEsR0FBSVIsRUFBRU8sVUFBVTtnQkFDckYsTUFBTUwsZUFBZSxNQUFNLElBQUksQ0FBQ2QsV0FBVyxDQUFDcUIsbUJBQW1CLENBQUNuQixHQUFHRSxFQUFFLEVBQUVjO2dCQUV2RSxLQUFLLE1BQU1GLFdBQVdSLGVBQWdCO29CQUNyQyxNQUFNYyxVQUFVTixRQUFRRyxVQUFVLEtBQUtqQixHQUFHRSxFQUFFLEdBQUdZLFFBQVFJLFFBQVEsR0FBSUosUUFBUUcsVUFBVTtvQkFDckZILFFBQVFDLE1BQU0sR0FBR0gsWUFBWSxDQUFDUSxRQUFRLElBQUk7Z0JBQzNDO1lBQ0Q7WUFFQSxPQUFPZDtRQUNSLFNBNUJRVCxvQkFBQUEsd0JBQ0FDLGNBQUFBO0lBNEJUO0FBQ0QifQ==