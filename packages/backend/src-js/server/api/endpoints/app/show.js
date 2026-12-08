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
import { AppEntityService } from "../../../../core/entities/AppEntityService.js";
import { DI } from "../../../../di-symbols.js";
import { ApiError } from "../../error.js";
export const meta = {
    tags: [
        'app'
    ],
    errors: {
        noSuchApp: {
            message: 'No such app.',
            code: 'NO_SUCH_APP',
            id: 'dce83913-2dc6-4093-8a7b-71dbb11718a3'
        }
    },
    res: {
        type: 'object',
        optional: false,
        nullable: false,
        ref: 'App'
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        appId: {
            type: 'string',
            format: 'misskey:id'
        }
    },
    required: [
        'appId'
    ]
};
export default class _class extends Endpoint {
    appsRepository;
    appEntityService;
    constructor(appsRepository, appEntityService){
        super(meta, paramDef, async (ps, user, token)=>{
            const isSecure = user != null && token == null;
            // Lookup app
            const ap = await this.appsRepository.findOneBy({
                id: ps.appId
            });
            if (ap == null) {
                throw new ApiError(meta.errors.noSuchApp);
            }
            return await this.appEntityService.pack(ap, user, {
                detail: true,
                includeSecret: isSecure && ap.userId === user.id
            });
        }), this.appsRepository = appsRepository, this.appEntityService = appEntityService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.appsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof AppsRepository === "undefined" ? Object : AppsRepository,
        typeof AppEntityService === "undefined" ? Object : AppEntityService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9hcHAvc2hvdy50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgdHlwZSB7IEFwcHNSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgeyBBcHBFbnRpdHlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL2VudGl0aWVzL0FwcEVudGl0eVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHsgQXBpRXJyb3IgfSBmcm9tICcuLi8uLi9lcnJvci5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ2FwcCddLFxuXG5cdGVycm9yczoge1xuXHRcdG5vU3VjaEFwcDoge1xuXHRcdFx0bWVzc2FnZTogJ05vIHN1Y2ggYXBwLicsXG5cdFx0XHRjb2RlOiAnTk9fU1VDSF9BUFAnLFxuXHRcdFx0aWQ6ICdkY2U4MzkxMy0yZGM2LTQwOTMtOGE3Yi03MWRiYjExNzE4YTMnLFxuXHRcdH0sXG5cdH0sXG5cblx0cmVzOiB7XG5cdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0cmVmOiAnQXBwJyxcblx0fSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHRhcHBJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcgfSxcblx0fSxcblx0cmVxdWlyZWQ6IFsnYXBwSWQnXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLmFwcHNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgYXBwc1JlcG9zaXRvcnk6IEFwcHNSZXBvc2l0b3J5LFxuXG5cdFx0cHJpdmF0ZSBhcHBFbnRpdHlTZXJ2aWNlOiBBcHBFbnRpdHlTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzLCB1c2VyLCB0b2tlbikgPT4ge1xuXHRcdFx0Y29uc3QgaXNTZWN1cmUgPSB1c2VyICE9IG51bGwgJiYgdG9rZW4gPT0gbnVsbDtcblxuXHRcdFx0Ly8gTG9va3VwIGFwcFxuXHRcdFx0Y29uc3QgYXAgPSBhd2FpdCB0aGlzLmFwcHNSZXBvc2l0b3J5LmZpbmRPbmVCeSh7IGlkOiBwcy5hcHBJZCB9KTtcblxuXHRcdFx0aWYgKGFwID09IG51bGwpIHtcblx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLm5vU3VjaEFwcCk7XG5cdFx0XHR9XG5cblx0XHRcdHJldHVybiBhd2FpdCB0aGlzLmFwcEVudGl0eVNlcnZpY2UucGFjayhhcCwgdXNlciwge1xuXHRcdFx0XHRkZXRhaWw6IHRydWUsXG5cdFx0XHRcdGluY2x1ZGVTZWNyZXQ6IGlzU2VjdXJlICYmIChhcC51c2VySWQgPT09IHVzZXIhLmlkKSxcblx0XHRcdH0pO1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIkVuZHBvaW50IiwiQXBwRW50aXR5U2VydmljZSIsIkRJIiwiQXBpRXJyb3IiLCJtZXRhIiwidGFncyIsImVycm9ycyIsIm5vU3VjaEFwcCIsIm1lc3NhZ2UiLCJjb2RlIiwiaWQiLCJyZXMiLCJ0eXBlIiwib3B0aW9uYWwiLCJudWxsYWJsZSIsInJlZiIsInBhcmFtRGVmIiwicHJvcGVydGllcyIsImFwcElkIiwiZm9ybWF0IiwicmVxdWlyZWQiLCJhcHBzUmVwb3NpdG9yeSIsImFwcEVudGl0eVNlcnZpY2UiLCJwcyIsInVzZXIiLCJ0b2tlbiIsImlzU2VjdXJlIiwiYXAiLCJmaW5kT25lQnkiLCJwYWNrIiwiZGV0YWlsIiwiaW5jbHVkZVNlY3JldCIsInVzZXJJZCJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsU0FBU0MsUUFBUSxRQUFRLHlCQUFnQztBQUV6RCxTQUFTQyxnQkFBZ0IsUUFBUSxnREFBc0M7QUFDdkUsU0FBU0MsRUFBRSxRQUFRLDRCQUFrQjtBQUNyQyxTQUFTQyxRQUFRLFFBQVEsaUJBQWlCO0FBRTFDLE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsTUFBTTtRQUFDO0tBQU07SUFFYkMsUUFBUTtRQUNQQyxXQUFXO1lBQ1ZDLFNBQVM7WUFDVEMsTUFBTTtZQUNOQyxJQUFJO1FBQ0w7SUFDRDtJQUVBQyxLQUFLO1FBQ0pDLE1BQU07UUFDTkMsVUFBVTtRQUFPQyxVQUFVO1FBQzNCQyxLQUFLO0lBQ047QUFDRCxFQUFXO0FBRVgsT0FBTyxNQUFNQyxXQUFXO0lBQ3ZCSixNQUFNO0lBQ05LLFlBQVk7UUFDWEMsT0FBTztZQUFFTixNQUFNO1lBQVVPLFFBQVE7UUFBYTtJQUMvQztJQUNBQyxVQUFVO1FBQUM7S0FBUTtBQUNwQixFQUFXO0FBR1gsZUFBZSxxQkFBY3BCOzs7SUFDNUIsWUFDQyxBQUNRcUIsY0FBOEIsRUFFdEMsQUFBUUMsZ0JBQWtDLENBQ3pDO1FBQ0QsS0FBSyxDQUFDbEIsTUFBTVksVUFBVSxPQUFPTyxJQUFJQyxNQUFNQztZQUN0QyxNQUFNQyxXQUFXRixRQUFRLFFBQVFDLFNBQVM7WUFFMUMsYUFBYTtZQUNiLE1BQU1FLEtBQUssTUFBTSxJQUFJLENBQUNOLGNBQWMsQ0FBQ08sU0FBUyxDQUFDO2dCQUFFbEIsSUFBSWEsR0FBR0wsS0FBSztZQUFDO1lBRTlELElBQUlTLE1BQU0sTUFBTTtnQkFDZixNQUFNLElBQUl4QixTQUFTQyxLQUFLRSxNQUFNLENBQUNDLFNBQVM7WUFDekM7WUFFQSxPQUFPLE1BQU0sSUFBSSxDQUFDZSxnQkFBZ0IsQ0FBQ08sSUFBSSxDQUFDRixJQUFJSCxNQUFNO2dCQUNqRE0sUUFBUTtnQkFDUkMsZUFBZUwsWUFBYUMsR0FBR0ssTUFBTSxLQUFLUixLQUFNZCxFQUFFO1lBQ25EO1FBQ0QsU0FsQlFXLGlCQUFBQSxxQkFFQUMsbUJBQUFBO0lBaUJUO0FBQ0Q7OzsyQkFyQmFEIn0=