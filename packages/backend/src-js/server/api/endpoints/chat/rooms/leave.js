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
export const meta = {
    tags: [
        'chat'
    ],
    requireCredential: true,
    kind: 'write:chat',
    errors: {
        noSuchRoom: {
            message: 'No such room.',
            code: 'NO_SUCH_ROOM',
            id: 'cb7f3179-50e8-4389-8c30-dbe2650a67c9'
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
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
    chatService;
    constructor(chatService){
        super(meta, paramDef, async (ps, me)=>{
            await this.chatService.checkChatAvailability(me.id, 'write');
            await this.chatService.leaveRoom(me.id, ps.roomId);
        }), this.chatService = chatService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof ChatService === "undefined" ? Object : ChatService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9jaGF0L3Jvb21zL2xlYXZlLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBFbmRwb2ludCB9IGZyb20gJ0Avc2VydmVyL2FwaS9lbmRwb2ludC1iYXNlLmpzJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcbmltcG9ydCB7IENoYXRTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0NoYXRTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEFwaUVycm9yIH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2Vycm9yLmpzJztcblxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdHRhZ3M6IFsnY2hhdCddLFxuXG5cdHJlcXVpcmVDcmVkZW50aWFsOiB0cnVlLFxuXG5cdGtpbmQ6ICd3cml0ZTpjaGF0JyxcblxuXHRlcnJvcnM6IHtcblx0XHRub1N1Y2hSb29tOiB7XG5cdFx0XHRtZXNzYWdlOiAnTm8gc3VjaCByb29tLicsXG5cdFx0XHRjb2RlOiAnTk9fU1VDSF9ST09NJyxcblx0XHRcdGlkOiAnY2I3ZjMxNzktNTBlOC00Mzg5LThjMzAtZGJlMjY1MGE2N2M5Jyxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdHJvb21JZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcgfSxcblx0fSxcblx0cmVxdWlyZWQ6IFsncm9vbUlkJ10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0cHJpdmF0ZSBjaGF0U2VydmljZTogQ2hhdFNlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHRhd2FpdCB0aGlzLmNoYXRTZXJ2aWNlLmNoZWNrQ2hhdEF2YWlsYWJpbGl0eShtZS5pZCwgJ3dyaXRlJyk7XG5cblx0XHRcdGF3YWl0IHRoaXMuY2hhdFNlcnZpY2UubGVhdmVSb29tKG1lLmlkLCBwcy5yb29tSWQpO1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0YWJsZSIsIkVuZHBvaW50IiwiQ2hhdFNlcnZpY2UiLCJtZXRhIiwidGFncyIsInJlcXVpcmVDcmVkZW50aWFsIiwia2luZCIsImVycm9ycyIsIm5vU3VjaFJvb20iLCJtZXNzYWdlIiwiY29kZSIsImlkIiwicGFyYW1EZWYiLCJ0eXBlIiwicHJvcGVydGllcyIsInJvb21JZCIsImZvcm1hdCIsInJlcXVpcmVkIiwiY2hhdFNlcnZpY2UiLCJwcyIsIm1lIiwiY2hlY2tDaGF0QXZhaWxhYmlsaXR5IiwibGVhdmVSb29tIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFpQkEsVUFBVSxRQUFRLGlCQUFpQjtBQUNwRCxTQUFTQyxRQUFRLFFBQVEsNEJBQWdDO0FBRXpELFNBQVNDLFdBQVcsUUFBUSxxQ0FBd0I7QUFHcEQsT0FBTyxNQUFNQyxPQUFPO0lBQ25CQyxNQUFNO1FBQUM7S0FBTztJQUVkQyxtQkFBbUI7SUFFbkJDLE1BQU07SUFFTkMsUUFBUTtRQUNQQyxZQUFZO1lBQ1hDLFNBQVM7WUFDVEMsTUFBTTtZQUNOQyxJQUFJO1FBQ0w7SUFDRDtBQUNELEVBQVc7QUFFWCxPQUFPLE1BQU1DLFdBQVc7SUFDdkJDLE1BQU07SUFDTkMsWUFBWTtRQUNYQyxRQUFRO1lBQUVGLE1BQU07WUFBVUcsUUFBUTtRQUFhO0lBQ2hEO0lBQ0FDLFVBQVU7UUFBQztLQUFTO0FBQ3JCLEVBQVc7QUFHWCxlQUFlLHFCQUFjaEI7O0lBQzVCLFlBQ0MsQUFBUWlCLFdBQXdCLENBQy9CO1FBQ0QsS0FBSyxDQUFDZixNQUFNUyxVQUFVLE9BQU9PLElBQUlDO1lBQ2hDLE1BQU0sSUFBSSxDQUFDRixXQUFXLENBQUNHLHFCQUFxQixDQUFDRCxHQUFHVCxFQUFFLEVBQUU7WUFFcEQsTUFBTSxJQUFJLENBQUNPLFdBQVcsQ0FBQ0ksU0FBUyxDQUFDRixHQUFHVCxFQUFFLEVBQUVRLEdBQUdKLE1BQU07UUFDbEQsU0FOUUcsY0FBQUE7SUFPVDtBQUNEIn0=