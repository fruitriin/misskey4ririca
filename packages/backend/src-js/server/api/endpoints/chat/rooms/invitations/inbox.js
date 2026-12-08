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
import { Endpoint } from "../../../../endpoint-base.js";
import { ChatService } from "../../../../../../core/ChatService.js";
import { ChatEntityService } from "../../../../../../core/entities/ChatEntityService.js";
import { IdService } from "../../../../../../core/IdService.js";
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
            ref: 'ChatRoomInvitation'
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
            default: 30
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
        }
    }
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
            const invitations = await this.chatService.getReceivedRoomInvitationsWithPagination(me.id, ps.limit, sinceId, untilId);
            return this.chatEntityService.packRoomInvitations(invitations, me);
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

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9jaGF0L3Jvb21zL2ludml0YXRpb25zL2luYm94LnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBFbmRwb2ludCB9IGZyb20gJ0Avc2VydmVyL2FwaS9lbmRwb2ludC1iYXNlLmpzJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcbmltcG9ydCB7IENoYXRTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0NoYXRTZXJ2aWNlLmpzJztcbmltcG9ydCB7IENoYXRFbnRpdHlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL2VudGl0aWVzL0NoYXRFbnRpdHlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEFwaUVycm9yIH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2Vycm9yLmpzJztcbmltcG9ydCB7IElkU2VydmljZSB9IGZyb20gJ0AvY29yZS9JZFNlcnZpY2UuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0dGFnczogWydjaGF0J10sXG5cblx0cmVxdWlyZUNyZWRlbnRpYWw6IHRydWUsXG5cblx0a2luZDogJ3JlYWQ6Y2hhdCcsXG5cblx0cmVzOiB7XG5cdFx0dHlwZTogJ2FycmF5Jyxcblx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRpdGVtczoge1xuXHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdHJlZjogJ0NoYXRSb29tSW52aXRhdGlvbicsXG5cdFx0fSxcblx0fSxcblxuXHRlcnJvcnM6IHtcblx0fSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHRsaW1pdDogeyB0eXBlOiAnaW50ZWdlcicsIG1pbmltdW06IDEsIG1heGltdW06IDEwMCwgZGVmYXVsdDogMzAgfSxcblx0XHRzaW5jZUlkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJyB9LFxuXHRcdHVudGlsSWQ6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnIH0sXG5cdFx0c2luY2VEYXRlOiB7IHR5cGU6ICdpbnRlZ2VyJyB9LFxuXHRcdHVudGlsRGF0ZTogeyB0eXBlOiAnaW50ZWdlcicgfSxcblx0fSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRwcml2YXRlIGNoYXRFbnRpdHlTZXJ2aWNlOiBDaGF0RW50aXR5U2VydmljZSxcblx0XHRwcml2YXRlIGNoYXRTZXJ2aWNlOiBDaGF0U2VydmljZSxcblx0XHRwcml2YXRlIGlkU2VydmljZTogSWRTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzLCBtZSkgPT4ge1xuXHRcdFx0Y29uc3QgdW50aWxJZCA9IHBzLnVudGlsSWQgPz8gKHBzLnVudGlsRGF0ZSA/IHRoaXMuaWRTZXJ2aWNlLmdlbihwcy51bnRpbERhdGUhKSA6IG51bGwpO1xuXHRcdFx0Y29uc3Qgc2luY2VJZCA9IHBzLnNpbmNlSWQgPz8gKHBzLnNpbmNlRGF0ZSA/IHRoaXMuaWRTZXJ2aWNlLmdlbihwcy5zaW5jZURhdGUhKSA6IG51bGwpO1xuXG5cdFx0XHRhd2FpdCB0aGlzLmNoYXRTZXJ2aWNlLmNoZWNrQ2hhdEF2YWlsYWJpbGl0eShtZS5pZCwgJ3JlYWQnKTtcblxuXHRcdFx0Y29uc3QgaW52aXRhdGlvbnMgPSBhd2FpdCB0aGlzLmNoYXRTZXJ2aWNlLmdldFJlY2VpdmVkUm9vbUludml0YXRpb25zV2l0aFBhZ2luYXRpb24obWUuaWQsIHBzLmxpbWl0LCBzaW5jZUlkLCB1bnRpbElkKTtcblx0XHRcdHJldHVybiB0aGlzLmNoYXRFbnRpdHlTZXJ2aWNlLnBhY2tSb29tSW52aXRhdGlvbnMoaW52aXRhdGlvbnMsIG1lKTtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdGFibGUiLCJFbmRwb2ludCIsIkNoYXRTZXJ2aWNlIiwiQ2hhdEVudGl0eVNlcnZpY2UiLCJJZFNlcnZpY2UiLCJtZXRhIiwidGFncyIsInJlcXVpcmVDcmVkZW50aWFsIiwia2luZCIsInJlcyIsInR5cGUiLCJvcHRpb25hbCIsIm51bGxhYmxlIiwiaXRlbXMiLCJyZWYiLCJlcnJvcnMiLCJwYXJhbURlZiIsInByb3BlcnRpZXMiLCJsaW1pdCIsIm1pbmltdW0iLCJtYXhpbXVtIiwiZGVmYXVsdCIsInNpbmNlSWQiLCJmb3JtYXQiLCJ1bnRpbElkIiwic2luY2VEYXRlIiwidW50aWxEYXRlIiwiY2hhdEVudGl0eVNlcnZpY2UiLCJjaGF0U2VydmljZSIsImlkU2VydmljZSIsInBzIiwibWUiLCJnZW4iLCJjaGVja0NoYXRBdmFpbGFiaWxpdHkiLCJpZCIsImludml0YXRpb25zIiwiZ2V0UmVjZWl2ZWRSb29tSW52aXRhdGlvbnNXaXRoUGFnaW5hdGlvbiIsInBhY2tSb29tSW52aXRhdGlvbnMiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQWlCQSxVQUFVLFFBQVEsaUJBQWlCO0FBQ3BELFNBQVNDLFFBQVEsUUFBUSwrQkFBZ0M7QUFFekQsU0FBU0MsV0FBVyxRQUFRLHdDQUF3QjtBQUNwRCxTQUFTQyxpQkFBaUIsUUFBUSx1REFBdUM7QUFFekUsU0FBU0MsU0FBUyxRQUFRLHNDQUFzQjtBQUVoRCxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLE1BQU07UUFBQztLQUFPO0lBRWRDLG1CQUFtQjtJQUVuQkMsTUFBTTtJQUVOQyxLQUFLO1FBQ0pDLE1BQU07UUFDTkMsVUFBVTtRQUFPQyxVQUFVO1FBQzNCQyxPQUFPO1lBQ05ILE1BQU07WUFDTkMsVUFBVTtZQUFPQyxVQUFVO1lBQzNCRSxLQUFLO1FBQ047SUFDRDtJQUVBQyxRQUFRLENBQ1I7QUFDRCxFQUFXO0FBRVgsT0FBTyxNQUFNQyxXQUFXO0lBQ3ZCTixNQUFNO0lBQ05PLFlBQVk7UUFDWEMsT0FBTztZQUFFUixNQUFNO1lBQVdTLFNBQVM7WUFBR0MsU0FBUztZQUFLQyxTQUFTO1FBQUc7UUFDaEVDLFNBQVM7WUFBRVosTUFBTTtZQUFVYSxRQUFRO1FBQWE7UUFDaERDLFNBQVM7WUFBRWQsTUFBTTtZQUFVYSxRQUFRO1FBQWE7UUFDaERFLFdBQVc7WUFBRWYsTUFBTTtRQUFVO1FBQzdCZ0IsV0FBVztZQUFFaEIsTUFBTTtRQUFVO0lBQzlCO0FBQ0QsRUFBVztBQUdYLGVBQWUscUJBQWNUOzs7O0lBQzVCLFlBQ0MsQUFBUTBCLGlCQUFvQyxFQUM1QyxBQUFRQyxXQUF3QixFQUNoQyxBQUFRQyxTQUFvQixDQUMzQjtRQUNELEtBQUssQ0FBQ3hCLE1BQU1XLFVBQVUsT0FBT2MsSUFBSUM7WUFDaEMsTUFBTVAsVUFBVU0sR0FBR04sT0FBTyxJQUFLTSxDQUFBQSxHQUFHSixTQUFTLEdBQUcsSUFBSSxDQUFDRyxTQUFTLENBQUNHLEdBQUcsQ0FBQ0YsR0FBR0osU0FBUyxJQUFLLElBQUc7WUFDckYsTUFBTUosVUFBVVEsR0FBR1IsT0FBTyxJQUFLUSxDQUFBQSxHQUFHTCxTQUFTLEdBQUcsSUFBSSxDQUFDSSxTQUFTLENBQUNHLEdBQUcsQ0FBQ0YsR0FBR0wsU0FBUyxJQUFLLElBQUc7WUFFckYsTUFBTSxJQUFJLENBQUNHLFdBQVcsQ0FBQ0sscUJBQXFCLENBQUNGLEdBQUdHLEVBQUUsRUFBRTtZQUVwRCxNQUFNQyxjQUFjLE1BQU0sSUFBSSxDQUFDUCxXQUFXLENBQUNRLHdDQUF3QyxDQUFDTCxHQUFHRyxFQUFFLEVBQUVKLEdBQUdaLEtBQUssRUFBRUksU0FBU0U7WUFDOUcsT0FBTyxJQUFJLENBQUNHLGlCQUFpQixDQUFDVSxtQkFBbUIsQ0FBQ0YsYUFBYUo7UUFDaEUsU0FaUUosb0JBQUFBLHdCQUNBQyxjQUFBQSxrQkFDQUMsWUFBQUE7SUFXVDtBQUNEIn0=