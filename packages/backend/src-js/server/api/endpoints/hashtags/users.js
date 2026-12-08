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
import { safeForSql } from "../../../../misc/safe-for-sql.js";
import { normalizeForSearch } from "../../../../misc/normalize-for-search.js";
import { UserEntityService } from "../../../../core/entities/UserEntityService.js";
import { DI } from "../../../../di-symbols.js";
export const meta = {
    requireCredential: false,
    tags: [
        'hashtags',
        'users'
    ],
    res: {
        type: 'array',
        optional: false,
        nullable: false,
        items: {
            type: 'object',
            optional: false,
            nullable: false,
            ref: 'UserDetailed'
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        tag: {
            type: 'string'
        },
        limit: {
            type: 'integer',
            minimum: 1,
            maximum: 100,
            default: 10
        },
        offset: {
            type: 'integer',
            default: 0
        },
        sort: {
            type: 'string',
            enum: [
                '+follower',
                '-follower',
                '+createdAt',
                '-createdAt',
                '+updatedAt',
                '-updatedAt'
            ]
        },
        state: {
            type: 'string',
            enum: [
                'all',
                'alive'
            ],
            default: 'all'
        },
        origin: {
            type: 'string',
            enum: [
                'combined',
                'local',
                'remote'
            ],
            default: 'local'
        }
    },
    required: [
        'tag',
        'sort'
    ]
};
export default class _class extends Endpoint {
    usersRepository;
    userEntityService;
    constructor(usersRepository, userEntityService){
        super(meta, paramDef, async (ps, me)=>{
            if (!safeForSql(normalizeForSearch(ps.tag))) throw new Error('Injection');
            const query = this.usersRepository.createQueryBuilder('user').where(':tag <@ user.tags', {
                tag: [
                    normalizeForSearch(ps.tag)
                ]
            }).andWhere('user.isSuspended = FALSE');
            const recent = new Date(Date.now() - 1000 * 60 * 60 * 24 * 5);
            if (ps.state === 'alive') {
                query.andWhere('user.updatedAt > :date', {
                    date: recent
                });
            }
            if (ps.origin === 'local') {
                query.andWhere('user.host IS NULL');
            } else if (ps.origin === 'remote') {
                query.andWhere('user.host IS NOT NULL');
            }
            switch(ps.sort){
                case '+follower':
                    query.orderBy('user.followersCount', 'DESC');
                    break;
                case '-follower':
                    query.orderBy('user.followersCount', 'ASC');
                    break;
                case '+createdAt':
                    query.orderBy('user.id', 'DESC');
                    break;
                case '-createdAt':
                    query.orderBy('user.id', 'ASC');
                    break;
                case '+updatedAt':
                    query.orderBy('user.updatedAt', 'DESC');
                    break;
                case '-updatedAt':
                    query.orderBy('user.updatedAt', 'ASC');
                    break;
            }
            const users = await query.limit(ps.limit).offset(ps.offset).getMany();
            return await this.userEntityService.packMany(users, me, {
                schema: 'UserDetailed'
            });
        }), this.usersRepository = usersRepository, this.userEntityService = userEntityService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.usersRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof UsersRepository === "undefined" ? Object : UsersRepository,
        typeof UserEntityService === "undefined" ? Object : UserEntityService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9oYXNodGFncy91c2Vycy50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgdHlwZSB7IFVzZXJzUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHsgc2FmZUZvclNxbCB9IGZyb20gXCJAL21pc2Mvc2FmZS1mb3Itc3FsLmpzXCI7XG5pbXBvcnQgeyBub3JtYWxpemVGb3JTZWFyY2ggfSBmcm9tICdAL21pc2Mvbm9ybWFsaXplLWZvci1zZWFyY2guanMnO1xuaW1wb3J0IHsgVXNlckVudGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvZW50aXRpZXMvVXNlckVudGl0eVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0cmVxdWlyZUNyZWRlbnRpYWw6IGZhbHNlLFxuXG5cdHRhZ3M6IFsnaGFzaHRhZ3MnLCAndXNlcnMnXSxcblxuXHRyZXM6IHtcblx0XHR0eXBlOiAnYXJyYXknLFxuXHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdGl0ZW1zOiB7XG5cdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0cmVmOiAnVXNlckRldGFpbGVkJyxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdHRhZzogeyB0eXBlOiAnc3RyaW5nJyB9LFxuXHRcdGxpbWl0OiB7IHR5cGU6ICdpbnRlZ2VyJywgbWluaW11bTogMSwgbWF4aW11bTogMTAwLCBkZWZhdWx0OiAxMCB9LFxuXHRcdG9mZnNldDogeyB0eXBlOiAnaW50ZWdlcicsIGRlZmF1bHQ6IDAgfSxcblx0XHRzb3J0OiB7IHR5cGU6ICdzdHJpbmcnLCBlbnVtOiBbJytmb2xsb3dlcicsICctZm9sbG93ZXInLCAnK2NyZWF0ZWRBdCcsICctY3JlYXRlZEF0JywgJyt1cGRhdGVkQXQnLCAnLXVwZGF0ZWRBdCddIH0sXG5cdFx0c3RhdGU6IHsgdHlwZTogJ3N0cmluZycsIGVudW06IFsnYWxsJywgJ2FsaXZlJ10sIGRlZmF1bHQ6ICdhbGwnIH0sXG5cdFx0b3JpZ2luOiB7IHR5cGU6ICdzdHJpbmcnLCBlbnVtOiBbJ2NvbWJpbmVkJywgJ2xvY2FsJywgJ3JlbW90ZSddLCBkZWZhdWx0OiAnbG9jYWwnIH0sXG5cdH0sXG5cdHJlcXVpcmVkOiBbJ3RhZycsICdzb3J0J10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS51c2Vyc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSB1c2Vyc1JlcG9zaXRvcnk6IFVzZXJzUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgdXNlckVudGl0eVNlcnZpY2U6IFVzZXJFbnRpdHlTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzLCBtZSkgPT4ge1xuXHRcdFx0aWYgKCFzYWZlRm9yU3FsKG5vcm1hbGl6ZUZvclNlYXJjaChwcy50YWcpKSkgdGhyb3cgbmV3IEVycm9yKCdJbmplY3Rpb24nKTtcblx0XHRcdGNvbnN0IHF1ZXJ5ID0gdGhpcy51c2Vyc1JlcG9zaXRvcnkuY3JlYXRlUXVlcnlCdWlsZGVyKCd1c2VyJylcblx0XHRcdFx0LndoZXJlKCc6dGFnIDxAIHVzZXIudGFncycsIHsgdGFnOiBbbm9ybWFsaXplRm9yU2VhcmNoKHBzLnRhZyldIH0pXG5cdFx0XHRcdC5hbmRXaGVyZSgndXNlci5pc1N1c3BlbmRlZCA9IEZBTFNFJyk7XG5cblx0XHRcdGNvbnN0IHJlY2VudCA9IG5ldyBEYXRlKERhdGUubm93KCkgLSAoMTAwMCAqIDYwICogNjAgKiAyNCAqIDUpKTtcblxuXHRcdFx0aWYgKHBzLnN0YXRlID09PSAnYWxpdmUnKSB7XG5cdFx0XHRcdHF1ZXJ5LmFuZFdoZXJlKCd1c2VyLnVwZGF0ZWRBdCA+IDpkYXRlJywgeyBkYXRlOiByZWNlbnQgfSk7XG5cdFx0XHR9XG5cblx0XHRcdGlmIChwcy5vcmlnaW4gPT09ICdsb2NhbCcpIHtcblx0XHRcdFx0cXVlcnkuYW5kV2hlcmUoJ3VzZXIuaG9zdCBJUyBOVUxMJyk7XG5cdFx0XHR9IGVsc2UgaWYgKHBzLm9yaWdpbiA9PT0gJ3JlbW90ZScpIHtcblx0XHRcdFx0cXVlcnkuYW5kV2hlcmUoJ3VzZXIuaG9zdCBJUyBOT1QgTlVMTCcpO1xuXHRcdFx0fVxuXG5cdFx0XHRzd2l0Y2ggKHBzLnNvcnQpIHtcblx0XHRcdFx0Y2FzZSAnK2ZvbGxvd2VyJzogcXVlcnkub3JkZXJCeSgndXNlci5mb2xsb3dlcnNDb3VudCcsICdERVNDJyk7IGJyZWFrO1xuXHRcdFx0XHRjYXNlICctZm9sbG93ZXInOiBxdWVyeS5vcmRlckJ5KCd1c2VyLmZvbGxvd2Vyc0NvdW50JywgJ0FTQycpOyBicmVhaztcblx0XHRcdFx0Y2FzZSAnK2NyZWF0ZWRBdCc6IHF1ZXJ5Lm9yZGVyQnkoJ3VzZXIuaWQnLCAnREVTQycpOyBicmVhaztcblx0XHRcdFx0Y2FzZSAnLWNyZWF0ZWRBdCc6IHF1ZXJ5Lm9yZGVyQnkoJ3VzZXIuaWQnLCAnQVNDJyk7IGJyZWFrO1xuXHRcdFx0XHRjYXNlICcrdXBkYXRlZEF0JzogcXVlcnkub3JkZXJCeSgndXNlci51cGRhdGVkQXQnLCAnREVTQycpOyBicmVhaztcblx0XHRcdFx0Y2FzZSAnLXVwZGF0ZWRBdCc6IHF1ZXJ5Lm9yZGVyQnkoJ3VzZXIudXBkYXRlZEF0JywgJ0FTQycpOyBicmVhaztcblx0XHRcdH1cblxuXHRcdFx0Y29uc3QgdXNlcnMgPSBhd2FpdCBxdWVyeVxuXHRcdFx0XHQubGltaXQocHMubGltaXQpXG5cdFx0XHRcdC5vZmZzZXQocHMub2Zmc2V0KVxuXHRcdFx0XHQuZ2V0TWFueSgpO1xuXG5cdFx0XHRyZXR1cm4gYXdhaXQgdGhpcy51c2VyRW50aXR5U2VydmljZS5wYWNrTWFueSh1c2VycywgbWUsIHsgc2NoZW1hOiAnVXNlckRldGFpbGVkJyB9KTtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdCIsIkluamVjdGFibGUiLCJFbmRwb2ludCIsInNhZmVGb3JTcWwiLCJub3JtYWxpemVGb3JTZWFyY2giLCJVc2VyRW50aXR5U2VydmljZSIsIkRJIiwibWV0YSIsInJlcXVpcmVDcmVkZW50aWFsIiwidGFncyIsInJlcyIsInR5cGUiLCJvcHRpb25hbCIsIm51bGxhYmxlIiwiaXRlbXMiLCJyZWYiLCJwYXJhbURlZiIsInByb3BlcnRpZXMiLCJ0YWciLCJsaW1pdCIsIm1pbmltdW0iLCJtYXhpbXVtIiwiZGVmYXVsdCIsIm9mZnNldCIsInNvcnQiLCJlbnVtIiwic3RhdGUiLCJvcmlnaW4iLCJyZXF1aXJlZCIsInVzZXJzUmVwb3NpdG9yeSIsInVzZXJFbnRpdHlTZXJ2aWNlIiwicHMiLCJtZSIsIkVycm9yIiwicXVlcnkiLCJjcmVhdGVRdWVyeUJ1aWxkZXIiLCJ3aGVyZSIsImFuZFdoZXJlIiwicmVjZW50IiwiRGF0ZSIsIm5vdyIsImRhdGUiLCJvcmRlckJ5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