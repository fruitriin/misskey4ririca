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
            id: '353c68dd-131a-476c-aa99-88a345e83668'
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
    constructor(channelsRepository, channelFavoritesRepository){
        super(meta, paramDef, async (ps, me)=>{
            const channel = await this.channelsRepository.findOneBy({
                id: ps.channelId
            });
            if (channel == null) {
                throw new ApiError(meta.errors.noSuchChannel);
            }
            await this.channelFavoritesRepository.delete({
                userId: me.id,
                channelId: channel.id
            });
        }), this.channelsRepository = channelsRepository, this.channelFavoritesRepository = channelFavoritesRepository;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.channelsRepository)),
    _ts_param(1, Inject(DI.channelFavoritesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof ChannelsRepository === "undefined" ? Object : ChannelsRepository,
        typeof ChannelFavoritesRepository === "undefined" ? Object : ChannelFavoritesRepository
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9jaGFubmVscy91bmZhdm9yaXRlLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBFbmRwb2ludCB9IGZyb20gJ0Avc2VydmVyL2FwaS9lbmRwb2ludC1iYXNlLmpzJztcbmltcG9ydCB0eXBlIHsgQ2hhbm5lbEZhdm9yaXRlc1JlcG9zaXRvcnksIENoYW5uZWxzUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHsgQXBpRXJyb3IgfSBmcm9tICcuLi8uLi9lcnJvci5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ2NoYW5uZWxzJ10sXG5cblx0cmVxdWlyZUNyZWRlbnRpYWw6IHRydWUsXG5cblx0cHJvaGliaXRNb3ZlZDogdHJ1ZSxcblxuXHRraW5kOiAnd3JpdGU6Y2hhbm5lbHMnLFxuXG5cdGVycm9yczoge1xuXHRcdG5vU3VjaENoYW5uZWw6IHtcblx0XHRcdG1lc3NhZ2U6ICdObyBzdWNoIGNoYW5uZWwuJyxcblx0XHRcdGNvZGU6ICdOT19TVUNIX0NIQU5ORUwnLFxuXHRcdFx0aWQ6ICczNTNjNjhkZC0xMzFhLTQ3NmMtYWE5OS04OGEzNDVlODM2NjgnLFxuXHRcdH0sXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0Y2hhbm5lbElkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJyB9LFxuXHR9LFxuXHRyZXF1aXJlZDogWydjaGFubmVsSWQnXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLmNoYW5uZWxzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIGNoYW5uZWxzUmVwb3NpdG9yeTogQ2hhbm5lbHNSZXBvc2l0b3J5LFxuXG5cdFx0QEluamVjdChESS5jaGFubmVsRmF2b3JpdGVzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIGNoYW5uZWxGYXZvcml0ZXNSZXBvc2l0b3J5OiBDaGFubmVsRmF2b3JpdGVzUmVwb3NpdG9yeSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdGNvbnN0IGNoYW5uZWwgPSBhd2FpdCB0aGlzLmNoYW5uZWxzUmVwb3NpdG9yeS5maW5kT25lQnkoe1xuXHRcdFx0XHRpZDogcHMuY2hhbm5lbElkLFxuXHRcdFx0fSk7XG5cblx0XHRcdGlmIChjaGFubmVsID09IG51bGwpIHtcblx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLm5vU3VjaENoYW5uZWwpO1xuXHRcdFx0fVxuXG5cdFx0XHRhd2FpdCB0aGlzLmNoYW5uZWxGYXZvcml0ZXNSZXBvc2l0b3J5LmRlbGV0ZSh7XG5cdFx0XHRcdHVzZXJJZDogbWUuaWQsXG5cdFx0XHRcdGNoYW5uZWxJZDogY2hhbm5lbC5pZCxcblx0XHRcdH0pO1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIkVuZHBvaW50IiwiREkiLCJBcGlFcnJvciIsIm1ldGEiLCJ0YWdzIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJwcm9oaWJpdE1vdmVkIiwia2luZCIsImVycm9ycyIsIm5vU3VjaENoYW5uZWwiLCJtZXNzYWdlIiwiY29kZSIsImlkIiwicGFyYW1EZWYiLCJ0eXBlIiwicHJvcGVydGllcyIsImNoYW5uZWxJZCIsImZvcm1hdCIsInJlcXVpcmVkIiwiY2hhbm5lbHNSZXBvc2l0b3J5IiwiY2hhbm5lbEZhdm9yaXRlc1JlcG9zaXRvcnkiLCJwcyIsIm1lIiwiY2hhbm5lbCIsImZpbmRPbmVCeSIsImRlbGV0ZSIsInVzZXJJZCJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsU0FBU0MsUUFBUSxRQUFRLHlCQUFnQztBQUV6RCxTQUFTQyxFQUFFLFFBQVEsNEJBQWtCO0FBQ3JDLFNBQVNDLFFBQVEsUUFBUSxpQkFBaUI7QUFFMUMsT0FBTyxNQUFNQyxPQUFPO0lBQ25CQyxNQUFNO1FBQUM7S0FBVztJQUVsQkMsbUJBQW1CO0lBRW5CQyxlQUFlO0lBRWZDLE1BQU07SUFFTkMsUUFBUTtRQUNQQyxlQUFlO1lBQ2RDLFNBQVM7WUFDVEMsTUFBTTtZQUNOQyxJQUFJO1FBQ0w7SUFDRDtBQUNELEVBQVc7QUFFWCxPQUFPLE1BQU1DLFdBQVc7SUFDdkJDLE1BQU07SUFDTkMsWUFBWTtRQUNYQyxXQUFXO1lBQUVGLE1BQU07WUFBVUcsUUFBUTtRQUFhO0lBQ25EO0lBQ0FDLFVBQVU7UUFBQztLQUFZO0FBQ3hCLEVBQVc7QUFHWCxlQUFlLHFCQUFjbEI7OztJQUM1QixZQUNDLEFBQ1FtQixrQkFBc0MsRUFFOUMsQUFDUUMsMEJBQXNELENBQzdEO1FBQ0QsS0FBSyxDQUFDakIsTUFBTVUsVUFBVSxPQUFPUSxJQUFJQztZQUNoQyxNQUFNQyxVQUFVLE1BQU0sSUFBSSxDQUFDSixrQkFBa0IsQ0FBQ0ssU0FBUyxDQUFDO2dCQUN2RFosSUFBSVMsR0FBR0wsU0FBUztZQUNqQjtZQUVBLElBQUlPLFdBQVcsTUFBTTtnQkFDcEIsTUFBTSxJQUFJckIsU0FBU0MsS0FBS0ssTUFBTSxDQUFDQyxhQUFhO1lBQzdDO1lBRUEsTUFBTSxJQUFJLENBQUNXLDBCQUEwQixDQUFDSyxNQUFNLENBQUM7Z0JBQzVDQyxRQUFRSixHQUFHVixFQUFFO2dCQUNiSSxXQUFXTyxRQUFRWCxFQUFFO1lBQ3RCO1FBQ0QsU0FsQlFPLHFCQUFBQSx5QkFHQUMsNkJBQUFBO0lBZ0JUO0FBQ0Q7OzsyQkFyQmFEOzJCQUdBQyJ9