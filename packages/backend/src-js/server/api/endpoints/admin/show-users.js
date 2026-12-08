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
import { DI } from "../../../../di-symbols.js";
import { UserEntityService } from "../../../../core/entities/UserEntityService.js";
import { sqlLikeEscape } from "../../../../misc/sql-like-escape.js";
import { RoleService } from "../../../../core/RoleService.js";
export const meta = {
    tags: [
        'admin'
    ],
    requireCredential: true,
    requireModerator: true,
    kind: 'read:admin:show-user',
    res: {
        type: 'array',
        nullable: false,
        optional: false,
        items: {
            type: 'object',
            nullable: false,
            optional: false,
            ref: 'UserDetailed'
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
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
                '-updatedAt',
                '+lastActiveDate',
                '-lastActiveDate'
            ]
        },
        state: {
            type: 'string',
            enum: [
                'all',
                'alive',
                'available',
                'admin',
                'moderator',
                'adminOrModerator',
                'suspended'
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
            default: 'combined'
        },
        username: {
            type: 'string',
            nullable: true,
            default: null
        },
        hostname: {
            type: 'string',
            nullable: true,
            default: null,
            description: 'The local host is represented with `null`.'
        }
    },
    required: []
};
export default class _class extends Endpoint {
    usersRepository;
    userEntityService;
    roleService;
    constructor(usersRepository, userEntityService, roleService){
        super(meta, paramDef, async (ps, me)=>{
            const query = this.usersRepository.createQueryBuilder('user');
            switch(ps.state){
                case 'available':
                    query.where('user.isSuspended = FALSE');
                    break;
                case 'alive':
                    query.where('user.updatedAt > :date', {
                        date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5)
                    });
                    break;
                case 'suspended':
                    query.where('user.isSuspended = TRUE');
                    break;
                case 'admin':
                    {
                        const adminIds = await this.roleService.getAdministratorIds();
                        if (adminIds.length === 0) return [];
                        query.where('user.id IN (:...adminIds)', {
                            adminIds: adminIds
                        });
                        break;
                    }
                case 'moderator':
                    {
                        const moderatorIds = await this.roleService.getModeratorIds({
                            includeAdmins: false
                        });
                        if (moderatorIds.length === 0) return [];
                        query.where('user.id IN (:...moderatorIds)', {
                            moderatorIds: moderatorIds
                        });
                        break;
                    }
                case 'adminOrModerator':
                    {
                        const adminOrModeratorIds = await this.roleService.getModeratorIds({
                            includeAdmins: true
                        });
                        if (adminOrModeratorIds.length === 0) return [];
                        query.where('user.id IN (:...adminOrModeratorIds)', {
                            adminOrModeratorIds: adminOrModeratorIds
                        });
                        break;
                    }
            }
            switch(ps.origin){
                case 'local':
                    query.andWhere('user.host IS NULL');
                    break;
                case 'remote':
                    query.andWhere('user.host IS NOT NULL');
                    break;
            }
            if (ps.username) {
                query.andWhere('user.usernameLower like :username', {
                    username: sqlLikeEscape(ps.username.toLowerCase()) + '%'
                });
            }
            if (ps.hostname) {
                query.andWhere('user.host = :hostname', {
                    hostname: ps.hostname.toLowerCase()
                });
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
                    query.orderBy('user.updatedAt', 'DESC', 'NULLS LAST');
                    break;
                case '-updatedAt':
                    query.orderBy('user.updatedAt', 'ASC', 'NULLS FIRST');
                    break;
                case '+lastActiveDate':
                    query.orderBy('user.lastActiveDate', 'DESC', 'NULLS LAST');
                    break;
                case '-lastActiveDate':
                    query.orderBy('user.lastActiveDate', 'ASC', 'NULLS FIRST');
                    break;
                default:
                    query.orderBy('user.id', 'ASC');
                    break;
            }
            query.limit(ps.limit);
            query.offset(ps.offset);
            const users = await query.getMany();
            return await this.userEntityService.packMany(users, me, {
                schema: 'UserDetailed'
            });
        }), this.usersRepository = usersRepository, this.userEntityService = userEntityService, this.roleService = roleService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.usersRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof UsersRepository === "undefined" ? Object : UsersRepository,
        typeof UserEntityService === "undefined" ? Object : UserEntityService,
        typeof RoleService === "undefined" ? Object : RoleService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9hZG1pbi9zaG93LXVzZXJzLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgdHlwZSB7IFVzZXJzUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgeyBVc2VyRW50aXR5U2VydmljZSB9IGZyb20gJ0AvY29yZS9lbnRpdGllcy9Vc2VyRW50aXR5U2VydmljZS5qcyc7XG5pbXBvcnQgeyBzcWxMaWtlRXNjYXBlIH0gZnJvbSAnQC9taXNjL3NxbC1saWtlLWVzY2FwZS5qcyc7XG5pbXBvcnQgeyBSb2xlU2VydmljZSB9IGZyb20gJ0AvY29yZS9Sb2xlU2VydmljZS5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ2FkbWluJ10sXG5cblx0cmVxdWlyZUNyZWRlbnRpYWw6IHRydWUsXG5cdHJlcXVpcmVNb2RlcmF0b3I6IHRydWUsXG5cdGtpbmQ6ICdyZWFkOmFkbWluOnNob3ctdXNlcicsXG5cblx0cmVzOiB7XG5cdFx0dHlwZTogJ2FycmF5Jyxcblx0XHRudWxsYWJsZTogZmFsc2UsIG9wdGlvbmFsOiBmYWxzZSxcblx0XHRpdGVtczoge1xuXHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRudWxsYWJsZTogZmFsc2UsIG9wdGlvbmFsOiBmYWxzZSxcblx0XHRcdHJlZjogJ1VzZXJEZXRhaWxlZCcsXG5cdFx0fSxcblx0fSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHRsaW1pdDogeyB0eXBlOiAnaW50ZWdlcicsIG1pbmltdW06IDEsIG1heGltdW06IDEwMCwgZGVmYXVsdDogMTAgfSxcblx0XHRvZmZzZXQ6IHsgdHlwZTogJ2ludGVnZXInLCBkZWZhdWx0OiAwIH0sXG5cdFx0c29ydDogeyB0eXBlOiAnc3RyaW5nJywgZW51bTogWycrZm9sbG93ZXInLCAnLWZvbGxvd2VyJywgJytjcmVhdGVkQXQnLCAnLWNyZWF0ZWRBdCcsICcrdXBkYXRlZEF0JywgJy11cGRhdGVkQXQnLCAnK2xhc3RBY3RpdmVEYXRlJywgJy1sYXN0QWN0aXZlRGF0ZSddIH0sXG5cdFx0c3RhdGU6IHsgdHlwZTogJ3N0cmluZycsIGVudW06IFsnYWxsJywgJ2FsaXZlJywgJ2F2YWlsYWJsZScsICdhZG1pbicsICdtb2RlcmF0b3InLCAnYWRtaW5Pck1vZGVyYXRvcicsICdzdXNwZW5kZWQnXSwgZGVmYXVsdDogJ2FsbCcgfSxcblx0XHRvcmlnaW46IHsgdHlwZTogJ3N0cmluZycsIGVudW06IFsnY29tYmluZWQnLCAnbG9jYWwnLCAncmVtb3RlJ10sIGRlZmF1bHQ6ICdjb21iaW5lZCcgfSxcblx0XHR1c2VybmFtZTogeyB0eXBlOiAnc3RyaW5nJywgbnVsbGFibGU6IHRydWUsIGRlZmF1bHQ6IG51bGwgfSxcblx0XHRob3N0bmFtZToge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRudWxsYWJsZTogdHJ1ZSxcblx0XHRcdGRlZmF1bHQ6IG51bGwsXG5cdFx0XHRkZXNjcmlwdGlvbjogJ1RoZSBsb2NhbCBob3N0IGlzIHJlcHJlc2VudGVkIHdpdGggYG51bGxgLicsXG5cdFx0fSxcblx0fSxcblx0cmVxdWlyZWQ6IFtdLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkudXNlcnNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgdXNlcnNSZXBvc2l0b3J5OiBVc2Vyc1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIHVzZXJFbnRpdHlTZXJ2aWNlOiBVc2VyRW50aXR5U2VydmljZSxcblx0XHRwcml2YXRlIHJvbGVTZXJ2aWNlOiBSb2xlU2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdGNvbnN0IHF1ZXJ5ID0gdGhpcy51c2Vyc1JlcG9zaXRvcnkuY3JlYXRlUXVlcnlCdWlsZGVyKCd1c2VyJyk7XG5cblx0XHRcdHN3aXRjaCAocHMuc3RhdGUpIHtcblx0XHRcdFx0Y2FzZSAnYXZhaWxhYmxlJzogcXVlcnkud2hlcmUoJ3VzZXIuaXNTdXNwZW5kZWQgPSBGQUxTRScpOyBicmVhaztcblx0XHRcdFx0Y2FzZSAnYWxpdmUnOiBxdWVyeS53aGVyZSgndXNlci51cGRhdGVkQXQgPiA6ZGF0ZScsIHsgZGF0ZTogbmV3IERhdGUoRGF0ZS5ub3coKSAtIDEwMDAgKiA2MCAqIDYwICogMjQgKiA1KSB9KTsgYnJlYWs7XG5cdFx0XHRcdGNhc2UgJ3N1c3BlbmRlZCc6IHF1ZXJ5LndoZXJlKCd1c2VyLmlzU3VzcGVuZGVkID0gVFJVRScpOyBicmVhaztcblx0XHRcdFx0Y2FzZSAnYWRtaW4nOiB7XG5cdFx0XHRcdFx0Y29uc3QgYWRtaW5JZHMgPSBhd2FpdCB0aGlzLnJvbGVTZXJ2aWNlLmdldEFkbWluaXN0cmF0b3JJZHMoKTtcblx0XHRcdFx0XHRpZiAoYWRtaW5JZHMubGVuZ3RoID09PSAwKSByZXR1cm4gW107XG5cdFx0XHRcdFx0cXVlcnkud2hlcmUoJ3VzZXIuaWQgSU4gKDouLi5hZG1pbklkcyknLCB7IGFkbWluSWRzOiBhZG1pbklkcyB9KTtcblx0XHRcdFx0XHRicmVhaztcblx0XHRcdFx0fVxuXHRcdFx0XHRjYXNlICdtb2RlcmF0b3InOiB7XG5cdFx0XHRcdFx0Y29uc3QgbW9kZXJhdG9ySWRzID0gYXdhaXQgdGhpcy5yb2xlU2VydmljZS5nZXRNb2RlcmF0b3JJZHMoeyBpbmNsdWRlQWRtaW5zOiBmYWxzZSB9KTtcblx0XHRcdFx0XHRpZiAobW9kZXJhdG9ySWRzLmxlbmd0aCA9PT0gMCkgcmV0dXJuIFtdO1xuXHRcdFx0XHRcdHF1ZXJ5LndoZXJlKCd1c2VyLmlkIElOICg6Li4ubW9kZXJhdG9ySWRzKScsIHsgbW9kZXJhdG9ySWRzOiBtb2RlcmF0b3JJZHMgfSk7XG5cdFx0XHRcdFx0YnJlYWs7XG5cdFx0XHRcdH1cblx0XHRcdFx0Y2FzZSAnYWRtaW5Pck1vZGVyYXRvcic6IHtcblx0XHRcdFx0XHRjb25zdCBhZG1pbk9yTW9kZXJhdG9ySWRzID0gYXdhaXQgdGhpcy5yb2xlU2VydmljZS5nZXRNb2RlcmF0b3JJZHMoeyBpbmNsdWRlQWRtaW5zOiB0cnVlIH0pO1xuXHRcdFx0XHRcdGlmIChhZG1pbk9yTW9kZXJhdG9ySWRzLmxlbmd0aCA9PT0gMCkgcmV0dXJuIFtdO1xuXHRcdFx0XHRcdHF1ZXJ5LndoZXJlKCd1c2VyLmlkIElOICg6Li4uYWRtaW5Pck1vZGVyYXRvcklkcyknLCB7IGFkbWluT3JNb2RlcmF0b3JJZHM6IGFkbWluT3JNb2RlcmF0b3JJZHMgfSk7XG5cdFx0XHRcdFx0YnJlYWs7XG5cdFx0XHRcdH1cblx0XHRcdH1cblxuXHRcdFx0c3dpdGNoIChwcy5vcmlnaW4pIHtcblx0XHRcdFx0Y2FzZSAnbG9jYWwnOiBxdWVyeS5hbmRXaGVyZSgndXNlci5ob3N0IElTIE5VTEwnKTsgYnJlYWs7XG5cdFx0XHRcdGNhc2UgJ3JlbW90ZSc6IHF1ZXJ5LmFuZFdoZXJlKCd1c2VyLmhvc3QgSVMgTk9UIE5VTEwnKTsgYnJlYWs7XG5cdFx0XHR9XG5cblx0XHRcdGlmIChwcy51c2VybmFtZSkge1xuXHRcdFx0XHRxdWVyeS5hbmRXaGVyZSgndXNlci51c2VybmFtZUxvd2VyIGxpa2UgOnVzZXJuYW1lJywgeyB1c2VybmFtZTogc3FsTGlrZUVzY2FwZShwcy51c2VybmFtZS50b0xvd2VyQ2FzZSgpKSArICclJyB9KTtcblx0XHRcdH1cblxuXHRcdFx0aWYgKHBzLmhvc3RuYW1lKSB7XG5cdFx0XHRcdHF1ZXJ5LmFuZFdoZXJlKCd1c2VyLmhvc3QgPSA6aG9zdG5hbWUnLCB7IGhvc3RuYW1lOiBwcy5ob3N0bmFtZS50b0xvd2VyQ2FzZSgpIH0pO1xuXHRcdFx0fVxuXG5cdFx0XHRzd2l0Y2ggKHBzLnNvcnQpIHtcblx0XHRcdFx0Y2FzZSAnK2ZvbGxvd2VyJzogcXVlcnkub3JkZXJCeSgndXNlci5mb2xsb3dlcnNDb3VudCcsICdERVNDJyk7IGJyZWFrO1xuXHRcdFx0XHRjYXNlICctZm9sbG93ZXInOiBxdWVyeS5vcmRlckJ5KCd1c2VyLmZvbGxvd2Vyc0NvdW50JywgJ0FTQycpOyBicmVhaztcblx0XHRcdFx0Y2FzZSAnK2NyZWF0ZWRBdCc6IHF1ZXJ5Lm9yZGVyQnkoJ3VzZXIuaWQnLCAnREVTQycpOyBicmVhaztcblx0XHRcdFx0Y2FzZSAnLWNyZWF0ZWRBdCc6IHF1ZXJ5Lm9yZGVyQnkoJ3VzZXIuaWQnLCAnQVNDJyk7IGJyZWFrO1xuXHRcdFx0XHRjYXNlICcrdXBkYXRlZEF0JzogcXVlcnkub3JkZXJCeSgndXNlci51cGRhdGVkQXQnLCAnREVTQycsICdOVUxMUyBMQVNUJyk7IGJyZWFrO1xuXHRcdFx0XHRjYXNlICctdXBkYXRlZEF0JzogcXVlcnkub3JkZXJCeSgndXNlci51cGRhdGVkQXQnLCAnQVNDJywgJ05VTExTIEZJUlNUJyk7IGJyZWFrO1xuXHRcdFx0XHRjYXNlICcrbGFzdEFjdGl2ZURhdGUnOiBxdWVyeS5vcmRlckJ5KCd1c2VyLmxhc3RBY3RpdmVEYXRlJywgJ0RFU0MnLCAnTlVMTFMgTEFTVCcpOyBicmVhaztcblx0XHRcdFx0Y2FzZSAnLWxhc3RBY3RpdmVEYXRlJzogcXVlcnkub3JkZXJCeSgndXNlci5sYXN0QWN0aXZlRGF0ZScsICdBU0MnLCAnTlVMTFMgRklSU1QnKTsgYnJlYWs7XG5cdFx0XHRcdGRlZmF1bHQ6IHF1ZXJ5Lm9yZGVyQnkoJ3VzZXIuaWQnLCAnQVNDJyk7IGJyZWFrO1xuXHRcdFx0fVxuXG5cdFx0XHRxdWVyeS5saW1pdChwcy5saW1pdCk7XG5cdFx0XHRxdWVyeS5vZmZzZXQocHMub2Zmc2V0KTtcblxuXHRcdFx0Y29uc3QgdXNlcnMgPSBhd2FpdCBxdWVyeS5nZXRNYW55KCk7XG5cblx0XHRcdHJldHVybiBhd2FpdCB0aGlzLnVzZXJFbnRpdHlTZXJ2aWNlLnBhY2tNYW55KHVzZXJzLCBtZSwgeyBzY2hlbWE6ICdVc2VyRGV0YWlsZWQnIH0pO1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIkVuZHBvaW50IiwiREkiLCJVc2VyRW50aXR5U2VydmljZSIsInNxbExpa2VFc2NhcGUiLCJSb2xlU2VydmljZSIsIm1ldGEiLCJ0YWdzIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJyZXF1aXJlTW9kZXJhdG9yIiwia2luZCIsInJlcyIsInR5cGUiLCJudWxsYWJsZSIsIm9wdGlvbmFsIiwiaXRlbXMiLCJyZWYiLCJwYXJhbURlZiIsInByb3BlcnRpZXMiLCJsaW1pdCIsIm1pbmltdW0iLCJtYXhpbXVtIiwiZGVmYXVsdCIsIm9mZnNldCIsInNvcnQiLCJlbnVtIiwic3RhdGUiLCJvcmlnaW4iLCJ1c2VybmFtZSIsImhvc3RuYW1lIiwiZGVzY3JpcHRpb24iLCJyZXF1aXJlZCIsInVzZXJzUmVwb3NpdG9yeSIsInVzZXJFbnRpdHlTZXJ2aWNlIiwicm9sZVNlcnZpY2UiLCJwcyIsIm1lIiwicXVlcnkiLCJjcmVhdGVRdWVyeUJ1aWxkZXIiLCJ3aGVyZSIsImRhdGUiLCJEYXRlIiwibm93IiwiYWRtaW5JZHMiLCJnZXRBZG1pbmlzdHJhdG9ySWRzIiwibGVuZ3RoIiwibW9kZXJhdG9ySWRzIiwiZ2V0TW9kZXJhdG9ySWRzIiwiaW5jbHVkZUFkbWlucyIsImFkbWluT3JNb2RlcmF0b3JJZHMiLCJhbmRXaGVyZSIsInRvTG93ZXJDYXNlIiwib3JkZXJCeSIsInVzZXJzIiwiZ2V0TWFueSIsInBhY2tNYW55Iiwic2NoZW1hIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUVwRCxTQUFTQyxRQUFRLFFBQVEseUJBQWdDO0FBQ3pELFNBQVNDLEVBQUUsUUFBUSw0QkFBa0I7QUFDckMsU0FBU0MsaUJBQWlCLFFBQVEsaURBQXVDO0FBQ3pFLFNBQVNDLGFBQWEsUUFBUSxzQ0FBNEI7QUFDMUQsU0FBU0MsV0FBVyxRQUFRLGtDQUF3QjtBQUVwRCxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLE1BQU07UUFBQztLQUFRO0lBRWZDLG1CQUFtQjtJQUNuQkMsa0JBQWtCO0lBQ2xCQyxNQUFNO0lBRU5DLEtBQUs7UUFDSkMsTUFBTTtRQUNOQyxVQUFVO1FBQU9DLFVBQVU7UUFDM0JDLE9BQU87WUFDTkgsTUFBTTtZQUNOQyxVQUFVO1lBQU9DLFVBQVU7WUFDM0JFLEtBQUs7UUFDTjtJQUNEO0FBQ0QsRUFBVztBQUVYLE9BQU8sTUFBTUMsV0FBVztJQUN2QkwsTUFBTTtJQUNOTSxZQUFZO1FBQ1hDLE9BQU87WUFBRVAsTUFBTTtZQUFXUSxTQUFTO1lBQUdDLFNBQVM7WUFBS0MsU0FBUztRQUFHO1FBQ2hFQyxRQUFRO1lBQUVYLE1BQU07WUFBV1UsU0FBUztRQUFFO1FBQ3RDRSxNQUFNO1lBQUVaLE1BQU07WUFBVWEsTUFBTTtnQkFBQztnQkFBYTtnQkFBYTtnQkFBYztnQkFBYztnQkFBYztnQkFBYztnQkFBbUI7YUFBa0I7UUFBQztRQUN2SkMsT0FBTztZQUFFZCxNQUFNO1lBQVVhLE1BQU07Z0JBQUM7Z0JBQU87Z0JBQVM7Z0JBQWE7Z0JBQVM7Z0JBQWE7Z0JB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