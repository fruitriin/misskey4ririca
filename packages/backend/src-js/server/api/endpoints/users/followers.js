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
import { QueryService } from "../../../../core/QueryService.js";
import { FollowingEntityService } from "../../../../core/entities/FollowingEntityService.js";
import { UtilityService } from "../../../../core/UtilityService.js";
import { DI } from "../../../../di-symbols.js";
import { RoleService } from "../../../../core/RoleService.js";
import { ApiError } from "../../error.js";
export const meta = {
    tags: [
        'users'
    ],
    requireCredential: false,
    description: 'Show everyone that follows this user.',
    res: {
        type: 'array',
        optional: false,
        nullable: false,
        items: {
            type: 'object',
            optional: false,
            nullable: false,
            ref: 'Following'
        }
    },
    errors: {
        noSuchUser: {
            message: 'No such user.',
            code: 'NO_SUCH_USER',
            id: '27fa5435-88ab-43de-9360-387de88727cd'
        },
        forbidden: {
            message: 'Forbidden.',
            code: 'FORBIDDEN',
            id: '3c6a84db-d619-26af-ca14-06232a21df8a'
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
                        username: {
                            type: 'string'
                        },
                        host: {
                            type: 'string',
                            nullable: true,
                            description: 'The local host is represented with `null`.'
                        }
                    },
                    required: [
                        'username',
                        'host'
                    ]
                }
            ]
        },
        {
            type: 'object',
            properties: {
                sinceId: {
                    type: 'string',
                    format: 'misskey:id'
                },
                untilId: {
                    type: 'string',
                    format: 'misskey:id'
                },
                sinceDate: {
                    type: 'integer'
                },
                untilDate: {
                    type: 'integer'
                },
                limit: {
                    type: 'integer',
                    minimum: 1,
                    maximum: 100,
                    default: 10
                }
            }
        }
    ]
};
export default class _class extends Endpoint {
    usersRepository;
    userProfilesRepository;
    followingsRepository;
    utilityService;
    followingEntityService;
    queryService;
    roleService;
    constructor(usersRepository, userProfilesRepository, followingsRepository, utilityService, followingEntityService, queryService, roleService){
        super(meta, paramDef, async (ps, me)=>{
            const user = await this.usersRepository.findOneBy('userId' in ps ? {
                id: ps.userId
            } : {
                usernameLower: ps.username.toLowerCase(),
                host: this.utilityService.toPunyNullable(ps.host) ?? IsNull()
            });
            if (user == null) {
                throw new ApiError(meta.errors.noSuchUser);
            }
            const profile = await this.userProfilesRepository.findOneByOrFail({
                userId: user.id
            });
            if (profile.followersVisibility !== 'public' && !await this.roleService.isModerator(me)) {
                if (profile.followersVisibility === 'private') {
                    if (me == null || me.id !== user.id) {
                        throw new ApiError(meta.errors.forbidden);
                    }
                } else if (profile.followersVisibility === 'followers') {
                    if (me == null) {
                        throw new ApiError(meta.errors.forbidden);
                    } else if (me.id !== user.id) {
                        const isFollowing = await this.followingsRepository.exists({
                            where: {
                                followeeId: user.id,
                                followerId: me.id
                            }
                        });
                        if (!isFollowing) {
                            throw new ApiError(meta.errors.forbidden);
                        }
                    }
                }
            }
            const query = this.queryService.makePaginationQuery(this.followingsRepository.createQueryBuilder('following'), ps.sinceId, ps.untilId, ps.sinceDate, ps.untilDate).andWhere('following.followeeId = :userId', {
                userId: user.id
            }).innerJoinAndSelect('following.follower', 'follower');
            const followings = await query.limit(ps.limit).getMany();
            return await this.followingEntityService.packMany(followings, me, {
                populateFollower: true
            });
        }), this.usersRepository = usersRepository, this.userProfilesRepository = userProfilesRepository, this.followingsRepository = followingsRepository, this.utilityService = utilityService, this.followingEntityService = followingEntityService, this.queryService = queryService, this.roleService = roleService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.usersRepository)),
    _ts_param(1, Inject(DI.userProfilesRepository)),
    _ts_param(2, Inject(DI.followingsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof UsersRepository === "undefined" ? Object : UsersRepository,
        typeof UserProfilesRepository === "undefined" ? Object : UserProfilesRepository,
        typeof FollowingsRepository === "undefined" ? Object : FollowingsRepository,
        typeof UtilityService === "undefined" ? Object : UtilityService,
        typeof FollowingEntityService === "undefined" ? Object : FollowingEntityService,
        typeof QueryService === "undefined" ? Object : QueryService,
        typeof RoleService === "undefined" ? Object : RoleService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy91c2Vycy9mb2xsb3dlcnMudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IElzTnVsbCB9IGZyb20gJ3R5cGVvcm0nO1xuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHR5cGUgeyBVc2Vyc1JlcG9zaXRvcnksIEZvbGxvd2luZ3NSZXBvc2l0b3J5LCBVc2VyUHJvZmlsZXNSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgeyBFbmRwb2ludCB9IGZyb20gJ0Avc2VydmVyL2FwaS9lbmRwb2ludC1iYXNlLmpzJztcbmltcG9ydCB7IFF1ZXJ5U2VydmljZSB9IGZyb20gJ0AvY29yZS9RdWVyeVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgRm9sbG93aW5nRW50aXR5U2VydmljZSB9IGZyb20gJ0AvY29yZS9lbnRpdGllcy9Gb2xsb3dpbmdFbnRpdHlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IFV0aWxpdHlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1V0aWxpdHlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcbmltcG9ydCB7IFJvbGVTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1JvbGVTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEFwaUVycm9yIH0gZnJvbSAnLi4vLi4vZXJyb3IuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0dGFnczogWyd1c2VycyddLFxuXG5cdHJlcXVpcmVDcmVkZW50aWFsOiBmYWxzZSxcblxuXHRkZXNjcmlwdGlvbjogJ1Nob3cgZXZlcnlvbmUgdGhhdCBmb2xsb3dzIHRoaXMgdXNlci4nLFxuXG5cdHJlczoge1xuXHRcdHR5cGU6ICdhcnJheScsXG5cdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0aXRlbXM6IHtcblx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRyZWY6ICdGb2xsb3dpbmcnLFxuXHRcdH0sXG5cdH0sXG5cblx0ZXJyb3JzOiB7XG5cdFx0bm9TdWNoVXNlcjoge1xuXHRcdFx0bWVzc2FnZTogJ05vIHN1Y2ggdXNlci4nLFxuXHRcdFx0Y29kZTogJ05PX1NVQ0hfVVNFUicsXG5cdFx0XHRpZDogJzI3ZmE1NDM1LTg4YWItNDNkZS05MzYwLTM4N2RlODg3MjdjZCcsXG5cdFx0fSxcblxuXHRcdGZvcmJpZGRlbjoge1xuXHRcdFx0bWVzc2FnZTogJ0ZvcmJpZGRlbi4nLFxuXHRcdFx0Y29kZTogJ0ZPUkJJRERFTicsXG5cdFx0XHRpZDogJzNjNmE4NGRiLWQ2MTktMjZhZi1jYTE0LTA2MjMyYTIxZGY4YScsXG5cdFx0fSxcblx0fSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0YWxsT2Y6IFtcblx0XHR7XG5cdFx0XHRhbnlPZjogW1xuXHRcdFx0XHR7XG5cdFx0XHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRcdFx0cHJvcGVydGllczoge1xuXHRcdFx0XHRcdFx0dXNlcklkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJyB9LFxuXHRcdFx0XHRcdH0sXG5cdFx0XHRcdFx0cmVxdWlyZWQ6IFsndXNlcklkJ10sXG5cdFx0XHRcdH0sXG5cdFx0XHRcdHtcblx0XHRcdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdFx0XHRwcm9wZXJ0aWVzOiB7XG5cdFx0XHRcdFx0XHR1c2VybmFtZTogeyB0eXBlOiAnc3RyaW5nJyB9LFxuXHRcdFx0XHRcdFx0aG9zdDoge1xuXHRcdFx0XHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0XHRcdFx0bnVsbGFibGU6IHRydWUsXG5cdFx0XHRcdFx0XHRcdGRlc2NyaXB0aW9uOiAnVGhlIGxvY2FsIGhvc3QgaXMgcmVwcmVzZW50ZWQgd2l0aCBgbnVsbGAuJyxcblx0XHRcdFx0XHRcdH0sXG5cdFx0XHRcdFx0fSxcblx0XHRcdFx0XHRyZXF1aXJlZDogWyd1c2VybmFtZScsICdob3N0J10sXG5cdFx0XHRcdH0sXG5cdFx0XHRdLFxuXHRcdH0sXG5cdFx0e1xuXHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRwcm9wZXJ0aWVzOiB7XG5cdFx0XHRcdHNpbmNlSWQ6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnIH0sXG5cdFx0XHRcdHVudGlsSWQ6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnIH0sXG5cdFx0XHRcdHNpbmNlRGF0ZTogeyB0eXBlOiAnaW50ZWdlcicgfSxcblx0XHRcdFx0dW50aWxEYXRlOiB7IHR5cGU6ICdpbnRlZ2VyJyB9LFxuXHRcdFx0XHRsaW1pdDogeyB0eXBlOiAnaW50ZWdlcicsIG1pbmltdW06IDEsIG1heGltdW06IDEwMCwgZGVmYXVsdDogMTAgfSxcblx0XHRcdH0sXG5cdFx0fSxcblx0XSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLnVzZXJzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIHVzZXJzUmVwb3NpdG9yeTogVXNlcnNSZXBvc2l0b3J5LFxuXG5cdFx0QEluamVjdChESS51c2VyUHJvZmlsZXNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgdXNlclByb2ZpbGVzUmVwb3NpdG9yeTogVXNlclByb2ZpbGVzUmVwb3NpdG9yeSxcblxuXHRcdEBJbmplY3QoREkuZm9sbG93aW5nc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBmb2xsb3dpbmdzUmVwb3NpdG9yeTogRm9sbG93aW5nc1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIHV0aWxpdHlTZXJ2aWNlOiBVdGlsaXR5U2VydmljZSxcblx0XHRwcml2YXRlIGZvbGxvd2luZ0VudGl0eVNlcnZpY2U6IEZvbGxvd2luZ0VudGl0eVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBxdWVyeVNlcnZpY2U6IFF1ZXJ5U2VydmljZSxcblx0XHRwcml2YXRlIHJvbGVTZXJ2aWNlOiBSb2xlU2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdGNvbnN0IHVzZXIgPSBhd2FpdCB0aGlzLnVzZXJzUmVwb3NpdG9yeS5maW5kT25lQnkoJ3VzZXJJZCcgaW4gcHNcblx0XHRcdFx0PyB7IGlkOiBwcy51c2VySWQgfVxuXHRcdFx0XHQ6IHsgdXNlcm5hbWVMb3dlcjogcHMudXNlcm5hbWUudG9Mb3dlckNhc2UoKSwgaG9zdDogdGhpcy51dGlsaXR5U2VydmljZS50b1B1bnlOdWxsYWJsZShwcy5ob3N0KSA/PyBJc051bGwoKSB9KTtcblxuXHRcdFx0aWYgKHVzZXIgPT0gbnVsbCkge1xuXHRcdFx0XHR0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMubm9TdWNoVXNlcik7XG5cdFx0XHR9XG5cblx0XHRcdGNvbnN0IHByb2ZpbGUgPSBhd2FpdCB0aGlzLnVzZXJQcm9maWxlc1JlcG9zaXRvcnkuZmluZE9uZUJ5T3JGYWlsKHsgdXNlcklkOiB1c2VyLmlkIH0pO1xuXG5cdFx0XHRpZiAocHJvZmlsZS5mb2xsb3dlcnNWaXNpYmlsaXR5ICE9PSAncHVibGljJyAmJiAhYXdhaXQgdGhpcy5yb2xlU2VydmljZS5pc01vZGVyYXRvcihtZSkpIHtcblx0XHRcdFx0aWYgKHByb2ZpbGUuZm9sbG93ZXJzVmlzaWJpbGl0eSA9PT0gJ3ByaXZhdGUnKSB7XG5cdFx0XHRcdFx0aWYgKG1lID09IG51bGwgfHwgKG1lLmlkICE9PSB1c2VyLmlkKSkge1xuXHRcdFx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLmZvcmJpZGRlbik7XG5cdFx0XHRcdFx0fVxuXHRcdFx0XHR9IGVsc2UgaWYgKHByb2ZpbGUuZm9sbG93ZXJzVmlzaWJpbGl0eSA9PT0gJ2ZvbGxvd2VycycpIHtcblx0XHRcdFx0XHRpZiAobWUgPT0gbnVsbCkge1xuXHRcdFx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLmZvcmJpZGRlbik7XG5cdFx0XHRcdFx0fSBlbHNlIGlmIChtZS5pZCAhPT0gdXNlci5pZCkge1xuXHRcdFx0XHRcdFx0Y29uc3QgaXNGb2xsb3dpbmcgPSBhd2FpdCB0aGlzLmZvbGxvd2luZ3NSZXBvc2l0b3J5LmV4aXN0cyh7XG5cdFx0XHRcdFx0XHRcdHdoZXJlOiB7XG5cdFx0XHRcdFx0XHRcdFx0Zm9sbG93ZWVJZDogdXNlci5pZCxcblx0XHRcdFx0XHRcdFx0XHRmb2xsb3dlcklkOiBtZS5pZCxcblx0XHRcdFx0XHRcdFx0fSxcblx0XHRcdFx0XHRcdH0pO1xuXHRcdFx0XHRcdFx0aWYgKCFpc0ZvbGxvd2luZykge1xuXHRcdFx0XHRcdFx0XHR0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMuZm9yYmlkZGVuKTtcblx0XHRcdFx0XHRcdH1cblx0XHRcdFx0XHR9XG5cdFx0XHRcdH1cblx0XHRcdH1cblxuXHRcdFx0Y29uc3QgcXVlcnkgPSB0aGlzLnF1ZXJ5U2VydmljZS5tYWtlUGFnaW5hdGlvblF1ZXJ5KHRoaXMuZm9sbG93aW5nc1JlcG9zaXRvcnkuY3JlYXRlUXVlcnlCdWlsZGVyKCdmb2xsb3dpbmcnKSwgcHMuc2luY2VJZCwgcHMudW50aWxJZCwgcHMuc2luY2VEYXRlLCBwcy51bnRpbERhdGUpXG5cdFx0XHRcdC5hbmRXaGVyZSgnZm9sbG93aW5nLmZvbGxvd2VlSWQgPSA6dXNlcklkJywgeyB1c2VySWQ6IHVzZXIuaWQgfSlcblx0XHRcdFx0LmlubmVySm9pbkFuZFNlbGVjdCgnZm9sbG93aW5nLmZvbGxvd2VyJywgJ2ZvbGxvd2VyJyk7XG5cblx0XHRcdGNvbnN0IGZvbGxvd2luZ3MgPSBhd2FpdCBxdWVyeVxuXHRcdFx0XHQubGltaXQocHMubGltaXQpXG5cdFx0XHRcdC5nZXRNYW55KCk7XG5cblx0XHRcdHJldHVybiBhd2FpdCB0aGlzLmZvbGxvd2luZ0VudGl0eVNlcnZpY2UucGFja01hbnkoZm9sbG93aW5ncywgbWUsIHsgcG9wdWxhdGVGb2xsb3dlcjogdHJ1ZSB9KTtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIklzTnVsbCIsIkluamVjdCIsIkluamVjdGFibGUiLCJFbmRwb2ludCIsIlF1ZXJ5U2VydmljZSIsIkZvbGxvd2luZ0VudGl0eVNlcnZpY2UiLCJVdGlsaXR5U2VydmljZSIsIkRJIiwiUm9sZVNlcnZpY2UiLCJBcGlFcnJvciIsIm1ldGEiLCJ0YWdzIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJkZXNjcmlwdGlvbiIsInJlcyIsInR5cGUiLCJvcHRpb25hbCIsIm51bGxhYmxlIiwiaXRlbXMiLCJyZWYiLCJlcnJvcnMiLCJub1N1Y2hVc2VyIiwibWVzc2FnZSIsImNvZGUiLCJpZCIsImZvcmJpZGRlbiIsInBhcmFtRGVmIiwiYWxsT2YiLCJhbnlPZiIsInByb3BlcnRpZXMiLCJ1c2VySWQiLCJmb3JtYXQiLCJyZXF1aXJlZCIsInVzZXJuYW1lIiwiaG9zdCIsInNpbmNlSWQiLCJ1bnRpbElkIiwic2luY2VEYXRlIiwidW50aWxEYXRlIiwibGltaXQiLCJtaW5pbXVtIiwibWF4aW11bSIsImRlZmF1bHQiLCJ1c2Vyc1JlcG9zaXRvcnkiLCJ1c2VyUHJvZmlsZXNSZXBvc2l0b3J5IiwiZm9sbG93aW5nc1JlcG9zaXRvcnkiLCJ1dGlsaXR5U2VydmljZSIsImZvbGxvd2luZ0VudGl0eVNlcnZpY2UiLCJxdWVyeVNlcnZpY2UiLCJyb2xlU2VydmljZSIsInBzIiwibWUiLCJ1c2VyIiwiZmluZE9uZUJ5IiwidXNlcm5hbWVMb3dlciIsInRvTG93ZXJDYXNlIiwidG9QdW55TnVsbGFibGUiLCJwcm9maWxlIiwiZmluZE9uZUJ5T3JGYWlsIiwiZm9sbG93ZXJzVmlzaWJpbGl0eSIsImlzTW9kZXJhdG9yIiwiaXNGb2xsb3dpbmciLCJleGlzdHMiLCJ3aGVyZSIsImZvbGxvd2VlSWQiLCJmb2xsb3dlcklkIiwicXVlcnkiLCJtYWtlUGFnaW5hdGlvblF1ZXJ5IiwiY3JlYXRlUXVlcnlCdWlsZGVyIiwiYW5kV2hlcmUiLCJpbm5lckpvaW5BbmRTZWxlY3QiLCJmb2xsb3dpbmdzIiwiZ2V0TWFueSIsInBhY2tNYW55IiwicG9wdWxhdGVGb2xsb3dlciJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLFFBQVEsVUFBVTtBQUNqQyxTQUFTQyxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFFcEQsU0FBU0MsUUFBUSxRQUFRLHlCQUFnQztBQUN6RCxTQUFTQyxZQUFZLFFBQVEsbUNBQXlCO0FBQ3RELFNBQVNDLHNCQUFzQixRQUFRLHNEQUE0QztBQUNuRixTQUFTQyxjQUFjLFFBQVEscUNBQTJCO0FBQzFELFNBQVNDLEVBQUUsUUFBUSw0QkFBa0I7QUFDckMsU0FBU0MsV0FBVyxRQUFRLGtDQUF3QjtBQUNwRCxTQUFTQyxRQUFRLFFBQVEsaUJBQWlCO0FBRTFDLE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsTUFBTTtRQUFDO0tBQVE7SUFFZkMsbUJBQW1CO0lBRW5CQyxhQUFhO0lBRWJDLEtBQUs7UUFDSkMsTUFBTTtRQUNOQyxVQUFVO1FBQU9DLFVBQVU7UUFDM0JDLE9BQU87WUFDTkgsTUFBTTtZQUNOQyxVQUFVO1lBQU9DLFVBQVU7WUFDM0JFLEtBQUs7UUFDTjtJQUNEO0lBRUFDLFFBQVE7UUFDUEMsWUFBWTtZQUNYQyxTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtRQUNMO1FBRUFDLFdBQVc7WUFDVkgsU0FBUztZQUNUQyxNQUFNO1lBQ05DLElBQUk7UUFDTDtJQUNEO0FBQ0QsRUFBVztBQUVYLE9BQU8sTUFBTUUsV0FBVztJQUN2QkMsT0FBTztRQUNOO1lBQ0NDLE9BQU87Z0JBQ047b0JBQ0NiLE1BQU07b0JBQ05jLFlBQVk7d0JBQ1hDLFFBQVE7NEJBQUVmLE1BQU07NEJBQVVnQixRQUFRO3dCQUFhO29CQUNoRDtvQkFDQUMsVUFBVTt3QkFBQztxQkFBUztnQkFDckI7Z0JBQ0E7b0JBQ0NqQixNQUFNO29CQUNOYyxZQUFZO3dCQUNYSSxVQUFVOzRCQUFFbEIsTUFBTTt3QkFBUzt3QkFDM0JtQixNQUFNOzRCQUNMbkIsTUFBTTs0QkFDTkUsVUFBVTs0QkFDVkosYUFBYTt3QkFDZDtvQkFDRDtvQkFDQW1CLFVBQVU7d0JBQUM7d0JBQVk7cUJBQU87Z0JBQy9CO2FBQ0E7UUFDRjtRQUNBO1lBQ0NqQixNQUFNO1lBQ05jLFlBQVk7Z0JBQ1hNLFNBQVM7b0JBQUVwQixNQUFNO29CQUFVZ0IsUUFBUTtnQkFBYTtnQkFDaERLLFNBQVM7b0JBQUVyQixNQUFNO29CQUFVZ0IsUUFBUTtnQkFBYTtnQkFDaERNLFdBQVc7b0JBQUV0QixNQUFNO2dCQUFVO2dCQUM3QnVCLFdBQVc7b0JBQUV2QixNQUFNO2dCQUFVO2dCQUM3QndCLE9BQU87b0JBQUV4QixNQUFNO29CQUFXeUIsU0FBUztvQkFBR0MsU0FBUztvQkFBS0MsU0FBUztnQkFBRztZQUNqRTtRQUNEO0tBQ0E7QUFDRixFQUFXO0FBR1gsZUFBZSxxQkFBY3ZDOzs7Ozs7OztJQUM1QixZQUNDLEFBQ1F3QyxlQUFnQyxFQUV4QyxBQUNRQyxzQkFBOEMsRUFFdEQsQUFDUUMsb0JBQTBDLEVBRWxELEFBQVFDLGNBQThCLEVBQ3RDLEFBQVFDLHNCQUE4QyxFQUN0RCxBQUFRQyxZQUEwQixFQUNsQyxBQUFRQyxXQUF3QixDQUMvQjtRQUNELEtBQUssQ0FBQ3ZDLE1BQU1nQixVQUFVLE9BQU93QixJQUFJQztZQUNoQyxNQUFNQyxPQUFPLE1BQU0sSUFBSSxDQUFDVCxlQUFlLENBQUNVLFNBQVMsQ0FBQyxZQUFZSCxLQUMzRDtnQkFBRTFCLElBQUkwQixHQUFHcEIsTUFBTTtZQUFDLElBQ2hCO2dCQUFFd0IsZUFBZUosR0FBR2pCLFFBQVEsQ0FBQ3NCLFdBQVc7Z0JBQUlyQixNQUFNLElBQUksQ0FBQ1ksY0FBYyxDQUFDVSxjQUFjLENBQUNOLEdBQUdoQixJQUFJLEtBQUtsQztZQUFTO1lBRTdHLElBQUlvRCxRQUFRLE1BQU07Z0JBQ2pCLE1BQU0sSUFBSTNDLFNBQVNDLEtBQUtVLE1BQU0sQ0FBQ0MsVUFBVTtZQUMxQztZQUVBLE1BQU1vQyxVQUFVLE1BQU0sSUFBSSxDQUFDYixzQkFBc0IsQ0FBQ2MsZUFBZSxDQUFDO2dCQUFFNUIsUUFBUXNCLEtBQUs1QixFQUFFO1lBQUM7WUFFcEYsSUFBSWlDLFFBQVFFLG1CQUFtQixLQUFLLFlBQVksQ0FBQyxNQUFNLElBQUksQ0FBQ1YsV0FBVyxDQUFDVyxXQUFXLENBQUNULEtBQUs7Z0JBQ3hGLElBQUlNLFFBQVFFLG1CQUFtQixLQUFLLFdBQVc7b0JBQzlDLElBQUlSLE1BQU0sUUFBU0EsR0FBRzNCLEVBQUUsS0FBSzRCLEtBQUs1QixFQUFFLEVBQUc7d0JBQ3RDLE1BQU0sSUFBSWYsU0FBU0MsS0FBS1UsTUFBTSxDQUFDSyxTQUFTO29CQUN6QztnQkFDRCxPQUFPLElBQUlnQyxRQUFRRSxtQkFBbUIsS0FBSyxhQUFhO29CQUN2RCxJQUFJUixNQUFNLE1BQU07d0JBQ2YsTUFBTSxJQUFJMUMsU0FBU0MsS0FBS1UsTUFBTSxDQUFDSyxTQUFTO29CQUN6QyxPQUFPLElBQUkwQixHQUFHM0IsRUFBRSxLQUFLNEIsS0FBSzVCLEVBQUUsRUFBRTt3QkFDN0IsTUFBTXFDLGNBQWMsTUFBTSxJQUFJLENBQUNoQixvQkFBb0IsQ0FBQ2lCLE1BQU0sQ0FBQzs0QkFDMURDLE9BQU87Z0NBQ05DLFlBQVlaLEtBQUs1QixFQUFFO2dDQUNuQnlDLFlBQVlkLEdBQUczQixFQUFFOzRCQUNsQjt3QkFDRDt3QkFDQSxJQUFJLENBQUNxQyxhQUFhOzRCQUNqQixNQUFNLElBQUlwRCxTQUFTQyxLQUFLVSxNQUFNLENBQUNLLFNBQVM7d0JBQ3pDO29CQUNEO2dCQUNEO1lBQ0Q7WUFFQSxNQUFNeUMsUUFBUSxJQUFJLENBQUNsQixZQUFZLENBQUNtQixtQkFBbUIsQ0FBQyxJQUFJLENBQUN0QixvQkFBb0IsQ0FBQ3VCLGtCQUFrQixDQUFDLGNBQWNsQixHQUFHZixPQUFPLEVBQUVlLEdBQUdkLE9BQU8sRUFBRWMsR0FBR2IsU0FBUyxFQUFFYSxHQUFHWixTQUFTLEVBQy9KK0IsUUFBUSxDQUFDLGtDQUFrQztnQkFBRXZDLFFBQVFzQixLQUFLNUIsRUFBRTtZQUFDLEdBQzdEOEMsa0JBQWtCLENBQUMsc0JBQXNCO1lBRTNDLE1BQU1DLGFBQWEsTUFBTUwsTUFDdkIzQixLQUFLLENBQUNXLEdBQUdYLEtBQUssRUFDZGlDLE9BQU87WUFFVCxPQUFPLE1BQU0sSUFBSSxDQUFDekIsc0JBQXNCLENBQUMwQixRQUFRLENBQUNGLFlBQVlwQixJQUFJO2dCQUFFdUIsa0JBQWtCO1lBQUs7UUFDNUYsU0F2RFEvQixrQkFBQUEsc0JBR0FDLHlCQUFBQSw2QkFHQUMsdUJBQUFBLDJCQUVBQyxpQkFBQUEscUJBQ0FDLHlCQUFBQSw2QkFDQUMsZUFBQUEsbUJBQ0FDLGNBQUFBO0lBNkNUO0FBQ0Q7OzsyQkExRGFOOzJCQUdBQzsyQkFHQUMifQ==