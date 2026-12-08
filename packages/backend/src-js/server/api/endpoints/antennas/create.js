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
import { IdService } from "../../../../core/IdService.js";
import { GlobalEventService } from "../../../../core/GlobalEventService.js";
import { AntennaEntityService } from "../../../../core/entities/AntennaEntityService.js";
import { DI } from "../../../../di-symbols.js";
import { RoleService } from "../../../../core/RoleService.js";
import { ApiError } from "../../error.js";
export const meta = {
    tags: [
        'antennas'
    ],
    requireCredential: true,
    prohibitMoved: true,
    kind: 'write:account',
    errors: {
        noSuchUserList: {
            message: 'No such user list.',
            code: 'NO_SUCH_USER_LIST',
            id: '95063e93-a283-4b8b-9aa5-bcdb8df69a7f'
        },
        tooManyAntennas: {
            message: 'You cannot create antenna any more.',
            code: 'TOO_MANY_ANTENNAS',
            id: 'faf47050-e8b5-438c-913c-db2b1576fde4'
        },
        emptyKeyword: {
            message: 'Either keywords or excludeKeywords is required.',
            code: 'EMPTY_KEYWORD',
            id: '53ee222e-1ddd-4f9a-92e5-9fb82ddb463a'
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
        'name',
        'src',
        'keywords',
        'excludeKeywords',
        'users',
        'caseSensitive',
        'withReplies',
        'withFile'
    ]
};
export default class _class extends Endpoint {
    antennasRepository;
    userListsRepository;
    antennaEntityService;
    roleService;
    idService;
    globalEventService;
    constructor(antennasRepository, userListsRepository, antennaEntityService, roleService, idService, globalEventService){
        super(meta, paramDef, async (ps, me)=>{
            if (ps.keywords.flat().every((x)=>x === '') && ps.excludeKeywords.flat().every((x)=>x === '')) {
                throw new ApiError(meta.errors.emptyKeyword);
            }
            const currentAntennasCount = await this.antennasRepository.countBy({
                userId: me.id
            });
            if (currentAntennasCount >= (await this.roleService.getUserPolicies(me.id)).antennaLimit) {
                throw new ApiError(meta.errors.tooManyAntennas);
            }
            let userList;
            if (ps.src === 'list' && ps.userListId) {
                userList = await this.userListsRepository.findOneBy({
                    id: ps.userListId,
                    userId: me.id
                });
                if (userList == null) {
                    throw new ApiError(meta.errors.noSuchUserList);
                }
            }
            const now = new Date();
            const antenna = await this.antennasRepository.insertOne({
                id: this.idService.gen(now.getTime()),
                lastUsedAt: now,
                userId: me.id,
                name: ps.name,
                src: ps.src,
                userListId: userList ? userList.id : null,
                keywords: ps.keywords,
                excludeKeywords: ps.excludeKeywords,
                users: ps.users,
                caseSensitive: ps.caseSensitive,
                localOnly: ps.localOnly,
                excludeBots: ps.excludeBots,
                withReplies: ps.withReplies,
                withFile: ps.withFile,
                excludeNotesInSensitiveChannel: ps.excludeNotesInSensitiveChannel
            });
            this.globalEventService.publishInternalEvent('antennaCreated', antenna);
            return await this.antennaEntityService.pack(antenna);
        }), this.antennasRepository = antennasRepository, this.userListsRepository = userListsRepository, this.antennaEntityService = antennaEntityService, this.roleService = roleService, this.idService = idService, this.globalEventService = globalEventService;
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
        typeof RoleService === "undefined" ? Object : RoleService,
        typeof IdService === "undefined" ? Object : IdService,
        typeof GlobalEventService === "undefined" ? Object : GlobalEventService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9hbnRlbm5hcy9jcmVhdGUudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHsgSWRTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0lkU2VydmljZS5qcyc7XG5pbXBvcnQgdHlwZSB7IFVzZXJMaXN0c1JlcG9zaXRvcnksIEFudGVubmFzUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHsgR2xvYmFsRXZlbnRTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0dsb2JhbEV2ZW50U2VydmljZS5qcyc7XG5pbXBvcnQgeyBBbnRlbm5hRW50aXR5U2VydmljZSB9IGZyb20gJ0AvY29yZS9lbnRpdGllcy9BbnRlbm5hRW50aXR5U2VydmljZS5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgeyBSb2xlU2VydmljZSB9IGZyb20gJ0AvY29yZS9Sb2xlU2VydmljZS5qcyc7XG5pbXBvcnQgeyBBcGlFcnJvciB9IGZyb20gJy4uLy4uL2Vycm9yLmpzJztcblxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdHRhZ3M6IFsnYW50ZW5uYXMnXSxcblxuXHRyZXF1aXJlQ3JlZGVudGlhbDogdHJ1ZSxcblxuXHRwcm9oaWJpdE1vdmVkOiB0cnVlLFxuXG5cdGtpbmQ6ICd3cml0ZTphY2NvdW50JyxcblxuXHRlcnJvcnM6IHtcblx0XHRub1N1Y2hVc2VyTGlzdDoge1xuXHRcdFx0bWVzc2FnZTogJ05vIHN1Y2ggdXNlciBsaXN0LicsXG5cdFx0XHRjb2RlOiAnTk9fU1VDSF9VU0VSX0xJU1QnLFxuXHRcdFx0aWQ6ICc5NTA2M2U5My1hMjgzLTRiOGItOWFhNS1iY2RiOGRmNjlhN2YnLFxuXHRcdH0sXG5cblx0XHR0b29NYW55QW50ZW5uYXM6IHtcblx0XHRcdG1lc3NhZ2U6ICdZb3UgY2Fubm90IGNyZWF0ZSBhbnRlbm5hIGFueSBtb3JlLicsXG5cdFx0XHRjb2RlOiAnVE9PX01BTllfQU5URU5OQVMnLFxuXHRcdFx0aWQ6ICdmYWY0NzA1MC1lOGI1LTQzOGMtOTEzYy1kYjJiMTU3NmZkZTQnLFxuXHRcdH0sXG5cblx0XHRlbXB0eUtleXdvcmQ6IHtcblx0XHRcdG1lc3NhZ2U6ICdFaXRoZXIga2V5d29yZHMgb3IgZXhjbHVkZUtleXdvcmRzIGlzIHJlcXVpcmVkLicsXG5cdFx0XHRjb2RlOiAnRU1QVFlfS0VZV09SRCcsXG5cdFx0XHRpZDogJzUzZWUyMjJlLTFkZGQtNGY5YS05MmU1LTlmYjgyZGRiNDYzYScsXG5cdFx0fSxcblx0fSxcblxuXHRyZXM6IHtcblx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRyZWY6ICdBbnRlbm5hJyxcblx0fSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHRuYW1lOiB7IHR5cGU6ICdzdHJpbmcnLCBtaW5MZW5ndGg6IDEsIG1heExlbmd0aDogMTAwIH0sXG5cdFx0c3JjOiB7IHR5cGU6ICdzdHJpbmcnLCBlbnVtOiBbJ2hvbWUnLCAnYWxsJywgJ3VzZXJzJywgJ2xpc3QnLCAndXNlcnNfYmxhY2tsaXN0J10gfSxcblx0XHR1c2VyTGlzdElkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJywgbnVsbGFibGU6IHRydWUgfSxcblx0XHRrZXl3b3JkczogeyB0eXBlOiAnYXJyYXknLCBpdGVtczoge1xuXHRcdFx0dHlwZTogJ2FycmF5JywgaXRlbXM6IHtcblx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHR9LFxuXHRcdH0gfSxcblx0XHRleGNsdWRlS2V5d29yZHM6IHsgdHlwZTogJ2FycmF5JywgaXRlbXM6IHtcblx0XHRcdHR5cGU6ICdhcnJheScsIGl0ZW1zOiB7XG5cdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0fSxcblx0XHR9IH0sXG5cdFx0dXNlcnM6IHsgdHlwZTogJ2FycmF5JywgaXRlbXM6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdH0gfSxcblx0XHRjYXNlU2Vuc2l0aXZlOiB7IHR5cGU6ICdib29sZWFuJyB9LFxuXHRcdGxvY2FsT25seTogeyB0eXBlOiAnYm9vbGVhbicgfSxcblx0XHRleGNsdWRlQm90czogeyB0eXBlOiAnYm9vbGVhbicgfSxcblx0XHR3aXRoUmVwbGllczogeyB0eXBlOiAnYm9vbGVhbicgfSxcblx0XHR3aXRoRmlsZTogeyB0eXBlOiAnYm9vbGVhbicgfSxcblx0XHRleGNsdWRlTm90ZXNJblNlbnNpdGl2ZUNoYW5uZWw6IHsgdHlwZTogJ2Jvb2xlYW4nIH0sXG5cdH0sXG5cdHJlcXVpcmVkOiBbJ25hbWUnLCAnc3JjJywgJ2tleXdvcmRzJywgJ2V4Y2x1ZGVLZXl3b3JkcycsICd1c2VycycsICdjYXNlU2Vuc2l0aXZlJywgJ3dpdGhSZXBsaWVzJywgJ3dpdGhGaWxlJ10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5hbnRlbm5hc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBhbnRlbm5hc1JlcG9zaXRvcnk6IEFudGVubmFzUmVwb3NpdG9yeSxcblxuXHRcdEBJbmplY3QoREkudXNlckxpc3RzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIHVzZXJMaXN0c1JlcG9zaXRvcnk6IFVzZXJMaXN0c1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIGFudGVubmFFbnRpdHlTZXJ2aWNlOiBBbnRlbm5hRW50aXR5U2VydmljZSxcblx0XHRwcml2YXRlIHJvbGVTZXJ2aWNlOiBSb2xlU2VydmljZSxcblx0XHRwcml2YXRlIGlkU2VydmljZTogSWRTZXJ2aWNlLFxuXHRcdHByaXZhdGUgZ2xvYmFsRXZlbnRTZXJ2aWNlOiBHbG9iYWxFdmVudFNlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHRpZiAocHMua2V5d29yZHMuZmxhdCgpLmV2ZXJ5KHggPT4geCA9PT0gJycpICYmIHBzLmV4Y2x1ZGVLZXl3b3Jkcy5mbGF0KCkuZXZlcnkoeCA9PiB4ID09PSAnJykpIHtcblx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLmVtcHR5S2V5d29yZCk7XG5cdFx0XHR9XG5cblx0XHRcdGNvbnN0IGN1cnJlbnRBbnRlbm5hc0NvdW50ID0gYXdhaXQgdGhpcy5hbnRlbm5hc1JlcG9zaXRvcnkuY291bnRCeSh7XG5cdFx0XHRcdHVzZXJJZDogbWUuaWQsXG5cdFx0XHR9KTtcblx0XHRcdGlmIChjdXJyZW50QW50ZW5uYXNDb3VudCA+PSAoYXdhaXQgdGhpcy5yb2xlU2VydmljZS5nZXRVc2VyUG9saWNpZXMobWUuaWQpKS5hbnRlbm5hTGltaXQpIHtcblx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLnRvb01hbnlBbnRlbm5hcyk7XG5cdFx0XHR9XG5cblx0XHRcdGxldCB1c2VyTGlzdDtcblxuXHRcdFx0aWYgKHBzLnNyYyA9PT0gJ2xpc3QnICYmIHBzLnVzZXJMaXN0SWQpIHtcblx0XHRcdFx0dXNlckxpc3QgPSBhd2FpdCB0aGlzLnVzZXJMaXN0c1JlcG9zaXRvcnkuZmluZE9uZUJ5KHtcblx0XHRcdFx0XHRpZDogcHMudXNlckxpc3RJZCxcblx0XHRcdFx0XHR1c2VySWQ6IG1lLmlkLFxuXHRcdFx0XHR9KTtcblxuXHRcdFx0XHRpZiAodXNlckxpc3QgPT0gbnVsbCkge1xuXHRcdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5ub1N1Y2hVc2VyTGlzdCk7XG5cdFx0XHRcdH1cblx0XHRcdH1cblxuXHRcdFx0Y29uc3Qgbm93ID0gbmV3IERhdGUoKTtcblxuXHRcdFx0Y29uc3QgYW50ZW5uYSA9IGF3YWl0IHRoaXMuYW50ZW5uYXNSZXBvc2l0b3J5Lmluc2VydE9uZSh7XG5cdFx0XHRcdGlkOiB0aGlzLmlkU2VydmljZS5nZW4obm93LmdldFRpbWUoKSksXG5cdFx0XHRcdGxhc3RVc2VkQXQ6IG5vdyxcblx0XHRcdFx0dXNlcklkOiBtZS5pZCxcblx0XHRcdFx0bmFtZTogcHMubmFtZSxcblx0XHRcdFx0c3JjOiBwcy5zcmMsXG5cdFx0XHRcdHVzZXJMaXN0SWQ6IHVzZXJMaXN0ID8gdXNlckxpc3QuaWQgOiBudWxsLFxuXHRcdFx0XHRrZXl3b3JkczogcHMua2V5d29yZHMsXG5cdFx0XHRcdGV4Y2x1ZGVLZXl3b3JkczogcHMuZXhjbHVkZUtleXdvcmRzLFxuXHRcdFx0XHR1c2VyczogcHMudXNlcnMsXG5cdFx0XHRcdGNhc2VTZW5zaXRpdmU6IHBzLmNhc2VTZW5zaXRpdmUsXG5cdFx0XHRcdGxvY2FsT25seTogcHMubG9jYWxPbmx5LFxuXHRcdFx0XHRleGNsdWRlQm90czogcHMuZXhjbHVkZUJvdHMsXG5cdFx0XHRcdHdpdGhSZXBsaWVzOiBwcy53aXRoUmVwbGllcyxcblx0XHRcdFx0d2l0aEZpbGU6IHBzLndpdGhGaWxlLFxuXHRcdFx0XHRleGNsdWRlTm90ZXNJblNlbnNpdGl2ZUNoYW5uZWw6IHBzLmV4Y2x1ZGVOb3Rlc0luU2Vuc2l0aXZlQ2hhbm5lbCxcblx0XHRcdH0pO1xuXG5cdFx0XHR0aGlzLmdsb2JhbEV2ZW50U2VydmljZS5wdWJsaXNoSW50ZXJuYWxFdmVudCgnYW50ZW5uYUNyZWF0ZWQnLCBhbnRlbm5hKTtcblxuXHRcdFx0cmV0dXJuIGF3YWl0IHRoaXMuYW50ZW5uYUVudGl0eVNlcnZpY2UucGFjayhhbnRlbm5hKTtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdCIsIkluamVjdGFibGUiLCJFbmRwb2ludCIsIklkU2VydmljZSIsIkdsb2JhbEV2ZW50U2VydmljZSIsIkFudGVubmFFbnRpdHlTZXJ2aWNlIiwiREkiLCJSb2xlU2VydmljZSIsIkFwaUVycm9yIiwibWV0YSIsInRhZ3MiLCJyZXF1aXJlQ3JlZGVudGlhbCIsInByb2hpYml0TW92ZWQiLCJraW5kIiwiZXJyb3JzIiwibm9TdWNoVXNlckxpc3QiLCJtZXNzYWdlIiwiY29kZSIsImlkIiwidG9vTWFueUFudGVubmFzIiwiZW1wdHlLZXl3b3JkIiwicmVzIiwidHlwZSIsIm9wdGlvbmFsIiwibnVsbGFibGUiLCJyZWYiLCJwYXJhbURlZiIsInByb3BlcnRpZXMiLCJuYW1lIiwibWluTGVuZ3RoIiwibWF4TGVuZ3RoIiwic3JjIiwiZW51bSIsInVzZXJMaXN0SWQiLCJmb3JtYXQiLCJrZXl3b3JkcyIsIml0ZW1zIiwiZXhjbHVkZUtleXdvcmRzIiwidXNlcnMiLCJjYXNlU2Vuc2l0aXZlIiwibG9jYWxPbmx5IiwiZXhjbHVkZUJvdHMiLCJ3aXRoUmVwbGllcyIsIndpdGhGaWxlIiwiZXhjbHVkZU5vdGVzSW5TZW5zaXRpdmVDaGFubmVsIiwicmVxdWlyZWQiLCJhbnRlbm5hc1JlcG9zaXRvcnkiLCJ1c2VyTGlzdHNSZXBvc2l0b3J5IiwiYW50ZW5uYUVudGl0eVNlcnZpY2UiLCJyb2xlU2VydmljZSIsImlkU2VydmljZSIsImdsb2JhbEV2ZW50U2VydmljZSIsInBzIiwibWUiLCJmbGF0IiwiZXZlcnkiLCJ4IiwiY3VycmVudEFudGVubmFzQ291bnQiLCJjb3VudEJ5IiwidXNlcklkIiwiZ2V0VXNlclBvbGljaWVzIiwiYW50ZW5uYUxpbWl0IiwidXNlckxpc3QiLCJmaW5kT25lQnkiLCJub3ciLCJEYXRlIiwiYW50ZW5uYSIsImluc2VydE9uZSIsImdlbiIsImdldFRpbWUiLCJsYXN0VXNlZEF0IiwicHVibGlzaEludGVybmFsRXZlbnQiLCJwYWNrIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUNwRCxTQUFTQyxRQUFRLFFBQVEseUJBQWdDO0FBQ3pELFNBQVNDLFNBQVMsUUFBUSxnQ0FBc0I7QUFFaEQsU0FBU0Msa0JBQWtCLFFBQVEseUNBQStCO0FBQ2xFLFNBQVNDLG9CQUFvQixRQUFRLG9EQUEwQztBQUMvRSxTQUFTQyxFQUFFLFFBQVEsNEJBQWtCO0FBQ3JDLFNBQVNDLFdBQVcsUUFBUSxrQ0FBd0I7QUFDcEQsU0FBU0MsUUFBUSxRQUFRLGlCQUFpQjtBQUUxQyxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLE1BQU07UUFBQztLQUFXO0lBRWxCQyxtQkFBbUI7SUFFbkJDLGVBQWU7SUFFZkMsTUFBTTtJQUVOQyxRQUFRO1FBQ1BDLGdCQUFnQjtZQUNmQyxTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtRQUNMO1FBRUFDLGlCQUFpQjtZQUNoQkgsU0FBUztZQUNUQyxNQUFNO1lBQ05DLElBQUk7UUFDTDtRQUVBRSxjQUFjO1lBQ2JKLFNBQVM7WUFDVEMsTUFBTTtZQUNOQyxJQUFJO1FBQ0w7SUFDRDtJQUVBRyxLQUFLO1FBQ0pDLE1BQU07UUFDTkMsVUFBVTtRQUFPQyxVQUFVO1FBQzNCQyxLQUFLO0lBQ047QUFDRCxFQUFXO0FBRVgsT0FBTyxNQUFNQyxXQUFXO0lBQ3ZCSixNQUFNO0lBQ05LLFlBQVk7UUFDWEMsTUFBTTtZQUFFTixNQUFNO1lBQVVPLFdBQVc7WUFBR0MsV0FBVztRQUFJO1FBQ3JEQyxLQUFLO1lBQUVULE1BQU07WUFBVVUsTUFBTTtnQkFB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