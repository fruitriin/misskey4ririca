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
import { Endpoint } from "../../../endpoint-base.js";
import { ChatService } from "../../../../../core/ChatService.js";
import { ChatEntityService } from "../../../../../core/entities/ChatEntityService.js";
export const meta = {
    tags: [
        'chat'
    ],
    requireCredential: true,
    prohibitMoved: true,
    kind: 'write:chat',
    limit: {
        duration: ms('1day'),
        max: 10
    },
    res: {
        type: 'object',
        optional: false,
        nullable: false,
        ref: 'ChatRoom'
    },
    errors: {}
};
export const paramDef = {
    type: 'object',
    properties: {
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
        'name'
    ]
};
export default class _class extends Endpoint {
    chatService;
    chatEntityService;
    constructor(chatService, chatEntityService){
        super(meta, paramDef, async (ps, me)=>{
            await this.chatService.checkChatAvailability(me.id, 'write');
            const room = await this.chatService.createRoom(me, {
                name: ps.name,
                description: ps.description ?? ''
            });
            return await this.chatEntityService.packRoom(room);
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

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9jaGF0L3Jvb21zL2NyZWF0ZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IG1zIGZyb20gJ21zJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHsgQXBpRXJyb3IgfSBmcm9tICdAL3NlcnZlci9hcGkvZXJyb3IuanMnO1xuaW1wb3J0IHsgQ2hhdFNlcnZpY2UgfSBmcm9tICdAL2NvcmUvQ2hhdFNlcnZpY2UuanMnO1xuaW1wb3J0IHsgQ2hhdEVudGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvZW50aXRpZXMvQ2hhdEVudGl0eVNlcnZpY2UuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0dGFnczogWydjaGF0J10sXG5cblx0cmVxdWlyZUNyZWRlbnRpYWw6IHRydWUsXG5cblx0cHJvaGliaXRNb3ZlZDogdHJ1ZSxcblxuXHRraW5kOiAnd3JpdGU6Y2hhdCcsXG5cblx0bGltaXQ6IHtcblx0XHRkdXJhdGlvbjogbXMoJzFkYXknKSxcblx0XHRtYXg6IDEwLFxuXHR9LFxuXG5cdHJlczoge1xuXHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdHJlZjogJ0NoYXRSb29tJyxcblx0fSxcblxuXHRlcnJvcnM6IHtcblx0fSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHRuYW1lOiB7IHR5cGU6ICdzdHJpbmcnLCBtYXhMZW5ndGg6IDI1NiB9LFxuXHRcdGRlc2NyaXB0aW9uOiB7IHR5cGU6ICdzdHJpbmcnLCBtYXhMZW5ndGg6IDEwMjQgfSxcblx0fSxcblx0cmVxdWlyZWQ6IFsnbmFtZSddLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdHByaXZhdGUgY2hhdFNlcnZpY2U6IENoYXRTZXJ2aWNlLFxuXHRcdHByaXZhdGUgY2hhdEVudGl0eVNlcnZpY2U6IENoYXRFbnRpdHlTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzLCBtZSkgPT4ge1xuXHRcdFx0YXdhaXQgdGhpcy5jaGF0U2VydmljZS5jaGVja0NoYXRBdmFpbGFiaWxpdHkobWUuaWQsICd3cml0ZScpO1xuXG5cdFx0XHRjb25zdCByb29tID0gYXdhaXQgdGhpcy5jaGF0U2VydmljZS5jcmVhdGVSb29tKG1lLCB7XG5cdFx0XHRcdG5hbWU6IHBzLm5hbWUsXG5cdFx0XHRcdGRlc2NyaXB0aW9uOiBwcy5kZXNjcmlwdGlvbiA/PyAnJyxcblx0XHRcdH0pO1xuXHRcdFx0cmV0dXJuIGF3YWl0IHRoaXMuY2hhdEVudGl0eVNlcnZpY2UucGFja1Jvb20ocm9vbSk7XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3RhYmxlIiwibXMiLCJFbmRwb2ludCIsIkNoYXRTZXJ2aWNlIiwiQ2hhdEVudGl0eVNlcnZpY2UiLCJtZXRhIiwidGFncyIsInJlcXVpcmVDcmVkZW50aWFsIiwicHJvaGliaXRNb3ZlZCIsImtpbmQiLCJsaW1pdCIsImR1cmF0aW9uIiwibWF4IiwicmVzIiwidHlwZSIsIm9wdGlvbmFsIiwibnVsbGFibGUiLCJyZWYiLCJlcnJvcnMiLCJwYXJhbURlZiIsInByb3BlcnRpZXMiLCJuYW1lIiwibWF4TGVuZ3RoIiwiZGVzY3JpcHRpb24iLCJyZXF1aXJlZCIsImNoYXRTZXJ2aWNlIiwiY2hhdEVudGl0eVNlcnZpY2UiLCJwcyIsIm1lIiwiY2hlY2tDaGF0QXZhaWxhYmlsaXR5IiwiaWQiLCJyb29tIiwiY3JlYXRlUm9vbSIsInBhY2tSb29tIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFpQkEsVUFBVSxRQUFRLGlCQUFpQjtBQUNwRCxPQUFPQyxRQUFRLEtBQUs7QUFDcEIsU0FBU0MsUUFBUSxRQUFRLDRCQUFnQztBQUd6RCxTQUFTQyxXQUFXLFFBQVEscUNBQXdCO0FBQ3BELFNBQVNDLGlCQUFpQixRQUFRLG9EQUF1QztBQUV6RSxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLE1BQU07UUFBQztLQUFPO0lBRWRDLG1CQUFtQjtJQUVuQkMsZUFBZTtJQUVmQyxNQUFNO0lBRU5DLE9BQU87UUFDTkMsVUFBVVYsR0FBRztRQUNiVyxLQUFLO0lBQ047SUFFQUMsS0FBSztRQUNKQyxNQUFNO1FBQ05DLFVBQVU7UUFBT0MsVUFBVTtRQUMzQkMsS0FBSztJQUNOO0lBRUFDLFFBQVEsQ0FDUjtBQUNELEVBQVc7QUFFWCxPQUFPLE1BQU1DLFdBQVc7SUFDdkJMLE1BQU07SUFDTk0sWUFBWTtRQUNYQyxNQUFNO1lBQUVQLE1BQU07WUFBVVEsV0FBVztRQUFJO1FBQ3ZDQyxhQUFhO1lBQUVULE1BQU07WUFBVVEsV0FBVztRQUFLO0lBQ2hEO0lBQ0FFLFVBQVU7UUFBQztLQUFPO0FBQ25CLEVBQVc7QUFHWCxlQUFlLHFCQUFjdEI7OztJQUM1QixZQUNDLEFBQVF1QixXQUF3QixFQUNoQyxBQUFRQyxpQkFBb0MsQ0FDM0M7UUFDRCxLQUFLLENBQUNyQixNQUFNYyxVQUFVLE9BQU9RLElBQUlDO1lBQ2hDLE1BQU0sSUFBSSxDQUFDSCxXQUFXLENBQUNJLHFCQUFxQixDQUFDRCxHQUFHRSxFQUFFLEVBQUU7WUFFcEQsTUFBTUMsT0FBTyxNQUFNLElBQUksQ0FBQ04sV0FBVyxDQUFDTyxVQUFVLENBQUNKLElBQUk7Z0JBQ2xEUCxNQUFNTSxHQUFHTixJQUFJO2dCQUNiRSxhQUFhSSxHQUFHSixXQUFXLElBQUk7WUFDaEM7WUFDQSxPQUFPLE1BQU0sSUFBSSxDQUFDRyxpQkFBaUIsQ0FBQ08sUUFBUSxDQUFDRjtRQUM5QyxTQVhRTixjQUFBQSxrQkFDQUMsb0JBQUFBO0lBV1Q7QUFDRCJ9