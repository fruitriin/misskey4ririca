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
import { ChannelFollowingService } from "../../../../core/ChannelFollowingService.js";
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
            id: '19959ee9-0153-4c51-bbd9-a98c49dc59d6'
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
    channelFollowingService;
    constructor(channelsRepository, channelFollowingService){
        super(meta, paramDef, async (ps, me)=>{
            const channel = await this.channelsRepository.findOneBy({
                id: ps.channelId
            });
            if (channel == null) {
                throw new ApiError(meta.errors.noSuchChannel);
            }
            await this.channelFollowingService.unfollow(me, channel);
        }), this.channelsRepository = channelsRepository, this.channelFollowingService = channelFollowingService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.channelsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof ChannelsRepository === "undefined" ? Object : ChannelsRepository,
        typeof ChannelFollowingService === "undefined" ? Object : ChannelFollowingService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9jaGFubmVscy91bmZvbGxvdy50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgdHlwZSB7IENoYW5uZWxzUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHsgQ2hhbm5lbEZvbGxvd2luZ1NlcnZpY2UgfSBmcm9tICdAL2NvcmUvQ2hhbm5lbEZvbGxvd2luZ1NlcnZpY2UuanMnO1xuaW1wb3J0IHsgQXBpRXJyb3IgfSBmcm9tICcuLi8uLi9lcnJvci5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ2NoYW5uZWxzJ10sXG5cblx0cmVxdWlyZUNyZWRlbnRpYWw6IHRydWUsXG5cblx0cHJvaGliaXRNb3ZlZDogdHJ1ZSxcblxuXHRraW5kOiAnd3JpdGU6Y2hhbm5lbHMnLFxuXG5cdGVycm9yczoge1xuXHRcdG5vU3VjaENoYW5uZWw6IHtcblx0XHRcdG1lc3NhZ2U6ICdObyBzdWNoIGNoYW5uZWwuJyxcblx0XHRcdGNvZGU6ICdOT19TVUNIX0NIQU5ORUwnLFxuXHRcdFx0aWQ6ICcxOTk1OWVlOS0wMTUzLTRjNTEtYmJkOS1hOThjNDlkYzU5ZDYnLFxuXHRcdH0sXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0Y2hhbm5lbElkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJyB9LFxuXHR9LFxuXHRyZXF1aXJlZDogWydjaGFubmVsSWQnXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLmNoYW5uZWxzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIGNoYW5uZWxzUmVwb3NpdG9yeTogQ2hhbm5lbHNSZXBvc2l0b3J5LFxuXHRcdHByaXZhdGUgY2hhbm5lbEZvbGxvd2luZ1NlcnZpY2U6IENoYW5uZWxGb2xsb3dpbmdTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzLCBtZSkgPT4ge1xuXHRcdFx0Y29uc3QgY2hhbm5lbCA9IGF3YWl0IHRoaXMuY2hhbm5lbHNSZXBvc2l0b3J5LmZpbmRPbmVCeSh7XG5cdFx0XHRcdGlkOiBwcy5jaGFubmVsSWQsXG5cdFx0XHR9KTtcblxuXHRcdFx0aWYgKGNoYW5uZWwgPT0gbnVsbCkge1xuXHRcdFx0XHR0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMubm9TdWNoQ2hhbm5lbCk7XG5cdFx0XHR9XG5cblx0XHRcdGF3YWl0IHRoaXMuY2hhbm5lbEZvbGxvd2luZ1NlcnZpY2UudW5mb2xsb3cobWUsIGNoYW5uZWwpO1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIkVuZHBvaW50IiwiREkiLCJDaGFubmVsRm9sbG93aW5nU2VydmljZSIsIkFwaUVycm9yIiwibWV0YSIsInRhZ3MiLCJyZXF1aXJlQ3JlZGVudGlhbCIsInByb2hpYml0TW92ZWQiLCJraW5kIiwiZXJyb3JzIiwibm9TdWNoQ2hhbm5lbCIsIm1lc3NhZ2UiLCJjb2RlIiwiaWQiLCJwYXJhbURlZiIsInR5cGUiLCJwcm9wZXJ0aWVzIiwiY2hhbm5lbElkIiwiZm9ybWF0IiwicmVxdWlyZWQiLCJjaGFubmVsc1JlcG9zaXRvcnkiLCJjaGFubmVsRm9sbG93aW5nU2VydmljZSIsInBzIiwibWUiLCJjaGFubmVsIiwiZmluZE9uZUJ5IiwidW5mb2xsb3ciXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsTUFBTSxFQUFFQyxVQUFVLFFBQVEsaUJBQWlCO0FBQ3BELFNBQVNDLFFBQVEsUUFBUSx5QkFBZ0M7QUFFekQsU0FBU0MsRUFBRSxRQUFRLDRCQUFrQjtBQUNyQyxTQUFTQyx1QkFBdUIsUUFBUSw4Q0FBb0M7QUFDNUUsU0FBU0MsUUFBUSxRQUFRLGlCQUFpQjtBQUUxQyxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLE1BQU07UUFBQztLQUFXO0lBRWxCQyxtQkFBbUI7SUFFbkJDLGVBQWU7SUFFZkMsTUFBTTtJQUVOQyxRQUFRO1FBQ1BDLGVBQWU7WUFDZEMsU0FBUztZQUNUQyxNQUFNO1lBQ05DLElBQUk7UUFDTDtJQUNEO0FBQ0QsRUFBVztBQUVYLE9BQU8sTUFBTUMsV0FBVztJQUN2QkMsTUFBTTtJQUNOQyxZQUFZO1FBQ1hDLFdBQVc7WUFBRUYsTUFBTTtZQUFVRyxRQUFRO1FBQWE7SUFDbkQ7SUFDQUMsVUFBVTtRQUFDO0tBQVk7QUFDeEIsRUFBVztBQUdYLGVBQWUscUJBQWNuQjs7O0lBQzVCLFlBQ0MsQUFDUW9CLGtCQUFzQyxFQUM5QyxBQUFRQyx1QkFBZ0QsQ0FDdkQ7UUFDRCxLQUFLLENBQUNqQixNQUFNVSxVQUFVLE9BQU9RLElBQUlDO1lBQ2hDLE1BQU1DLFVBQVUsTUFBTSxJQUFJLENBQUNKLGtCQUFrQixDQUFDSyxTQUFTLENBQUM7Z0JBQ3ZEWixJQUFJUyxHQUFHTCxTQUFTO1lBQ2pCO1lBRUEsSUFBSU8sV0FBVyxNQUFNO2dCQUNwQixNQUFNLElBQUlyQixTQUFTQyxLQUFLSyxNQUFNLENBQUNDLGFBQWE7WUFDN0M7WUFFQSxNQUFNLElBQUksQ0FBQ1csdUJBQXVCLENBQUNLLFFBQVEsQ0FBQ0gsSUFBSUM7UUFDakQsU0FiUUoscUJBQUFBLHlCQUNBQywwQkFBQUE7SUFhVDtBQUNEOzs7MkJBaEJhRCJ9