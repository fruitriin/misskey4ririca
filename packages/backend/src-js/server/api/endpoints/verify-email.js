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
import { Endpoint } from "../endpoint-base.js";
import { UserEntityService } from "../../../core/entities/UserEntityService.js";
import { DI } from "../../../di-symbols.js";
import { GlobalEventService } from "../../../core/GlobalEventService.js";
import { ApiError } from "../error.js";
export const meta = {
    requireCredential: false,
    tags: [
        'account'
    ],
    errors: {
        noSuchCode: {
            message: 'No such code.',
            code: 'NO_SUCH_CODE',
            id: '97c1f576-e4b8-4b8a-a6dc-9cb65e7f6f85'
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        code: {
            type: 'string'
        }
    },
    required: [
        'code'
    ]
};
export default class _class extends Endpoint {
    userProfilesRepository;
    userEntityService;
    globalEventService;
    constructor(userProfilesRepository, userEntityService, globalEventService){
        super(meta, paramDef, async (ps)=>{
            const profile = await this.userProfilesRepository.findOneBy({
                emailVerifyCode: ps.code
            });
            if (profile == null) {
                throw new ApiError(meta.errors.noSuchCode);
            }
            await this.userProfilesRepository.update({
                userId: profile.userId
            }, {
                emailVerified: true,
                emailVerifyCode: null
            });
            this.globalEventService.publishMainStream(profile.userId, 'meUpdated', await this.userEntityService.pack(profile.userId, {
                id: profile.userId
            }, {
                schema: 'MeDetailed',
                includeSecrets: true
            }));
        }), this.userProfilesRepository = userProfilesRepository, this.userEntityService = userEntityService, this.globalEventService = globalEventService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.userProfilesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof UserProfilesRepository === "undefined" ? Object : UserProfilesRepository,
        typeof UserEntityService === "undefined" ? Object : UserEntityService,
        typeof GlobalEventService === "undefined" ? Object : GlobalEventService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy92ZXJpZnktZW1haWwudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHR5cGUgeyBVc2VyUHJvZmlsZXNSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgeyBVc2VyRW50aXR5U2VydmljZSB9IGZyb20gJ0AvY29yZS9lbnRpdGllcy9Vc2VyRW50aXR5U2VydmljZS5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgeyBHbG9iYWxFdmVudFNlcnZpY2UgfSBmcm9tICdAL2NvcmUvR2xvYmFsRXZlbnRTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEFwaUVycm9yIH0gZnJvbSAnLi4vZXJyb3IuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0cmVxdWlyZUNyZWRlbnRpYWw6IGZhbHNlLFxuXG5cdHRhZ3M6IFsnYWNjb3VudCddLFxuXG5cdGVycm9yczoge1xuXHRcdG5vU3VjaENvZGU6IHtcblx0XHRcdG1lc3NhZ2U6ICdObyBzdWNoIGNvZGUuJyxcblx0XHRcdGNvZGU6ICdOT19TVUNIX0NPREUnLFxuXHRcdFx0aWQ6ICc5N2MxZjU3Ni1lNGI4LTRiOGEtYTZkYy05Y2I2NWU3ZjZmODUnLFxuXHRcdH0sXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0Y29kZTogeyB0eXBlOiAnc3RyaW5nJyB9LFxuXHR9LFxuXHRyZXF1aXJlZDogWydjb2RlJ10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS51c2VyUHJvZmlsZXNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgdXNlclByb2ZpbGVzUmVwb3NpdG9yeTogVXNlclByb2ZpbGVzUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgdXNlckVudGl0eVNlcnZpY2U6IFVzZXJFbnRpdHlTZXJ2aWNlLFxuXHRcdHByaXZhdGUgZ2xvYmFsRXZlbnRTZXJ2aWNlOiBHbG9iYWxFdmVudFNlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMpID0+IHtcblx0XHRcdGNvbnN0IHByb2ZpbGUgPSBhd2FpdCB0aGlzLnVzZXJQcm9maWxlc1JlcG9zaXRvcnkuZmluZE9uZUJ5KHtcblx0XHRcdFx0ZW1haWxWZXJpZnlDb2RlOiBwcy5jb2RlLFxuXHRcdFx0fSk7XG5cblx0XHRcdGlmIChwcm9maWxlID09IG51bGwpIHtcblx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLm5vU3VjaENvZGUpO1xuXHRcdFx0fVxuXG5cdFx0XHRhd2FpdCB0aGlzLnVzZXJQcm9maWxlc1JlcG9zaXRvcnkudXBkYXRlKHsgdXNlcklkOiBwcm9maWxlLnVzZXJJZCB9LCB7XG5cdFx0XHRcdGVtYWlsVmVyaWZpZWQ6IHRydWUsXG5cdFx0XHRcdGVtYWlsVmVyaWZ5Q29kZTogbnVsbCxcblx0XHRcdH0pO1xuXG5cdFx0XHR0aGlzLmdsb2JhbEV2ZW50U2VydmljZS5wdWJsaXNoTWFpblN0cmVhbShwcm9maWxlLnVzZXJJZCwgJ21lVXBkYXRlZCcsIGF3YWl0IHRoaXMudXNlckVudGl0eVNlcnZpY2UucGFjayhwcm9maWxlLnVzZXJJZCwgeyBpZDogcHJvZmlsZS51c2VySWQgfSwge1xuXHRcdFx0XHRzY2hlbWE6ICdNZURldGFpbGVkJyxcblx0XHRcdFx0aW5jbHVkZVNlY3JldHM6IHRydWUsXG5cdFx0XHR9KSk7XG5cdFx0fSk7XG5cdH1cbn1cblxuIl0sIm5hbWVzIjpbIkluamVjdCIsIkluamVjdGFibGUiLCJFbmRwb2ludCIsIlVzZXJFbnRpdHlTZXJ2aWNlIiwiREkiLCJHbG9iYWxFdmVudFNlcnZpY2UiLCJBcGlFcnJvciIsIm1ldGEiLCJyZXF1aXJlQ3JlZGVudGlhbCIsInRhZ3MiLCJlcnJvcnMiLCJub1N1Y2hDb2RlIiwibWVzc2FnZSIsImNvZGUiLCJpZCIsInBhcmFtRGVmIiwidHlwZSIsInByb3BlcnRpZXMiLCJyZXF1aXJlZCIsInVzZXJQcm9maWxlc1JlcG9zaXRvcnkiLCJ1c2VyRW50aXR5U2VydmljZSIsImdsb2JhbEV2ZW50U2VydmljZSIsInBzIiwicHJvZmlsZSIsImZpbmRPbmVCeSIsImVtYWlsVmVyaWZ5Q29kZSIsInVwZGF0ZSIsInVzZXJJZCIsImVtYWlsVmVyaWZpZWQiLCJwdWJsaXNoTWFpblN0cmVhbSIsInBhY2siLCJzY2hlbWEiLCJpbmNsdWRlU2VjcmV0cyJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsU0FBU0MsUUFBUSxRQUFRLHNCQUFnQztBQUV6RCxTQUFTQyxpQkFBaUIsUUFBUSw4Q0FBdUM7QUFDekUsU0FBU0MsRUFBRSxRQUFRLHlCQUFrQjtBQUNyQyxTQUFTQyxrQkFBa0IsUUFBUSxzQ0FBK0I7QUFDbEUsU0FBU0MsUUFBUSxRQUFRLGNBQWM7QUFFdkMsT0FBTyxNQUFNQyxPQUFPO0lBQ25CQyxtQkFBbUI7SUFFbkJDLE1BQU07UUFBQztLQUFVO0lBRWpCQyxRQUFRO1FBQ1BDLFlBQVk7WUFDWEMsU0FBUztZQUNUQyxNQUFNO1lBQ05DLElBQUk7UUFDTDtJQUNEO0FBQ0QsRUFBVztBQUVYLE9BQU8sTUFBTUMsV0FBVztJQUN2QkMsTUFBTTtJQUNOQyxZQUFZO1FBQ1hKLE1BQU07WUFBRUcsTUFBTTtRQUFTO0lBQ3hCO0lBQ0FFLFVBQVU7UUFBQztLQUFPO0FBQ25CLEVBQVc7QUFHWCxlQUFlLHFCQUFjaEI7Ozs7SUFDNUIsWUFDQyxBQUNRaUIsc0JBQThDLEVBRXRELEFBQVFDLGlCQUFvQyxFQUM1QyxBQUFRQyxrQkFBc0MsQ0FDN0M7UUFDRCxLQUFLLENBQUNkLE1BQU1RLFVBQVUsT0FBT087WUFDNUIsTUFBTUMsVUFBVSxNQUFNLElBQUksQ0FBQ0osc0JBQXNCLENBQUNLLFNBQVMsQ0FBQztnQkFDM0RDLGlCQUFpQkgsR0FBR1QsSUFBSTtZQUN6QjtZQUVBLElBQUlVLFdBQVcsTUFBTTtnQkFDcEIsTUFBTSxJQUFJakIsU0FBU0MsS0FBS0csTUFBTSxDQUFDQyxVQUFVO1lBQzFDO1lBRUEsTUFBTSxJQUFJLENBQUNRLHNCQUFzQixDQUFDTyxNQUFNLENBQUM7Z0JBQUVDLFFBQVFKLFFBQVFJLE1BQU07WUFBQyxHQUFHO2dCQUNwRUMsZUFBZTtnQkFDZkgsaUJBQWlCO1lBQ2xCO1lBRUEsSUFBSSxDQUFDSixrQkFBa0IsQ0FBQ1EsaUJBQWlCLENBQUNOLFFBQVFJLE1BQU0sRUFBRSxhQUFhLE1BQU0sSUFBSSxDQUFDUCxpQkFBaUIsQ0FBQ1UsSUFBSSxDQUFDUCxRQUFRSSxNQUFNLEVBQUU7Z0JBQUViLElBQUlTLFFBQVFJLE1BQU07WUFBQyxHQUFHO2dCQUNoSkksUUFBUTtnQkFDUkMsZ0JBQWdCO1lBQ2pCO1FBQ0QsU0F2QlFiLHlCQUFBQSw2QkFFQUMsb0JBQUFBLHdCQUNBQyxxQkFBQUE7SUFxQlQ7QUFDRDs7OzJCQTFCYUYifQ==