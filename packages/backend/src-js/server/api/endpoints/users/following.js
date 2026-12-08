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
import { birthdaySchema } from "../../../../models/User.js";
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
    description: 'Show everyone that this user is following.',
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
            id: '63e4aba4-4156-4e53-be25-c9559e42d71b'
        },
        forbidden: {
            message: 'Forbidden.',
            code: 'FORBIDDEN',
            id: 'f6cdb0df-c19f-ec5c-7dbb-0ba84a1f92ba'
        },
        birthdayInvalid: {
            message: 'Birthday date format is invalid.',
            code: 'BIRTHDAY_DATE_FORMAT_INVALID',
            id: 'a2b007b9-4782-4eba-abd3-93b05ed4130d'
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
                },
                birthday: {
                    ...birthdaySchema,
                    nullable: true,
                    description: '@deprecated use get-following-users-by-birthday instead.'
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
            if (profile.followingVisibility !== 'public' && !await this.roleService.isModerator(me)) {
                if (profile.followingVisibility === 'private') {
                    if (me == null || me.id !== user.id) {
                        throw new ApiError(meta.errors.forbidden);
                    }
                } else if (profile.followingVisibility === 'followers') {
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
            const query = this.queryService.makePaginationQuery(this.followingsRepository.createQueryBuilder('following'), ps.sinceId, ps.untilId, ps.sinceDate, ps.untilDate).andWhere('following.followerId = :userId', {
                userId: user.id
            }).innerJoinAndSelect('following.followee', 'followee');
            // @deprecated use get-following-users-by-birthday instead.
            if (ps.birthday) {
                query.innerJoin(this.userProfilesRepository.metadata.targetName, 'followeeProfile', 'followeeProfile.userId = following.followeeId');
                try {
                    const birthday = ps.birthday.split('-');
                    birthday.shift(); // 年の部分を削除
                    // なぜか get_birthday_date() = :birthday だとインデックスが効かないので、BETWEEN で対応
                    query.andWhere('get_birthday_date(followeeProfile.birthday) BETWEEN :birthday AND :birthday', {
                        birthday: parseInt(birthday.join(''))
                    });
                } catch (_) {
                    throw new ApiError(meta.errors.birthdayInvalid);
                }
            }
            const followings = await query.limit(ps.limit).getMany();
            return await this.followingEntityService.packMany(followings, me, {
                populateFollowee: true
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

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy91c2Vycy9mb2xsb3dpbmcudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IElzTnVsbCB9IGZyb20gJ3R5cGVvcm0nO1xuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHR5cGUgeyBVc2Vyc1JlcG9zaXRvcnksIEZvbGxvd2luZ3NSZXBvc2l0b3J5LCBVc2VyUHJvZmlsZXNSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgeyBiaXJ0aGRheVNjaGVtYSB9IGZyb20gJ0AvbW9kZWxzL1VzZXIuanMnO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgeyBRdWVyeVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvUXVlcnlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEZvbGxvd2luZ0VudGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvZW50aXRpZXMvRm9sbG93aW5nRW50aXR5U2VydmljZS5qcyc7XG5pbXBvcnQgeyBVdGlsaXR5U2VydmljZSB9IGZyb20gJ0AvY29yZS9VdGlsaXR5U2VydmljZS5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgeyBSb2xlU2VydmljZSB9IGZyb20gJ0AvY29yZS9Sb2xlU2VydmljZS5qcyc7XG5pbXBvcnQgeyBBcGlFcnJvciB9IGZyb20gJy4uLy4uL2Vycm9yLmpzJztcblxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdHRhZ3M6IFsndXNlcnMnXSxcblxuXHRyZXF1aXJlQ3JlZGVudGlhbDogZmFsc2UsXG5cblx0ZGVzY3JpcHRpb246ICdTaG93IGV2ZXJ5b25lIHRoYXQgdGhpcyB1c2VyIGlzIGZvbGxvd2luZy4nLFxuXG5cdHJlczoge1xuXHRcdHR5cGU6ICdhcnJheScsXG5cdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0aXRlbXM6IHtcblx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRyZWY6ICdGb2xsb3dpbmcnLFxuXHRcdH0sXG5cdH0sXG5cblx0ZXJyb3JzOiB7XG5cdFx0bm9TdWNoVXNlcjoge1xuXHRcdFx0bWVzc2FnZTogJ05vIHN1Y2ggdXNlci4nLFxuXHRcdFx0Y29kZTogJ05PX1NVQ0hfVVNFUicsXG5cdFx0XHRpZDogJzYzZTRhYmE0LTQxNTYtNGU1My1iZTI1LWM5NTU5ZTQyZDcxYicsXG5cdFx0fSxcblxuXHRcdGZvcmJpZGRlbjoge1xuXHRcdFx0bWVzc2FnZTogJ0ZvcmJpZGRlbi4nLFxuXHRcdFx0Y29kZTogJ0ZPUkJJRERFTicsXG5cdFx0XHRpZDogJ2Y2Y2RiMGRmLWMxOWYtZWM1Yy03ZGJiLTBiYTg0YTFmOTJiYScsXG5cdFx0fSxcblxuXHRcdGJpcnRoZGF5SW52YWxpZDoge1xuXHRcdFx0bWVzc2FnZTogJ0JpcnRoZGF5IGRhdGUgZm9ybWF0IGlzIGludmFsaWQuJyxcblx0XHRcdGNvZGU6ICdCSVJUSERBWV9EQVRFX0ZPUk1BVF9JTlZBTElEJyxcblx0XHRcdGlkOiAnYTJiMDA3YjktNDc4Mi00ZWJhLWFiZDMtOTNiMDVlZDQxMzBkJyxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHRhbGxPZjogW1xuXHRcdHtcblx0XHRcdGFueU9mOiBbXG5cdFx0XHRcdHtcblx0XHRcdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdFx0XHRwcm9wZXJ0aWVzOiB7XG5cdFx0XHRcdFx0XHR1c2VySWQ6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnIH0sXG5cdFx0XHRcdFx0fSxcblx0XHRcdFx0XHRyZXF1aXJlZDogWyd1c2VySWQnXSxcblx0XHRcdFx0fSxcblx0XHRcdFx0e1xuXHRcdFx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0XHRcdHByb3BlcnRpZXM6IHtcblx0XHRcdFx0XHRcdHVzZXJuYW1lOiB7IHR5cGU6ICdzdHJpbmcnIH0sXG5cdFx0XHRcdFx0XHRob3N0OiB7XG5cdFx0XHRcdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRcdFx0XHRudWxsYWJsZTogdHJ1ZSxcblx0XHRcdFx0XHRcdFx0ZGVzY3JpcHRpb246ICdUaGUgbG9jYWwgaG9zdCBpcyByZXByZXNlbnRlZCB3aXRoIGBudWxsYC4nLFxuXHRcdFx0XHRcdFx0fSxcblx0XHRcdFx0XHR9LFxuXHRcdFx0XHRcdHJlcXVpcmVkOiBbJ3VzZXJuYW1lJywgJ2hvc3QnXSxcblx0XHRcdFx0fSxcblx0XHRcdF0sXG5cdFx0fSxcblx0XHR7XG5cdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdHByb3BlcnRpZXM6IHtcblx0XHRcdFx0c2luY2VJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcgfSxcblx0XHRcdFx0dW50aWxJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcgfSxcblx0XHRcdFx0c2luY2VEYXRlOiB7IHR5cGU6ICdpbnRlZ2VyJyB9LFxuXHRcdFx0XHR1bnRpbERhdGU6IHsgdHlwZTogJ2ludGVnZXInIH0sXG5cdFx0XHRcdGxpbWl0OiB7IHR5cGU6ICdpbnRlZ2VyJywgbWluaW11bTogMSwgbWF4aW11bTogMTAwLCBkZWZhdWx0OiAxMCB9LFxuXHRcdFx0XHRiaXJ0aGRheTogeyAuLi5iaXJ0aGRheVNjaGVtYSwgbnVsbGFibGU6IHRydWUsIGRlc2NyaXB0aW9uOiAnQGRlcHJlY2F0ZWQgdXNlIGdldC1mb2xsb3dpbmctdXNlcnMtYnktYmlydGhkYXkgaW5zdGVhZC4nIH0sXG5cdFx0XHR9LFxuXHRcdH0sXG5cdF0sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS51c2Vyc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSB1c2Vyc1JlcG9zaXRvcnk6IFVzZXJzUmVwb3NpdG9yeSxcblxuXHRcdEBJbmplY3QoREkudXNlclByb2ZpbGVzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIHVzZXJQcm9maWxlc1JlcG9zaXRvcnk6IFVzZXJQcm9maWxlc1JlcG9zaXRvcnksXG5cblx0XHRASW5qZWN0KERJLmZvbGxvd2luZ3NSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgZm9sbG93aW5nc1JlcG9zaXRvcnk6IEZvbGxvd2luZ3NSZXBvc2l0b3J5LFxuXG5cdFx0cHJpdmF0ZSB1dGlsaXR5U2VydmljZTogVXRpbGl0eVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBmb2xsb3dpbmdFbnRpdHlTZXJ2aWNlOiBGb2xsb3dpbmdFbnRpdHlTZXJ2aWNlLFxuXHRcdHByaXZhdGUgcXVlcnlTZXJ2aWNlOiBRdWVyeVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSByb2xlU2VydmljZTogUm9sZVNlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHRjb25zdCB1c2VyID0gYXdhaXQgdGhpcy51c2Vyc1JlcG9zaXRvcnkuZmluZE9uZUJ5KCd1c2VySWQnIGluIHBzXG5cdFx0XHRcdD8geyBpZDogcHMudXNlcklkIH1cblx0XHRcdFx0OiB7IHVzZXJuYW1lTG93ZXI6IHBzLnVzZXJuYW1lLnRvTG93ZXJDYXNlKCksIGhvc3Q6IHRoaXMudXRpbGl0eVNlcnZpY2UudG9QdW55TnVsbGFibGUocHMuaG9zdCkgPz8gSXNOdWxsKCkgfSk7XG5cblx0XHRcdGlmICh1c2VyID09IG51bGwpIHtcblx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLm5vU3VjaFVzZXIpO1xuXHRcdFx0fVxuXG5cdFx0XHRjb25zdCBwcm9maWxlID0gYXdhaXQgdGhpcy51c2VyUHJvZmlsZXNSZXBvc2l0b3J5LmZpbmRPbmVCeU9yRmFpbCh7IHVzZXJJZDogdXNlci5pZCB9KTtcblxuXHRcdFx0aWYgKHByb2ZpbGUuZm9sbG93aW5nVmlzaWJpbGl0eSAhPT0gJ3B1YmxpYycgJiYgIWF3YWl0IHRoaXMucm9sZVNlcnZpY2UuaXNNb2RlcmF0b3IobWUpKSB7XG5cdFx0XHRcdGlmIChwcm9maWxlLmZvbGxvd2luZ1Zpc2liaWxpdHkgPT09ICdwcml2YXRlJykge1xuXHRcdFx0XHRcdGlmIChtZSA9PSBudWxsIHx8IChtZS5pZCAhPT0gdXNlci5pZCkpIHtcblx0XHRcdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5mb3JiaWRkZW4pO1xuXHRcdFx0XHRcdH1cblx0XHRcdFx0fSBlbHNlIGlmIChwcm9maWxlLmZvbGxvd2luZ1Zpc2liaWxpdHkgPT09ICdmb2xsb3dlcnMnKSB7XG5cdFx0XHRcdFx0aWYgKG1lID09IG51bGwpIHtcblx0XHRcdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5mb3JiaWRkZW4pO1xuXHRcdFx0XHRcdH0gZWxzZSBpZiAobWUuaWQgIT09IHVzZXIuaWQpIHtcblx0XHRcdFx0XHRcdGNvbnN0IGlzRm9sbG93aW5nID0gYXdhaXQgdGhpcy5mb2xsb3dpbmdzUmVwb3NpdG9yeS5leGlzdHMoe1xuXHRcdFx0XHRcdFx0XHR3aGVyZToge1xuXHRcdFx0XHRcdFx0XHRcdGZvbGxvd2VlSWQ6IHVzZXIuaWQsXG5cdFx0XHRcdFx0XHRcdFx0Zm9sbG93ZXJJZDogbWUuaWQsXG5cdFx0XHRcdFx0XHRcdH0sXG5cdFx0XHRcdFx0XHR9KTtcblx0XHRcdFx0XHRcdGlmICghaXNGb2xsb3dpbmcpIHtcblx0XHRcdFx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLmZvcmJpZGRlbik7XG5cdFx0XHRcdFx0XHR9XG5cdFx0XHRcdFx0fVxuXHRcdFx0XHR9XG5cdFx0XHR9XG5cblx0XHRcdGNvbnN0IHF1ZXJ5ID0gdGhpcy5xdWVyeVNlcnZpY2UubWFrZVBhZ2luYXRpb25RdWVyeSh0aGlzLmZvbGxvd2luZ3NSZXBvc2l0b3J5LmNyZWF0ZVF1ZXJ5QnVpbGRlcignZm9sbG93aW5nJyksIHBzLnNpbmNlSWQsIHBzLnVudGlsSWQsIHBzLnNpbmNlRGF0ZSwgcHMudW50aWxEYXRlKVxuXHRcdFx0XHQuYW5kV2hlcmUoJ2ZvbGxvd2luZy5mb2xsb3dlcklkID0gOnVzZXJJZCcsIHsgdXNlcklkOiB1c2VyLmlkIH0pXG5cdFx0XHRcdC5pbm5lckpvaW5BbmRTZWxlY3QoJ2ZvbGxvd2luZy5mb2xsb3dlZScsICdmb2xsb3dlZScpO1xuXG5cdFx0XHQvLyBAZGVwcmVjYXRlZCB1c2UgZ2V0LWZvbGxvd2luZy11c2Vycy1ieS1iaXJ0aGRheSBpbnN0ZWFkLlxuXHRcdFx0aWYgKHBzLmJpcnRoZGF5KSB7XG5cdFx0XHRcdHF1ZXJ5LmlubmVySm9pbih0aGlzLnVzZXJQcm9maWxlc1JlcG9zaXRvcnkubWV0YWRhdGEudGFyZ2V0TmFtZSwgJ2ZvbGxvd2VlUHJvZmlsZScsICdmb2xsb3dlZVByb2ZpbGUudXNlcklkID0gZm9sbG93aW5nLmZvbGxvd2VlSWQnKTtcblxuXHRcdFx0XHR0cnkge1xuXHRcdFx0XHRcdGNvbnN0IGJpcnRoZGF5ID0gcHMuYmlydGhkYXkuc3BsaXQoJy0nKTtcblx0XHRcdFx0XHRiaXJ0aGRheS5zaGlmdCgpOyAvLyDlubTjga7pg6jliIbjgpLliYrpmaRcblx0XHRcdFx0XHQvLyDjgarjgZzjgYsgZ2V0X2JpcnRoZGF5X2RhdGUoKSA9IDpiaXJ0aGRheSDjgaDjgajjgqTjg7Pjg4fjg4Pjgq/jgrnjgYzlirnjgYvjgarjgYTjga7jgafjgIFCRVRXRUVOIOOBp+WvvuW/nFxuXHRcdFx0XHRcdHF1ZXJ5LmFuZFdoZXJlKCdnZXRfYmlydGhkYXlfZGF0ZShmb2xsb3dlZVByb2ZpbGUuYmlydGhkYXkpIEJFVFdFRU4gOmJpcnRoZGF5IEFORCA6YmlydGhkYXknLCB7IGJpcnRoZGF5OiBwYXJzZUludChiaXJ0aGRheS5qb2luKCcnKSkgfSk7XG5cdFx0XHRcdH0gY2F0Y2ggKF8pIHtcblx0XHRcdFx0XHR0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMuYmlydGhkYXlJbnZhbGlkKTtcblx0XHRcdFx0fVxuXHRcdFx0fVxuXG5cdFx0XHRjb25zdCBmb2xsb3dpbmdzID0gYXdhaXQgcXVlcnlcblx0XHRcdFx0LmxpbWl0KHBzLmxpbWl0KVxuXHRcdFx0XHQuZ2V0TWFueSgpO1xuXG5cdFx0XHRyZXR1cm4gYXdhaXQgdGhpcy5mb2xsb3dpbmdFbnRpdHlTZXJ2aWNlLnBhY2tNYW55KGZvbGxvd2luZ3MsIG1lLCB7IHBvcHVsYXRlRm9sbG93ZWU6IHRydWUgfSk7XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJc051bGwiLCJJbmplY3QiLCJJbmplY3RhYmxlIiwiYmlydGhkYXlTY2hlbWEiLCJFbmRwb2ludCIsIlF1ZXJ5U2VydmljZSIsIkZvbGxvd2luZ0VudGl0eVNlcnZpY2UiLCJVdGlsaXR5U2VydmljZSIsIkRJIiwiUm9sZVNlcnZpY2UiLCJBcGlFcnJvciIsIm1ldGEiLCJ0YWdzIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJkZXNjcmlwdGlvbiIsInJlcyIsInR5cGUiLCJvcHRpb25hbCIsIm51bGxhYmxlIiwiaXRlbXMiLCJyZWYiLCJlcnJvcnMiLCJub1N1Y2hVc2VyIiwibWVzc2FnZSIsImNvZGUiLCJpZCIsImZvcmJpZGRlbiIsImJpcnRoZGF5SW52YWxpZCIsInBhcmFtRGVmIiwiYWxsT2YiLCJhbnlPZiIsInByb3BlcnRpZXMiLCJ1c2VySWQiLCJmb3JtYXQiLCJyZXF1aXJlZCIsInVzZXJuYW1lIiwiaG9zdCIsInNpbmNlSWQiLCJ1bnRpbElkIiwic2luY2VEYXRlIiwidW50aWxEYXRlIiwibGltaXQiLCJtaW5pbXVtIiwibWF4aW11bSIsImRlZmF1bHQiLCJiaXJ0aGRheSIsInVzZXJzUmVwb3NpdG9yeSIsInVzZXJQcm9maWxlc1JlcG9zaXRvcnkiLCJmb2xsb3dpbmdzUmVwb3NpdG9yeSIsInV0aWxpdHlTZXJ2aWNlIiwiZm9sbG93aW5nRW50aXR5U2VydmljZSIsInF1ZXJ5U2VydmljZSIsInJvbGVTZXJ2aWNlIiwicHMiLCJtZSIsInVzZXIiLCJmaW5kT25lQnkiLCJ1c2VybmFtZUxvd2VyIiwidG9Mb3dlckNhc2UiLCJ0b1B1bnlOdWxsYWJsZSIsInByb2ZpbGUiLCJmaW5kT25lQnlPckZhaWwiLCJmb2xsb3dpbmdWaXNpYmlsaXR5IiwiaXNNb2RlcmF0b3IiLCJpc0ZvbGxvd2luZyIsImV4aXN0cyIsIndoZXJlIiwiZm9sbG93ZWVJZCIsImZvbGxvd2VySWQiLCJxdWVyeSIsIm1ha2VQYWdpbmF0aW9uUXVlcnkiLCJjcmVhdGVRdWVyeUJ1aWxkZXIiLCJhbmRXaGVyZSIsImlubmVySm9pbkFuZFNlbGVjdCIsImlubmVySm9pbiIsIm1ldGFkYXRhIiwidGFyZ2V0TmFtZSIsInNwbGl0Iiwic2hpZnQiLCJwYXJzZUludCIsImpvaW4iLCJfIiwiZm9sbG93aW5ncyIsImdldE1hbnkiLCJwYWNrTWFueSIsInBvcHVsYXRlRm9sbG93ZWUiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsTUFBTSxRQUFRLFVBQVU7QUFDakMsU0FBU0MsTUFBTSxFQUFFQyxVQUFVLFFBQVEsaUJBQWlCO0FBRXBELFNBQVNDLGNBQWMsUUFBUSw2QkFBbUI7QUFDbEQsU0FBU0MsUUFBUSxRQUFRLHlCQUFnQztBQUN6RCxTQUFTQyxZQUFZLFFBQVEsbUNBQXlCO0FBQ3RELFNBQVNDLHNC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