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
import { ChannelMutingService } from "../../../../../core/ChannelMutingService.js";
import { ApiError } from "../../../error.js";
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
            id: 'e7998769-6e94-d9c2-6b8f-94a527314aba'
        },
        notMuting: {
            message: 'You are not muting that channel.',
            code: 'NOT_MUTING_CHANNEL',
            id: '14d55962-6ea8-d990-1333-d6bef78dc2ab'
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        channelId: {
            type: 'string',
            format: 'misskey:id'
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
            // Check muting
            const exist = await this.channelMutingService.isMuted({
                requestUserId: me.id,
                targetChannelId: targetChannel.id
            });
            if (!exist) {
                throw new ApiError(meta.errors.notMuting);
            }
            await this.channelMutingService.unmute({
                requestUserId: me.id,
                targetChannelId: targetChannel.id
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

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9jaGFubmVscy9tdXRlL2RlbGV0ZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgdHlwZSB7IENoYW5uZWxzUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHsgQ2hhbm5lbE11dGluZ1NlcnZpY2UgfSBmcm9tICdAL2NvcmUvQ2hhbm5lbE11dGluZ1NlcnZpY2UuanMnO1xuaW1wb3J0IHsgQXBpRXJyb3IgfSBmcm9tICdAL3NlcnZlci9hcGkvZXJyb3IuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0dGFnczogWydjaGFubmVscycsICdtdXRlJ10sXG5cblx0cmVxdWlyZUNyZWRlbnRpYWw6IHRydWUsXG5cdHByb2hpYml0TW92ZWQ6IHRydWUsXG5cblx0a2luZDogJ3dyaXRlOmNoYW5uZWxzJyxcblxuXHRlcnJvcnM6IHtcblx0XHRub1N1Y2hDaGFubmVsOiB7XG5cdFx0XHRtZXNzYWdlOiAnTm8gc3VjaCBDaGFubmVsLicsXG5cdFx0XHRjb2RlOiAnTk9fU1VDSF9DSEFOTkVMJyxcblx0XHRcdGlkOiAnZTc5OTg3NjktNmU5NC1kOWMyLTZiOGYtOTRhNTI3MzE0YWJhJyxcblx0XHR9LFxuXG5cdFx0bm90TXV0aW5nOiB7XG5cdFx0XHRtZXNzYWdlOiAnWW91IGFyZSBub3QgbXV0aW5nIHRoYXQgY2hhbm5lbC4nLFxuXHRcdFx0Y29kZTogJ05PVF9NVVRJTkdfQ0hBTk5FTCcsXG5cdFx0XHRpZDogJzE0ZDU1OTYyLTZlYTgtZDk5MC0xMzMzLWQ2YmVmNzhkYzJhYicsXG5cdFx0fSxcblx0fSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHRjaGFubmVsSWQ6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnIH0sXG5cdH0sXG5cdHJlcXVpcmVkOiBbJ2NoYW5uZWxJZCddLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkuY2hhbm5lbHNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgY2hhbm5lbHNSZXBvc2l0b3J5OiBDaGFubmVsc1JlcG9zaXRvcnksXG5cdFx0cHJpdmF0ZSBjaGFubmVsTXV0aW5nU2VydmljZTogQ2hhbm5lbE11dGluZ1NlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHQvLyBDaGVjayBpZiBleGlzdHMgdGhlIGNoYW5uZWxcblx0XHRcdGNvbnN0IHRhcmdldENoYW5uZWwgPSBhd2FpdCB0aGlzLmNoYW5uZWxzUmVwb3NpdG9yeS5maW5kT25lQnkoeyBpZDogcHMuY2hhbm5lbElkIH0pO1xuXHRcdFx0aWYgKCF0YXJnZXRDaGFubmVsKSB7XG5cdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5ub1N1Y2hDaGFubmVsKTtcblx0XHRcdH1cblxuXHRcdFx0Ly8gQ2hlY2sgbXV0aW5nXG5cdFx0XHRjb25zdCBleGlzdCA9IGF3YWl0IHRoaXMuY2hhbm5lbE11dGluZ1NlcnZpY2UuaXNNdXRlZCh7XG5cdFx0XHRcdHJlcXVlc3RVc2VySWQ6IG1lLmlkLFxuXHRcdFx0XHR0YXJnZXRDaGFubmVsSWQ6IHRhcmdldENoYW5uZWwuaWQsXG5cdFx0XHR9KTtcblx0XHRcdGlmICghZXhpc3QpIHtcblx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLm5vdE11dGluZyk7XG5cdFx0XHR9XG5cblx0XHRcdGF3YWl0IHRoaXMuY2hhbm5lbE11dGluZ1NlcnZpY2UudW5tdXRlKHtcblx0XHRcdFx0cmVxdWVzdFVzZXJJZDogbWUuaWQsXG5cdFx0XHRcdHRhcmdldENoYW5uZWxJZDogdGFyZ2V0Q2hhbm5lbC5pZCxcblx0XHRcdH0pO1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIkVuZHBvaW50IiwiREkiLCJDaGFubmVsTXV0aW5nU2VydmljZSIsIkFwaUVycm9yIiwibWV0YSIsInRhZ3MiLCJyZXF1aXJlQ3JlZGVudGlhbCIsInByb2hpYml0TW92ZWQiLCJraW5kIiwiZXJyb3JzIiwibm9TdWNoQ2hhbm5lbCIsIm1lc3NhZ2UiLCJjb2RlIiwiaWQiLCJub3RNdXRpbmciLCJwYXJhbURlZiIsInR5cGUiLCJwcm9wZXJ0aWVzIiwiY2hhbm5lbElkIiwiZm9ybWF0IiwicmVxdWlyZWQiLCJjaGFubmVsc1JlcG9zaXRvcnkiLCJjaGFubmVsTXV0aW5nU2VydmljZSIsInBzIiwibWUiLCJ0YXJnZXRDaGFubmVsIiwiZmluZE9uZUJ5IiwiZXhpc3QiLCJpc011dGVkIiwicmVxdWVzdFVzZXJJZCIsInRhcmdldENoYW5uZWxJZCIsInVubXV0ZSJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsU0FBU0MsUUFBUSxRQUFRLDRCQUFnQztBQUV6RCxTQUFTQyxFQUFFLFFBQVEsK0JBQWtCO0FBQ3JDLFNBQVNDLG9CQUFvQixRQUFRLDhDQUFpQztBQUN0RSxTQUFTQyxRQUFRLFFBQVEsb0JBQXdCO0FBRWpELE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsTUFBTTtRQUFDO1FBQVk7S0FBTztJQUUxQkMsbUJBQW1CO0lBQ25CQyxlQUFlO0lBRWZDLE1BQU07SUFFTkMsUUFBUTtRQUNQQyxlQUFlO1lBQ2RDLFNBQVM7WUFDVEMsTUFBTTtZQUNOQyxJQUFJO1FBQ0w7UUFFQUMsV0FBVztZQUNWSCxTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtRQUNMO0lBQ0Q7QUFDRCxFQUFXO0FBRVgsT0FBTyxNQUFNRSxXQUFXO0lBQ3ZCQyxNQUFNO0lBQ05DLFlBQVk7UUFDWEMsV0FBVztZQUFFRixNQUFNO1lBQVVHLFFBQVE7UUFBYTtJQUNuRDtJQUNBQyxVQUFVO1FBQUM7S0FBWTtBQUN4QixFQUFXO0FBR1gsZUFBZSxxQkFBY3BCOzs7SUFDNUIsWUFDQyxBQUNRcUIsa0JBQXNDLEVBQzlDLEFBQVFDLG9CQUEwQyxDQUNqRDtRQUNELEtBQUssQ0FBQ2xCLE1BQU1XLFVBQVUsT0FBT1EsSUFBSUM7WUFDaEMsOEJBQThCO1lBQzlCLE1BQU1DLGdCQUFnQixNQUFNLElBQUksQ0FBQ0osa0JBQWtCLENBQUNLLFNBQVMsQ0FBQztnQkFBRWIsSUFBSVUsR0FBR0wsU0FBUztZQUFDO1lBQ2pGLElBQUksQ0FBQ08sZUFBZTtnQkFDbkIsTUFBTSxJQUFJdEIsU0FBU0MsS0FBS0ssTUFBTSxDQUFDQyxhQUFhO1lBQzdDO1lBRUEsZUFBZTtZQUNmLE1BQU1pQixRQUFRLE1BQU0sSUFBSSxDQUFDTCxvQkFBb0IsQ0FBQ00sT0FBTyxDQUFDO2dCQUNyREMsZUFBZUwsR0FBR1gsRUFBRTtnQkFDcEJpQixpQkFBaUJMLGNBQWNaLEVBQUU7WUFDbEM7WUFDQSxJQUFJLENBQUNjLE9BQU87Z0JBQ1gsTUFBTSxJQUFJeEIsU0FBU0MsS0FBS0ssTUFBTSxDQUFDSyxTQUFTO1lBQ3pDO1lBRUEsTUFBTSxJQUFJLENBQUNRLG9CQUFvQixDQUFDUyxNQUFNLENBQUM7Z0JBQ3RDRixlQUFlTCxHQUFHWCxFQUFFO2dCQUNwQmlCLGlCQUFpQkwsY0FBY1osRUFBRTtZQUNsQztRQUNELFNBdkJRUSxxQkFBQUEseUJBQ0FDLHVCQUFBQTtJQXVCVDtBQUNEOzs7MkJBMUJhRCJ9