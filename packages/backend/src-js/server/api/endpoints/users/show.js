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
 */ import { In, IsNull } from "typeorm";
import { Inject, Injectable } from "@nestjs/common";
import { Endpoint } from "../../endpoint-base.js";
import { UserEntityService } from "../../../../core/entities/UserEntityService.js";
import { RemoteUserResolveService } from "../../../../core/RemoteUserResolveService.js";
import { DI } from "../../../../di-symbols.js";
import PerUserPvChart from "../../../../core/chart/charts/per-user-pv.js";
import { RoleService } from "../../../../core/RoleService.js";
import { ApiError } from "../../error.js";
import { ApiLoggerService } from "../../ApiLoggerService.js";
export const meta = {
    tags: [
        'users'
    ],
    requireCredential: false,
    description: 'Show the properties of a user.',
    res: {
        optional: false,
        nullable: false,
        oneOf: [
            {
                type: 'object',
                ref: 'UserDetailed'
            },
            {
                type: 'array',
                items: {
                    type: 'object',
                    ref: 'UserDetailed'
                }
            }
        ]
    },
    errors: {
        failedToResolveRemoteUser: {
            message: 'Failed to resolve remote user.',
            code: 'FAILED_TO_RESOLVE_REMOTE_USER',
            id: 'ef7b9be4-9cba-4e6f-ab41-90ed171c7d3c',
            kind: 'server'
        },
        noSuchUser: {
            message: 'No such user.',
            code: 'NO_SUCH_USER',
            id: '4362f8dc-731f-4ad8-a694-be5a88922a24',
            httpStatusCode: 404
        }
    }
};
export const paramDef = {
    allOf: [
        {
            anyOf: [
                {
                    type: 'object',
                    properties: {
                        userId: {
                            type: 'string',
                            format: 'misskey:id'
                        }
                    },
                    required: [
                        'userId'
                    ]
                },
                {
                    type: 'object',
                    properties: {
                        userIds: {
                            type: 'array',
                            uniqueItems: true,
                            items: {
                                type: 'string',
                                format: 'misskey:id'
                            }
                        }
                    },
                    required: [
                        'userIds'
                    ]
                },
                {
                    type: 'object',
                    properties: {
                        username: {
                            type: 'string'
                        }
                    },
                    required: [
                        'username'
                    ]
                }
            ]
        },
        {
            type: 'object',
            properties: {
                host: {
                    type: 'string',
                    nullable: true,
                    description: 'The local host is represented with `null`.'
                }
            }
        }
    ]
};
export default class _class extends Endpoint {
    serverSettings;
    usersRepository;
    userEntityService;
    remoteUserResolveService;
    roleService;
    perUserPvChart;
    apiLoggerService;
    constructor(serverSettings, usersRepository, userEntityService, remoteUserResolveService, roleService, perUserPvChart, apiLoggerService){
        super(meta, paramDef, async (ps, me, _1, _2, _3, ip)=>{
            // ログイン時にusers/showできなくなってしまう
            //if (this.serverSettings.ugcVisibilityForVisitor === 'none' && me == null) {
            //	throw new ApiError(meta.errors.noSuchUser);
            //}
            let user;
            const isModerator = await this.roleService.isModerator(me);
            if ('username' in ps) {
                ps.username = ps.username.trim();
            }
            if ('userIds' in ps) {
                if (ps.userIds.length === 0) {
                    return [];
                }
                const users = await this.usersRepository.findBy(isModerator ? {
                    id: In(ps.userIds)
                } : {
                    id: In(ps.userIds),
                    isSuspended: false
                });
                // リクエストされた通りに並べ替え
                // 順番は保持されるけど数は減ってる可能性がある
                const _users = [];
                for (const id of ps.userIds){
                    const user = users.find((x)=>x.id === id);
                    if (user != null) _users.push(user);
                }
                const _userMap = await this.userEntityService.packMany(_users, me, {
                    schema: 'UserDetailed'
                }).then((users)=>new Map(users.map((u)=>[
                            u.id,
                            u
                        ])));
                return _users.map((u)=>_userMap.get(u.id));
            } else {
                // Lookup user
                if (typeof ps.host === 'string' && 'username' in ps) {
                    if (this.serverSettings.ugcVisibilityForVisitor === 'local' && me == null) {
                        throw new ApiError(meta.errors.noSuchUser);
                    }
                    user = await this.remoteUserResolveService.resolveUser(ps.username, ps.host).catch((err)=>{
                        this.apiLoggerService.logger.warn(`failed to resolve remote user: ${err}`);
                        throw new ApiError(meta.errors.failedToResolveRemoteUser);
                    });
                } else {
                    const q = 'userId' in ps ? {
                        id: ps.userId
                    } : {
                        usernameLower: ps.username.toLowerCase(),
                        host: IsNull()
                    };
                    user = await this.usersRepository.findOneBy(q);
                }
                if (user == null || !isModerator && user.isSuspended) {
                    throw new ApiError(meta.errors.noSuchUser);
                }
                if (this.serverSettings.ugcVisibilityForVisitor === 'local' && user.host != null && me == null) {
                    throw new ApiError(meta.errors.noSuchUser);
                }
                if (user.host == null) {
                    if (me == null && ip != null) {
                        this.perUserPvChart.commitByVisitor(user, ip);
                    } else if (me && me.id !== user.id) {
                        this.perUserPvChart.commitByUser(user, me.id);
                    }
                }
                return await this.userEntityService.pack(user, me, {
                    schema: 'UserDetailed'
                });
            }
        }), this.serverSettings = serverSettings, this.usersRepository = usersRepository, this.userEntityService = userEntityService, this.remoteUserResolveService = remoteUserResolveService, this.roleService = roleService, this.perUserPvChart = perUserPvChart, this.apiLoggerService = apiLoggerService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.meta)),
    _ts_param(1, Inject(DI.usersRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiMeta === "undefined" ? Object : MiMeta,
        typeof UsersRepository === "undefined" ? Object : UsersRepository,
        typeof UserEntityService === "undefined" ? Object : UserEntityService,
        typeof RemoteUserResolveService === "undefined" ? Object : RemoteUserResolveService,
        typeof RoleService === "undefined" ? Object : RoleService,
        typeof PerUserPvChart === "undefined" ? Object : PerUserPvChart,
        typeof ApiLoggerService === "undefined" ? Object : ApiLoggerService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy91c2Vycy9zaG93LnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbiwgSXNOdWxsIH0gZnJvbSAndHlwZW9ybSc7XG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgdHlwZSB7IE1pTWV0YSwgVXNlcnNSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgdHlwZSB7IE1pVXNlciB9IGZyb20gJ0AvbW9kZWxzL1VzZXIuanMnO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgeyBVc2VyRW50aXR5U2VydmljZSB9IGZyb20gJ0AvY29yZS9lbnRpdGllcy9Vc2VyRW50aXR5U2VydmljZS5qcyc7XG5pbXBvcnQgeyBSZW1vdGVVc2VyUmVzb2x2ZVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvUmVtb3RlVXNlclJlc29sdmVTZXJ2aWNlLmpzJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcbmltcG9ydCBQZXJVc2VyUHZDaGFydCBmcm9tICdAL2NvcmUvY2hhcnQvY2hhcnRzL3Blci11c2VyLXB2LmpzJztcbmltcG9ydCB7IFJvbGVTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1JvbGVTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEFwaUVycm9yIH0gZnJvbSAnLi4vLi4vZXJyb3IuanMnO1xuaW1wb3J0IHsgQXBpTG9nZ2VyU2VydmljZSB9IGZyb20gJy4uLy4uL0FwaUxvZ2dlclNlcnZpY2UuanMnO1xuaW1wb3J0IHR5cGUgeyBGaW5kT3B0aW9uc1doZXJlIH0gZnJvbSAndHlwZW9ybSc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ3VzZXJzJ10sXG5cblx0cmVxdWlyZUNyZWRlbnRpYWw6IGZhbHNlLFxuXG5cdGRlc2NyaXB0aW9uOiAnU2hvdyB0aGUgcHJvcGVydGllcyBvZiBhIHVzZXIuJyxcblxuXHRyZXM6IHtcblx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRvbmVPZjogW1xuXHRcdFx0e1xuXHRcdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdFx0cmVmOiAnVXNlckRldGFpbGVkJyxcblx0XHRcdH0sXG5cdFx0XHR7XG5cdFx0XHRcdHR5cGU6ICdhcnJheScsXG5cdFx0XHRcdGl0ZW1zOiB7XG5cdFx0XHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRcdFx0cmVmOiAnVXNlckRldGFpbGVkJyxcblx0XHRcdFx0fSxcblx0XHRcdH0sXG5cdFx0XSxcblx0fSxcblxuXHRlcnJvcnM6IHtcblx0XHRmYWlsZWRUb1Jlc29sdmVSZW1vdGVVc2VyOiB7XG5cdFx0XHRtZXNzYWdlOiAnRmFpbGVkIHRvIHJlc29sdmUgcmVtb3RlIHVzZXIuJyxcblx0XHRcdGNvZGU6ICdGQUlMRURfVE9fUkVTT0xWRV9SRU1PVEVfVVNFUicsXG5cdFx0XHRpZDogJ2VmN2I5YmU0LTljYmEtNGU2Zi1hYjQxLTkwZWQxNzFjN2QzYycsXG5cdFx0XHRraW5kOiAnc2VydmVyJyxcblx0XHR9LFxuXG5cdFx0bm9TdWNoVXNlcjoge1xuXHRcdFx0bWVzc2FnZTogJ05vIHN1Y2ggdXNlci4nLFxuXHRcdFx0Y29kZTogJ05PX1NVQ0hfVVNFUicsXG5cdFx0XHRpZDogJzQzNjJmOGRjLTczMWYtNGFkOC1hNjk0LWJlNWE4ODkyMmEyNCcsXG5cdFx0XHRodHRwU3RhdHVzQ29kZTogNDA0LFxuXHRcdH0sXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdGFsbE9mOiBbXG5cdFx0e1xuXHRcdFx0YW55T2Y6IFtcblx0XHRcdFx0e1xuXHRcdFx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0XHRcdHByb3BlcnRpZXM6IHtcblx0XHRcdFx0XHRcdHVzZXJJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcgfSxcblx0XHRcdFx0XHR9LFxuXHRcdFx0XHRcdHJlcXVpcmVkOiBbJ3VzZXJJZCddLFxuXHRcdFx0XHR9LFxuXHRcdFx0XHR7XG5cdFx0XHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRcdFx0cHJvcGVydGllczoge1xuXHRcdFx0XHRcdFx0dXNlcklkczogeyB0eXBlOiAnYXJyYXknLCB1bmlxdWVJdGVtczogdHJ1ZSwgaXRlbXM6IHtcblx0XHRcdFx0XHRcdFx0dHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnLFxuXHRcdFx0XHRcdFx0fSB9LFxuXHRcdFx0XHRcdH0sXG5cdFx0XHRcdFx0cmVxdWlyZWQ6IFsndXNlcklkcyddLFxuXHRcdFx0XHR9LFxuXHRcdFx0XHR7XG5cdFx0XHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRcdFx0cHJvcGVydGllczoge1xuXHRcdFx0XHRcdFx0dXNlcm5hbWU6IHsgdHlwZTogJ3N0cmluZycgfSxcblx0XHRcdFx0XHR9LFxuXHRcdFx0XHRcdHJlcXVpcmVkOiBbJ3VzZXJuYW1lJ10sXG5cdFx0XHRcdH0sXG5cdFx0XHRdLFxuXHRcdH0sXG5cdFx0e1xuXHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRwcm9wZXJ0aWVzOiB7XG5cdFx0XHRcdGhvc3Q6IHtcblx0XHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0XHRudWxsYWJsZTogdHJ1ZSxcblx0XHRcdFx0XHRkZXNjcmlwdGlvbjogJ1RoZSBsb2NhbCBob3N0IGlzIHJlcHJlc2VudGVkIHdpdGggYG51bGxgLicsXG5cdFx0XHRcdH0sXG5cdFx0XHR9LFxuXHRcdH0sXG5cdF0sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5tZXRhKVxuXHRcdHByaXZhdGUgc2VydmVyU2V0dGluZ3M6IE1pTWV0YSxcblxuXHRcdEBJbmplY3QoREkudXNlcnNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgdXNlcnNSZXBvc2l0b3J5OiBVc2Vyc1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIHVzZXJFbnRpdHlTZXJ2aWNlOiBVc2VyRW50aXR5U2VydmljZSxcblx0XHRwcml2YXRlIHJlbW90ZVVzZXJSZXNvbHZlU2VydmljZTogUmVtb3RlVXNlclJlc29sdmVTZXJ2aWNlLFxuXHRcdHByaXZhdGUgcm9sZVNlcnZpY2U6IFJvbGVTZXJ2aWNlLFxuXHRcdHByaXZhdGUgcGVyVXNlclB2Q2hhcnQ6IFBlclVzZXJQdkNoYXJ0LFxuXHRcdHByaXZhdGUgYXBpTG9nZ2VyU2VydmljZTogQXBpTG9nZ2VyU2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUsIF8xLCBfMiwgXzMsIGlwKSA9PiB7XG5cdFx0XHQvLyDjg63jgrDjgqTjg7PmmYLjgat1c2Vycy9zaG9344Gn44GN44Gq44GP44Gq44Gj44Gm44GX44G+44GGXG5cdFx0XHQvL2lmICh0aGlzLnNlcnZlclNldHRpbmdzLnVnY1Zpc2liaWxpdHlGb3JWaXNpdG9yID09PSAnbm9uZScgJiYgbWUgPT0gbnVsbCkge1xuXHRcdFx0Ly9cdHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5ub1N1Y2hVc2VyKTtcblx0XHRcdC8vfVxuXG5cdFx0XHRsZXQgdXNlcjtcblxuXHRcdFx0Y29uc3QgaXNNb2RlcmF0b3IgPSBhd2FpdCB0aGlzLnJvbGVTZXJ2aWNlLmlzTW9kZXJhdG9yKG1lKTtcblx0XHRcdGlmICgndXNlcm5hbWUnIGluIHBzKSB7XG5cdFx0XHRcdHBzLnVzZXJuYW1lID0gcHMudXNlcm5hbWUudHJpbSgpO1xuXHRcdFx0fVxuXG5cdFx0XHRpZiAoJ3VzZXJJZHMnIGluIHBzKSB7XG5cdFx0XHRcdGlmIChwcy51c2VySWRzLmxlbmd0aCA9PT0gMCkge1xuXHRcdFx0XHRcdHJldHVybiBbXTtcblx0XHRcdFx0fVxuXG5cdFx0XHRcdGNvbnN0IHVzZXJzID0gYXdhaXQgdGhpcy51c2Vyc1JlcG9zaXRvcnkuZmluZEJ5KGlzTW9kZXJhdG9yID8ge1xuXHRcdFx0XHRcdGlkOiBJbihwcy51c2VySWRzKSxcblx0XHRcdFx0fSA6IHtcblx0XHRcdFx0XHRpZDogSW4ocHMudXNlcklkcyksXG5cdFx0XHRcdFx0aXNTdXNwZW5kZWQ6IGZhbHNlLFxuXHRcdFx0XHR9KTtcblxuXHRcdFx0XHQvLyDjg6rjgq/jgqjjgrnjg4jjgZXjgozjgZ/pgJrjgorjgavkuKbjgbnmm7/jgYhcblx0XHRcdFx0Ly8g6aCG55Wq44Gv5L+d5oyB44GV44KM44KL44GR44Gp5pWw44Gv5rib44Gj44Gm44KL5Y+v6IO95oCn44GM44GC44KLXG5cdFx0XHRcdGNvbnN0IF91c2VyczogTWlVc2VyW10gPSBbXTtcblx0XHRcdFx0Zm9yIChjb25zdCBpZCBvZiBwcy51c2VySWRzKSB7XG5cdFx0XHRcdFx0Y29uc3QgdXNlciA9IHVzZXJzLmZpbmQoeCA9PiB4LmlkID09PSBpZCk7XG5cdFx0XHRcdFx0aWYgKHVzZXIgIT0gbnVsbCkgX3VzZXJzLnB1c2godXNlcik7XG5cdFx0XHRcdH1cblxuXHRcdFx0XHRjb25zdCBfdXNlck1hcCA9IGF3YWl0IHRoaXMudXNlckVudGl0eVNlcnZpY2UucGFja01hbnkoX3VzZXJzLCBtZSwgeyBzY2hlbWE6ICdVc2VyRGV0YWlsZWQnIH0pXG5cdFx0XHRcdFx0LnRoZW4odXNlcnMgPT4gbmV3IE1hcCh1c2Vycy5tYXAodSA9PiBbdS5pZCwgdV0pKSk7XG5cdFx0XHRcdHJldHVybiBfdXNlcnMubWFwKHUgPT4gX3VzZXJNYXAuZ2V0KHUuaWQpISk7XG5cdFx0XHR9IGVsc2Uge1xuXHRcdFx0XHQvLyBMb29rdXAgdXNlclxuXHRcdFx0XHRpZiAodHlwZW9mIHBzLmhvc3QgPT09ICdzdHJpbmcnICYmICd1c2VybmFtZScgaW4gcHMpIHtcblx0XHRcdFx0XHRpZiAodGhpcy5zZXJ2ZXJTZXR0aW5ncy51Z2NWaXNpYmlsaXR5Rm9yVmlzaXRvciA9PT0gJ2xvY2FsJyAmJiBtZSA9PSBudWxsKSB7XG5cdFx0XHRcdFx0XHR0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMubm9TdWNoVXNlcik7XG5cdFx0XHRcdFx0fVxuXG5cdFx0XHRcdFx0dXNlciA9IGF3YWl0IHRoaXMucmVtb3RlVXNlclJlc29sdmVTZXJ2aWNlLnJlc29sdmVVc2VyKHBzLnVzZXJuYW1lLCBwcy5ob3N0KS5jYXRjaChlcnIgPT4ge1xuXHRcdFx0XHRcdFx0dGhpcy5hcGlMb2dnZXJTZXJ2aWNlLmxvZ2dlci53YXJuKGBmYWlsZWQgdG8gcmVzb2x2ZSByZW1vdGUgdXNlcjogJHtlcnJ9YCk7XG5cdFx0XHRcdFx0XHR0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMuZmFpbGVkVG9SZXNvbHZlUmVtb3RlVXNlcik7XG5cdFx0XHRcdFx0fSk7XG5cdFx0XHRcdH0gZWxzZSB7XG5cdFx0XHRcdFx0Y29uc3QgcTogRmluZE9wdGlvbnNXaGVyZTxNaVVzZXI+ID0gJ3VzZXJJZCcgaW4gcHNcblx0XHRcdFx0XHRcdD8geyBpZDogcHMudXNlcklkIH1cblx0XHRcdFx0XHRcdDogeyB1c2VybmFtZUxvd2VyOiBwcy51c2VybmFtZSEudG9Mb3dlckNhc2UoKSwgaG9zdDogSXNOdWxsKCkgfTtcblxuXHRcdFx0XHRcdHVzZXIgPSBhd2FpdCB0aGlzLnVzZXJzUmVwb3NpdG9yeS5maW5kT25lQnkocSk7XG5cdFx0XHRcdH1cblxuXHRcdFx0XHRpZiAodXNlciA9PSBudWxsIHx8ICghaXNNb2RlcmF0b3IgJiYgdXNlci5pc1N1c3BlbmRlZCkpIHtcblx0XHRcdFx0XHR0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMubm9TdWNoVXNlcik7XG5cdFx0XHRcdH1cblxuXHRcdFx0XHRpZiAodGhpcy5zZXJ2ZXJTZXR0aW5ncy51Z2NWaXNpYmlsaXR5Rm9yVmlzaXRvciA9PT0gJ2xvY2FsJyAmJiB1c2VyLmhvc3QgIT0gbnVsbCAmJiBtZSA9PSBudWxsKSB7XG5cdFx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLm5vU3VjaFVzZXIpO1xuXHRcdFx0XHR9XG5cblx0XHRcdFx0aWYgKHVzZXIuaG9zdCA9PSBudWxsKSB7XG5cdFx0XHRcdFx0aWYgKG1lID09IG51bGwgJiYgaXAgIT0gbnVsbCkge1xuXHRcdFx0XHRcdFx0dGhpcy5wZXJVc2VyUHZDaGFydC5jb21taXRCeVZpc2l0b3IodXNlciwgaXApO1xuXHRcdFx0XHRcdH0gZWxzZSBpZiAobWUgJiYgbWUuaWQgIT09IHVzZXIuaWQpIHtcblx0XHRcdFx0XHRcdHRoaXMucGVyVXNlclB2Q2hhcnQuY29tbWl0QnlVc2VyKHVzZXIsIG1lLmlkKTtcblx0XHRcdFx0XHR9XG5cdFx0XHRcdH1cblxuXHRcdFx0XHRyZXR1cm4gYXdhaXQgdGhpcy51c2VyRW50aXR5U2VydmljZS5wYWNrKHVzZXIsIG1lLCB7XG5cdFx0XHRcdFx0c2NoZW1hOiAnVXNlckRldGFpbGVkJyxcblx0XHRcdFx0fSk7XG5cdFx0XHR9XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbiIsIklzTnVsbCIsIkluamVjdCIsIkluamVjdGFibGUiLCJFbmRwb2ludCIsIlVzZXJFbnRpdHlTZXJ2aWNlIiwiUmVtb3RlVXNlclJlc29sdmVTZXJ2aWNlIiwiREkiLCJQZXJVc2VyUHZDaGFydCIsIlJvbGVTZXJ2aWNlIiwiQXBpRXJyb3IiLCJBcGlMb2dnZXJTZXJ2aWNlIiwibWV0YSIsInRhZ3MiLCJyZXF1aXJlQ3JlZGVudGlhbCIsImRlc2NyaXB0aW9uIiwicmVzIiwib3B0aW9uYWwiLCJudWxsYWJsZSIsIm9uZU9mIiwidHlwZSIsInJlZiIsIml0ZW1zIiwiZXJyb3JzIiwiZmFpbGVkVG9SZXNvbHZlUmVtb3RlVXNlciIsIm1lc3NhZ2UiLCJjb2RlIiwiaWQiLCJraW5kIiwibm9TdWNoVXNlciIsImh0dHBTdGF0dXNDb2RlIiwicGFyYW1EZWYiLCJhbGxPZiIsImFueU9mIiwicHJvcGVydGllcyIsInVzZXJJZCIsImZvcm1hdCIsInJlcXVpcmVkIiwidXNlcklkcyIsInVuaXF1ZUl0ZW1zIiwidXNlcm5hbWUiLCJob3N0Iiwic2VydmVyU2V0dGluZ3MiLCJ1c2Vyc1JlcG9zaXRvcnkiLCJ1c2VyRW50aXR5U2VydmljZSIsInJlbW90ZVVzZXJSZXNvbHZlU2VydmljZSIsInJvbGVTZXJ2aWNlIiwicGVyVXNlclB2Q2hhcnQiLCJhcGlMb2dnZXJTZXJ2aWNlIiwicHMiLCJtZSIsIl8xIiwiXzIiLCJfMyIsImlwIiwidXNlciIsImlzTW9kZXJhdG9yIiwidHJpbSIsImxlbmd0aCIsInVzZXJzIiwiZmluZEJ5IiwiaXNTdXNwZW5kZWQiLCJfdXNlcnMiLCJmaW5kIiwieCIsInB1c2giLCJfdXNlck1hcCIsInBhY2tNYW55Iiwic2NoZW1hIiwidGhlbiIsIk1hcCIsIm1hcCIsInUiLCJnZXQiLCJ1Z2NWaXNpYmlsaXR5Rm9yVmlzaXRvciIsInJlc29sdmVVc2VyIiwiY2F0Y2giLCJlcnIiLCJsb2dnZXIiLCJ3YXJuIiwicSIsInVzZXJuYW1lTG93ZXIiLCJ0b0xvd2VyQ2FzZSIsImZpbmRPbmVCeSIsImNvbW1pdEJ5VmlzaXRvciIsImNvbW1pdEJ5VXNlciIsInBhY2siXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsRUFBRSxFQUFFQyxNQUFNLFFBQVEsVUFBVTtBQUNyQyxTQUFTQyxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFHcEQsU0FBU0MsUUFBUSxRQUFRLHlCQUFnQztBQUN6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