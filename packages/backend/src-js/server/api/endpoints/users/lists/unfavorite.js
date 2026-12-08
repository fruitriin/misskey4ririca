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
import { ApiError } from "../../../error.js";
import { DI } from "../../../../../di-symbols.js";
export const meta = {
    requireCredential: true,
    kind: 'write:account',
    errors: {
        noSuchList: {
            message: 'No such user list.',
            code: 'NO_SUCH_USER_LIST',
            id: 'baedb33e-76b8-4b0c-86a8-9375c0a7b94b'
        },
        notFavorited: {
            message: 'You have not favorited the list.',
            code: 'ALREADY_FAVORITED',
            id: '835c4b27-463d-4cfa-969b-a9058678d465'
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        listId: {
            type: 'string',
            format: 'misskey:id'
        }
    },
    required: [
        'listId'
    ]
};
export default class _class extends Endpoint {
    userListsRepository;
    userListFavoritesRepository;
    constructor(userListsRepository, userListFavoritesRepository){
        super(meta, paramDef, async (ps, me)=>{
            const userListExist = await this.userListsRepository.exists({
                where: {
                    id: ps.listId,
                    isPublic: true
                }
            });
            if (!userListExist) {
                throw new ApiError(meta.errors.noSuchList);
            }
            const exist = await this.userListFavoritesRepository.findOneBy({
                userListId: ps.listId,
                userId: me.id
            });
            if (exist === null) {
                throw new ApiError(meta.errors.notFavorited);
            }
            await this.userListFavoritesRepository.delete({
                id: exist.id
            });
        }), this.userListsRepository = userListsRepository, this.userListFavoritesRepository = userListFavoritesRepository;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.userListsRepository)),
    _ts_param(1, Inject(DI.userListFavoritesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof UserListsRepository === "undefined" ? Object : UserListsRepository,
        typeof UserListFavoritesRepository === "undefined" ? Object : UserListFavoritesRepository
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy91c2Vycy9saXN0cy91bmZhdm9yaXRlLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBFbmRwb2ludCB9IGZyb20gJ0Avc2VydmVyL2FwaS9lbmRwb2ludC1iYXNlLmpzJztcbmltcG9ydCB0eXBlIHsgVXNlckxpc3RGYXZvcml0ZXNSZXBvc2l0b3J5LCBVc2VyTGlzdHNSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgeyBBcGlFcnJvciB9IGZyb20gJ0Avc2VydmVyL2FwaS9lcnJvci5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHRyZXF1aXJlQ3JlZGVudGlhbDogdHJ1ZSxcblx0a2luZDogJ3dyaXRlOmFjY291bnQnLFxuXHRlcnJvcnM6IHtcblx0XHRub1N1Y2hMaXN0OiB7XG5cdFx0XHRtZXNzYWdlOiAnTm8gc3VjaCB1c2VyIGxpc3QuJyxcblx0XHRcdGNvZGU6ICdOT19TVUNIX1VTRVJfTElTVCcsXG5cdFx0XHRpZDogJ2JhZWRiMzNlLTc2YjgtNGIwYy04NmE4LTkzNzVjMGE3Yjk0YicsXG5cdFx0fSxcblxuXHRcdG5vdEZhdm9yaXRlZDoge1xuXHRcdFx0bWVzc2FnZTogJ1lvdSBoYXZlIG5vdCBmYXZvcml0ZWQgdGhlIGxpc3QuJyxcblx0XHRcdGNvZGU6ICdBTFJFQURZX0ZBVk9SSVRFRCcsXG5cdFx0XHRpZDogJzgzNWM0YjI3LTQ2M2QtNGNmYS05NjliLWE5MDU4Njc4ZDQ2NScsXG5cdFx0fSxcblx0fSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHRsaXN0SWQ6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnIH0sXG5cdH0sXG5cdHJlcXVpcmVkOiBbJ2xpc3RJZCddLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKSAvLyBlc2xpbnQtZGlzYWJsZS1uZXh0LWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHtcblx0Y29uc3RydWN0b3IgKFxuXHRcdEBJbmplY3QoREkudXNlckxpc3RzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIHVzZXJMaXN0c1JlcG9zaXRvcnk6IFVzZXJMaXN0c1JlcG9zaXRvcnksXG5cblx0XHRASW5qZWN0KERJLnVzZXJMaXN0RmF2b3JpdGVzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIHVzZXJMaXN0RmF2b3JpdGVzUmVwb3NpdG9yeTogVXNlckxpc3RGYXZvcml0ZXNSZXBvc2l0b3J5LFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzLCBtZSkgPT4ge1xuXHRcdFx0Y29uc3QgdXNlckxpc3RFeGlzdCA9IGF3YWl0IHRoaXMudXNlckxpc3RzUmVwb3NpdG9yeS5leGlzdHMoe1xuXHRcdFx0XHR3aGVyZToge1xuXHRcdFx0XHRcdGlkOiBwcy5saXN0SWQsXG5cdFx0XHRcdFx0aXNQdWJsaWM6IHRydWUsXG5cdFx0XHRcdH0sXG5cdFx0XHR9KTtcblxuXHRcdFx0aWYgKCF1c2VyTGlzdEV4aXN0KSB7XG5cdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5ub1N1Y2hMaXN0KTtcblx0XHRcdH1cblxuXHRcdFx0Y29uc3QgZXhpc3QgPSBhd2FpdCB0aGlzLnVzZXJMaXN0RmF2b3JpdGVzUmVwb3NpdG9yeS5maW5kT25lQnkoe1xuXHRcdFx0XHR1c2VyTGlzdElkOiBwcy5saXN0SWQsXG5cdFx0XHRcdHVzZXJJZDogbWUuaWQsXG5cdFx0XHR9KTtcblxuXHRcdFx0aWYgKGV4aXN0ID09PSBudWxsKSB7XG5cdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5ub3RGYXZvcml0ZWQpO1xuXHRcdFx0fVxuXG5cdFx0XHRhd2FpdCB0aGlzLnVzZXJMaXN0RmF2b3JpdGVzUmVwb3NpdG9yeS5kZWxldGUoeyBpZDogZXhpc3QuaWQgfSk7XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwiRW5kcG9pbnQiLCJBcGlFcnJvciIsIkRJIiwibWV0YSIsInJlcXVpcmVDcmVkZW50aWFsIiwia2luZCIsImVycm9ycyIsIm5vU3VjaExpc3QiLCJtZXNzYWdlIiwiY29kZSIsImlkIiwibm90RmF2b3JpdGVkIiwicGFyYW1EZWYiLCJ0eXBlIiwicHJvcGVydGllcyIsImxpc3RJZCIsImZvcm1hdCIsInJlcXVpcmVkIiwidXNlckxpc3RzUmVwb3NpdG9yeSIsInVzZXJMaXN0RmF2b3JpdGVzUmVwb3NpdG9yeSIsInBzIiwibWUiLCJ1c2VyTGlzdEV4aXN0IiwiZXhpc3RzIiwid2hlcmUiLCJpc1B1YmxpYyIsImV4aXN0IiwiZmluZE9uZUJ5IiwidXNlckxpc3RJZCIsInVzZXJJZCIsImRlbGV0ZSJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsU0FBU0MsUUFBUSxRQUFRLDRCQUFnQztBQUV6RCxTQUFTQyxRQUFRLFFBQVEsb0JBQXdCO0FBQ2pELFNBQVNDLEVBQUUsUUFBUSwrQkFBa0I7QUFFckMsT0FBTyxNQUFNQyxPQUFPO0lBQ25CQyxtQkFBbUI7SUFDbkJDLE1BQU07SUFDTkMsUUFBUTtRQUNQQyxZQUFZO1lBQ1hDLFNBQVM7WUFDVEMsTUFBTTtZQUNOQyxJQUFJO1FBQ0w7UUFFQUMsY0FBYztZQUNiSCxTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtRQUNMO0lBQ0Q7QUFDRCxFQUFXO0FBRVgsT0FBTyxNQUFNRSxXQUFXO0lBQ3ZCQyxNQUFNO0lBQ05DLFlBQVk7UUFDWEMsUUFBUTtZQUFFRixNQUFNO1lBQVVHLFFBQVE7UUFBYTtJQUNoRDtJQUNBQyxVQUFVO1FBQUM7S0FBUztBQUNyQixFQUFXO0FBR1gsZUFBZSxxQkFBY2pCOzs7SUFDNUIsWUFDQyxBQUNRa0IsbUJBQXdDLEVBRWhELEFBQ1FDLDJCQUF3RCxDQUMvRDtRQUNELEtBQUssQ0FBQ2hCLE1BQU1TLFVBQVUsT0FBT1EsSUFBSUM7WUFDaEMsTUFBTUMsZ0JBQWdCLE1BQU0sSUFBSSxDQUFDSixtQkFBbUIsQ0FBQ0ssTUFBTSxDQUFDO2dCQUMzREMsT0FBTztvQkFDTmQsSUFBSVUsR0FBR0wsTUFBTTtvQkFDYlUsVUFBVTtnQkFDWDtZQUNEO1lBRUEsSUFBSSxDQUFDSCxlQUFlO2dCQUNuQixNQUFNLElBQUlyQixTQUFTRSxLQUFLRyxNQUFNLENBQUNDLFVBQVU7WUFDMUM7WUFFQSxNQUFNbUIsUUFBUSxNQUFNLElBQUksQ0FBQ1AsMkJBQTJCLENBQUNRLFNBQVMsQ0FBQztnQkFDOURDLFlBQVlSLEdBQUdMLE1BQU07Z0JBQ3JCYyxRQUFRUixHQUFHWCxFQUFFO1lBQ2Q7WUFFQSxJQUFJZ0IsVUFBVSxNQUFNO2dCQUNuQixNQUFNLElBQUl6QixTQUFTRSxLQUFLRyxNQUFNLENBQUNLLFlBQVk7WUFDNUM7WUFFQSxNQUFNLElBQUksQ0FBQ1EsMkJBQTJCLENBQUNXLE1BQU0sQ0FBQztnQkFBRXBCLElBQUlnQixNQUFNaEIsRUFBRTtZQUFDO1FBQzlELFNBM0JRUSxzQkFBQUEsMEJBR0FDLDhCQUFBQTtJQXlCVDtBQUNEOzs7MkJBOUJhRDsyQkFHQUMifQ==