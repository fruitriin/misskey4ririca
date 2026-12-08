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
import { IdService } from "../../../../../core/IdService.js";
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
            ref: 'ChatMessageLiteForRoom'
        }
    },
    errors: {
        noSuchRoom: {
            message: 'No such room.',
            code: 'NO_SUCH_ROOM',
            id: 'c4d9f88c-9270-4632-b032-6ed8cee36f7f'
        }
    }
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
        sinceId: {
            type: 'string',
            format: 'misskey:id'
        },
        untilId: {
            type: 'string',
            format: 'misskey:id'
        },
        sinceDate: {
            type: 'integer'
        },
        untilDate: {
            type: 'integer'
        },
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
    chatEntityService;
    chatService;
    idService;
    constructor(chatEntityService, chatService, idService){
        super(meta, paramDef, async (ps, me)=>{
            const untilId = ps.untilId ?? (ps.untilDate ? this.idService.gen(ps.untilDate) : null);
            const sinceId = ps.sinceId ?? (ps.sinceDate ? this.idService.gen(ps.sinceDate) : null);
            await this.chatService.checkChatAvailability(me.id, 'read');
            const room = await this.chatService.findRoomById(ps.roomId);
            if (room == null) {
                throw new ApiError(meta.errors.noSuchRoom);
            }
            if (!await this.chatService.hasPermissionToViewRoomTimeline(me.id, room)) {
                throw new ApiError(meta.errors.noSuchRoom);
            }
            const messages = await this.chatService.roomTimeline(room.id, ps.limit, sinceId, untilId);
            this.chatService.readRoomChatMessage(me.id, room.id);
            return await this.chatEntityService.packMessagesLiteForRoom(messages);
        }), this.chatEntityService = chatEntityService, this.chatService = chatService, this.idService = idService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof ChatEntityService === "undefined" ? Object : ChatEntityService,
        typeof ChatService === "undefined" ? Object : ChatService,
        typeof IdService === "undefined" ? Object : IdService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9jaGF0L21lc3NhZ2VzL3Jvb20tdGltZWxpbmUudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHsgQ2hhdFNlcnZpY2UgfSBmcm9tICdAL2NvcmUvQ2hhdFNlcnZpY2UuanMnO1xuaW1wb3J0IHsgQ2hhdEVudGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvZW50aXRpZXMvQ2hhdEVudGl0eVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgQXBpRXJyb3IgfSBmcm9tICdAL3NlcnZlci9hcGkvZXJyb3IuanMnO1xuaW1wb3J0IHsgSWRTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0lkU2VydmljZS5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ2NoYXQnXSxcblxuXHRyZXF1aXJlQ3JlZGVudGlhbDogdHJ1ZSxcblxuXHRraW5kOiAncmVhZDpjaGF0JyxcblxuXHRyZXM6IHtcblx0XHR0eXBlOiAnYXJyYXknLFxuXHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdGl0ZW1zOiB7XG5cdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0cmVmOiAnQ2hhdE1lc3NhZ2VMaXRlRm9yUm9vbScsXG5cdFx0fSxcblx0fSxcblxuXHRlcnJvcnM6IHtcblx0XHRub1N1Y2hSb29tOiB7XG5cdFx0XHRtZXNzYWdlOiAnTm8gc3VjaCByb29tLicsXG5cdFx0XHRjb2RlOiAnTk9fU1VDSF9ST09NJyxcblx0XHRcdGlkOiAnYzRkOWY4OGMtOTI3MC00NjMyLWIwMzItNmVkOGNlZTM2ZjdmJyxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdGxpbWl0OiB7IHR5cGU6ICdpbnRlZ2VyJywgbWluaW11bTogMSwgbWF4aW11bTogMTAwLCBkZWZhdWx0OiAxMCB9LFxuXHRcdHNpbmNlSWQ6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnIH0sXG5cdFx0dW50aWxJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcgfSxcblx0XHRzaW5jZURhdGU6IHsgdHlwZTogJ2ludGVnZXInIH0sXG5cdFx0dW50aWxEYXRlOiB7IHR5cGU6ICdpbnRlZ2VyJyB9LFxuXHRcdHJvb21JZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcgfSxcblx0fSxcblx0cmVxdWlyZWQ6IFsncm9vbUlkJ10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0cHJpdmF0ZSBjaGF0RW50aXR5U2VydmljZTogQ2hhdEVudGl0eVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBjaGF0U2VydmljZTogQ2hhdFNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBpZFNlcnZpY2U6IElkU2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdGNvbnN0IHVudGlsSWQgPSBwcy51bnRpbElkID8/IChwcy51bnRpbERhdGUgPyB0aGlzLmlkU2VydmljZS5nZW4ocHMudW50aWxEYXRlISkgOiBudWxsKTtcblx0XHRcdGNvbnN0IHNpbmNlSWQgPSBwcy5zaW5jZUlkID8/IChwcy5zaW5jZURhdGUgPyB0aGlzLmlkU2VydmljZS5nZW4ocHMuc2luY2VEYXRlISkgOiBudWxsKTtcblxuXHRcdFx0YXdhaXQgdGhpcy5jaGF0U2VydmljZS5jaGVja0NoYXRBdmFpbGFiaWxpdHkobWUuaWQsICdyZWFkJyk7XG5cblx0XHRcdGNvbnN0IHJvb20gPSBhd2FpdCB0aGlzLmNoYXRTZXJ2aWNlLmZpbmRSb29tQnlJZChwcy5yb29tSWQpO1xuXHRcdFx0aWYgKHJvb20gPT0gbnVsbCkge1xuXHRcdFx0XHR0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMubm9TdWNoUm9vbSk7XG5cdFx0XHR9XG5cblx0XHRcdGlmICghYXdhaXQgdGhpcy5jaGF0U2VydmljZS5oYXNQZXJtaXNzaW9uVG9WaWV3Um9vbVRpbWVsaW5lKG1lLmlkLCByb29tKSkge1xuXHRcdFx0XHR0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMubm9TdWNoUm9vbSk7XG5cdFx0XHR9XG5cblx0XHRcdGNvbnN0IG1lc3NhZ2VzID0gYXdhaXQgdGhpcy5jaGF0U2VydmljZS5yb29tVGltZWxpbmUocm9vbS5pZCwgcHMubGltaXQsIHNpbmNlSWQsIHVudGlsSWQpO1xuXG5cdFx0XHR0aGlzLmNoYXRTZXJ2aWNlLnJlYWRSb29tQ2hhdE1lc3NhZ2UobWUuaWQsIHJvb20uaWQpO1xuXG5cdFx0XHRyZXR1cm4gYXdhaXQgdGhpcy5jaGF0RW50aXR5U2VydmljZS5wYWNrTWVzc2FnZXNMaXRlRm9yUm9vbShtZXNzYWdlcyk7XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3RhYmxlIiwiRW5kcG9pbnQiLCJDaGF0U2VydmljZSIsIkNoYXRFbnRpdHlTZXJ2aWNlIiwiQXBpRXJyb3IiLCJJZFNlcnZpY2UiLCJtZXRhIiwidGFncyIsInJlcXVpcmVDcmVkZW50aWFsIiwia2luZCIsInJlcyIsInR5cGUiLCJvcHRpb25hbCIsIm51bGxhYmxlIiwiaXRlbXMiLCJyZWYiLCJlcnJvcnMiLCJub1N1Y2hSb29tIiwibWVzc2FnZSIsImNvZGUiLCJpZCIsInBhcmFtRGVmIiwicHJvcGVydGllcyIsImxpbWl0IiwibWluaW11bSIsIm1heGltdW0iLCJkZWZhdWx0Iiwic2luY2VJZCIsImZvcm1hdCIsInVudGlsSWQiLCJzaW5jZURhdGUiLCJ1bnRpbERhdGUiLCJyb29tSWQiLCJyZXF1aXJlZCIsImNoYXRFbnRpdHlTZXJ2aWNlIiwiY2hhdFNlcnZpY2UiLCJpZFNlcnZpY2UiLCJwcyIsIm1lIiwiZ2VuIiwiY2hlY2tDaGF0QXZhaWxhYmlsaXR5Iiwicm9vbSIsImZpbmRSb29tQnlJZCIsImhhc1Blcm1pc3Npb25Ub1ZpZXdSb29tVGltZWxpbmUiLCJtZXNzYWdlcyIsInJvb21UaW1lbGluZSIsInJlYWRSb29tQ2hhdE1lc3NhZ2UiLCJwYWNrTWVzc2FnZXNMaXRlRm9yUm9vbSJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBaUJBLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsU0FBU0MsUUFBUSxRQUFRLDRCQUFnQztBQUV6RCxTQUFTQyxXQUFXLFFBQVEscUNBQXdCO0FBQ3BELFNBQVNDLGlCQUFpQixRQUFRLG9EQUF1QztBQUN6RSxTQUFTQyxRQUFRLFFBQVEsb0JBQXdCO0FBQ2pELFNBQVNDLFNBQVMsUUFBUSxtQ0FBc0I7QUFFaEQsT0FBTyxNQUFNQyxPQUFPO0lBQ25CQyxNQUFNO1FBQUM7S0FBTztJQUVkQyxtQkFBbUI7SUFFbkJDLE1BQU07SUFFTkMsS0FBSztRQUNKQyxNQUFNO1FBQ05DLFVBQVU7UUFBT0MsVUFBVTtRQUMzQkMsT0FBTztZQUNOSCxNQUFNO1lBQ05DLFVBQVU7WUFBT0MsVUFBVTtZQUMzQkUsS0FBSztRQUNOO0lBQ0Q7SUFFQUMsUUFBUTtRQUNQQyxZQUFZO1lBQ1hDLFNBQVM7WUFDVEMsTUFBTTtZQUNOQyxJQUFJO1FBQ0w7SUFDRDtBQUNELEVBQVc7QUFFWCxPQUFPLE1BQU1DLFdBQVc7SUFDdkJWLE1BQU07SUFDTlcsWUFBWTtRQUNYQyxPQUFPO1lBQUVaLE1BQU07WUFBV2EsU0FBUztZQUFHQyxTQUFTO1lBQUtDLFNBQVM7UUFBRztRQUNoRUMsU0FBUztZQUFFaEIsTUFBTTtZQUFVaUIsUUFBUTtRQUFhO1FBQ2hEQyxTQUFTO1lBQUVsQixNQUFNO1lBQVVpQixRQUFRO1FBQWE7UUFDaERFLFdBQVc7WUFBRW5CLE1BQU07UUFBVTtRQUM3Qm9CLFdBQVc7WUFBRXBCLE1BQU07UUFBVTtRQUM3QnFCLFFBQVE7WUFBRXJCLE1BQU07WUFBVWlCLFFBQVE7UUFBYTtJQUNoRDtJQUNBSyxVQUFVO1FBQUM7S0FBUztBQUNyQixFQUFXO0FBR1gsZUFBZSxxQkFBY2hDOzs7O0lBQzVCLFlBQ0MsQUFBUWlDLGlCQUFvQyxFQUM1QyxBQUFRQyxXQUF3QixFQUNoQyxBQUFRQyxTQUFvQixDQUMzQjtRQUNELEtBQUssQ0FBQzlCLE1BQU1lLFVBQVUsT0FBT2dCLElBQUlDO1lBQ2hDLE1BQU1ULFVBQVVRLEdBQUdSLE9BQU8sSUFBS1EsQ0FBQUEsR0FBR04sU0FBUyxHQUFHLElBQUksQ0FBQ0ssU0FBUyxDQUFDRyxHQUFHLENBQUNGLEdBQUdOLFNBQVMsSUFBSyxJQUFHO1lBQ3JGLE1BQU1KLFVBQVVVLEdBQUdWLE9BQU8sSUFBS1UsQ0FBQUEsR0FBR1AsU0FBUyxHQUFHLElBQUksQ0FBQ00sU0FBUyxDQUFDRyxHQUFHLENBQUNGLEdBQUdQLFNBQVMsSUFBSyxJQUFHO1lBRXJGLE1BQU0sSUFBSSxDQUFDSyxXQUFXLENBQUNLLHFCQUFxQixDQUFDRixHQUFHbEIsRUFBRSxFQUFFO1lBRXBELE1BQU1xQixPQUFPLE1BQU0sSUFBSSxDQUFDTixXQUFXLENBQUNPLFlBQVksQ0FBQ0wsR0FBR0wsTUFBTTtZQUMxRCxJQUFJUyxRQUFRLE1BQU07Z0JBQ2pCLE1BQU0sSUFBSXJDLFNBQVNFLEtBQUtVLE1BQU0sQ0FBQ0MsVUFBVTtZQUMxQztZQUVBLElBQUksQ0FBQyxNQUFNLElBQUksQ0FBQ2tCLFdBQVcsQ0FBQ1EsK0JBQStCLENBQUNMLEdBQUdsQixFQUFFLEVBQUVxQixPQUFPO2dCQUN6RSxNQUFNLElBQUlyQyxTQUFTRSxLQUFLVSxNQUFNLENBQUNDLFVBQVU7WUFDMUM7WUFFQSxNQUFNMkIsV0FBVyxNQUFNLElBQUksQ0FBQ1QsV0FBVyxDQUFDVSxZQUFZLENBQUNKLEtBQUtyQixFQUFFLEVBQUVpQixHQUFHZCxLQUFLLEVBQUVJLFNBQVNFO1lBRWpGLElBQUksQ0FBQ00sV0FBVyxDQUFDVyxtQkFBbUIsQ0FBQ1IsR0FBR2xCLEVBQUUsRUFBRXFCLEtBQUtyQixFQUFFO1lBRW5ELE9BQU8sTUFBTSxJQUFJLENBQUNjLGlCQUFpQixDQUFDYSx1QkFBdUIsQ0FBQ0g7UUFDN0QsU0F4QlFWLG9CQUFBQSx3QkFDQUMsY0FBQUEsa0JBQ0FDLFlBQUFBO0lBdUJUO0FBQ0QifQ==