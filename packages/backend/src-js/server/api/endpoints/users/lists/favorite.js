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
import { IdService } from "../../../../../core/IdService.js";
import { ApiError } from "../../../error.js";
import { DI } from "../../../../../di-symbols.js";
export const meta = {
    requireCredential: true,
    kind: 'write:account',
    errors: {
        noSuchList: {
            message: 'No such user list.',
            code: 'NO_SUCH_USER_LIST',
            id: '7dbaf3cf-7b42-4b8f-b431-b3919e580dbe'
        },
        alreadyFavorited: {
            message: 'The list has already been favorited.',
            code: 'ALREADY_FAVORITED',
            id: '6425bba0-985b-461e-af1b-518070e72081'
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
    idService;
    constructor(userListsRepository, userListFavoritesRepository, idService){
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
            const exist = await this.userListFavoritesRepository.exists({
                where: {
                    userId: me.id,
                    userListId: ps.listId
                }
            });
            if (exist) {
                throw new ApiError(meta.errors.alreadyFavorited);
            }
            await this.userListFavoritesRepository.insert({
                id: this.idService.gen(),
                userId: me.id,
                userListId: ps.listId
            });
        }), this.userListsRepository = userListsRepository, this.userListFavoritesRepository = userListFavoritesRepository, this.idService = idService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.userListsRepository)),
    _ts_param(1, Inject(DI.userListFavoritesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof UserListsRepository === "undefined" ? Object : UserListsRepository,
        typeof UserListFavoritesRepository === "undefined" ? Object : UserListFavoritesRepository,
        typeof IdService === "undefined" ? Object : IdService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy91c2Vycy9saXN0cy9mYXZvcml0ZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgdHlwZSB7IFVzZXJMaXN0RmF2b3JpdGVzUmVwb3NpdG9yeSwgVXNlckxpc3RzUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHsgSWRTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0lkU2VydmljZS5qcyc7XG5pbXBvcnQgeyBBcGlFcnJvciB9IGZyb20gJ0Avc2VydmVyL2FwaS9lcnJvci5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHRyZXF1aXJlQ3JlZGVudGlhbDogdHJ1ZSxcblx0a2luZDogJ3dyaXRlOmFjY291bnQnLFxuXHRlcnJvcnM6IHtcblx0XHRub1N1Y2hMaXN0OiB7XG5cdFx0XHRtZXNzYWdlOiAnTm8gc3VjaCB1c2VyIGxpc3QuJyxcblx0XHRcdGNvZGU6ICdOT19TVUNIX1VTRVJfTElTVCcsXG5cdFx0XHRpZDogJzdkYmFmM2NmLTdiNDItNGI4Zi1iNDMxLWIzOTE5ZTU4MGRiZScsXG5cdFx0fSxcblxuXHRcdGFscmVhZHlGYXZvcml0ZWQ6IHtcblx0XHRcdG1lc3NhZ2U6ICdUaGUgbGlzdCBoYXMgYWxyZWFkeSBiZWVuIGZhdm9yaXRlZC4nLFxuXHRcdFx0Y29kZTogJ0FMUkVBRFlfRkFWT1JJVEVEJyxcblx0XHRcdGlkOiAnNjQyNWJiYTAtOTg1Yi00NjFlLWFmMWItNTE4MDcwZTcyMDgxJyxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdGxpc3RJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcgfSxcblx0fSxcblx0cmVxdWlyZWQ6IFsnbGlzdElkJ10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpIC8vIGVzbGludC1kaXNhYmxlLW5leHQtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4ge1xuXHRjb25zdHJ1Y3RvciAoXG5cdFx0QEluamVjdChESS51c2VyTGlzdHNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgdXNlckxpc3RzUmVwb3NpdG9yeTogVXNlckxpc3RzUmVwb3NpdG9yeSxcblxuXHRcdEBJbmplY3QoREkudXNlckxpc3RGYXZvcml0ZXNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgdXNlckxpc3RGYXZvcml0ZXNSZXBvc2l0b3J5OiBVc2VyTGlzdEZhdm9yaXRlc1JlcG9zaXRvcnksXG5cdFx0cHJpdmF0ZSBpZFNlcnZpY2U6IElkU2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdGNvbnN0IHVzZXJMaXN0RXhpc3QgPSBhd2FpdCB0aGlzLnVzZXJMaXN0c1JlcG9zaXRvcnkuZXhpc3RzKHtcblx0XHRcdFx0d2hlcmU6IHtcblx0XHRcdFx0XHRpZDogcHMubGlzdElkLFxuXHRcdFx0XHRcdGlzUHVibGljOiB0cnVlLFxuXHRcdFx0XHR9LFxuXHRcdFx0fSk7XG5cblx0XHRcdGlmICghdXNlckxpc3RFeGlzdCkge1xuXHRcdFx0XHR0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMubm9TdWNoTGlzdCk7XG5cdFx0XHR9XG5cblx0XHRcdGNvbnN0IGV4aXN0ID0gYXdhaXQgdGhpcy51c2VyTGlzdEZhdm9yaXRlc1JlcG9zaXRvcnkuZXhpc3RzKHtcblx0XHRcdFx0d2hlcmU6IHtcblx0XHRcdFx0XHR1c2VySWQ6IG1lLmlkLFxuXHRcdFx0XHRcdHVzZXJMaXN0SWQ6IHBzLmxpc3RJZCxcblx0XHRcdFx0fSxcblx0XHRcdH0pO1xuXG5cdFx0XHRpZiAoZXhpc3QpIHtcblx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLmFscmVhZHlGYXZvcml0ZWQpO1xuXHRcdFx0fVxuXG5cdFx0XHRhd2FpdCB0aGlzLnVzZXJMaXN0RmF2b3JpdGVzUmVwb3NpdG9yeS5pbnNlcnQoe1xuXHRcdFx0XHRpZDogdGhpcy5pZFNlcnZpY2UuZ2VuKCksXG5cdFx0XHRcdHVzZXJJZDogbWUuaWQsXG5cdFx0XHRcdHVzZXJMaXN0SWQ6IHBzLmxpc3RJZCxcblx0XHRcdH0pO1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIkVuZHBvaW50IiwiSWRTZXJ2aWNlIiwiQXBpRXJyb3IiLCJESSIsIm1ldGEiLCJyZXF1aXJlQ3JlZGVudGlhbCIsImtpbmQiLCJlcnJvcnMiLCJub1N1Y2hMaXN0IiwibWVzc2FnZSIsImNvZGUiLCJpZCIsImFscmVhZHlGYXZvcml0ZWQiLCJwYXJhbURlZiIsInR5cGUiLCJwcm9wZXJ0aWVzIiwibGlzdElkIiwiZm9ybWF0IiwicmVxdWlyZWQiLCJ1c2VyTGlzdHNSZXBvc2l0b3J5IiwidXNlckxpc3RGYXZvcml0ZXNSZXBvc2l0b3J5IiwiaWRTZXJ2aWNlIiwicHMiLCJtZSIsInVzZXJMaXN0RXhpc3QiLCJleGlzdHMiLCJ3aGVyZSIsImlzUHVibGljIiwiZXhpc3QiLCJ1c2VySWQiLCJ1c2VyTGlzdElkIiwiaW5zZXJ0IiwiZ2VuIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUNwRCxTQUFTQyxRQUFRLFFBQVEsNEJBQWdDO0FBRXpELFNBQVNDLFNBQVMsUUFBUSxtQ0FBc0I7QUFDaEQsU0FBU0MsUUFBUSxRQUFRLG9CQUF3QjtBQUNqRCxTQUFTQyxFQUFFLFFBQVEsK0JBQWtCO0FBRXJDLE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsbUJBQW1CO0lBQ25CQyxNQUFNO0lBQ05DLFFBQVE7UUFDUEMsWUFBWTtZQUNYQyxTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtRQUNMO1FBRUFDLGtCQUFrQjtZQUNqQkgsU0FBUztZQUNUQyxNQUFNO1lBQ05DLElBQUk7UUFDTDtJQUNEO0FBQ0QsRUFBVztBQUVYLE9BQU8sTUFBTUUsV0FBVztJQUN2QkMsTUFBTTtJQUNOQyxZQUFZO1FBQ1hDLFFBQVE7WUFBRUYsTUFBTTtZQUFVRyxRQUFRO1FBQWE7SUFDaEQ7SUFDQUMsVUFBVTtRQUFDO0tBQVM7QUFDckIsRUFBVztBQUdYLGVBQWUscUJBQWNsQjs7OztJQUM1QixZQUNDLEFBQ1FtQixtQkFBd0MsRUFFaEQsQUFDUUMsMkJBQXdELEVBQ2hFLEFBQVFDLFNBQW9CLENBQzNCO1FBQ0QsS0FBSyxDQUFDakIsTUFBTVMsVUFBVSxPQUFPUyxJQUFJQztZQUNoQyxNQUFNQyxnQkFBZ0IsTUFBTSxJQUFJLENBQUNMLG1CQUFtQixDQUFDTSxNQUFNLENBQUM7Z0JBQzNEQyxPQUFPO29CQUNOZixJQUFJVyxHQUFHTixNQUFNO29CQUNiVyxVQUFVO2dCQUNYO1lBQ0Q7WUFFQSxJQUFJLENBQUNILGVBQWU7Z0JBQ25CLE1BQU0sSUFBSXRCLFNBQVNFLEtBQUtHLE1BQU0sQ0FBQ0MsVUFBVTtZQUMxQztZQUVBLE1BQU1vQixRQUFRLE1BQU0sSUFBSSxDQUFDUiwyQkFBMkIsQ0FBQ0ssTUFBTSxDQUFDO2dCQUMzREMsT0FBTztvQkFDTkcsUUFBUU4sR0FBR1osRUFBRTtvQkFDYm1CLFlBQVlSLEdBQUdOLE1BQU07Z0JBQ3RCO1lBQ0Q7WUFFQSxJQUFJWSxPQUFPO2dCQUNWLE1BQU0sSUFBSTFCLFNBQVNFLEtBQUtHLE1BQU0sQ0FBQ0ssZ0JBQWdCO1lBQ2hEO1lBRUEsTUFBTSxJQUFJLENBQUNRLDJCQUEyQixDQUFDVyxNQUFNLENBQUM7Z0JBQzdDcEIsSUFBSSxJQUFJLENBQUNVLFNBQVMsQ0FBQ1csR0FBRztnQkFDdEJILFFBQVFOLEdBQUdaLEVBQUU7Z0JBQ2JtQixZQUFZUixHQUFHTixNQUFNO1lBQ3RCO1FBQ0QsU0FsQ1FHLHNCQUFBQSwwQkFHQUMsOEJBQUFBLGtDQUNBQyxZQUFBQTtJQStCVDtBQUNEOzs7MkJBckNhRjsyQkFHQUMifQ==