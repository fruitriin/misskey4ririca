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
import ms from "ms";
import { Endpoint } from "../../../../endpoint-base.js";
import { ApiError } from "../../../../error.js";
import { ChatService } from "../../../../../../core/ChatService.js";
import { ChatEntityService } from "../../../../../../core/entities/ChatEntityService.js";
export const meta = {
    tags: [
        'chat'
    ],
    requireCredential: true,
    prohibitMoved: true,
    kind: 'write:chat',
    limit: {
        duration: ms('1day'),
        max: 50
    },
    res: {
        type: 'object',
        optional: false,
        nullable: false,
        ref: 'ChatRoomInvitation'
    },
    errors: {
        noSuchRoom: {
            message: 'No such room.',
            code: 'NO_SUCH_ROOM',
            id: '916f9507-49ba-4e90-b57f-1fd4deaa47a5'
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
        userId: {
            type: 'string',
            format: 'misskey:id'
        }
    },
    required: [
        'roomId',
        'userId'
    ]
};
export default class _class extends Endpoint {
    chatService;
    chatEntityService;
    constructor(chatService, chatEntityService){
        super(meta, paramDef, async (ps, me)=>{
            await this.chatService.checkChatAvailability(me.id, 'write');
            const room = await this.chatService.findMyRoomById(me.id, ps.roomId);
            if (room == null) {
                throw new ApiError(meta.errors.noSuchRoom);
            }
            const invitation = await this.chatService.createRoomInvitation(me.id, room.id, ps.userId);
            return await this.chatEntityService.packRoomInvitation(invitation, me);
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

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9jaGF0L3Jvb21zL2ludml0YXRpb25zL2NyZWF0ZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IG1zIGZyb20gJ21zJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHsgQXBpRXJyb3IgfSBmcm9tICdAL3NlcnZlci9hcGkvZXJyb3IuanMnO1xuaW1wb3J0IHsgQ2hhdFNlcnZpY2UgfSBmcm9tICdAL2NvcmUvQ2hhdFNlcnZpY2UuanMnO1xuaW1wb3J0IHsgQ2hhdEVudGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvZW50aXRpZXMvQ2hhdEVudGl0eVNlcnZpY2UuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0dGFnczogWydjaGF0J10sXG5cblx0cmVxdWlyZUNyZWRlbnRpYWw6IHRydWUsXG5cblx0cHJvaGliaXRNb3ZlZDogdHJ1ZSxcblxuXHRraW5kOiAnd3JpdGU6Y2hhdCcsXG5cblx0bGltaXQ6IHtcblx0XHRkdXJhdGlvbjogbXMoJzFkYXknKSxcblx0XHRtYXg6IDUwLFxuXHR9LFxuXG5cdHJlczoge1xuXHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdHJlZjogJ0NoYXRSb29tSW52aXRhdGlvbicsXG5cdH0sXG5cblx0ZXJyb3JzOiB7XG5cdFx0bm9TdWNoUm9vbToge1xuXHRcdFx0bWVzc2FnZTogJ05vIHN1Y2ggcm9vbS4nLFxuXHRcdFx0Y29kZTogJ05PX1NVQ0hfUk9PTScsXG5cdFx0XHRpZDogJzkxNmY5NTA3LTQ5YmEtNGU5MC1iNTdmLTFmZDRkZWFhNDdhNScsXG5cdFx0fSxcblx0fSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHRyb29tSWQ6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnIH0sXG5cdFx0dXNlcklkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJyB9LFxuXHR9LFxuXHRyZXF1aXJlZDogWydyb29tSWQnLCAndXNlcklkJ10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0cHJpdmF0ZSBjaGF0U2VydmljZTogQ2hhdFNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBjaGF0RW50aXR5U2VydmljZTogQ2hhdEVudGl0eVNlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHRhd2FpdCB0aGlzLmNoYXRTZXJ2aWNlLmNoZWNrQ2hhdEF2YWlsYWJpbGl0eShtZS5pZCwgJ3dyaXRlJyk7XG5cblx0XHRcdGNvbnN0IHJvb20gPSBhd2FpdCB0aGlzLmNoYXRTZXJ2aWNlLmZpbmRNeVJvb21CeUlkKG1lLmlkLCBwcy5yb29tSWQpO1xuXHRcdFx0aWYgKHJvb20gPT0gbnVsbCkge1xuXHRcdFx0XHR0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMubm9TdWNoUm9vbSk7XG5cdFx0XHR9XG5cdFx0XHRjb25zdCBpbnZpdGF0aW9uID0gYXdhaXQgdGhpcy5jaGF0U2VydmljZS5jcmVhdGVSb29tSW52aXRhdGlvbihtZS5pZCwgcm9vbS5pZCwgcHMudXNlcklkKTtcblx0XHRcdHJldHVybiBhd2FpdCB0aGlzLmNoYXRFbnRpdHlTZXJ2aWNlLnBhY2tSb29tSW52aXRhdGlvbihpbnZpdGF0aW9uLCBtZSk7XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3RhYmxlIiwibXMiLCJFbmRwb2ludCIsIkFwaUVycm9yIiwiQ2hhdFNlcnZpY2UiLCJDaGF0RW50aXR5U2VydmljZSIsIm1ldGEiLCJ0YWdzIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJwcm9oaWJpdE1vdmVkIiwia2luZCIsImxpbWl0IiwiZHVyYXRpb24iLCJtYXgiLCJyZXMiLCJ0eXBlIiwib3B0aW9uYWwiLCJudWxsYWJsZSIsInJlZiIsImVycm9ycyIsIm5vU3VjaFJvb20iLCJtZXNzYWdlIiwiY29kZSIsImlkIiwicGFyYW1EZWYiLCJwcm9wZXJ0aWVzIiwicm9vbUlkIiwiZm9ybWF0IiwidXNlcklkIiwicmVxdWlyZWQiLCJjaGF0U2VydmljZSIsImNoYXRFbnRpdHlTZXJ2aWNlIiwicHMiLCJtZSIsImNoZWNrQ2hhdEF2YWlsYWJpbGl0eSIsInJvb20iLCJmaW5kTXlSb29tQnlJZCIsImludml0YXRpb24iLCJjcmVhdGVSb29tSW52aXRhdGlvbiIsInBhY2tSb29tSW52aXRhdGlvbiJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBaUJBLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsT0FBT0MsUUFBUSxLQUFLO0FBQ3BCLFNBQVNDLFFBQVEsUUFBUSwrQkFBZ0M7QUFFekQsU0FBU0MsUUFBUSxRQUFRLHVCQUF3QjtBQUNqRCxTQUFTQyxXQUFXLFFBQVEsd0NBQXdCO0FBQ3BELFNBQVNDLGlCQUFpQixRQUFRLHVEQUF1QztBQUV6RSxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLE1BQU07UUFBQztLQUFPO0lBRWRDLG1CQUFtQjtJQUVuQkMsZUFBZTtJQUVmQyxNQUFNO0lBRU5DLE9BQU87UUFDTkMsVUFBVVgsR0FBRztRQUNiWSxLQUFLO0lBQ047SUFFQUMsS0FBSztRQUNKQyxNQUFNO1FBQ05DLFVBQVU7UUFBT0MsVUFBVTtRQUMzQkMsS0FBSztJQUNOO0lBRUFDLFFBQVE7UUFDUEMsWUFBWTtZQUNYQyxTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtRQUNMO0lBQ0Q7QUFDRCxFQUFXO0FBRVgsT0FBTyxNQUFNQyxXQUFXO0lBQ3ZCVCxNQUFNO0lBQ05VLFlBQVk7UUFDWEMsUUFBUTtZQUFFWCxNQUFNO1lBQVVZLFFBQVE7UUFBYTtRQUMvQ0MsUUFBUTtZQUFFYixNQUFNO1lBQVVZLFFBQVE7UUFBYTtJQUNoRDtJQUNBRSxVQUFVO1FBQUM7UUFBVTtLQUFTO0FBQy9CLEVBQVc7QUFHWCxlQUFlLHFCQUFjM0I7OztJQUM1QixZQUNDLEFBQVE0QixXQUF3QixFQUNoQyxBQUFRQyxpQkFBb0MsQ0FDM0M7UUFDRCxLQUFLLENBQUN6QixNQUFNa0IsVUFBVSxPQUFPUSxJQUFJQztZQUNoQyxNQUFNLElBQUksQ0FBQ0gsV0FBVyxDQUFDSSxxQkFBcUIsQ0FBQ0QsR0FBR1YsRUFBRSxFQUFFO1lBRXBELE1BQU1ZLE9BQU8sTUFBTSxJQUFJLENBQUNMLFdBQVcsQ0FBQ00sY0FBYyxDQUFDSCxHQUFHVixFQUFFLEVBQUVTLEdBQUdOLE1BQU07WUFDbkUsSUFBSVMsUUFBUSxNQUFNO2dCQUNqQixNQUFNLElBQUloQyxTQUFTRyxLQUFLYSxNQUFNLENBQUNDLFVBQVU7WUFDMUM7WUFDQSxNQUFNaUIsYUFBYSxNQUFNLElBQUksQ0FBQ1AsV0FBVyxDQUFDUSxvQkFBb0IsQ0FBQ0wsR0FBR1YsRUFBRSxFQUFFWSxLQUFLWixFQUFFLEVBQUVTLEdBQUdKLE1BQU07WUFDeEYsT0FBTyxNQUFNLElBQUksQ0FBQ0csaUJBQWlCLENBQUNRLGtCQUFrQixDQUFDRixZQUFZSjtRQUNwRSxTQVpRSCxjQUFBQSxrQkFDQUMsb0JBQUFBO0lBWVQ7QUFDRCJ9