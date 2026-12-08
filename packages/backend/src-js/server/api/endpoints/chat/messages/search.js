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
    errors: {
        noSuchRoom: {
            message: 'No such room.',
            code: 'NO_SUCH_ROOM',
            id: '460b3669-81b0-4dc9-a997-44442141bf83'
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        query: {
            type: 'string',
            minLength: 1,
            maxLength: 256
        },
        limit: {
            type: 'integer',
            minimum: 1,
            maximum: 100,
            default: 10
        },
        userId: {
            type: 'string',
            format: 'misskey:id',
            nullable: true
        },
        roomId: {
            type: 'string',
            format: 'misskey:id',
            nullable: true
        }
    },
    required: [
        'query'
    ]
};
export default class _class extends Endpoint {
    chatEntityService;
    chatService;
    constructor(chatEntityService, chatService){
        super(meta, paramDef, async (ps, me)=>{
            await this.chatService.checkChatAvailability(me.id, 'read');
            if (ps.roomId != null) {
                const room = await this.chatService.findRoomById(ps.roomId);
                if (room == null) {
                    throw new ApiError(meta.errors.noSuchRoom);
                }
                if (!await this.chatService.isRoomMember(room, me.id)) {
                    throw new ApiError(meta.errors.noSuchRoom);
                }
            }
            const messages = await this.chatService.searchMessages(me.id, ps.query, ps.limit, {
                userId: ps.userId,
                roomId: ps.roomId
            });
            return await this.chatEntityService.packMessagesDetailed(messages, me);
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

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9jaGF0L21lc3NhZ2VzL3NlYXJjaC50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgeyBDaGF0U2VydmljZSB9IGZyb20gJ0AvY29yZS9DaGF0U2VydmljZS5qcyc7XG5pbXBvcnQgeyBDaGF0RW50aXR5U2VydmljZSB9IGZyb20gJ0AvY29yZS9lbnRpdGllcy9DaGF0RW50aXR5U2VydmljZS5qcyc7XG5pbXBvcnQgeyBBcGlFcnJvciB9IGZyb20gJ0Avc2VydmVyL2FwaS9lcnJvci5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ2NoYXQnXSxcblxuXHRyZXF1aXJlQ3JlZGVudGlhbDogdHJ1ZSxcblxuXHRraW5kOiAncmVhZDpjaGF0JyxcblxuXHRyZXM6IHtcblx0XHR0eXBlOiAnYXJyYXknLFxuXHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdGl0ZW1zOiB7XG5cdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0cmVmOiAnQ2hhdE1lc3NhZ2UnLFxuXHRcdH0sXG5cdH0sXG5cblx0ZXJyb3JzOiB7XG5cdFx0bm9TdWNoUm9vbToge1xuXHRcdFx0bWVzc2FnZTogJ05vIHN1Y2ggcm9vbS4nLFxuXHRcdFx0Y29kZTogJ05PX1NVQ0hfUk9PTScsXG5cdFx0XHRpZDogJzQ2MGIzNjY5LTgxYjAtNGRjOS1hOTk3LTQ0NDQyMTQxYmY4MycsXG5cdFx0fSxcblx0fSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHRxdWVyeTogeyB0eXBlOiAnc3RyaW5nJywgbWluTGVuZ3RoOiAxLCBtYXhMZW5ndGg6IDI1NiB9LFxuXHRcdGxpbWl0OiB7IHR5cGU6ICdpbnRlZ2VyJywgbWluaW11bTogMSwgbWF4aW11bTogMTAwLCBkZWZhdWx0OiAxMCB9LFxuXHRcdHVzZXJJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcsIG51bGxhYmxlOiB0cnVlIH0sXG5cdFx0cm9vbUlkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJywgbnVsbGFibGU6IHRydWUgfSxcblx0fSxcblx0cmVxdWlyZWQ6IFsncXVlcnknXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRwcml2YXRlIGNoYXRFbnRpdHlTZXJ2aWNlOiBDaGF0RW50aXR5U2VydmljZSxcblx0XHRwcml2YXRlIGNoYXRTZXJ2aWNlOiBDaGF0U2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdGF3YWl0IHRoaXMuY2hhdFNlcnZpY2UuY2hlY2tDaGF0QXZhaWxhYmlsaXR5KG1lLmlkLCAncmVhZCcpO1xuXG5cdFx0XHRpZiAocHMucm9vbUlkICE9IG51bGwpIHtcblx0XHRcdFx0Y29uc3Qgcm9vbSA9IGF3YWl0IHRoaXMuY2hhdFNlcnZpY2UuZmluZFJvb21CeUlkKHBzLnJvb21JZCk7XG5cdFx0XHRcdGlmIChyb29tID09IG51bGwpIHtcblx0XHRcdFx0XHR0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMubm9TdWNoUm9vbSk7XG5cdFx0XHRcdH1cblxuXHRcdFx0XHRpZiAoIShhd2FpdCB0aGlzLmNoYXRTZXJ2aWNlLmlzUm9vbU1lbWJlcihyb29tLCBtZS5pZCkpKSB7XG5cdFx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLm5vU3VjaFJvb20pO1xuXHRcdFx0XHR9XG5cdFx0XHR9XG5cblx0XHRcdGNvbnN0IG1lc3NhZ2VzID0gYXdhaXQgdGhpcy5jaGF0U2VydmljZS5zZWFyY2hNZXNzYWdlcyhtZS5pZCwgcHMucXVlcnksIHBzLmxpbWl0LCB7XG5cdFx0XHRcdHVzZXJJZDogcHMudXNlcklkLFxuXHRcdFx0XHRyb29tSWQ6IHBzLnJvb21JZCxcblx0XHRcdH0pO1xuXG5cdFx0XHRyZXR1cm4gYXdhaXQgdGhpcy5jaGF0RW50aXR5U2VydmljZS5wYWNrTWVzc2FnZXNEZXRhaWxlZChtZXNzYWdlcywgbWUpO1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0YWJsZSIsIkVuZHBvaW50IiwiQ2hhdFNlcnZpY2UiLCJDaGF0RW50aXR5U2VydmljZSIsIkFwaUVycm9yIiwibWV0YSIsInRhZ3MiLCJyZXF1aXJlQ3JlZGVudGlhbCIsImtpbmQiLCJyZXMiLCJ0eXBlIiwib3B0aW9uYWwiLCJudWxsYWJsZSIsIml0ZW1zIiwicmVmIiwiZXJyb3JzIiwibm9TdWNoUm9vbSIsIm1lc3NhZ2UiLCJjb2RlIiwiaWQiLCJwYXJhbURlZiIsInByb3BlcnRpZXMiLCJxdWVyeSIsIm1pbkxlbmd0aCIsIm1heExlbmd0aCIsImxpbWl0IiwibWluaW11bSIsIm1heGltdW0iLCJkZWZhdWx0IiwidXNlcklkIiwiZm9ybWF0Iiwicm9vbUlkIiwicmVxdWlyZWQiLCJjaGF0RW50aXR5U2VydmljZSIsImNoYXRTZXJ2aWNlIiwicHMiLCJtZSIsImNoZWNrQ2hhdEF2YWlsYWJpbGl0eSIsInJvb20iLCJmaW5kUm9vbUJ5SWQiLCJpc1Jvb21NZW1iZXIiLCJtZXNzYWdlcyIsInNlYXJjaE1lc3NhZ2VzIiwicGFja01lc3NhZ2VzRGV0YWlsZWQiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQWlCQSxVQUFVLFFBQVEsaUJBQWlCO0FBQ3BELFNBQVNDLFFBQVEsUUFBUSw0QkFBZ0M7QUFFekQsU0FBU0MsV0FBVyxRQUFRLHFDQUF3QjtBQUNwRCxTQUFTQyxpQkFBaUIsUUFBUSxvREFBdUM7QUFDekUsU0FBU0MsUUFBUSxRQUFRLG9CQUF3QjtBQUVqRCxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLE1BQU07UUFBQztLQUFPO0lBRWRDLG1CQUFtQjtJQUVuQkMsTUFBTTtJQUVOQyxLQUFLO1FBQ0pDLE1BQU07UUFDTkMsVUFBVTtRQUFPQyxVQUFVO1FBQzNCQyxPQUFPO1lBQ05ILE1BQU07WUFDTkMsVUFBVTtZQUFPQyxVQUFVO1lBQzNCRSxLQUFLO1FBQ047SUFDRDtJQUVBQyxRQUFRO1FBQ1BDLFlBQVk7WUFDWEMsU0FBUztZQUNUQyxNQUFNO1lBQ05DLElBQUk7UUFDTDtJQUNEO0FBQ0QsRUFBVztBQUVYLE9BQU8sTUFBTUMsV0FBVztJQUN2QlYsTUFBTTtJQUNOVyxZQUFZO1FBQ1hDLE9BQU87WUFBRVosTUFBTTtZQUFVYSxXQUFXO1lBQUdDLFdBQVc7UUFBSTtRQUN0REMsT0FBTztZQUFFZixNQUFNO1lBQVdnQixTQUFTO1lBQUdDLFNBQVM7WUFBS0MsU0FBUztRQUFHO1FBQ2hFQyxRQUFRO1lBQUVuQixNQUFNO1lBQVVvQixRQUFRO1lBQWNsQixVQUFVO1FBQUs7UUFDL0RtQixRQUFRO1lBQUVyQixNQUFNO1lBQVVvQixRQUFRO1lBQWNsQixVQUFVO1FBQUs7SUFDaEU7SUFDQW9CLFVBQVU7UUFBQztLQUFRO0FBQ3BCLEVBQVc7QUFHWCxlQUFlLHFCQUFjL0I7OztJQUM1QixZQUNDLEFBQVFnQyxpQkFBb0MsRUFDNUMsQUFBUUMsV0FBd0IsQ0FDL0I7UUFDRCxLQUFLLENBQUM3QixNQUFNZSxVQUFVLE9BQU9lLElBQUlDO1lBQ2hDLE1BQU0sSUFBSSxDQUFDRixXQUFXLENBQUNHLHFCQUFxQixDQUFDRCxHQUFHakIsRUFBRSxFQUFFO1lBRXBELElBQUlnQixHQUFHSixNQUFNLElBQUksTUFBTTtnQkFDdEIsTUFBTU8sT0FBTyxNQUFNLElBQUksQ0FBQ0osV0FBVyxDQUFDSyxZQUFZLENBQUNKLEdBQUdKLE1BQU07Z0JBQzFELElBQUlPLFFBQVEsTUFBTTtvQkFDakIsTUFBTSxJQUFJbEMsU0FBU0MsS0FBS1UsTUFBTSxDQUFDQyxVQUFVO2dCQUMxQztnQkFFQSxJQUFJLENBQUUsTUFBTSxJQUFJLENBQUNrQixXQUFXLENBQUNNLFlBQVksQ0FBQ0YsTUFBTUYsR0FBR2pCLEVBQUUsR0FBSTtvQkFDeEQsTUFBTSxJQUFJZixTQUFTQyxLQUFLVSxNQUFNLENBQUNDLFVBQVU7Z0JBQzFDO1lBQ0Q7WUFFQSxNQUFNeUIsV0FBVyxNQUFNLElBQUksQ0FBQ1AsV0FBVyxDQUFDUSxjQUFjLENBQUNOLEdBQUdqQixFQUFFLEVBQUVnQixHQUFHYixLQUFLLEVBQUVhLEdBQUdWLEtBQUssRUFBRTtnQkFDakZJLFFBQVFNLEdBQUdOLE1BQU07Z0JBQ2pCRSxRQUFRSSxHQUFHSixNQUFNO1lBQ2xCO1lBRUEsT0FBTyxNQUFNLElBQUksQ0FBQ0UsaUJBQWlCLENBQUNVLG9CQUFvQixDQUFDRixVQUFVTDtRQUNwRSxTQXZCUUgsb0JBQUFBLHdCQUNBQyxjQUFBQTtJQXVCVDtBQUNEIn0=