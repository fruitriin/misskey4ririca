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
import { GlobalEventService } from "../../../core/GlobalEventService.js";
import { DI } from "../../../di-symbols.js";
import { ApiError } from "../error.js";
export const meta = {
    requireCredential: true,
    secure: true,
    errors: {
        noSuchPage: {
            message: 'No such page.',
            code: 'NO_SUCH_PAGE',
            id: '4a13ad31-6729-46b4-b9af-e86b265c2e74'
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        pageId: {
            type: 'string',
            format: 'misskey:id'
        },
        event: {
            type: 'string'
        },
        var: {}
    },
    required: [
        'pageId',
        'event'
    ]
};
export default class _class extends Endpoint {
    pagesRepository;
    userEntityService;
    globalEventService;
    constructor(pagesRepository, userEntityService, globalEventService){
        super(meta, paramDef, async (ps, me)=>{
            const page = await this.pagesRepository.findOneBy({
                id: ps.pageId
            });
            if (page == null) {
                throw new ApiError(meta.errors.noSuchPage);
            }
            this.globalEventService.publishMainStream(page.userId, 'pageEvent', {
                pageId: ps.pageId,
                event: ps.event,
                var: ps.var,
                userId: me.id,
                user: await this.userEntityService.pack(me.id, {
                    id: page.userId
                }, {
                    schema: 'UserDetailed'
                })
            });
        }), this.pagesRepository = pagesRepository, this.userEntityService = userEntityService, this.globalEventService = globalEventService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.pagesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof PagesRepository === "undefined" ? Object : PagesRepository,
        typeof UserEntityService === "undefined" ? Object : UserEntityService,
        typeof GlobalEventService === "undefined" ? Object : GlobalEventService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9wYWdlLXB1c2gudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB0eXBlIHsgUGFnZXNSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgeyBFbmRwb2ludCB9IGZyb20gJ0Avc2VydmVyL2FwaS9lbmRwb2ludC1iYXNlLmpzJztcbmltcG9ydCB7IFVzZXJFbnRpdHlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL2VudGl0aWVzL1VzZXJFbnRpdHlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEdsb2JhbEV2ZW50U2VydmljZSB9IGZyb20gJ0AvY29yZS9HbG9iYWxFdmVudFNlcnZpY2UuanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHsgQXBpRXJyb3IgfSBmcm9tICcuLi9lcnJvci5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHRyZXF1aXJlQ3JlZGVudGlhbDogdHJ1ZSxcblx0c2VjdXJlOiB0cnVlLFxuXG5cdGVycm9yczoge1xuXHRcdG5vU3VjaFBhZ2U6IHtcblx0XHRcdG1lc3NhZ2U6ICdObyBzdWNoIHBhZ2UuJyxcblx0XHRcdGNvZGU6ICdOT19TVUNIX1BBR0UnLFxuXHRcdFx0aWQ6ICc0YTEzYWQzMS02NzI5LTQ2YjQtYjlhZi1lODZiMjY1YzJlNzQnLFxuXHRcdH0sXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0cGFnZUlkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJyB9LFxuXHRcdGV2ZW50OiB7IHR5cGU6ICdzdHJpbmcnIH0sXG5cdFx0dmFyOiB7fSxcblx0fSxcblx0cmVxdWlyZWQ6IFsncGFnZUlkJywgJ2V2ZW50J10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5wYWdlc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBwYWdlc1JlcG9zaXRvcnk6IFBhZ2VzUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgdXNlckVudGl0eVNlcnZpY2U6IFVzZXJFbnRpdHlTZXJ2aWNlLFxuXHRcdHByaXZhdGUgZ2xvYmFsRXZlbnRTZXJ2aWNlOiBHbG9iYWxFdmVudFNlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHRjb25zdCBwYWdlID0gYXdhaXQgdGhpcy5wYWdlc1JlcG9zaXRvcnkuZmluZE9uZUJ5KHsgaWQ6IHBzLnBhZ2VJZCB9KTtcblx0XHRcdGlmIChwYWdlID09IG51bGwpIHtcblx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLm5vU3VjaFBhZ2UpO1xuXHRcdFx0fVxuXG5cdFx0XHR0aGlzLmdsb2JhbEV2ZW50U2VydmljZS5wdWJsaXNoTWFpblN0cmVhbShwYWdlLnVzZXJJZCwgJ3BhZ2VFdmVudCcsIHtcblx0XHRcdFx0cGFnZUlkOiBwcy5wYWdlSWQsXG5cdFx0XHRcdGV2ZW50OiBwcy5ldmVudCxcblx0XHRcdFx0dmFyOiBwcy52YXIsXG5cdFx0XHRcdHVzZXJJZDogbWUuaWQsXG5cdFx0XHRcdHVzZXI6IGF3YWl0IHRoaXMudXNlckVudGl0eVNlcnZpY2UucGFjayhtZS5pZCwgeyBpZDogcGFnZS51c2VySWQgfSwge1xuXHRcdFx0XHRcdHNjaGVtYTogJ1VzZXJEZXRhaWxlZCcsXG5cdFx0XHRcdH0pLFxuXHRcdFx0fSk7XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwiRW5kcG9pbnQiLCJVc2VyRW50aXR5U2VydmljZSIsIkdsb2JhbEV2ZW50U2VydmljZSIsIkRJIiwiQXBpRXJyb3IiLCJtZXRhIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJzZWN1cmUiLCJlcnJvcnMiLCJub1N1Y2hQYWdlIiwibWVzc2FnZSIsImNvZGUiLCJpZCIsInBhcmFtRGVmIiwidHlwZSIsInByb3BlcnRpZXMiLCJwYWdlSWQiLCJmb3JtYXQiLCJldmVudCIsInZhciIsInJlcXVpcmVkIiwicGFnZXNSZXBvc2l0b3J5IiwidXNlckVudGl0eVNlcnZpY2UiLCJnbG9iYWxFdmVudFNlcnZpY2UiLCJwcyIsIm1lIiwicGFnZSIsImZpbmRPbmVCeSIsInB1Ymxpc2hNYWluU3RyZWFtIiwidXNlcklkIiwidXNlciIsInBhY2siLCJzY2hlbWEiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsTUFBTSxFQUFFQyxVQUFVLFFBQVEsaUJBQWlCO0FBRXBELFNBQVNDLFFBQVEsUUFBUSxzQkFBZ0M7QUFDekQsU0FBU0MsaUJBQWlCLFFBQVEsOENBQXVDO0FBQ3pFLFNBQVNDLGtCQUFrQixRQUFRLHNDQUErQjtBQUNsRSxTQUFTQyxFQUFFLFFBQVEseUJBQWtCO0FBQ3JDLFNBQVNDLFFBQVEsUUFBUSxjQUFjO0FBRXZDLE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsbUJBQW1CO0lBQ25CQyxRQUFRO0lBRVJDLFFBQVE7UUFDUEMsWUFBWTtZQUNYQyxTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtRQUNMO0lBQ0Q7QUFDRCxFQUFXO0FBRVgsT0FBTyxNQUFNQyxXQUFXO0lBQ3ZCQyxNQUFNO0lBQ05DLFlBQVk7UUFDWEMsUUFBUTtZQUFFRixNQUFNO1lBQVVHLFFBQVE7UUFBYTtRQUMvQ0MsT0FBTztZQUFFSixNQUFNO1FBQVM7UUFDeEJLLEtBQUssQ0FBQztJQUNQO0lBQ0FDLFVBQVU7UUFBQztRQUFVO0tBQVE7QUFDOUIsRUFBVztBQUdYLGVBQWUscUJBQWNwQjs7OztJQUM1QixZQUNDLEFBQ1FxQixlQUFnQyxFQUV4QyxBQUFRQyxpQkFBb0MsRUFDNUMsQUFBUUMsa0JBQXNDLENBQzdDO1FBQ0QsS0FBSyxDQUFDbEIsTUFBTVEsVUFBVSxPQUFPVyxJQUFJQztZQUNoQyxNQUFNQyxPQUFPLE1BQU0sSUFBSSxDQUFDTCxlQUFlLENBQUNNLFNBQVMsQ0FBQztnQkFBRWYsSUFBSVksR0FBR1IsTUFBTTtZQUFDO1lBQ2xFLElBQUlVLFFBQVEsTUFBTTtnQkFDakIsTUFBTSxJQUFJdEIsU0FBU0MsS0FBS0csTUFBTSxDQUFDQyxVQUFVO1lBQzFDO1lBRUEsSUFBSSxDQUFDYyxrQkFBa0IsQ0FBQ0ssaUJBQWlCLENBQUNGLEtBQUtHLE1BQU0sRUFBRSxhQUFhO2dCQUNuRWIsUUFBUVEsR0FBR1IsTUFBTTtnQkFDakJFLE9BQU9NLEdBQUdOLEtBQUs7Z0JBQ2ZDLEtBQUtLLEdBQUdMLEdBQUc7Z0JBQ1hVLFFBQVFKLEdBQUdiLEVBQUU7Z0JBQ2JrQixNQUFNLE1BQU0sSUFBSSxDQUFDUixpQkFBaUIsQ0FBQ1MsSUFBSSxDQUFDTixHQUFHYixFQUFFLEVBQUU7b0JBQUVBLElBQUljLEtBQUtHLE1BQU07Z0JBQUMsR0FBRztvQkFDbkVHLFFBQVE7Z0JBQ1Q7WUFDRDtRQUNELFNBcEJRWCxrQkFBQUEsc0JBRUFDLG9CQUFBQSx3QkFDQUMscUJBQUFBO0lBa0JUO0FBQ0Q7OzsyQkF2QmFGIn0=