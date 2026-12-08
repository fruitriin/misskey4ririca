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
import { GlobalEventService } from "../../../../core/GlobalEventService.js";
import { AntennaEntityService } from "../../../../core/entities/AntennaEntityService.js";
import { DI } from "../../../../di-symbols.js";
import { ApiError } from "../../error.js";
export const meta = {
    tags: [
        'antennas'
    ],
    requireCredential: true,
    prohibitMoved: true,
    kind: 'write:account',
    errors: {
        noSuchAntenna: {
            message: 'No such antenna.',
            code: 'NO_SUCH_ANTENNA',
            id: '10c673ac-8852-48eb-aa1f-f5b67f069290'
        },
        noSuchUserList: {
            message: 'No such user list.',
            code: 'NO_SUCH_USER_LIST',
            id: '1c6b35c9-943e-48c2-81e4-2844989407f7'
        },
        emptyKeyword: {
            message: 'Either keywords or excludeKeywords is required.',
            code: 'EMPTY_KEYWORD',
            id: '721aaff6-4e1b-4d88-8de6-877fae9f68c4'
        }
    },
    res: {
        type: 'object',
        optional: false,
        nullable: false,
        ref: 'Antenna'
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        antennaId: {
            type: 'string',
            format: 'misskey:id'
        },
        name: {
            type: 'string',
            minLength: 1,
            maxLength: 100
        },
        src: {
            type: 'string',
            enum: [
                'home',
                'all',
                'users',
                'list',
                'users_blacklist'
            ]
        },
        userListId: {
            type: 'string',
            format: 'misskey:id',
            nullable: true
        },
        keywords: {
            type: 'array',
            items: {
                type: 'array',
                items: {
                    type: 'string'
                }
            }
        },
        excludeKeywords: {
            type: 'array',
            items: {
                type: 'array',
                items: {
                    type: 'string'
                }
            }
        },
        users: {
            type: 'array',
            items: {
                type: 'string'
            }
        },
        caseSensitive: {
            type: 'boolean'
        },
        localOnly: {
            type: 'boolean'
        },
        excludeBots: {
            type: 'boolean'
        },
        withReplies: {
            type: 'boolean'
        },
        withFile: {
            type: 'boolean'
        },
        excludeNotesInSensitiveChannel: {
            type: 'boolean'
        }
    },
    required: [
        'antennaId'
    ]
};
export default class _class extends Endpoint {
    antennasRepository;
    userListsRepository;
    antennaEntityService;
    globalEventService;
    constructor(antennasRepository, userListsRepository, antennaEntityService, globalEventService){
        super(meta, paramDef, async (ps, me)=>{
            if (ps.keywords && ps.excludeKeywords) {
                if (ps.keywords.flat().every((x)=>x === '') && ps.excludeKeywords.flat().every((x)=>x === '')) {
                    throw new ApiError(meta.errors.emptyKeyword);
                }
            }
            // Fetch the antenna
            const antenna = await this.antennasRepository.findOneBy({
                id: ps.antennaId,
                userId: me.id
            });
            if (antenna == null) {
                throw new ApiError(meta.errors.noSuchAntenna);
            }
            let userList;
            if ((ps.src === 'list' || antenna.src === 'list') && ps.userListId) {
                userList = await this.userListsRepository.findOneBy({
                    id: ps.userListId,
                    userId: me.id
                });
                if (userList == null) {
                    throw new ApiError(meta.errors.noSuchUserList);
                }
            }
            await this.antennasRepository.update(antenna.id, {
                name: ps.name,
                src: ps.src,
                userListId: ps.userListId !== undefined ? userList ? userList.id : null : undefined,
                keywords: ps.keywords,
                excludeKeywords: ps.excludeKeywords,
                users: ps.users,
                caseSensitive: ps.caseSensitive,
                localOnly: ps.localOnly,
                excludeBots: ps.excludeBots,
                withReplies: ps.withReplies,
                withFile: ps.withFile,
                excludeNotesInSensitiveChannel: ps.excludeNotesInSensitiveChannel,
                isActive: true,
                lastUsedAt: new Date()
            });
            this.globalEventService.publishInternalEvent('antennaUpdated', await this.antennasRepository.findOneByOrFail({
                id: antenna.id
            }));
            return await this.antennaEntityService.pack(antenna.id);
        }), this.antennasRepository = antennasRepository, this.userListsRepository = userListsRepository, this.antennaEntityService = antennaEntityService, this.globalEventService = globalEventService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.antennasRepository)),
    _ts_param(1, Inject(DI.userListsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof AntennasRepository === "undefined" ? Object : AntennasRepository,
        typeof UserListsRepository === "undefined" ? Object : UserListsRepository,
        typeof AntennaEntityService === "undefined" ? Object : AntennaEntityService,
        typeof GlobalEventService === "undefined" ? Object : GlobalEventService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9hbnRlbm5hcy91cGRhdGUudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHR5cGUgeyBBbnRlbm5hc1JlcG9zaXRvcnksIFVzZXJMaXN0c1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB7IEdsb2JhbEV2ZW50U2VydmljZSB9IGZyb20gJ0AvY29yZS9HbG9iYWxFdmVudFNlcnZpY2UuanMnO1xuaW1wb3J0IHsgQW50ZW5uYUVudGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvZW50aXRpZXMvQW50ZW5uYUVudGl0eVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHsgQXBpRXJyb3IgfSBmcm9tICcuLi8uLi9lcnJvci5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ2FudGVubmFzJ10sXG5cblx0cmVxdWlyZUNyZWRlbnRpYWw6IHRydWUsXG5cblx0cHJvaGliaXRNb3ZlZDogdHJ1ZSxcblxuXHRraW5kOiAnd3JpdGU6YWNjb3VudCcsXG5cblx0ZXJyb3JzOiB7XG5cdFx0bm9TdWNoQW50ZW5uYToge1xuXHRcdFx0bWVzc2FnZTogJ05vIHN1Y2ggYW50ZW5uYS4nLFxuXHRcdFx0Y29kZTogJ05PX1NVQ0hfQU5URU5OQScsXG5cdFx0XHRpZDogJzEwYzY3M2FjLTg4NTItNDhlYi1hYTFmLWY1YjY3ZjA2OTI5MCcsXG5cdFx0fSxcblxuXHRcdG5vU3VjaFVzZXJMaXN0OiB7XG5cdFx0XHRtZXNzYWdlOiAnTm8gc3VjaCB1c2VyIGxpc3QuJyxcblx0XHRcdGNvZGU6ICdOT19TVUNIX1VTRVJfTElTVCcsXG5cdFx0XHRpZDogJzFjNmIzNWM5LTk0M2UtNDhjMi04MWU0LTI4NDQ5ODk0MDdmNycsXG5cdFx0fSxcblxuXHRcdGVtcHR5S2V5d29yZDoge1xuXHRcdFx0bWVzc2FnZTogJ0VpdGhlciBrZXl3b3JkcyBvciBleGNsdWRlS2V5d29yZHMgaXMgcmVxdWlyZWQuJyxcblx0XHRcdGNvZGU6ICdFTVBUWV9LRVlXT1JEJyxcblx0XHRcdGlkOiAnNzIxYWFmZjYtNGUxYi00ZDg4LThkZTYtODc3ZmFlOWY2OGM0Jyxcblx0XHR9LFxuXHR9LFxuXG5cdHJlczoge1xuXHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdHJlZjogJ0FudGVubmEnLFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdGFudGVubmFJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcgfSxcblx0XHRuYW1lOiB7IHR5cGU6ICdzdHJpbmcnLCBtaW5MZW5ndGg6IDEsIG1heExlbmd0aDogMTAwIH0sXG5cdFx0c3JjOiB7IHR5cGU6ICdzdHJpbmcnLCBlbnVtOiBbJ2hvbWUnLCAnYWxsJywgJ3VzZXJzJywgJ2xpc3QnLCAndXNlcnNfYmxhY2tsaXN0J10gfSxcblx0XHR1c2VyTGlzdElkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJywgbnVsbGFibGU6IHRydWUgfSxcblx0XHRrZXl3b3JkczogeyB0eXBlOiAnYXJyYXknLCBpdGVtczoge1xuXHRcdFx0dHlwZTogJ2FycmF5JywgaXRlbXM6IHtcblx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHR9LFxuXHRcdH0gfSxcblx0XHRleGNsdWRlS2V5d29yZHM6IHsgdHlwZTogJ2FycmF5JywgaXRlbXM6IHtcblx0XHRcdHR5cGU6ICdhcnJheScsIGl0ZW1zOiB7XG5cdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0fSxcblx0XHR9IH0sXG5cdFx0dXNlcnM6IHsgdHlwZTogJ2FycmF5JywgaXRlbXM6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdH0gfSxcblx0XHRjYXNlU2Vuc2l0aXZlOiB7IHR5cGU6ICdib29sZWFuJyB9LFxuXHRcdGxvY2FsT25seTogeyB0eXBlOiAnYm9vbGVhbicgfSxcblx0XHRleGNsdWRlQm90czogeyB0eXBlOiAnYm9vbGVhbicgfSxcblx0XHR3aXRoUmVwbGllczogeyB0eXBlOiAnYm9vbGVhbicgfSxcblx0XHR3aXRoRmlsZTogeyB0eXBlOiAnYm9vbGVhbicgfSxcblx0XHRleGNsdWRlTm90ZXNJblNlbnNpdGl2ZUNoYW5uZWw6IHsgdHlwZTogJ2Jvb2xlYW4nIH0sXG5cdH0sXG5cdHJlcXVpcmVkOiBbJ2FudGVubmFJZCddLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkuYW50ZW5uYXNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgYW50ZW5uYXNSZXBvc2l0b3J5OiBBbnRlbm5hc1JlcG9zaXRvcnksXG5cblx0XHRASW5qZWN0KERJLnVzZXJMaXN0c1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSB1c2VyTGlzdHNSZXBvc2l0b3J5OiBVc2VyTGlzdHNSZXBvc2l0b3J5LFxuXG5cdFx0cHJpdmF0ZSBhbnRlbm5hRW50aXR5U2VydmljZTogQW50ZW5uYUVudGl0eVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBnbG9iYWxFdmVudFNlcnZpY2U6IEdsb2JhbEV2ZW50U2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdGlmIChwcy5rZXl3b3JkcyAmJiBwcy5leGNsdWRlS2V5d29yZHMpIHtcblx0XHRcdFx0aWYgKHBzLmtleXdvcmRzLmZsYXQoKS5ldmVyeSh4ID0+IHggPT09ICcnKSAmJiBwcy5leGNsdWRlS2V5d29yZHMuZmxhdCgpLmV2ZXJ5KHggPT4geCA9PT0gJycpKSB7XG5cdFx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLmVtcHR5S2V5d29yZCk7XG5cdFx0XHRcdH1cblx0XHRcdH1cblx0XHRcdC8vIEZldGNoIHRoZSBhbnRlbm5hXG5cdFx0XHRjb25zdCBhbnRlbm5hID0gYXdhaXQgdGhpcy5hbnRlbm5hc1JlcG9zaXRvcnkuZmluZE9uZUJ5KHtcblx0XHRcdFx0aWQ6IHBzLmFudGVubmFJZCxcblx0XHRcdFx0dXNlcklkOiBtZS5pZCxcblx0XHRcdH0pO1xuXG5cdFx0XHRpZiAoYW50ZW5uYSA9PSBudWxsKSB7XG5cdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5ub1N1Y2hBbnRlbm5hKTtcblx0XHRcdH1cblxuXHRcdFx0bGV0IHVzZXJMaXN0O1xuXG5cdFx0XHRpZiAoKHBzLnNyYyA9PT0gJ2xpc3QnIHx8IGFudGVubmEuc3JjID09PSAnbGlzdCcpICYmIHBzLnVzZXJMaXN0SWQpIHtcblx0XHRcdFx0dXNlckxpc3QgPSBhd2FpdCB0aGlzLnVzZXJMaXN0c1JlcG9zaXRvcnkuZmluZE9uZUJ5KHtcblx0XHRcdFx0XHRpZDogcHMudXNlckxpc3RJZCxcblx0XHRcdFx0XHR1c2VySWQ6IG1lLmlkLFxuXHRcdFx0XHR9KTtcblxuXHRcdFx0XHRpZiAodXNlckxpc3QgPT0gbnVsbCkge1xuXHRcdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5ub1N1Y2hVc2VyTGlzdCk7XG5cdFx0XHRcdH1cblx0XHRcdH1cblxuXHRcdFx0YXdhaXQgdGhpcy5hbnRlbm5hc1JlcG9zaXRvcnkudXBkYXRlKGFudGVubmEuaWQsIHtcblx0XHRcdFx0bmFtZTogcHMubmFtZSxcblx0XHRcdFx0c3JjOiBwcy5zcmMsXG5cdFx0XHRcdHVzZXJMaXN0SWQ6IHBzLnVzZXJMaXN0SWQgIT09IHVuZGVmaW5lZCA/IHVzZXJMaXN0ID8gdXNlckxpc3QuaWQgOiBudWxsIDogdW5kZWZpbmVkLFxuXHRcdFx0XHRrZXl3b3JkczogcHMua2V5d29yZHMsXG5cdFx0XHRcdGV4Y2x1ZGVLZXl3b3JkczogcHMuZXhjbHVkZUtleXdvcmRzLFxuXHRcdFx0XHR1c2VyczogcHMudXNlcnMsXG5cdFx0XHRcdGNhc2VTZW5zaXRpdmU6IHBzLmNhc2VTZW5zaXRpdmUsXG5cdFx0XHRcdGxvY2FsT25seTogcHMubG9jYWxPbmx5LFxuXHRcdFx0XHRleGNsdWRlQm90czogcHMuZXhjbHVkZUJvdHMsXG5cdFx0XHRcdHdpdGhSZXBsaWVzOiBwcy53aXRoUmVwbGllcyxcblx0XHRcdFx0d2l0aEZpbGU6IHBzLndpdGhGaWxlLFxuXHRcdFx0XHRleGNsdWRlTm90ZXNJblNlbnNpdGl2ZUNoYW5uZWw6IHBzLmV4Y2x1ZGVOb3Rlc0luU2Vuc2l0aXZlQ2hhbm5lbCxcblx0XHRcdFx0aXNBY3RpdmU6IHRydWUsXG5cdFx0XHRcdGxhc3RVc2VkQXQ6IG5ldyBEYXRlKCksXG5cdFx0XHR9KTtcblxuXHRcdFx0dGhpcy5nbG9iYWxFdmVudFNlcnZpY2UucHVibGlzaEludGVybmFsRXZlbnQoJ2FudGVubmFVcGRhdGVkJywgYXdhaXQgdGhpcy5hbnRlbm5hc1JlcG9zaXRvcnkuZmluZE9uZUJ5T3JGYWlsKHsgaWQ6IGFudGVubmEuaWQgfSkpO1xuXG5cdFx0XHRyZXR1cm4gYXdhaXQgdGhpcy5hbnRlbm5hRW50aXR5U2VydmljZS5wYWNrKGFudGVubmEuaWQpO1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIkVuZHBvaW50IiwiR2xvYmFsRXZlbnRTZXJ2aWNlIiwiQW50ZW5uYUVudGl0eVNlcnZpY2UiLCJESSIsIkFwaUVycm9yIiwibWV0YSIsInRhZ3MiLCJyZXF1aXJlQ3JlZGVudGlhbCIsInByb2hpYml0TW92ZWQiLCJraW5kIiwiZXJyb3JzIiwibm9TdWNoQW50ZW5uYSIsIm1lc3NhZ2UiLCJjb2RlIiwiaWQiLCJub1N1Y2hVc2VyTGlzdCIsImVtcHR5S2V5d29yZCIsInJlcyIsInR5cGUiLCJvcHRpb25hbCIsIm51bGxhYmxlIiwicmVmIiwicGFyYW1EZWYiLCJwcm9wZXJ0aWVzIiwiYW50ZW5uYUlkIiwiZm9ybWF0IiwibmFtZSIsIm1pbkxlbmd0aCIsIm1heExlbmd0aCIsInNyYyIsImVudW0iLCJ1c2VyTGlzdElkIiwia2V5d29yZHMiLCJpdGVtcyIsImV4Y2x1ZGVLZXl3b3JkcyIsInVzZXJzIiwiY2FzZVNlbnNpdGl2ZSIsImxvY2FsT25seSIsImV4Y2x1ZGVCb3RzIiwid2l0aFJlcGxpZXMiLCJ3aXRoRmlsZSIsImV4Y2x1ZGVOb3Rlc0luU2Vuc2l0aXZlQ2hhbm5lbCIsInJlcXVpcmVkIiwiYW50ZW5uYXNSZXBvc2l0b3J5IiwidXNlckxpc3RzUmVwb3NpdG9yeSIsImFudGVubmFFbnRpdHlTZXJ2aWNlIiwiZ2xvYmFsRXZlbnRTZXJ2aWNlIiwicHMiLCJtZSIsImZsYXQiLCJldmVyeSIsIngiLCJhbnRlbm5hIiwiZmluZE9uZUJ5IiwidXNlcklkIiwidXNlckxpc3QiLCJ1cGRhdGUiLCJ1bmRlZmluZWQiLCJpc0FjdGl2ZSIsImxhc3RVc2VkQXQiLCJEYXRlIiwicHVibGlzaEludGVybmFsRXZlbnQiLCJmaW5kT25lQnlPckZhaWwiLCJwYWNrIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsVUFBVSxRQUFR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