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
import { IdService } from "../../../../../core/IdService.js";
export const meta = {
    tags: [
        'chat'
    ],
    requireCredential: true,
    kind: 'write:chat',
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
    errors: {
        noSuchRoom: {
            message: 'No such room.',
            code: 'NO_SUCH_ROOM',
            id: '7b9fe84c-eafc-4d21-bf89-485458ed2c18'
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
    },
    required: [
        'roomId'
    ]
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
            const room = await this.chatService.findRoomById(ps.roomId);
            if (room == null) {
                throw new ApiError(meta.errors.noSuchRoom);
            }
            if (!await this.chatService.isRoomMember(room, me.id)) {
                throw new ApiError(meta.errors.noSuchRoom);
            }
            const memberships = await this.chatService.getRoomMembershipsWithPagination(room.id, ps.limit, sinceId, untilId);
            return this.chatEntityService.packRoomMemberships(memberships, me, {
                populateUser: true,
                populateRoom: false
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

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9jaGF0L3Jvb21zL21lbWJlcnMudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHsgQ2hhdFNlcnZpY2UgfSBmcm9tICdAL2NvcmUvQ2hhdFNlcnZpY2UuanMnO1xuaW1wb3J0IHsgQXBpRXJyb3IgfSBmcm9tICdAL3NlcnZlci9hcGkvZXJyb3IuanMnO1xuaW1wb3J0IHsgQ2hhdEVudGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvZW50aXRpZXMvQ2hhdEVudGl0eVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgSWRTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0lkU2VydmljZS5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ2NoYXQnXSxcblxuXHRyZXF1aXJlQ3JlZGVudGlhbDogdHJ1ZSxcblxuXHRraW5kOiAnd3JpdGU6Y2hhdCcsXG5cblx0cmVzOiB7XG5cdFx0dHlwZTogJ2FycmF5Jyxcblx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRpdGVtczoge1xuXHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdHJlZjogJ0NoYXRSb29tTWVtYmVyc2hpcCcsXG5cdFx0fSxcblx0fSxcblxuXHRlcnJvcnM6IHtcblx0XHRub1N1Y2hSb29tOiB7XG5cdFx0XHRtZXNzYWdlOiAnTm8gc3VjaCByb29tLicsXG5cdFx0XHRjb2RlOiAnTk9fU1VDSF9ST09NJyxcblx0XHRcdGlkOiAnN2I5ZmU4NGMtZWFmYy00ZDIxLWJmODktNDg1NDU4ZWQyYzE4Jyxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdHJvb21JZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcgfSxcblx0XHRsaW1pdDogeyB0eXBlOiAnaW50ZWdlcicsIG1pbmltdW06IDEsIG1heGltdW06IDEwMCwgZGVmYXVsdDogMzAgfSxcblx0XHRzaW5jZUlkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJyB9LFxuXHRcdHVudGlsSWQ6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnIH0sXG5cdFx0c2luY2VEYXRlOiB7IHR5cGU6ICdpbnRlZ2VyJyB9LFxuXHRcdHVudGlsRGF0ZTogeyB0eXBlOiAnaW50ZWdlcicgfSxcblx0fSxcblx0cmVxdWlyZWQ6IFsncm9vbUlkJ10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0cHJpdmF0ZSBjaGF0U2VydmljZTogQ2hhdFNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBjaGF0RW50aXR5U2VydmljZTogQ2hhdEVudGl0eVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBpZFNlcnZpY2U6IElkU2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdGNvbnN0IHVudGlsSWQgPSBwcy51bnRpbElkID8/IChwcy51bnRpbERhdGUgPyB0aGlzLmlkU2VydmljZS5nZW4ocHMudW50aWxEYXRlISkgOiBudWxsKTtcblx0XHRcdGNvbnN0IHNpbmNlSWQgPSBwcy5zaW5jZUlkID8/IChwcy5zaW5jZURhdGUgPyB0aGlzLmlkU2VydmljZS5nZW4ocHMuc2luY2VEYXRlISkgOiBudWxsKTtcblxuXHRcdFx0YXdhaXQgdGhpcy5jaGF0U2VydmljZS5jaGVja0NoYXRBdmFpbGFiaWxpdHkobWUuaWQsICdyZWFkJyk7XG5cblx0XHRcdGNvbnN0IHJvb20gPSBhd2FpdCB0aGlzLmNoYXRTZXJ2aWNlLmZpbmRSb29tQnlJZChwcy5yb29tSWQpO1xuXHRcdFx0aWYgKHJvb20gPT0gbnVsbCkge1xuXHRcdFx0XHR0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMubm9TdWNoUm9vbSk7XG5cdFx0XHR9XG5cblx0XHRcdGlmICghKGF3YWl0IHRoaXMuY2hhdFNlcnZpY2UuaXNSb29tTWVtYmVyKHJvb20sIG1lLmlkKSkpIHtcblx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLm5vU3VjaFJvb20pO1xuXHRcdFx0fVxuXG5cdFx0XHRjb25zdCBtZW1iZXJzaGlwcyA9IGF3YWl0IHRoaXMuY2hhdFNlcnZpY2UuZ2V0Um9vbU1lbWJlcnNoaXBzV2l0aFBhZ2luYXRpb24ocm9vbS5pZCwgcHMubGltaXQsIHNpbmNlSWQsIHVudGlsSWQpO1xuXG5cdFx0XHRyZXR1cm4gdGhpcy5jaGF0RW50aXR5U2VydmljZS5wYWNrUm9vbU1lbWJlcnNoaXBzKG1lbWJlcnNoaXBzLCBtZSwge1xuXHRcdFx0XHRwb3B1bGF0ZVVzZXI6IHRydWUsXG5cdFx0XHRcdHBvcHVsYXRlUm9vbTogZmFsc2UsXG5cdFx0XHR9KTtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdGFibGUiLCJFbmRwb2ludCIsIkNoYXRTZXJ2aWNlIiwiQXBpRXJyb3IiLCJDaGF0RW50aXR5U2VydmljZSIsIklkU2VydmljZSIsIm1ldGEiLCJ0YWdzIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJraW5kIiwicmVzIiwidHlwZSIsIm9wdGlvbmFsIiwibnVsbGFibGUiLCJpdGVtcyIsInJlZiIsImVycm9ycyIsIm5vU3VjaFJvb20iLCJtZXNzYWdlIiwiY29kZSIsImlkIiwicGFyYW1EZWYiLCJwcm9wZXJ0aWVzIiwicm9vbUlkIiwiZm9ybWF0IiwibGltaXQiLCJtaW5pbXVtIiwibWF4aW11bSIsImRlZmF1bHQiLCJzaW5jZUlkIiwidW50aWxJZCIsInNpbmNlRGF0ZSIsInVudGlsRGF0ZSIsInJlcXVpcmVkIiwiY2hhdFNlcnZpY2UiLCJjaGF0RW50aXR5U2VydmljZSIsImlkU2VydmljZSIsInBzIiwibWUiLCJnZW4iLCJjaGVja0NoYXRBdmFpbGFiaWxpdHkiLCJyb29tIiwiZmluZFJvb21CeUlkIiwiaXNSb29tTWVtYmVyIiwibWVtYmVyc2hpcHMiLCJnZXRSb29tTWVtYmVyc2hpcHNXaXRoUGFnaW5hdGlvbiIsInBhY2tSb29tTWVtYmVyc2hpcHMiLCJwb3B1bGF0ZVVzZXIiLCJwb3B1bGF0ZVJvb20iXSwibWFwcGluZ3MiOiI7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQWlCQSxVQUFVLFFBQVEsaUJBQWlCO0FBQ3BELFNBQVNDLFFBQVEsUUFBUSw0QkFBZ0M7QUFFekQsU0FBU0MsV0FBVyxRQUFRLHFDQUF3QjtBQUNwRCxTQUFTQyxRQUFRLFFBQVEsb0JBQXdCO0FBQ2pELFNBQVNDLGlCQUFpQixRQUFRLG9EQUF1QztBQUN6RSxTQUFTQyxTQUFTLFFBQVEsbUNBQXNCO0FBRWhELE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsTUFBTTtRQUFDO0tBQU87SUFFZEMsbUJBQW1CO0lBRW5CQyxNQUFNO0lBRU5DLEtBQUs7UUFDSkMsTUFBTTtRQUNOQyxVQUFVO1FBQU9DLFVBQVU7UUFDM0JDLE9BQU87WUFDTkgsTUFBTTtZQUNOQyxVQUFVO1lBQU9DLFVBQVU7WUFDM0JFLEtBQUs7UUFDTjtJQUNEO0lBRUFDLFFBQVE7UUFDUEMsWUFBWTtZQUNYQyxTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtRQUNMO0lBQ0Q7QUFDRCxFQUFXO0FBRVgsT0FBTyxNQUFNQyxXQUFXO0lBQ3ZCVixNQUFNO0lBQ05XLFlBQVk7UUFDWEMsUUFBUTtZQUFFWixNQUFNO1lBQVVhLFFBQVE7UUFBYTtRQUMvQ0MsT0FBTztZQUFFZCxNQUFNO1lBQVdlLFNBQVM7WUFBR0MsU0FBUztZQUFLQyxTQUFTO1FBQUc7UUFDaEVDLFNBQVM7WUFBRWxCLE1BQU07WUFBVWEsUUFBUTtRQUFhO1FBQ2hETSxTQUFTO1lBQUVuQixNQUFNO1lBQVVhLFFBQVE7UUFBYTtRQUNoRE8sV0FBVztZQUFFcEIsTUFBTTtRQUFVO1FBQzdCcUIsV0FBVztZQUFFckIsTUFBTTtRQUFVO0lBQzlCO0lBQ0FzQixVQUFVO1FBQUM7S0FBUztBQUNyQixFQUFXO0FBR1gsZUFBZSxxQkFBY2hDOzs7O0lBQzVCLFlBQ0MsQUFBUWlDLFdBQXdCLEVBQ2hDLEFBQVFDLGlCQUFvQyxFQUM1QyxBQUFRQyxTQUFvQixDQUMzQjtRQUNELEtBQUssQ0FBQzlCLE1BQU1lLFVBQVUsT0FBT2dCLElBQUlDO1lBQ2hDLE1BQU1SLFVBQVVPLEdBQUdQLE9BQU8sSUFBS08sQ0FBQUEsR0FBR0wsU0FBUyxHQUFHLElBQUksQ0FBQ0ksU0FBUyxDQUFDRyxHQUFHLENBQUNGLEdBQUdMLFNBQVMsSUFBSyxJQUFHO1lBQ3JGLE1BQU1ILFVBQVVRLEdBQUdSLE9BQU8sSUFBS1EsQ0FBQUEsR0FBR04sU0FBUyxHQUFHLElBQUksQ0FBQ0ssU0FBUyxDQUFDRyxHQUFHLENBQUNGLEdBQUdOLFNBQVMsSUFBSyxJQUFHO1lBRXJGLE1BQU0sSUFBSSxDQUFDRyxXQUFXLENBQUNNLHFCQUFxQixDQUFDRixHQUFHbEIsRUFBRSxFQUFFO1lBRXBELE1BQU1xQixPQUFPLE1BQU0sSUFBSSxDQUFDUCxXQUFXLENBQUNRLFlBQVksQ0FBQ0wsR0FBR2QsTUFBTTtZQUMxRCxJQUFJa0IsUUFBUSxNQUFNO2dCQUNqQixNQUFNLElBQUl0QyxTQUFTRyxLQUFLVSxNQUFNLENBQUNDLFVBQVU7WUFDMUM7WUFFQSxJQUFJLENBQUUsTUFBTSxJQUFJLENBQUNpQixXQUFXLENBQUNTLFlBQVksQ0FBQ0YsTUFBTUgsR0FBR2xCLEVBQUUsR0FBSTtnQkFDeEQsTUFBTSxJQUFJakIsU0FBU0csS0FBS1UsTUFBTSxDQUFDQyxVQUFVO1lBQzFDO1lBRUEsTUFBTTJCLGNBQWMsTUFBTSxJQUFJLENBQUNWLFdBQVcsQ0FBQ1csZ0NBQWdDLENBQUNKLEtBQUtyQixFQUFFLEVBQUVpQixHQUFHWixLQUFLLEVBQUVJLFNBQVNDO1lBRXhHLE9BQU8sSUFBSSxDQUFDSyxpQkFBaUIsQ0FBQ1csbUJBQW1CLENBQUNGLGFBQWFOLElBQUk7Z0JBQ2xFUyxjQUFjO2dCQUNkQyxjQUFjO1lBQ2Y7UUFDRCxTQXpCUWQsY0FBQUEsa0JBQ0FDLG9CQUFBQSx3QkFDQUMsWUFBQUE7SUF3QlQ7QUFDRCJ9