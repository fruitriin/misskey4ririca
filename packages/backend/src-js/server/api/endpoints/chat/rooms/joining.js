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
            ref: 'ChatRoomMembership'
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
    chatService;
    chatEntityService;
    idService;
    constructor(chatService, chatEntityService, idService){
        super(meta, paramDef, async (ps, me)=>{
            const untilId = ps.untilId ?? (ps.untilDate ? this.idService.gen(ps.untilDate) : null);
            const sinceId = ps.sinceId ?? (ps.sinceDate ? this.idService.gen(ps.sinceDate) : null);
            await this.chatService.checkChatAvailability(me.id, 'read');
            const memberships = await this.chatService.getMyMemberships(me.id, ps.limit, sinceId, untilId);
            return this.chatEntityService.packRoomMemberships(memberships, me, {
                populateUser: false,
                populateRoom: true
            });
        }), this.chatService = chatService, this.chatEntityService = chatEntityService, this.idService = idService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof ChatService === "undefined" ? Object : ChatService,
        typeof ChatEntityService === "undefined" ? Object : ChatEntityService,
        typeof IdService === "undefined" ? Object : IdService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9jaGF0L3Jvb21zL2pvaW5pbmcudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHsgQ2hhdFNlcnZpY2UgfSBmcm9tICdAL2NvcmUvQ2hhdFNlcnZpY2UuanMnO1xuaW1wb3J0IHsgQ2hhdEVudGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvZW50aXRpZXMvQ2hhdEVudGl0eVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgQXBpRXJyb3IgfSBmcm9tICdAL3NlcnZlci9hcGkvZXJyb3IuanMnO1xuaW1wb3J0IHsgSWRTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0lkU2VydmljZS5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ2NoYXQnXSxcblxuXHRyZXF1aXJlQ3JlZGVudGlhbDogdHJ1ZSxcblxuXHRraW5kOiAncmVhZDpjaGF0JyxcblxuXHRyZXM6IHtcblx0XHR0eXBlOiAnYXJyYXknLFxuXHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdGl0ZW1zOiB7XG5cdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0cmVmOiAnQ2hhdFJvb21NZW1iZXJzaGlwJyxcblx0XHR9LFxuXHR9LFxuXG5cdGVycm9yczoge1xuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdGxpbWl0OiB7IHR5cGU6ICdpbnRlZ2VyJywgbWluaW11bTogMSwgbWF4aW11bTogMTAwLCBkZWZhdWx0OiAzMCB9LFxuXHRcdHNpbmNlSWQ6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnIH0sXG5cdFx0dW50aWxJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcgfSxcblx0XHRzaW5jZURhdGU6IHsgdHlwZTogJ2ludGVnZXInIH0sXG5cdFx0dW50aWxEYXRlOiB7IHR5cGU6ICdpbnRlZ2VyJyB9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdHByaXZhdGUgY2hhdFNlcnZpY2U6IENoYXRTZXJ2aWNlLFxuXHRcdHByaXZhdGUgY2hhdEVudGl0eVNlcnZpY2U6IENoYXRFbnRpdHlTZXJ2aWNlLFxuXHRcdHByaXZhdGUgaWRTZXJ2aWNlOiBJZFNlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHRjb25zdCB1bnRpbElkID0gcHMudW50aWxJZCA/PyAocHMudW50aWxEYXRlID8gdGhpcy5pZFNlcnZpY2UuZ2VuKHBzLnVudGlsRGF0ZSEpIDogbnVsbCk7XG5cdFx0XHRjb25zdCBzaW5jZUlkID0gcHMuc2luY2VJZCA/PyAocHMuc2luY2VEYXRlID8gdGhpcy5pZFNlcnZpY2UuZ2VuKHBzLnNpbmNlRGF0ZSEpIDogbnVsbCk7XG5cblx0XHRcdGF3YWl0IHRoaXMuY2hhdFNlcnZpY2UuY2hlY2tDaGF0QXZhaWxhYmlsaXR5KG1lLmlkLCAncmVhZCcpO1xuXG5cdFx0XHRjb25zdCBtZW1iZXJzaGlwcyA9IGF3YWl0IHRoaXMuY2hhdFNlcnZpY2UuZ2V0TXlNZW1iZXJzaGlwcyhtZS5pZCwgcHMubGltaXQsIHNpbmNlSWQsIHVudGlsSWQpO1xuXG5cdFx0XHRyZXR1cm4gdGhpcy5jaGF0RW50aXR5U2VydmljZS5wYWNrUm9vbU1lbWJlcnNoaXBzKG1lbWJlcnNoaXBzLCBtZSwge1xuXHRcdFx0XHRwb3B1bGF0ZVVzZXI6IGZhbHNlLFxuXHRcdFx0XHRwb3B1bGF0ZVJvb206IHRydWUsXG5cdFx0XHR9KTtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdGFibGUiLCJFbmRwb2ludCIsIkNoYXRTZXJ2aWNlIiwiQ2hhdEVudGl0eVNlcnZpY2UiLCJJZFNlcnZpY2UiLCJtZXRhIiwidGFncyIsInJlcXVpcmVDcmVkZW50aWFsIiwia2luZCIsInJlcyIsInR5cGUiLCJvcHRpb25hbCIsIm51bGxhYmxlIiwiaXRlbXMiLCJyZWYiLCJlcnJvcnMiLCJwYXJhbURlZiIsInByb3BlcnRpZXMiLCJsaW1pdCIsIm1pbmltdW0iLCJtYXhpbXVtIiwiZGVmYXVsdCIsInNpbmNlSWQiLCJmb3JtYXQiLCJ1bnRpbElkIiwic2luY2VEYXRlIiwidW50aWxEYXRlIiwiY2hhdFNlcnZpY2UiLCJjaGF0RW50aXR5U2VydmljZSIsImlkU2VydmljZSIsInBzIiwibWUiLCJnZW4iLCJjaGVja0NoYXRBdmFpbGFiaWxpdHkiLCJpZCIsIm1lbWJlcnNoaXBzIiwiZ2V0TXlNZW1iZXJzaGlwcyIsInBhY2tSb29tTWVtYmVyc2hpcHMiLCJwb3B1bGF0ZVVzZXIiLCJwb3B1bGF0ZVJvb20iXSwibWFwcGluZ3MiOiI7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQWlCQSxVQUFVLFFBQVEsaUJBQWlCO0FBQ3BELFNBQVNDLFFBQVEsUUFBUSw0QkFBZ0M7QUFFekQsU0FBU0MsV0FBVyxRQUFRLHFDQUF3QjtBQUNwRCxTQUFTQyxpQkFBaUIsUUFBUSxvREFBdUM7QUFFekUsU0FBU0MsU0FBUyxRQUFRLG1DQUFzQjtBQUVoRCxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLE1BQU07UUFBQztLQUFPO0lBRWRDLG1CQUFtQjtJQUVuQkMsTUFBTTtJQUVOQyxLQUFLO1FBQ0pDLE1BQU07UUFDTkMsVUFBVTtRQUFPQyxVQUFVO1FBQzNCQyxPQUFPO1lBQ05ILE1BQU07WUFDTkMsVUFBVTtZQUFPQyxVQUFVO1lBQzNCRSxLQUFLO1FBQ047SUFDRDtJQUVBQyxRQUFRLENBQ1I7QUFDRCxFQUFXO0FBRVgsT0FBTyxNQUFNQyxXQUFXO0lBQ3ZCTixNQUFNO0lBQ05PLFlBQVk7UUFDWEMsT0FBTztZQUFFUixNQUFNO1lBQVdTLFNBQVM7WUFBR0MsU0FBUztZQUFLQyxTQUFTO1FBQUc7UUFDaEVDLFNBQVM7WUFBRVosTUFBTTtZQUFVYSxRQUFRO1FBQWE7UUFDaERDLFNBQVM7WUFBRWQsTUFBTTtZQUFVYSxRQUFRO1FBQWE7UUFDaERFLFdBQVc7WUFBRWYsTUFBTTtRQUFVO1FBQzdCZ0IsV0FBVztZQUFFaEIsTUFBTTtRQUFVO0lBQzlCO0FBQ0QsRUFBVztBQUdYLGVBQWUscUJBQWNUOzs7O0lBQzVCLFlBQ0MsQUFBUTBCLFdBQXdCLEVBQ2hDLEFBQVFDLGlCQUFvQyxFQUM1QyxBQUFRQyxTQUFvQixDQUMzQjtRQUNELEtBQUssQ0FBQ3hCLE1BQU1XLFVBQVUsT0FBT2MsSUFBSUM7WUFDaEMsTUFBTVAsVUFBVU0sR0FBR04sT0FBTyxJQUFLTSxDQUFBQSxHQUFHSixTQUFTLEdBQUcsSUFBSSxDQUFDRyxTQUFTLENBQUNHLEdBQUcsQ0FBQ0YsR0FBR0osU0FBUyxJQUFLLElBQUc7WUFDckYsTUFBTUosVUFBVVEsR0FBR1IsT0FBTyxJQUFLUSxDQUFBQSxHQUFHTCxTQUFTLEdBQUcsSUFBSSxDQUFDSSxTQUFTLENBQUNHLEdBQUcsQ0FBQ0YsR0FBR0wsU0FBUyxJQUFLLElBQUc7WUFFckYsTUFBTSxJQUFJLENBQUNFLFdBQVcsQ0FBQ00scUJBQXFCLENBQUNGLEdBQUdHLEVBQUUsRUFBRTtZQUVwRCxNQUFNQyxjQUFjLE1BQU0sSUFBSSxDQUFDUixXQUFXLENBQUNTLGdCQUFnQixDQUFDTCxHQUFHRyxFQUFFLEVBQUVKLEdBQUdaLEtBQUssRUFBRUksU0FBU0U7WUFFdEYsT0FBTyxJQUFJLENBQUNJLGlCQUFpQixDQUFDUyxtQkFBbUIsQ0FBQ0YsYUFBYUosSUFBSTtnQkFDbEVPLGNBQWM7Z0JBQ2RDLGNBQWM7WUFDZjtRQUNELFNBaEJRWixjQUFBQSxrQkFDQUMsb0JBQUFBLHdCQUNBQyxZQUFBQTtJQWVUO0FBQ0QifQ==