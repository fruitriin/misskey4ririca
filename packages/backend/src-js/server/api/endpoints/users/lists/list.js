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
import { UserListEntityService } from "../../../../../core/entities/UserListEntityService.js";
import { ApiError } from "../../../error.js";
import { DI } from "../../../../../di-symbols.js";
export const meta = {
    tags: [
        'lists',
        'account'
    ],
    requireCredential: false,
    kind: 'read:account',
    description: 'Show all lists that the authenticated user has created.',
    res: {
        type: 'array',
        optional: false,
        nullable: false,
        items: {
            type: 'object',
            optional: false,
            nullable: false,
            ref: 'UserList'
        }
    },
    errors: {
        noSuchUser: {
            message: 'No such user.',
            code: 'NO_SUCH_USER',
            id: 'a8af4a82-0980-4cc4-a6af-8b0ffd54465e'
        },
        remoteUser: {
            message: 'Not allowed to load the remote user\'s list',
            code: 'REMOTE_USER_NOT_ALLOWED',
            id: '53858f1b-3315-4a01-81b7-db9b48d4b79a'
        },
        invalidParam: {
            message: 'Invalid param.',
            code: 'INVALID_PARAM',
            id: 'ab36de0e-29e9-48cb-9732-d82f1281620d'
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        userId: {
            type: 'string',
            format: 'misskey:id'
        }
    },
    required: []
};
export default class _class extends Endpoint {
    usersRepository;
    userListsRepository;
    userListEntityService;
    constructor(usersRepository, userListsRepository, userListEntityService){
        super(meta, paramDef, async (ps, me)=>{
            if (typeof ps.userId !== 'undefined') {
                const user = await this.usersRepository.findOneBy({
                    id: ps.userId
                });
                if (user === null) throw new ApiError(meta.errors.noSuchUser);
                if (user.host !== null) throw new ApiError(meta.errors.remoteUser);
            } else if (me === null) {
                throw new ApiError(meta.errors.invalidParam);
            }
            const userLists = await this.userListsRepository.findBy(typeof ps.userId === 'undefined' && me !== null ? {
                userId: me.id
            } : {
                userId: ps.userId,
                isPublic: true
            });
            return await Promise.all(userLists.map((x)=>this.userListEntityService.pack(x)));
        }), this.usersRepository = usersRepository, this.userListsRepository = userListsRepository, this.userListEntityService = userListEntityService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.usersRepository)),
    _ts_param(1, Inject(DI.userListsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof UsersRepository === "undefined" ? Object : UsersRepository,
        typeof UserListsRepository === "undefined" ? Object : UserListsRepository,
        typeof UserListEntityService === "undefined" ? Object : UserListEntityService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy91c2Vycy9saXN0cy9saXN0LnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgdHlwZSB7IFVzZXJMaXN0c1JlcG9zaXRvcnksIFVzZXJzUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgeyBVc2VyTGlzdEVudGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvZW50aXRpZXMvVXNlckxpc3RFbnRpdHlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEFwaUVycm9yIH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2Vycm9yLmpzJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcblxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdHRhZ3M6IFsnbGlzdHMnLCAnYWNjb3VudCddLFxuXG5cdHJlcXVpcmVDcmVkZW50aWFsOiBmYWxzZSxcblxuXHRraW5kOiAncmVhZDphY2NvdW50JyxcblxuXHRkZXNjcmlwdGlvbjogJ1Nob3cgYWxsIGxpc3RzIHRoYXQgdGhlIGF1dGhlbnRpY2F0ZWQgdXNlciBoYXMgY3JlYXRlZC4nLFxuXG5cdHJlczoge1xuXHRcdHR5cGU6ICdhcnJheScsXG5cdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0aXRlbXM6IHtcblx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRyZWY6ICdVc2VyTGlzdCcsXG5cdFx0fSxcblx0fSxcblx0ZXJyb3JzOiB7XG5cdFx0bm9TdWNoVXNlcjoge1xuXHRcdFx0bWVzc2FnZTogJ05vIHN1Y2ggdXNlci4nLFxuXHRcdFx0Y29kZTogJ05PX1NVQ0hfVVNFUicsXG5cdFx0XHRpZDogJ2E4YWY0YTgyLTA5ODAtNGNjNC1hNmFmLThiMGZmZDU0NDY1ZScsXG5cdFx0fSxcblx0XHRyZW1vdGVVc2VyOiB7XG5cdFx0XHRtZXNzYWdlOiAnTm90IGFsbG93ZWQgdG8gbG9hZCB0aGUgcmVtb3RlIHVzZXJcXCdzIGxpc3QnLFxuXHRcdFx0Y29kZTogJ1JFTU9URV9VU0VSX05PVF9BTExPV0VEJyxcblx0XHRcdGlkOiAnNTM4NThmMWItMzMxNS00YTAxLTgxYjctZGI5YjQ4ZDRiNzlhJyxcblx0XHR9LFxuXHRcdGludmFsaWRQYXJhbToge1xuXHRcdFx0bWVzc2FnZTogJ0ludmFsaWQgcGFyYW0uJyxcblx0XHRcdGNvZGU6ICdJTlZBTElEX1BBUkFNJyxcblx0XHRcdGlkOiAnYWIzNmRlMGUtMjllOS00OGNiLTk3MzItZDgyZjEyODE2MjBkJyxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdHVzZXJJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcgfSxcblx0fSxcblx0cmVxdWlyZWQ6IFtdLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKSAvLyBlc2xpbnQtZGlzYWJsZS1uZXh0LWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHtcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS51c2Vyc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSB1c2Vyc1JlcG9zaXRvcnk6IFVzZXJzUmVwb3NpdG9yeSxcblxuXHRcdEBJbmplY3QoREkudXNlckxpc3RzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIHVzZXJMaXN0c1JlcG9zaXRvcnk6IFVzZXJMaXN0c1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIHVzZXJMaXN0RW50aXR5U2VydmljZTogVXNlckxpc3RFbnRpdHlTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzLCBtZSkgPT4ge1xuXHRcdFx0aWYgKHR5cGVvZiBwcy51c2VySWQgIT09ICd1bmRlZmluZWQnKSB7XG5cdFx0XHRcdGNvbnN0IHVzZXIgPSBhd2FpdCB0aGlzLnVzZXJzUmVwb3NpdG9yeS5maW5kT25lQnkoeyBpZDogcHMudXNlcklkIH0pO1xuXHRcdFx0XHRpZiAodXNlciA9PT0gbnVsbCkgdGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLm5vU3VjaFVzZXIpO1xuXHRcdFx0XHRpZiAodXNlci5ob3N0ICE9PSBudWxsKSB0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMucmVtb3RlVXNlcik7XG5cdFx0XHR9IGVsc2UgaWYgKG1lID09PSBudWxsKSB7XG5cdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5pbnZhbGlkUGFyYW0pO1xuXHRcdFx0fVxuXG5cdFx0XHRjb25zdCB1c2VyTGlzdHMgPSBhd2FpdCB0aGlzLnVzZXJMaXN0c1JlcG9zaXRvcnkuZmluZEJ5KHR5cGVvZiBwcy51c2VySWQgPT09ICd1bmRlZmluZWQnICYmIG1lICE9PSBudWxsID8ge1xuXHRcdFx0XHR1c2VySWQ6IG1lLmlkLFxuXHRcdFx0fSA6IHtcblx0XHRcdFx0dXNlcklkOiBwcy51c2VySWQsXG5cdFx0XHRcdGlzUHVibGljOiB0cnVlLFxuXHRcdFx0fSk7XG5cblx0XHRcdHJldHVybiBhd2FpdCBQcm9taXNlLmFsbCh1c2VyTGlzdHMubWFwKHggPT4gdGhpcy51c2VyTGlzdEVudGl0eVNlcnZpY2UucGFjayh4KSkpO1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIkVuZHBvaW50IiwiVXNlckxpc3RFbnRpdHlTZXJ2aWNlIiwiQXBpRXJyb3IiLCJESSIsIm1ldGEiLCJ0YWdzIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJraW5kIiwiZGVzY3JpcHRpb24iLCJyZXMiLCJ0eXBlIiwib3B0aW9uYWwiLCJudWxsYWJsZSIsIml0ZW1zIiwicmVmIiwiZXJyb3JzIiwibm9TdWNoVXNlciIsIm1lc3NhZ2UiLCJjb2RlIiwiaWQiLCJyZW1vdGVVc2VyIiwiaW52YWxpZFBhcmFtIiwicGFyYW1EZWYiLCJwcm9wZXJ0aWVzIiwidXNlcklkIiwiZm9ybWF0IiwicmVxdWlyZWQiLCJ1c2Vyc1JlcG9zaXRvcnkiLCJ1c2VyTGlzdHNSZXBvc2l0b3J5IiwidXNlckxpc3RFbnRpdHlTZXJ2aWNlIiwicHMiLCJtZSIsInVzZXIiLCJmaW5kT25lQnkiLCJob3N0IiwidXNlckxpc3RzIiwiZmluZEJ5IiwiaXNQdWJsaWMiLCJQcm9taXNlIiwiYWxsIiwibWFwIiwieCIsInBhY2siXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsTUFBTSxFQUFFQyxVQUFVLFFBQVEsaUJBQWlCO0FBRXBELFNBQVNDLFFBQVEsUUFBUSw0QkFBZ0M7QUFDekQsU0FBU0MscUJBQXFCLFFBQVEsd0RBQTJDO0FBQ2pGLFNBQVNDLFFBQVEsUUFBUSxvQkFBd0I7QUFDakQsU0FBU0MsRUFBRSxRQUFRLCtCQUFrQjtBQUVyQyxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLE1BQU07UUFBQztRQUFTO0tBQVU7SUFFMUJDLG1CQUFtQjtJQUVuQkMsTUFBTTtJQUVOQyxhQUFhO0lBRWJDLEtBQUs7UUFDSkMsTUFBTTtRQUNOQyxVQUFVO1FBQU9DLFVBQVU7UUFDM0JDLE9BQU87WUFDTkgsTUFBTTtZQUNOQyxVQUFVO1lBQU9DLFVBQVU7WUFDM0JFLEtBQUs7UUFDTjtJQUNEO0lBQ0FDLFFBQVE7UUFDUEMsWUFBWTtZQUNYQyxTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtRQUNMO1FBQ0FDLFlBQVk7WUFDWEgsU0FBUztZQUNUQyxNQUFNO1lBQ05DLElBQUk7UUFDTDtRQUNBRSxjQUFjO1lBQ2JKLFNBQVM7WUFDVEMsTUFBTTtZQUNOQyxJQUFJO1FBQ0w7SUFDRDtBQUNELEVBQVc7QUFFWCxPQUFPLE1BQU1HLFdBQVc7SUFDdkJaLE1BQU07SUFDTmEsWUFBWTtRQUNYQyxRQUFRO1lBQUVkLE1BQU07WUFBVWUsUUFBUTtRQUFhO0lBQ2hEO0lBQ0FDLFVBQVUsRUFBRTtBQUNiLEVBQVc7QUFHWCxlQUFlLHFCQUFjMUI7Ozs7SUFDNUIsWUFDQyxBQUNRMkIsZUFBZ0MsRUFFeEMsQUFDUUMsbUJBQXdDLEVBRWhELEFBQVFDLHFCQUE0QyxDQUNuRDtRQUNELEtBQUssQ0FBQ3pCLE1BQU1rQixVQUFVLE9BQU9RLElBQUlDO1lBQ2hDLElBQUksT0FBT0QsR0FBR04sTUFBTSxLQUFLLGFBQWE7Z0JBQ3JDLE1BQU1RLE9BQU8sTUFBTSxJQUFJLENBQUNMLGVBQWUsQ0FBQ00sU0FBUyxDQUFDO29CQUFFZCxJQUFJVyxHQUFHTixNQUFNO2dCQUFDO2dCQUNsRSxJQUFJUSxTQUFTLE1BQU0sTUFBTSxJQUFJOUIsU0FBU0UsS0FBS1csTUFBTSxDQUFDQyxVQUFVO2dCQUM1RCxJQUFJZ0IsS0FBS0UsSUFBSSxLQUFLLE1BQU0sTUFBTSxJQUFJaEMsU0FBU0UsS0FBS1csTUFBTSxDQUFDSyxVQUFVO1lBQ2xFLE9BQU8sSUFBSVcsT0FBTyxNQUFNO2dCQUN2QixNQUFNLElBQUk3QixTQUFTRSxLQUFLVyxNQUFNLENBQUNNLFlBQVk7WUFDNUM7WUFFQSxNQUFNYyxZQUFZLE1BQU0sSUFBSSxDQUFDUCxtQkFBbUIsQ0FBQ1EsTUFBTSxDQUFDLE9BQU9OLEdBQUdOLE1BQU0sS0FBSyxlQUFlTyxPQUFPLE9BQU87Z0JBQ3pHUCxRQUFRTyxHQUFHWixFQUFFO1lBQ2QsSUFBSTtnQkFDSEssUUFBUU0sR0FBR04sTUFBTTtnQkFDakJhLFVBQVU7WUFDWDtZQUVBLE9BQU8sTUFBTUMsUUFBUUMsR0FBRyxDQUFDSixVQUFVSyxHQUFHLENBQUNDLENBQUFBLElBQUssSUFBSSxDQUFDWixxQkFBcUIsQ0FBQ2EsSUFBSSxDQUFDRDtRQUM3RSxTQXhCUWQsa0JBQUFBLHNCQUdBQyxzQkFBQUEsMEJBRUFDLHdCQUFBQTtJQW9CVDtBQUNEOzs7MkJBM0JhRjsyQkFHQUMifQ==