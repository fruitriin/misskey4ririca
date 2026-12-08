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
            ref: 'ChatRoom'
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
            const rooms = await this.chatService.getOwnedRoomsWithPagination(me.id, ps.limit, sinceId, untilId);
            return this.chatEntityService.packRooms(rooms, me);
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

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9jaGF0L3Jvb21zL293bmVkLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBFbmRwb2ludCB9IGZyb20gJ0Avc2VydmVyL2FwaS9lbmRwb2ludC1iYXNlLmpzJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcbmltcG9ydCB7IENoYXRTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0NoYXRTZXJ2aWNlLmpzJztcbmltcG9ydCB7IENoYXRFbnRpdHlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL2VudGl0aWVzL0NoYXRFbnRpdHlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEFwaUVycm9yIH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2Vycm9yLmpzJztcbmltcG9ydCB7IElkU2VydmljZSB9IGZyb20gJ0AvY29yZS9JZFNlcnZpY2UuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0dGFnczogWydjaGF0J10sXG5cblx0cmVxdWlyZUNyZWRlbnRpYWw6IHRydWUsXG5cblx0a2luZDogJ3JlYWQ6Y2hhdCcsXG5cblx0cmVzOiB7XG5cdFx0dHlwZTogJ2FycmF5Jyxcblx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRpdGVtczoge1xuXHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdHJlZjogJ0NoYXRSb29tJyxcblx0XHR9LFxuXHR9LFxuXG5cdGVycm9yczoge1xuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdGxpbWl0OiB7IHR5cGU6ICdpbnRlZ2VyJywgbWluaW11bTogMSwgbWF4aW11bTogMTAwLCBkZWZhdWx0OiAzMCB9LFxuXHRcdHNpbmNlSWQ6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnIH0sXG5cdFx0dW50aWxJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcgfSxcblx0XHRzaW5jZURhdGU6IHsgdHlwZTogJ2ludGVnZXInIH0sXG5cdFx0dW50aWxEYXRlOiB7IHR5cGU6ICdpbnRlZ2VyJyB9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdHByaXZhdGUgY2hhdEVudGl0eVNlcnZpY2U6IENoYXRFbnRpdHlTZXJ2aWNlLFxuXHRcdHByaXZhdGUgY2hhdFNlcnZpY2U6IENoYXRTZXJ2aWNlLFxuXHRcdHByaXZhdGUgaWRTZXJ2aWNlOiBJZFNlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHRjb25zdCB1bnRpbElkID0gcHMudW50aWxJZCA/PyAocHMudW50aWxEYXRlID8gdGhpcy5pZFNlcnZpY2UuZ2VuKHBzLnVudGlsRGF0ZSEpIDogbnVsbCk7XG5cdFx0XHRjb25zdCBzaW5jZUlkID0gcHMuc2luY2VJZCA/PyAocHMuc2luY2VEYXRlID8gdGhpcy5pZFNlcnZpY2UuZ2VuKHBzLnNpbmNlRGF0ZSEpIDogbnVsbCk7XG5cblx0XHRcdGF3YWl0IHRoaXMuY2hhdFNlcnZpY2UuY2hlY2tDaGF0QXZhaWxhYmlsaXR5KG1lLmlkLCAncmVhZCcpO1xuXG5cdFx0XHRjb25zdCByb29tcyA9IGF3YWl0IHRoaXMuY2hhdFNlcnZpY2UuZ2V0T3duZWRSb29tc1dpdGhQYWdpbmF0aW9uKG1lLmlkLCBwcy5saW1pdCwgc2luY2VJZCwgdW50aWxJZCk7XG5cdFx0XHRyZXR1cm4gdGhpcy5jaGF0RW50aXR5U2VydmljZS5wYWNrUm9vbXMocm9vbXMsIG1lKTtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdGFibGUiLCJFbmRwb2ludCIsIkNoYXRTZXJ2aWNlIiwiQ2hhdEVudGl0eVNlcnZpY2UiLCJJZFNlcnZpY2UiLCJtZXRhIiwidGFncyIsInJlcXVpcmVDcmVkZW50aWFsIiwia2luZCIsInJlcyIsInR5cGUiLCJvcHRpb25hbCIsIm51bGxhYmxlIiwiaXRlbXMiLCJyZWYiLCJlcnJvcnMiLCJwYXJhbURlZiIsInByb3BlcnRpZXMiLCJsaW1pdCIsIm1pbmltdW0iLCJtYXhpbXVtIiwiZGVmYXVsdCIsInNpbmNlSWQiLCJmb3JtYXQiLCJ1bnRpbElkIiwic2luY2VEYXRlIiwidW50aWxEYXRlIiwiY2hhdEVudGl0eVNlcnZpY2UiLCJjaGF0U2VydmljZSIsImlkU2VydmljZSIsInBzIiwibWUiLCJnZW4iLCJjaGVja0NoYXRBdmFpbGFiaWxpdHkiLCJpZCIsInJvb21zIiwiZ2V0T3duZWRSb29tc1dpdGhQYWdpbmF0aW9uIiwicGFja1Jvb21zIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFpQkEsVUFBVSxRQUFRLGlCQUFpQjtBQUNwRCxTQUFTQyxRQUFRLFFBQVEsNEJBQWdDO0FBRXpELFNBQVNDLFdBQVcsUUFBUSxxQ0FBd0I7QUFDcEQsU0FBU0MsaUJBQWlCLFFBQVEsb0RBQXVDO0FBRXpFLFNBQVNDLFNBQVMsUUFBUSxtQ0FBc0I7QUFFaEQsT0FBTyxNQUFNQyxPQUFPO0lBQ25CQyxNQUFNO1FBQUM7S0FBTztJQUVkQyxtQkFBbUI7SUFFbkJDLE1BQU07SUFFTkMsS0FBSztRQUNKQyxNQUFNO1FBQ05DLFVBQVU7UUFBT0MsVUFBVTtRQUMzQkMsT0FBTztZQUNOSCxNQUFNO1lBQ05DLFVBQVU7WUFBT0MsVUFBVTtZQUMzQkUsS0FBSztRQUNOO0lBQ0Q7SUFFQUMsUUFBUSxDQUNSO0FBQ0QsRUFBVztBQUVYLE9BQU8sTUFBTUMsV0FBVztJQUN2Qk4sTUFBTTtJQUNOTyxZQUFZO1FBQ1hDLE9BQU87WUFBRVIsTUFBTTtZQUFXUyxTQUFTO1lBQUdDLFNBQVM7WUFBS0MsU0FBUztRQUFHO1FBQ2hFQyxTQUFTO1lBQUVaLE1BQU07WUFBVWEsUUFBUTtRQUFhO1FBQ2hEQyxTQUFTO1lBQUVkLE1BQU07WUFBVWEsUUFBUTtRQUFhO1FBQ2hERSxXQUFXO1lBQUVmLE1BQU07UUFBVTtRQUM3QmdCLFdBQVc7WUFBRWhCLE1BQU07UUFBVTtJQUM5QjtBQUNELEVBQVc7QUFHWCxlQUFlLHFCQUFjVDs7OztJQUM1QixZQUNDLEFBQVEwQixpQkFBb0MsRUFDNUMsQUFBUUMsV0FBd0IsRUFDaEMsQUFBUUMsU0FBb0IsQ0FDM0I7UUFDRCxLQUFLLENBQUN4QixNQUFNVyxVQUFVLE9BQU9jLElBQUlDO1lBQ2hDLE1BQU1QLFVBQVVNLEdBQUdOLE9BQU8sSUFBS00sQ0FBQUEsR0FBR0osU0FBUyxHQUFHLElBQUksQ0FBQ0csU0FBUyxDQUFDRyxHQUFHLENBQUNGLEdBQUdKLFNBQVMsSUFBSyxJQUFHO1lBQ3JGLE1BQU1KLFVBQVVRLEdBQUdSLE9BQU8sSUFBS1EsQ0FBQUEsR0FBR0wsU0FBUyxHQUFHLElBQUksQ0FBQ0ksU0FBUyxDQUFDRyxHQUFHLENBQUNGLEdBQUdMLFNBQVMsSUFBSyxJQUFHO1lBRXJGLE1BQU0sSUFBSSxDQUFDRyxXQUFXLENBQUNLLHFCQUFxQixDQUFDRixHQUFHRyxFQUFFLEVBQUU7WUFFcEQsTUFBTUMsUUFBUSxNQUFNLElBQUksQ0FBQ1AsV0FBVyxDQUFDUSwyQkFBMkIsQ0FBQ0wsR0FBR0csRUFBRSxFQUFFSixHQUFHWixLQUFLLEVBQUVJLFNBQVNFO1lBQzNGLE9BQU8sSUFBSSxDQUFDRyxpQkFBaUIsQ0FBQ1UsU0FBUyxDQUFDRixPQUFPSjtRQUNoRCxTQVpRSixvQkFBQUEsd0JBQ0FDLGNBQUFBLGtCQUNBQyxZQUFBQTtJQVdUO0FBQ0QifQ==