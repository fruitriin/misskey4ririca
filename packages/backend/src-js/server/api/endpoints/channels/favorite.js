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
import { Endpoint } from "../../endpoint-base.js";
import { IdService } from "../../../../core/IdService.js";
import { DI } from "../../../../di-symbols.js";
import { ApiError } from "../../error.js";
export const meta = {
    tags: [
        'channels'
    ],
    requireCredential: true,
    prohibitMoved: true,
    kind: 'write:channels',
    errors: {
        noSuchChannel: {
            message: 'No such channel.',
            code: 'NO_SUCH_CHANNEL',
            id: '4938f5f3-6167-4c04-9149-6607b7542861'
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
    channelFavoritesRepository;
    idService;
    constructor(channelsRepository, channelFavoritesRepository, idService){
        super(meta, paramDef, async (ps, me)=>{
            const channel = await this.channelsRepository.findOneBy({
                id: ps.channelId
            });
            if (channel == null) {
                throw new ApiError(meta.errors.noSuchChannel);
            }
            await this.channelFavoritesRepository.insert({
                id: this.idService.gen(),
                userId: me.id,
                channelId: channel.id
            });
        }), this.channelsRepository = channelsRepository, this.channelFavoritesRepository = channelFavoritesRepository, this.idService = idService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.channelsRepository)),
    _ts_param(1, Inject(DI.channelFavoritesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof ChannelsRepository === "undefined" ? Object : ChannelsRepository,
        typeof ChannelFavoritesRepository === "undefined" ? Object : ChannelFavoritesRepository,
        typeof IdService === "undefined" ? Object : IdService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9jaGFubmVscy9mYXZvcml0ZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgdHlwZSB7IENoYW5uZWxGYXZvcml0ZXNSZXBvc2l0b3J5LCBDaGFubmVsc1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB7IElkU2VydmljZSB9IGZyb20gJ0AvY29yZS9JZFNlcnZpY2UuanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHsgQXBpRXJyb3IgfSBmcm9tICcuLi8uLi9lcnJvci5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ2NoYW5uZWxzJ10sXG5cblx0cmVxdWlyZUNyZWRlbnRpYWw6IHRydWUsXG5cblx0cHJvaGliaXRNb3ZlZDogdHJ1ZSxcblxuXHRraW5kOiAnd3JpdGU6Y2hhbm5lbHMnLFxuXG5cdGVycm9yczoge1xuXHRcdG5vU3VjaENoYW5uZWw6IHtcblx0XHRcdG1lc3NhZ2U6ICdObyBzdWNoIGNoYW5uZWwuJyxcblx0XHRcdGNvZGU6ICdOT19TVUNIX0NIQU5ORUwnLFxuXHRcdFx0aWQ6ICc0OTM4ZjVmMy02MTY3LTRjMDQtOTE0OS02NjA3Yjc1NDI4NjEnLFxuXHRcdH0sXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0Y2hhbm5lbElkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJyB9LFxuXHR9LFxuXHRyZXF1aXJlZDogWydjaGFubmVsSWQnXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLmNoYW5uZWxzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIGNoYW5uZWxzUmVwb3NpdG9yeTogQ2hhbm5lbHNSZXBvc2l0b3J5LFxuXG5cdFx0QEluamVjdChESS5jaGFubmVsRmF2b3JpdGVzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIGNoYW5uZWxGYXZvcml0ZXNSZXBvc2l0b3J5OiBDaGFubmVsRmF2b3JpdGVzUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgaWRTZXJ2aWNlOiBJZFNlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHRjb25zdCBjaGFubmVsID0gYXdhaXQgdGhpcy5jaGFubmVsc1JlcG9zaXRvcnkuZmluZE9uZUJ5KHtcblx0XHRcdFx0aWQ6IHBzLmNoYW5uZWxJZCxcblx0XHRcdH0pO1xuXG5cdFx0XHRpZiAoY2hhbm5lbCA9PSBudWxsKSB7XG5cdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5ub1N1Y2hDaGFubmVsKTtcblx0XHRcdH1cblxuXHRcdFx0YXdhaXQgdGhpcy5jaGFubmVsRmF2b3JpdGVzUmVwb3NpdG9yeS5pbnNlcnQoe1xuXHRcdFx0XHRpZDogdGhpcy5pZFNlcnZpY2UuZ2VuKCksXG5cdFx0XHRcdHVzZXJJZDogbWUuaWQsXG5cdFx0XHRcdGNoYW5uZWxJZDogY2hhbm5lbC5pZCxcblx0XHRcdH0pO1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIkVuZHBvaW50IiwiSWRTZXJ2aWNlIiwiREkiLCJBcGlFcnJvciIsIm1ldGEiLCJ0YWdzIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJwcm9oaWJpdE1vdmVkIiwia2luZCIsImVycm9ycyIsIm5vU3VjaENoYW5uZWwiLCJtZXNzYWdlIiwiY29kZSIsImlkIiwicGFyYW1EZWYiLCJ0eXBlIiwicHJvcGVydGllcyIsImNoYW5uZWxJZCIsImZvcm1hdCIsInJlcXVpcmVkIiwiY2hhbm5lbHNSZXBvc2l0b3J5IiwiY2hhbm5lbEZhdm9yaXRlc1JlcG9zaXRvcnkiLCJpZFNlcnZpY2UiLCJwcyIsIm1lIiwiY2hhbm5lbCIsImZpbmRPbmVCeSIsImluc2VydCIsImdlbiIsInVzZXJJZCJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsU0FBU0MsUUFBUSxRQUFRLHlCQUFnQztBQUV6RCxTQUFTQyxTQUFTLFFBQVEsZ0NBQXNCO0FBQ2hELFNBQVNDLEVBQUUsUUFBUSw0QkFBa0I7QUFDckMsU0FBU0MsUUFBUSxRQUFRLGlCQUFpQjtBQUUxQyxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLE1BQU07UUFBQztLQUFXO0lBRWxCQyxtQkFBbUI7SUFFbkJDLGVBQWU7SUFFZkMsTUFBTTtJQUVOQyxRQUFRO1FBQ1BDLGVBQWU7WUFDZEMsU0FBUztZQUNUQyxNQUFNO1lBQ05DLElBQUk7UUFDTDtJQUNEO0FBQ0QsRUFBVztBQUVYLE9BQU8sTUFBTUMsV0FBVztJQUN2QkMsTUFBTTtJQUNOQyxZQUFZO1FBQ1hDLFdBQVc7WUFBRUYsTUFBTTtZQUFVRyxRQUFRO1FBQWE7SUFDbkQ7SUFDQUMsVUFBVTtRQUFDO0tBQVk7QUFDeEIsRUFBVztBQUdYLGVBQWUscUJBQWNuQjs7OztJQUM1QixZQUNDLEFBQ1FvQixrQkFBc0MsRUFFOUMsQUFDUUMsMEJBQXNELEVBRTlELEFBQVFDLFNBQW9CLENBQzNCO1FBQ0QsS0FBSyxDQUFDbEIsTUFBTVUsVUFBVSxPQUFPUyxJQUFJQztZQUNoQyxNQUFNQyxVQUFVLE1BQU0sSUFBSSxDQUFDTCxrQkFBa0IsQ0FBQ00sU0FBUyxDQUFDO2dCQUN2RGIsSUFBSVUsR0FBR04sU0FBUztZQUNqQjtZQUVBLElBQUlRLFdBQVcsTUFBTTtnQkFDcEIsTUFBTSxJQUFJdEIsU0FBU0MsS0FBS0ssTUFBTSxDQUFDQyxhQUFhO1lBQzdDO1lBRUEsTUFBTSxJQUFJLENBQUNXLDBCQUEwQixDQUFDTSxNQUFNLENBQUM7Z0JBQzVDZCxJQUFJLElBQUksQ0FBQ1MsU0FBUyxDQUFDTSxHQUFHO2dCQUN0QkMsUUFBUUwsR0FBR1gsRUFBRTtnQkFDYkksV0FBV1EsUUFBUVosRUFBRTtZQUN0QjtRQUNELFNBckJRTyxxQkFBQUEseUJBR0FDLDZCQUFBQSxpQ0FFQUMsWUFBQUE7SUFpQlQ7QUFDRDs7OzJCQXhCYUY7MkJBR0FDIn0=