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
            id: 'c0031718-d573-4e85-928e-10039f1fbb68'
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
            await this.channelFollowingService.follow(me, channel);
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

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9jaGFubmVscy9mb2xsb3cudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHR5cGUgeyBDaGFubmVsc1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcbmltcG9ydCB7IENoYW5uZWxGb2xsb3dpbmdTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0NoYW5uZWxGb2xsb3dpbmdTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEFwaUVycm9yIH0gZnJvbSAnLi4vLi4vZXJyb3IuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0dGFnczogWydjaGFubmVscyddLFxuXG5cdHJlcXVpcmVDcmVkZW50aWFsOiB0cnVlLFxuXG5cdHByb2hpYml0TW92ZWQ6IHRydWUsXG5cblx0a2luZDogJ3dyaXRlOmNoYW5uZWxzJyxcblxuXHRlcnJvcnM6IHtcblx0XHRub1N1Y2hDaGFubmVsOiB7XG5cdFx0XHRtZXNzYWdlOiAnTm8gc3VjaCBjaGFubmVsLicsXG5cdFx0XHRjb2RlOiAnTk9fU1VDSF9DSEFOTkVMJyxcblx0XHRcdGlkOiAnYzAwMzE3MTgtZDU3My00ZTg1LTkyOGUtMTAwMzlmMWZiYjY4Jyxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdGNoYW5uZWxJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcgfSxcblx0fSxcblx0cmVxdWlyZWQ6IFsnY2hhbm5lbElkJ10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5jaGFubmVsc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBjaGFubmVsc1JlcG9zaXRvcnk6IENoYW5uZWxzUmVwb3NpdG9yeSxcblx0XHRwcml2YXRlIGNoYW5uZWxGb2xsb3dpbmdTZXJ2aWNlOiBDaGFubmVsRm9sbG93aW5nU2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdGNvbnN0IGNoYW5uZWwgPSBhd2FpdCB0aGlzLmNoYW5uZWxzUmVwb3NpdG9yeS5maW5kT25lQnkoe1xuXHRcdFx0XHRpZDogcHMuY2hhbm5lbElkLFxuXHRcdFx0fSk7XG5cblx0XHRcdGlmIChjaGFubmVsID09IG51bGwpIHtcblx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLm5vU3VjaENoYW5uZWwpO1xuXHRcdFx0fVxuXG5cdFx0XHRhd2FpdCB0aGlzLmNoYW5uZWxGb2xsb3dpbmdTZXJ2aWNlLmZvbGxvdyhtZSwgY2hhbm5lbCk7XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwiRW5kcG9pbnQiLCJESSIsIkNoYW5uZWxGb2xsb3dpbmdTZXJ2aWNlIiwiQXBpRXJyb3IiLCJtZXRhIiwidGFncyIsInJlcXVpcmVDcmVkZW50aWFsIiwicHJvaGliaXRNb3ZlZCIsImtpbmQiLCJlcnJvcnMiLCJub1N1Y2hDaGFubmVsIiwibWVzc2FnZSIsImNvZGUiLCJpZCIsInBhcmFtRGVmIiwidHlwZSIsInByb3BlcnRpZXMiLCJjaGFubmVsSWQiLCJmb3JtYXQiLCJyZXF1aXJlZCIsImNoYW5uZWxzUmVwb3NpdG9yeSIsImNoYW5uZWxGb2xsb3dpbmdTZXJ2aWNlIiwicHMiLCJtZSIsImNoYW5uZWwiLCJmaW5kT25lQnkiLCJmb2xsb3ciXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsTUFBTSxFQUFFQyxVQUFVLFFBQVEsaUJBQWlCO0FBQ3BELFNBQVNDLFFBQVEsUUFBUSx5QkFBZ0M7QUFFekQsU0FBU0MsRUFBRSxRQUFRLDRCQUFrQjtBQUNyQyxTQUFTQyx1QkFBdUIsUUFBUSw4Q0FBb0M7QUFDNUUsU0FBU0MsUUFBUSxRQUFRLGlCQUFpQjtBQUUxQyxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLE1BQU07UUFBQztLQUFXO0lBRWxCQyxtQkFBbUI7SUFFbkJDLGVBQWU7SUFFZkMsTUFBTTtJQUVOQyxRQUFRO1FBQ1BDLGVBQWU7WUFDZEMsU0FBUztZQUNUQyxNQUFNO1lBQ05DLElBQUk7UUFDTDtJQUNEO0FBQ0QsRUFBVztBQUVYLE9BQU8sTUFBTUMsV0FBVztJQUN2QkMsTUFBTTtJQUNOQyxZQUFZO1FBQ1hDLFdBQVc7WUFBRUYsTUFBTTtZQUFVRyxRQUFRO1FBQWE7SUFDbkQ7SUFDQUMsVUFBVTtRQUFDO0tBQVk7QUFDeEIsRUFBVztBQUdYLGVBQWUscUJBQWNuQjs7O0lBQzVCLFlBQ0MsQUFDUW9CLGtCQUFzQyxFQUM5QyxBQUFRQyx1QkFBZ0QsQ0FDdkQ7UUFDRCxLQUFLLENBQUNqQixNQUFNVSxVQUFVLE9BQU9RLElBQUlDO1lBQ2hDLE1BQU1DLFVBQVUsTUFBTSxJQUFJLENBQUNKLGtCQUFrQixDQUFDSyxTQUFTLENBQUM7Z0JBQ3ZEWixJQUFJUyxHQUFHTCxTQUFTO1lBQ2pCO1lBRUEsSUFBSU8sV0FBVyxNQUFNO2dCQUNwQixNQUFNLElBQUlyQixTQUFTQyxLQUFLSyxNQUFNLENBQUNDLGFBQWE7WUFDN0M7WUFFQSxNQUFNLElBQUksQ0FBQ1csdUJBQXVCLENBQUNLLE1BQU0sQ0FBQ0gsSUFBSUM7UUFDL0MsU0FiUUoscUJBQUFBLHlCQUNBQywwQkFBQUE7SUFhVDtBQUNEOzs7MkJBaEJhRCJ9