function _ts_decorate(decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for(var i = decorators.length - 1; i >= 0; i--)if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
}
function _ts_metadata(k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
}
function _ts_param(paramIndex, decorator) {
    return function(target, key) {
        decorator(target, key, paramIndex);
    };
}
/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ import { Inject, Injectable } from "@nestjs/common";
import { Endpoint } from "../../../endpoint-base.js";
import { DI } from "../../../../../di-symbols.js";
import { ApiError } from "../../../error.js";
import { ChannelMutingService } from "../../../../../core/ChannelMutingService.js";
export const meta = {
    tags: [
        'channels',
        'mute'
    ],
    requireCredential: true,
    prohibitMoved: true,
    kind: 'write:channels',
    errors: {
        noSuchChannel: {
            message: 'No such Channel.',
            code: 'NO_SUCH_CHANNEL',
            id: '7174361e-d58f-31d6-2e7c-6fb830786a3f'
        },
        alreadyMuting: {
            message: 'You are already muting that user.',
            code: 'ALREADY_MUTING_CHANNEL',
            id: '5a251978-769a-da44-3e89-3931e43bb592'
        },
        expiresAtIsPast: {
            message: 'Cannot set past date to "expiresAt".',
            code: 'EXPIRES_AT_IS_PAST',
            id: '42b32236-df2c-a45f-fdbf-def67268f749'
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        channelId: {
            type: 'string',
            format: 'misskey:id'
        },
        expiresAt: {
            type: 'integer',
            nullable: true,
            description: 'A Unix Epoch timestamp that must lie in the future. `null` means an indefinite mute.'
        }
    },
    required: [
        'channelId'
    ]
};
export default class _class extends Endpoint {
    channelsRepository;
    channelMutingService;
    constructor(channelsRepository, channelMutingService){
        super(meta, paramDef, async (ps, me)=>{
            // Check if exists the channel
            const targetChannel = await this.channelsRepository.findOneBy({
                id: ps.channelId
            });
            if (!targetChannel) {
                throw new ApiError(meta.errors.noSuchChannel);
            }
            // Check if already muting
            const exist = await this.channelMutingService.isMuted({
                requestUserId: me.id,
                targetChannelId: targetChannel.id
            });
            if (exist) {
                throw new ApiError(meta.errors.alreadyMuting);
            }
            // Check if expiresAt is past
            if (ps.expiresAt && ps.expiresAt <= Date.now()) {
                throw new ApiError(meta.errors.expiresAtIsPast);
            }
            await this.channelMutingService.mute({
                requestUserId: me.id,
                targetChannelId: targetChannel.id,
                expiresAt: ps.expiresAt ? new Date(ps.expiresAt) : null
            });
        }), this.channelsRepository = channelsRepository, this.channelMutingService = channelMutingService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.channelsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof ChannelsRepository === "undefined" ? Object : ChannelsRepository,
        typeof ChannelMutingService === "undefined" ? Object : ChannelMutingService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9jaGFubmVscy9tdXRlL2NyZWF0ZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgdHlwZSB7IENoYW5uZWxzUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHsgQXBpRXJyb3IgfSBmcm9tICdAL3NlcnZlci9hcGkvZXJyb3IuanMnO1xuaW1wb3J0IHsgQ2hhbm5lbE11dGluZ1NlcnZpY2UgfSBmcm9tICdAL2NvcmUvQ2hhbm5lbE11dGluZ1NlcnZpY2UuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0dGFnczogWydjaGFubmVscycsICdtdXRlJ10sXG5cblx0cmVxdWlyZUNyZWRlbnRpYWw6IHRydWUsXG5cdHByb2hpYml0TW92ZWQ6IHRydWUsXG5cblx0a2luZDogJ3dyaXRlOmNoYW5uZWxzJyxcblxuXHRlcnJvcnM6IHtcblx0XHRub1N1Y2hDaGFubmVsOiB7XG5cdFx0XHRtZXNzYWdlOiAnTm8gc3VjaCBDaGFubmVsLicsXG5cdFx0XHRjb2RlOiAnTk9fU1VDSF9DSEFOTkVMJyxcblx0XHRcdGlkOiAnNzE3NDM2MWUtZDU4Zi0zMWQ2LTJlN2MtNmZiODMwNzg2YTNmJyxcblx0XHR9LFxuXG5cdFx0YWxyZWFkeU11dGluZzoge1xuXHRcdFx0bWVzc2FnZTogJ1lvdSBhcmUgYWxyZWFkeSBtdXRpbmcgdGhhdCB1c2VyLicsXG5cdFx0XHRjb2RlOiAnQUxSRUFEWV9NVVRJTkdfQ0hBTk5FTCcsXG5cdFx0XHRpZDogJzVhMjUxOTc4LTc2OWEtZGE0NC0zZTg5LTM5MzFlNDNiYjU5MicsXG5cdFx0fSxcblxuXHRcdGV4cGlyZXNBdElzUGFzdDoge1xuXHRcdFx0bWVzc2FnZTogJ0Nhbm5vdCBzZXQgcGFzdCBkYXRlIHRvIFwiZXhwaXJlc0F0XCIuJyxcblx0XHRcdGNvZGU6ICdFWFBJUkVTX0FUX0lTX1BBU1QnLFxuXHRcdFx0aWQ6ICc0MmIzMjIzNi1kZjJjLWE0NWYtZmRiZi1kZWY2NzI2OGY3NDknLFxuXHRcdH0sXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0Y2hhbm5lbElkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJyB9LFxuXHRcdGV4cGlyZXNBdDoge1xuXHRcdFx0dHlwZTogJ2ludGVnZXInLFxuXHRcdFx0bnVsbGFibGU6IHRydWUsXG5cdFx0XHRkZXNjcmlwdGlvbjogJ0EgVW5peCBFcG9jaCB0aW1lc3RhbXAgdGhhdCBtdXN0IGxpZSBpbiB0aGUgZnV0dXJlLiBgbnVsbGAgbWVhbnMgYW4gaW5kZWZpbml0ZSBtdXRlLicsXG5cdFx0fSxcblx0fSxcblx0cmVxdWlyZWQ6IFsnY2hhbm5lbElkJ10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5jaGFubmVsc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBjaGFubmVsc1JlcG9zaXRvcnk6IENoYW5uZWxzUmVwb3NpdG9yeSxcblx0XHRwcml2YXRlIGNoYW5uZWxNdXRpbmdTZXJ2aWNlOiBDaGFubmVsTXV0aW5nU2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdC8vIENoZWNrIGlmIGV4aXN0cyB0aGUgY2hhbm5lbFxuXHRcdFx0Y29uc3QgdGFyZ2V0Q2hhbm5lbCA9IGF3YWl0IHRoaXMuY2hhbm5lbHNSZXBvc2l0b3J5LmZpbmRPbmVCeSh7IGlkOiBwcy5jaGFubmVsSWQgfSk7XG5cdFx0XHRpZiAoIXRhcmdldENoYW5uZWwpIHtcblx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLm5vU3VjaENoYW5uZWwpO1xuXHRcdFx0fVxuXG5cdFx0XHQvLyBDaGVjayBpZiBhbHJlYWR5IG11dGluZ1xuXHRcdFx0Y29uc3QgZXhpc3QgPSBhd2FpdCB0aGlzLmNoYW5uZWxNdXRpbmdTZXJ2aWNlLmlzTXV0ZWQoe1xuXHRcdFx0XHRyZXF1ZXN0VXNlcklkOiBtZS5pZCxcblx0XHRcdFx0dGFyZ2V0Q2hhbm5lbElkOiB0YXJnZXRDaGFubmVsLmlkLFxuXHRcdFx0fSk7XG5cdFx0XHRpZiAoZXhpc3QpIHtcblx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLmFscmVhZHlNdXRpbmcpO1xuXHRcdFx0fVxuXG5cdFx0XHQvLyBDaGVjayBpZiBleHBpcmVzQXQgaXMgcGFzdFxuXHRcdFx0aWYgKHBzLmV4cGlyZXNBdCAmJiBwcy5leHBpcmVzQXQgPD0gRGF0ZS5ub3coKSkge1xuXHRcdFx0XHR0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMuZXhwaXJlc0F0SXNQYXN0KTtcblx0XHRcdH1cblxuXHRcdFx0YXdhaXQgdGhpcy5jaGFubmVsTXV0aW5nU2VydmljZS5tdXRlKHtcblx0XHRcdFx0cmVxdWVzdFVzZXJJZDogbWUuaWQsXG5cdFx0XHRcdHRhcmdldENoYW5uZWxJZDogdGFyZ2V0Q2hhbm5lbC5pZCxcblx0XHRcdFx0ZXhwaXJlc0F0OiBwcy5leHBpcmVzQXQgPyBuZXcgRGF0ZShwcy5leHBpcmVzQXQpIDogbnVsbCxcblx0XHRcdH0pO1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIkVuZHBvaW50IiwiREkiLCJBcGlFcnJvciIsIkNoYW5uZWxNdXRpbmdTZXJ2aWNlIiwibWV0YSIsInRhZ3MiLCJyZXF1aXJlQ3JlZGVudGlhbCIsInByb2hpYml0TW92ZWQiLCJraW5kIiwiZXJyb3JzIiwibm9TdWNoQ2hhbm5lbCIsIm1lc3NhZ2UiLCJjb2RlIiwiaWQiLCJhbHJlYWR5TXV0aW5nIiwiZXhwaXJlc0F0SXNQYXN0IiwicGFyYW1EZWYiLCJ0eXBlIiwicHJvcGVydGllcyIsImNoYW5uZWxJZCIsImZvcm1hdCIsImV4cGlyZXNBdCIsIm51bGxhYmxlIiwiZGVzY3JpcHRpb24iLCJyZXF1aXJlZCIsImNoYW5uZWxzUmVwb3NpdG9yeSIsImNoYW5uZWxNdXRpbmdTZXJ2aWNlIiwicHMiLCJtZSIsInRhcmdldENoYW5uZWwiLCJmaW5kT25lQnkiLCJleGlzdCIsImlzTXV0ZWQiLCJyZXF1ZXN0VXNlcklkIiwidGFyZ2V0Q2hhbm5lbElkIiwiRGF0ZSIsIm5vdyIsIm11dGUiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsTUFBTSxFQUFFQyxVQUFVLFFBQVEsaUJBQWlCO0FBQ3BELFNBQVNDLFFBQVEsUUFBUSw0QkFBZ0M7QUFFekQsU0FBU0MsRUFBRSxRQUFRLCtCQUFrQjtBQUNyQyxTQUFTQyxRQUFRLFFBQVEsb0JBQXdCO0FBQ2pELFNBQVNDLG9CQUFvQixRQUFRLDhDQUFpQztBQUV0RSxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLE1BQU07UUFBQztRQUFZO0tBQU87SUFFMUJDLG1CQUFtQjtJQUNuQkMsZUFBZTtJQUVmQyxNQUFNO0lBRU5DLFFBQVE7UUFDUEMsZUFBZTtZQUNkQyxTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtRQUNMO1FBRUFDLGVBQWU7WUFDZEgsU0FBUztZQUNUQyxNQUFNO1lBQ05DLElBQUk7UUFDTDtRQUVBRSxpQkFBaUI7WUFDaEJKLFNBQVM7WUFDVEMsTUFBTTtZQUNOQyxJQUFJO1FBQ0w7SUFDRDtBQUNELEVBQVc7QUFFWCxPQUFPLE1BQU1HLFdBQVc7SUFDdkJDLE1BQU07SUFDTkMsWUFBWTtRQUNYQyxXQUFXO1lBQUVGLE1BQU07WUFBVUcsUUFBUTtRQUFhO1FBQ2xEQyxXQUFXO1lBQ1ZKLE1BQU07WUFDTkssVUFBVTtZQUNWQyxhQUFhO1FBQ2Q7SUFDRDtJQUNBQyxVQUFVO1FBQUM7S0FBWTtBQUN4QixFQUFXO0FBR1gsZUFBZSxxQkFBY3hCOzs7SUFDNUIsWUFDQyxBQUNReUIsa0JBQXNDLEVBQzlDLEFBQVFDLG9CQUEwQyxDQUNqRDtRQUNELEtBQUssQ0FBQ3RCLE1BQU1ZLFVBQVUsT0FBT1csSUFBSUM7WUFDaEMsOEJBQThCO1lBQzlCLE1BQU1DLGdCQUFnQixNQUFNLElBQUksQ0FBQ0osa0JBQWtCLENBQUNLLFNBQVMsQ0FBQztnQkFBRWpCLElBQUljLEdBQUdSLFNBQVM7WUFBQztZQUNqRixJQUFJLENBQUNVLGVBQWU7Z0JBQ25CLE1BQU0sSUFBSTNCLFNBQVNFLEtBQUtLLE1BQU0sQ0FBQ0MsYUFBYTtZQUM3QztZQUVBLDBCQUEwQjtZQUMxQixNQUFNcUIsUUFBUSxNQUFNLElBQUksQ0FBQ0wsb0JBQW9CLENBQUNNLE9BQU8sQ0FBQztnQkFDckRDLGVBQWVMLEdBQUdmLEVBQUU7Z0JBQ3BCcUIsaUJBQWlCTCxjQUFjaEIsRUFBRTtZQUNsQztZQUNBLElBQUlrQixPQUFPO2dCQUNWLE1BQU0sSUFBSTdCLFNBQVNFLEtBQUtLLE1BQU0sQ0FBQ0ssYUFBYTtZQUM3QztZQUVBLDZCQUE2QjtZQUM3QixJQUFJYSxHQUFHTixTQUFTLElBQUlNLEdBQUdOLFNBQVMsSUFBSWMsS0FBS0MsR0FBRyxJQUFJO2dCQUMvQyxNQUFNLElBQUlsQyxTQUFTRSxLQUFLSyxNQUFNLENBQUNNLGVBQWU7WUFDL0M7WUFFQSxNQUFNLElBQUksQ0FBQ1csb0JBQW9CLENBQUNXLElBQUksQ0FBQztnQkFDcENKLGVBQWVMLEdBQUdmLEVBQUU7Z0JBQ3BCcUIsaUJBQWlCTCxjQUFjaEIsRUFBRTtnQkFDakNRLFdBQVdNLEdBQUdOLFNBQVMsR0FBRyxJQUFJYyxLQUFLUixHQUFHTixTQUFTLElBQUk7WUFDcEQ7UUFDRCxTQTdCUUkscUJBQUFBLHlCQUNBQyx1QkFBQUE7SUE2QlQ7QUFDRDs7OzJCQWhDYUQifQ==