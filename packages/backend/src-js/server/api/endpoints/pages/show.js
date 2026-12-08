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
 */ import { IsNull } from "typeorm";
import { Inject, Injectable } from "@nestjs/common";
import { Endpoint } from "../../endpoint-base.js";
import { PageEntityService } from "../../../../core/entities/PageEntityService.js";
import { DI } from "../../../../di-symbols.js";
import { ApiError } from "../../error.js";
export const meta = {
    tags: [
        'pages'
    ],
    requireCredential: false,
    res: {
        type: 'object',
        optional: false,
        nullable: false,
        ref: 'Page'
    },
    errors: {
        noSuchPage: {
            message: 'No such page.',
            code: 'NO_SUCH_PAGE',
            id: '222120c0-3ead-4528-811b-b96f233388d7'
        }
    }
};
export const paramDef = {
    anyOf: [
        {
            type: 'object',
            properties: {
                pageId: {
                    type: 'string',
                    format: 'misskey:id'
                }
            },
            required: [
                'pageId'
            ]
        },
        {
            type: 'object',
            properties: {
                name: {
                    type: 'string'
                },
                username: {
                    type: 'string'
                }
            },
            required: [
                'name',
                'username'
            ]
        }
    ]
};
export default class _class extends Endpoint {
    usersRepository;
    pagesRepository;
    pageEntityService;
    constructor(usersRepository, pagesRepository, pageEntityService){
        super(meta, paramDef, async (ps, me)=>{
            let page = null;
            if ('pageId' in ps) {
                page = await this.pagesRepository.findOneBy({
                    id: ps.pageId
                });
            } else {
                const author = await this.usersRepository.findOneBy({
                    host: IsNull(),
                    usernameLower: ps.username.toLowerCase()
                });
                if (author) {
                    page = await this.pagesRepository.findOneBy({
                        name: ps.name,
                        userId: author.id
                    });
                }
            }
            if (page == null) {
                throw new ApiError(meta.errors.noSuchPage);
            }
            return await this.pageEntityService.pack(page, me);
        }), this.usersRepository = usersRepository, this.pagesRepository = pagesRepository, this.pageEntityService = pageEntityService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.usersRepository)),
    _ts_param(1, Inject(DI.pagesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof UsersRepository === "undefined" ? Object : UsersRepository,
        typeof PagesRepository === "undefined" ? Object : PagesRepository,
        typeof PageEntityService === "undefined" ? Object : PageEntityService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9wYWdlcy9zaG93LnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJc051bGwgfSBmcm9tICd0eXBlb3JtJztcbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB0eXBlIHsgVXNlcnNSZXBvc2l0b3J5LCBQYWdlc1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB0eXBlIHsgTWlQYWdlIH0gZnJvbSAnQC9tb2RlbHMvUGFnZS5qcyc7XG5pbXBvcnQgeyBFbmRwb2ludCB9IGZyb20gJ0Avc2VydmVyL2FwaS9lbmRwb2ludC1iYXNlLmpzJztcbmltcG9ydCB7IFBhZ2VFbnRpdHlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL2VudGl0aWVzL1BhZ2VFbnRpdHlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcbmltcG9ydCB7IEFwaUVycm9yIH0gZnJvbSAnLi4vLi4vZXJyb3IuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0dGFnczogWydwYWdlcyddLFxuXG5cdHJlcXVpcmVDcmVkZW50aWFsOiBmYWxzZSxcblxuXHRyZXM6IHtcblx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRyZWY6ICdQYWdlJyxcblx0fSxcblxuXHRlcnJvcnM6IHtcblx0XHRub1N1Y2hQYWdlOiB7XG5cdFx0XHRtZXNzYWdlOiAnTm8gc3VjaCBwYWdlLicsXG5cdFx0XHRjb2RlOiAnTk9fU1VDSF9QQUdFJyxcblx0XHRcdGlkOiAnMjIyMTIwYzAtM2VhZC00NTI4LTgxMWItYjk2ZjIzMzM4OGQ3Jyxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHRhbnlPZjogW1xuXHRcdHtcblx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0cHJvcGVydGllczoge1xuXHRcdFx0XHRwYWdlSWQ6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnIH0sXG5cdFx0XHR9LFxuXHRcdFx0cmVxdWlyZWQ6IFsncGFnZUlkJ10sXG5cdFx0fSxcblx0XHR7XG5cdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdHByb3BlcnRpZXM6IHtcblx0XHRcdFx0bmFtZTogeyB0eXBlOiAnc3RyaW5nJyB9LFxuXHRcdFx0XHR1c2VybmFtZTogeyB0eXBlOiAnc3RyaW5nJyB9LFxuXHRcdFx0fSxcblx0XHRcdHJlcXVpcmVkOiBbJ25hbWUnLCAndXNlcm5hbWUnXSxcblx0XHR9LFxuXHRdLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkudXNlcnNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgdXNlcnNSZXBvc2l0b3J5OiBVc2Vyc1JlcG9zaXRvcnksXG5cblx0XHRASW5qZWN0KERJLnBhZ2VzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIHBhZ2VzUmVwb3NpdG9yeTogUGFnZXNSZXBvc2l0b3J5LFxuXG5cdFx0cHJpdmF0ZSBwYWdlRW50aXR5U2VydmljZTogUGFnZUVudGl0eVNlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHRsZXQgcGFnZTogTWlQYWdlIHwgbnVsbCA9IG51bGw7XG5cblx0XHRcdGlmICgncGFnZUlkJyBpbiBwcykge1xuXHRcdFx0XHRwYWdlID0gYXdhaXQgdGhpcy5wYWdlc1JlcG9zaXRvcnkuZmluZE9uZUJ5KHsgaWQ6IHBzLnBhZ2VJZCB9KTtcblx0XHRcdH0gZWxzZSB7XG5cdFx0XHRcdGNvbnN0IGF1dGhvciA9IGF3YWl0IHRoaXMudXNlcnNSZXBvc2l0b3J5LmZpbmRPbmVCeSh7XG5cdFx0XHRcdFx0aG9zdDogSXNOdWxsKCksXG5cdFx0XHRcdFx0dXNlcm5hbWVMb3dlcjogcHMudXNlcm5hbWUudG9Mb3dlckNhc2UoKSxcblx0XHRcdFx0fSk7XG5cdFx0XHRcdGlmIChhdXRob3IpIHtcblx0XHRcdFx0XHRwYWdlID0gYXdhaXQgdGhpcy5wYWdlc1JlcG9zaXRvcnkuZmluZE9uZUJ5KHtcblx0XHRcdFx0XHRcdG5hbWU6IHBzLm5hbWUsXG5cdFx0XHRcdFx0XHR1c2VySWQ6IGF1dGhvci5pZCxcblx0XHRcdFx0XHR9KTtcblx0XHRcdFx0fVxuXHRcdFx0fVxuXG5cdFx0XHRpZiAocGFnZSA9PSBudWxsKSB7XG5cdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5ub1N1Y2hQYWdlKTtcblx0XHRcdH1cblxuXHRcdFx0cmV0dXJuIGF3YWl0IHRoaXMucGFnZUVudGl0eVNlcnZpY2UucGFjayhwYWdlLCBtZSk7XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJc051bGwiLCJJbmplY3QiLCJJbmplY3RhYmxlIiwiRW5kcG9pbnQiLCJQYWdlRW50aXR5U2VydmljZSIsIkRJIiwiQXBpRXJyb3IiLCJtZXRhIiwidGFncyIsInJlcXVpcmVDcmVkZW50aWFsIiwicmVzIiwidHlwZSIsIm9wdGlvbmFsIiwibnVsbGFibGUiLCJyZWYiLCJlcnJvcnMiLCJub1N1Y2hQYWdlIiwibWVzc2FnZSIsImNvZGUiLCJpZCIsInBhcmFtRGVmIiwiYW55T2YiLCJwcm9wZXJ0aWVzIiwicGFnZUlkIiwiZm9ybWF0IiwicmVxdWlyZWQiLCJuYW1lIiwidXNlcm5hbWUiLCJ1c2Vyc1JlcG9zaXRvcnkiLCJwYWdlc1JlcG9zaXRvcnkiLCJwYWdlRW50aXR5U2VydmljZSIsInBzIiwibWUiLCJwYWdlIiwiZmluZE9uZUJ5IiwiYXV0aG9yIiwiaG9zdCIsInVzZXJuYW1lTG93ZXIiLCJ0b0xvd2VyQ2FzZSIsInVzZXJJZCIsInBhY2siXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsTUFBTSxRQUFRLFVBQVU7QUFDakMsU0FBU0MsTUFBTSxFQUFFQyxVQUFVLFFBQVEsaUJBQWlCO0FBR3BELFNBQVNDLFFBQVEsUUFBUSx5QkFBZ0M7QUFDekQsU0FBU0MsaUJBQWlCLFFBQVEsaURBQXVDO0FBQ3pFLFNBQVNDLEVBQUUsUUFBUSw0QkFBa0I7QUFDckMsU0FBU0MsUUFBUSxRQUFRLGlCQUFpQjtBQUUxQyxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLE1BQU07UUFBQztLQUFRO0lBRWZDLG1CQUFtQjtJQUVuQkMsS0FBSztRQUNKQyxNQUFNO1FBQ05DLFVBQVU7UUFBT0MsVUFBVTtRQUMzQkMsS0FBSztJQUNOO0lBRUFDLFFBQVE7UUFDUEMsWUFBWTtZQUNYQyxTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtRQUNMO0lBQ0Q7QUFDRCxFQUFXO0FBRVgsT0FBTyxNQUFNQyxXQUFXO0lBQ3ZCQyxPQUFPO1FBQ047WUFDQ1YsTUFBTTtZQUNOVyxZQUFZO2dCQUNYQyxRQUFRO29CQUFFWixNQUFNO29CQUFVYSxRQUFRO2dCQUFhO1lBQ2hEO1lBQ0FDLFVBQVU7Z0JBQUM7YUFBUztRQUNyQjtRQUNBO1lBQ0NkLE1BQU07WUFDTlcsWUFBWTtnQkFDWEksTUFBTTtvQkFBRWYsTUFBTTtnQkFBUztnQkFDdkJnQixVQUFVO29CQUFFaEIsTUFBTTtnQkFBUztZQUM1QjtZQUNBYyxVQUFVO2dCQUFDO2dCQUFRO2FBQVc7UUFDL0I7S0FDQTtBQUNGLEVBQVc7QUFHWCxlQUFlLHFCQUFjdEI7Ozs7SUFDNUIsWUFDQyxBQUNReUIsZUFBZ0MsRUFFeEMsQUFDUUMsZUFBZ0MsRUFFeEMsQUFBUUMsaUJBQW9DLENBQzNDO1FBQ0QsS0FBSyxDQUFDdkIsTUFBTWEsVUFBVSxPQUFPVyxJQUFJQztZQUNoQyxJQUFJQyxPQUFzQjtZQUUxQixJQUFJLFlBQVlGLElBQUk7Z0JBQ25CRSxPQUFPLE1BQU0sSUFBSSxDQUFDSixlQUFlLENBQUNLLFNBQVMsQ0FBQztvQkFBRWYsSUFBSVksR0FBR1IsTUFBTTtnQkFBQztZQUM3RCxPQUFPO2dCQUNOLE1BQU1ZLFNBQVMsTUFBTSxJQUFJLENBQUNQLGVBQWUsQ0FBQ00sU0FBUyxDQUFDO29CQUNuREUsTUFBTXBDO29CQUNOcUMsZUFBZU4sR0FBR0osUUFBUSxDQUFDVyxXQUFXO2dCQUN2QztnQkFDQSxJQUFJSCxRQUFRO29CQUNYRixPQUFPLE1BQU0sSUFBSSxDQUFDSixlQUFlLENBQUNLLFNBQVMsQ0FBQzt3QkFDM0NSLE1BQU1LLEdBQUdMLElBQUk7d0JBQ2JhLFFBQVFKLE9BQU9oQixFQUFFO29CQUNsQjtnQkFDRDtZQUNEO1lBRUEsSUFBSWMsUUFBUSxNQUFNO2dCQUNqQixNQUFNLElBQUkzQixTQUFTQyxLQUFLUSxNQUFNLENBQUNDLFVBQVU7WUFDMUM7WUFFQSxPQUFPLE1BQU0sSUFBSSxDQUFDYyxpQkFBaUIsQ0FBQ1UsSUFBSSxDQUFDUCxNQUFNRDtRQUNoRCxTQTlCUUosa0JBQUFBLHNCQUdBQyxrQkFBQUEsc0JBRUFDLG9CQUFBQTtJQTBCVDtBQUNEOzs7MkJBakNhRjsyQkFHQUMifQ==