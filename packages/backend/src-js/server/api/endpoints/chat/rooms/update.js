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
    kind: 'write:chat',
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
            id: 'fcdb0f92-bda6-47f9-bd05-343e0e020932'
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
        name: {
            type: 'string',
            maxLength: 256
        },
        description: {
            type: 'string',
            maxLength: 1024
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
            await this.chatService.checkChatAvailability(me.id, 'write');
            const room = await this.chatService.findMyRoomById(me.id, ps.roomId);
            if (room == null) {
                throw new ApiError(meta.errors.noSuchRoom);
            }
            const updated = await this.chatService.updateRoom(room, {
                name: ps.name,
                description: ps.description
            });
            return this.chatEntityService.packRoom(updated, me);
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

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9jaGF0L3Jvb21zL3VwZGF0ZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgeyBDaGF0U2VydmljZSB9IGZyb20gJ0AvY29yZS9DaGF0U2VydmljZS5qcyc7XG5pbXBvcnQgeyBBcGlFcnJvciB9IGZyb20gJ0Avc2VydmVyL2FwaS9lcnJvci5qcyc7XG5pbXBvcnQgeyBDaGF0RW50aXR5U2VydmljZSB9IGZyb20gJ0AvY29yZS9lbnRpdGllcy9DaGF0RW50aXR5U2VydmljZS5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ2NoYXQnXSxcblxuXHRyZXF1aXJlQ3JlZGVudGlhbDogdHJ1ZSxcblxuXHRraW5kOiAnd3JpdGU6Y2hhdCcsXG5cblx0cmVzOiB7XG5cdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0cmVmOiAnQ2hhdFJvb20nLFxuXHR9LFxuXG5cdGVycm9yczoge1xuXHRcdG5vU3VjaFJvb206IHtcblx0XHRcdG1lc3NhZ2U6ICdObyBzdWNoIHJvb20uJyxcblx0XHRcdGNvZGU6ICdOT19TVUNIX1JPT00nLFxuXHRcdFx0aWQ6ICdmY2RiMGY5Mi1iZGE2LTQ3ZjktYmQwNS0zNDNlMGUwMjA5MzInLFxuXHRcdH0sXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0cm9vbUlkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJyB9LFxuXHRcdG5hbWU6IHsgdHlwZTogJ3N0cmluZycsIG1heExlbmd0aDogMjU2IH0sXG5cdFx0ZGVzY3JpcHRpb246IHsgdHlwZTogJ3N0cmluZycsIG1heExlbmd0aDogMTAyNCB9LFxuXHR9LFxuXHRyZXF1aXJlZDogWydyb29tSWQnXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRwcml2YXRlIGNoYXRTZXJ2aWNlOiBDaGF0U2VydmljZSxcblx0XHRwcml2YXRlIGNoYXRFbnRpdHlTZXJ2aWNlOiBDaGF0RW50aXR5U2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdGF3YWl0IHRoaXMuY2hhdFNlcnZpY2UuY2hlY2tDaGF0QXZhaWxhYmlsaXR5KG1lLmlkLCAnd3JpdGUnKTtcblxuXHRcdFx0Y29uc3Qgcm9vbSA9IGF3YWl0IHRoaXMuY2hhdFNlcnZpY2UuZmluZE15Um9vbUJ5SWQobWUuaWQsIHBzLnJvb21JZCk7XG5cdFx0XHRpZiAocm9vbSA9PSBudWxsKSB7XG5cdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5ub1N1Y2hSb29tKTtcblx0XHRcdH1cblxuXHRcdFx0Y29uc3QgdXBkYXRlZCA9IGF3YWl0IHRoaXMuY2hhdFNlcnZpY2UudXBkYXRlUm9vbShyb29tLCB7XG5cdFx0XHRcdG5hbWU6IHBzLm5hbWUsXG5cdFx0XHRcdGRlc2NyaXB0aW9uOiBwcy5kZXNjcmlwdGlvbixcblx0XHRcdH0pO1xuXG5cdFx0XHRyZXR1cm4gdGhpcy5jaGF0RW50aXR5U2VydmljZS5wYWNrUm9vbSh1cGRhdGVkLCBtZSk7XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3RhYmxlIiwiRW5kcG9pbnQiLCJDaGF0U2VydmljZSIsIkFwaUVycm9yIiwiQ2hhdEVudGl0eVNlcnZpY2UiLCJtZXRhIiwidGFncyIsInJlcXVpcmVDcmVkZW50aWFsIiwia2luZCIsInJlcyIsInR5cGUiLCJvcHRpb25hbCIsIm51bGxhYmxlIiwicmVmIiwiZXJyb3JzIiwibm9TdWNoUm9vbSIsIm1lc3NhZ2UiLCJjb2RlIiwiaWQiLCJwYXJhbURlZiIsInByb3BlcnRpZXMiLCJyb29tSWQiLCJmb3JtYXQiLCJuYW1lIiwibWF4TGVuZ3RoIiwiZGVzY3JpcHRpb24iLCJyZXF1aXJlZCIsImNoYXRTZXJ2aWNlIiwiY2hhdEVudGl0eVNlcnZpY2UiLCJwcyIsIm1lIiwiY2hlY2tDaGF0QXZhaWxhYmlsaXR5Iiwicm9vbSIsImZpbmRNeVJvb21CeUlkIiwidXBkYXRlZCIsInVwZGF0ZVJvb20iLCJwYWNrUm9vbSJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBaUJBLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsU0FBU0MsUUFBUSxRQUFRLDRCQUFnQztBQUV6RCxTQUFTQyxXQUFXLFFBQVEscUNBQXdCO0FBQ3BELFNBQVNDLFFBQVEsUUFBUSxvQkFBd0I7QUFDakQsU0FBU0MsaUJBQWlCLFFBQVEsb0RBQXVDO0FBRXpFLE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsTUFBTTtRQUFDO0tBQU87SUFFZEMsbUJBQW1CO0lBRW5CQyxNQUFNO0lBRU5DLEtBQUs7UUFDSkMsTUFBTTtRQUNOQyxVQUFVO1FBQU9DLFVBQVU7UUFDM0JDLEtBQUs7SUFDTjtJQUVBQyxRQUFRO1FBQ1BDLFlBQVk7WUFDWEMsU0FBUztZQUNUQyxNQUFNO1lBQ05DLElBQUk7UUFDTDtJQUNEO0FBQ0QsRUFBVztBQUVYLE9BQU8sTUFBTUMsV0FBVztJQUN2QlQsTUFBTTtJQUNOVSxZQUFZO1FBQ1hDLFFBQVE7WUFBRVgsTUFBTTtZQUFVWSxRQUFRO1FBQWE7UUFDL0NDLE1BQU07WUFBRWIsTUFBTTtZQUFVYyxXQUFXO1FBQUk7UUFDdkNDLGFBQWE7WUFBRWYsTUFBTTtZQUFVYyxXQUFXO1FBQUs7SUFDaEQ7SUFDQUUsVUFBVTtRQUFDO0tBQVM7QUFDckIsRUFBVztBQUdYLGVBQWUscUJBQWN6Qjs7O0lBQzVCLFlBQ0MsQUFBUTBCLFdBQXdCLEVBQ2hDLEFBQVFDLGlCQUFvQyxDQUMzQztRQUNELEtBQUssQ0FBQ3ZCLE1BQU1jLFVBQVUsT0FBT1UsSUFBSUM7WUFDaEMsTUFBTSxJQUFJLENBQUNILFdBQVcsQ0FBQ0kscUJBQXFCLENBQUNELEdBQUdaLEVBQUUsRUFBRTtZQUVwRCxNQUFNYyxPQUFPLE1BQU0sSUFBSSxDQUFDTCxXQUFXLENBQUNNLGNBQWMsQ0FBQ0gsR0FBR1osRUFBRSxFQUFFVyxHQUFHUixNQUFNO1lBQ25FLElBQUlXLFFBQVEsTUFBTTtnQkFDakIsTUFBTSxJQUFJN0IsU0FBU0UsS0FBS1MsTUFBTSxDQUFDQyxVQUFVO1lBQzFDO1lBRUEsTUFBTW1CLFVBQVUsTUFBTSxJQUFJLENBQUNQLFdBQVcsQ0FBQ1EsVUFBVSxDQUFDSCxNQUFNO2dCQUN2RFQsTUFBTU0sR0FBR04sSUFBSTtnQkFDYkUsYUFBYUksR0FBR0osV0FBVztZQUM1QjtZQUVBLE9BQU8sSUFBSSxDQUFDRyxpQkFBaUIsQ0FBQ1EsUUFBUSxDQUFDRixTQUFTSjtRQUNqRCxTQWpCUUgsY0FBQUEsa0JBQ0FDLG9CQUFBQTtJQWlCVDtBQUNEIn0=