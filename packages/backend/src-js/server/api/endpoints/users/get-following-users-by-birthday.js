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
import { Brackets } from "typeorm";
import { DI } from "../../../../di-symbols.js";
import { Endpoint } from "../../endpoint-base.js";
import { UserEntityService } from "../../../../core/entities/UserEntityService.js";
export const meta = {
    tags: [
        'users'
    ],
    requireCredential: true,
    kind: 'read:account',
    description: 'Retrieve users who have a birthday on the specified range.',
    res: {
        type: 'array',
        optional: false,
        nullable: false,
        items: {
            type: 'object',
            optional: false,
            nullable: false,
            properties: {
                id: {
                    type: 'string',
                    optional: false,
                    nullable: false,
                    format: 'misskey:id'
                },
                birthday: {
                    type: 'string',
                    optional: false,
                    nullable: false
                },
                user: {
                    type: 'object',
                    optional: false,
                    nullable: false,
                    ref: 'UserLite'
                }
            }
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
        birthday: {
            oneOf: [
                {
                    type: 'object',
                    properties: {
                        month: {
                            type: 'integer',
                            minimum: 1,
                            maximum: 12
                        },
                        day: {
                            type: 'integer',
                            minimum: 1,
                            maximum: 31
                        }
                    },
                    required: [
                        'month',
                        'day'
                    ]
                },
                {
                    type: 'object',
                    properties: {
                        begin: {
                            type: 'object',
                            properties: {
                                month: {
                                    type: 'integer',
                                    minimum: 1,
                                    maximum: 12
                                },
                                day: {
                                    type: 'integer',
                                    minimum: 1,
                                    maximum: 31
                                }
                            },
                            required: [
                                'month',
                                'day'
                            ]
                        },
                        end: {
                            type: 'object',
                            properties: {
                                month: {
                                    type: 'integer',
                                    minimum: 1,
                                    maximum: 12
                                },
                                day: {
                                    type: 'integer',
                                    minimum: 1,
                                    maximum: 31
                                }
                            },
                            required: [
                                'month',
                                'day'
                            ]
                        }
                    },
                    required: [
                        'begin',
                        'end'
                    ]
                }
            ]
        }
    },
    required: [
        'birthday'
    ]
};
export default class _class extends Endpoint {
    userProfilesRepository;
    followingsRepository;
    userEntityService;
    constructor(userProfilesRepository, followingsRepository, userEntityService){
        super(meta, paramDef, async (ps, me)=>{
            const query = this.followingsRepository.createQueryBuilder('following').andWhere('following.followerId = :userId', {
                userId: me.id
            }).innerJoin(this.userProfilesRepository.metadata.targetName, 'followeeProfile', 'followeeProfile.userId = following.followeeId');
            if (Object.hasOwn(ps.birthday, 'begin') && Object.hasOwn(ps.birthday, 'end')) {
                const range = ps.birthday;
                // 誕生日は mmdd の形式の最大4桁の数字（例: 8月30日 → 830）でインデックスが効くようになっているので、その形式に変換
                const begin = range.begin.month * 100 + range.begin.day;
                const end = range.end.month * 100 + range.end.day;
                if (begin <= end) {
                    query.andWhere('get_birthday_date(followeeProfile.birthday) BETWEEN :begin AND :end', {
                        begin,
                        end
                    });
                } else {
                    // 12/31 から 1/1 の範囲を取得するために OR で対応
                    query.andWhere(new Brackets((qb)=>{
                        qb.where('get_birthday_date(followeeProfile.birthday) BETWEEN :begin AND 1231', {
                            begin
                        });
                        qb.orWhere('get_birthday_date(followeeProfile.birthday) BETWEEN 101 AND :end', {
                            end
                        });
                    }));
                }
            } else {
                const { month, day } = ps.birthday;
                // なぜか get_birthday_date() = :birthday だとインデックスが効かないので、BETWEEN で対応
                query.andWhere('get_birthday_date(followeeProfile.birthday) BETWEEN :birthday AND :birthday', {
                    birthday: month * 100 + day
                });
            }
            query.select('following.followeeId', 'user_id');
            query.addSelect('get_birthday_date(followeeProfile.birthday)', 'birthday_date');
            query.orderBy('birthday_date', 'ASC');
            const birthdayUsers = await query.offset(ps.offset).limit(ps.limit).getRawMany();
            const users = new Map((await this.userEntityService.packMany(birthdayUsers.map((u)=>u.user_id), me, {
                schema: 'UserLite'
            })).map((u)=>[
                    u.id,
                    u
                ]));
            return birthdayUsers.map((item)=>{
                const birthday = new Date();
                birthday.setHours(0, 0, 0, 0);
                // item.birthday_date は mmdd の形式の最大4桁の数字（例: 8月30日 → 830）で出力されるので、日付に戻してDateオブジェクトに設定
                birthday.setMonth(Math.floor(item.birthday_date / 100) - 1, item.birthday_date % 100);
                if (birthday.getTime() < new Date().setHours(0, 0, 0, 0)) {
                    birthday.setFullYear(new Date().getFullYear() + 1);
                }
                const birthdayStr = `${birthday.getFullYear()}-${(birthday.getMonth() + 1).toString().padStart(2, '0')}-${birthday.getDate().toString().padStart(2, '0')}`;
                return {
                    id: item.user_id,
                    birthday: birthdayStr,
                    user: users.get(item.user_id)
                };
            }).filter((item)=>item.user != null).map((item)=>item);
        }), this.userProfilesRepository = userProfilesRepository, this.followingsRepository = followingsRepository, this.userEntityService = userEntityService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.userProfilesRepository)),
    _ts_param(1, Inject(DI.followingsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof UserProfilesRepository === "undefined" ? Object : UserProfilesRepository,
        typeof FollowingsRepository === "undefined" ? Object : FollowingsRepository,
        typeof UserEntityService === "undefined" ? Object : UserEntityService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy91c2Vycy9nZXQtZm9sbG93aW5nLXVzZXJzLWJ5LWJpcnRoZGF5LnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBCcmFja2V0cyB9IGZyb20gJ3R5cGVvcm0nO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHR5cGUge1xuXHRGb2xsb3dpbmdzUmVwb3NpdG9yeSxcblx0VXNlclByb2ZpbGVzUmVwb3NpdG9yeSxcbn0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgeyBFbmRwb2ludCB9IGZyb20gJ0Avc2VydmVyL2FwaS9lbmRwb2ludC1iYXNlLmpzJztcbmltcG9ydCB7IFVzZXJFbnRpdHlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL2VudGl0aWVzL1VzZXJFbnRpdHlTZXJ2aWNlLmpzJztcbmltcG9ydCB0eXBlIHsgUGFja2VkIH0gZnJvbSAnQC9taXNjL2pzb24tc2NoZW1hLmpzJztcblxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdHRhZ3M6IFsndXNlcnMnXSxcblxuXHRyZXF1aXJlQ3JlZGVudGlhbDogdHJ1ZSxcblx0a2luZDogJ3JlYWQ6YWNjb3VudCcsXG5cblx0ZGVzY3JpcHRpb246ICdSZXRyaWV2ZSB1c2VycyB3aG8gaGF2ZSBhIGJpcnRoZGF5IG9uIHRoZSBzcGVjaWZpZWQgcmFuZ2UuJyxcblxuXHRyZXM6IHtcblx0XHR0eXBlOiAnYXJyYXknLFxuXHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdGl0ZW1zOiB7XG5cdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0cHJvcGVydGllczoge1xuXHRcdFx0XHRpZDoge1xuXHRcdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0XHRcdGZvcm1hdDogJ21pc3NrZXk6aWQnLFxuXHRcdFx0XHR9LFxuXHRcdFx0XHRiaXJ0aGRheToge1xuXHRcdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0XHR9LFxuXHRcdFx0XHR1c2VyOiB7XG5cdFx0XHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdFx0cmVmOiAnVXNlckxpdGUnLFxuXHRcdFx0XHR9LFxuXHRcdFx0fSxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdGxpbWl0OiB7IHR5cGU6ICdpbnRlZ2VyJywgbWluaW11bTogMSwgbWF4aW11bTogMTAwLCBkZWZhdWx0OiAxMCB9LFxuXHRcdG9mZnNldDogeyB0eXBlOiAnaW50ZWdlcicsIGRlZmF1bHQ6IDAgfSxcblx0XHRiaXJ0aGRheToge1xuXHRcdFx0b25lT2Y6IFt7XG5cdFx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0XHRwcm9wZXJ0aWVzOiB7XG5cdFx0XHRcdFx0bW9udGg6IHsgdHlwZTogJ2ludGVnZXInLCBtaW5pbXVtOiAxLCBtYXhpbXVtOiAxMiB9LFxuXHRcdFx0XHRcdGRheTogeyB0eXBlOiAnaW50ZWdlcicsIG1pbmltdW06IDEsIG1heGltdW06IDMxIH0sXG5cdFx0XHRcdH0sXG5cdFx0XHRcdHJlcXVpcmVkOiBbJ21vbnRoJywgJ2RheSddLFxuXHRcdFx0fSwge1xuXHRcdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdFx0cHJvcGVydGllczoge1xuXHRcdFx0XHRcdGJlZ2luOiB7XG5cdFx0XHRcdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdFx0XHRcdHByb3BlcnRpZXM6IHtcblx0XHRcdFx0XHRcdFx0bW9udGg6IHsgdHlwZTogJ2ludGVnZXInLCBtaW5pbXVtOiAxLCBtYXhpbXVtOiAxMiB9LFxuXHRcdFx0XHRcdFx0XHRkYXk6IHsgdHlwZTogJ2ludGVnZXInLCBtaW5pbXVtOiAxLCBtYXhpbXVtOiAzMSB9LFxuXHRcdFx0XHRcdFx0fSxcblx0XHRcdFx0XHRcdHJlcXVpcmVkOiBbJ21vbnRoJywgJ2RheSddLFxuXHRcdFx0XHRcdH0sXG5cdFx0XHRcdFx0ZW5kOiB7XG5cdFx0XHRcdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdFx0XHRcdHByb3BlcnRpZXM6IHtcblx0XHRcdFx0XHRcdFx0bW9udGg6IHsgdHlwZTogJ2ludGVnZXInLCBtaW5pbXVtOiAxLCBtYXhpbXVtOiAxMiB9LFxuXHRcdFx0XHRcdFx0XHRkYXk6IHsgdHlwZTogJ2ludGVnZXInLCBtaW5pbXVtOiAxLCBtYXhpbXVtOiAzMSB9LFxuXHRcdFx0XHRcdFx0fSxcblx0XHRcdFx0XHRcdHJlcXVpcmVkOiBbJ21vbnRoJywgJ2RheSddLFxuXHRcdFx0XHRcdH0sXG5cdFx0XHRcdH0sXG5cdFx0XHRcdHJlcXVpcmVkOiBbJ2JlZ2luJywgJ2VuZCddLFxuXHRcdFx0fV0sXG5cdFx0fSxcblx0fSxcblx0cmVxdWlyZWQ6IFsnYmlydGhkYXknXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLnVzZXJQcm9maWxlc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSB1c2VyUHJvZmlsZXNSZXBvc2l0b3J5OiBVc2VyUHJvZmlsZXNSZXBvc2l0b3J5LFxuXHRcdEBJbmplY3QoREkuZm9sbG93aW5nc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBmb2xsb3dpbmdzUmVwb3NpdG9yeTogRm9sbG93aW5nc1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIHVzZXJFbnRpdHlTZXJ2aWNlOiBVc2VyRW50aXR5U2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdGNvbnN0IHF1ZXJ5ID0gdGhpcy5mb2xsb3dpbmdzUmVwb3NpdG9yeVxuXHRcdFx0XHQuY3JlYXRlUXVlcnlCdWlsZGVyKCdmb2xsb3dpbmcnKVxuXHRcdFx0XHQuYW5kV2hlcmUoJ2ZvbGxvd2luZy5mb2xsb3dlcklkID0gOnVzZXJJZCcsIHsgdXNlcklkOiBtZS5pZCB9KVxuXHRcdFx0XHQuaW5uZXJKb2luKHRoaXMudXNlclByb2ZpbGVzUmVwb3NpdG9yeS5tZXRhZGF0YS50YXJnZXROYW1lLCAnZm9sbG93ZWVQcm9maWxlJywgJ2ZvbGxvd2VlUHJvZmlsZS51c2VySWQgPSBmb2xsb3dpbmcuZm9sbG93ZWVJZCcpO1xuXG5cdFx0XHRpZiAoT2JqZWN0Lmhhc093bihwcy5iaXJ0aGRheSwgJ2JlZ2luJykgJiYgT2JqZWN0Lmhhc093bihwcy5iaXJ0aGRheSwgJ2VuZCcpKSB7XG5cdFx0XHRcdGNvbnN0IHJhbmdlID0gcHMuYmlydGhkYXkgYXMgeyBiZWdpbjogeyBtb250aDogbnVtYmVyOyBkYXk6IG51bWJlciB9OyBlbmQ6IHsgbW9udGg6IG51bWJlcjsgZGF5OiBudW1iZXIgfTsgfTtcblxuXHRcdFx0XHQvLyDoqpXnlJ/ml6Xjga8gbW1kZCDjga7lvaLlvI/jga7mnIDlpKc05qGB44Gu5pWw5a2X77yI5L6LOiA45pyIMzDml6Ug4oaSIDgzMO+8ieOBp+OCpOODs+ODh+ODg+OCr+OCueOBjOWKueOBj+OCiOOBhuOBq+OBquOBo+OBpuOBhOOCi+OBruOBp+OAgeOBneOBruW9ouW8j+OBq+WkieaPm1xuXHRcdFx0XHRjb25zdCBiZWdpbiA9IHJhbmdlLmJlZ2luLm1vbnRoICogMTAwICsgcmFuZ2UuYmVnaW4uZGF5O1xuXHRcdFx0XHRjb25zdCBlbmQgPSByYW5nZS5lbmQubW9udGggKiAxMDAgKyByYW5nZS5lbmQuZGF5O1xuXG5cdFx0XHRcdGlmIChiZWdpbiA8PSBlbmQpIHtcblx0XHRcdFx0XHRxdWVyeS5hbmRXaGVyZSgnZ2V0X2JpcnRoZGF5X2RhdGUoZm9sbG93ZWVQcm9maWxlLmJpcnRoZGF5KSBCRVRXRUVOIDpiZWdpbiBBTkQgOmVuZCcsIHsgYmVnaW4sIGVuZCB9KTtcblx0XHRcdFx0fSBlbHNlIHtcblx0XHRcdFx0XHQvLyAxMi8zMSDjgYvjgokgMS8xIOOBruevhOWbsuOCkuWPluW+l+OBmeOCi+OBn+OCgeOBqyBPUiDjgaflr77lv5xcblx0XHRcdFx0XHRxdWVyeS5hbmRXaGVyZShuZXcgQnJhY2tldHMocWIgPT4ge1xuXHRcdFx0XHRcdFx0cWIud2hlcmUoJ2dldF9iaXJ0aGRheV9kYXRlKGZvbGxvd2VlUHJvZmlsZS5iaXJ0aGRheSkgQkVUV0VFTiA6YmVnaW4gQU5EIDEyMzEnLCB7IGJlZ2luIH0pO1xuXHRcdFx0XHRcdFx0cWIub3JXaGVyZSgnZ2V0X2JpcnRoZGF5X2RhdGUoZm9sbG93ZWVQcm9maWxlLmJpcnRoZGF5KSBCRVRXRUVOIDEwMSBBTkQgOmVuZCcsIHsgZW5kIH0pO1xuXHRcdFx0XHRcdH0pKTtcblx0XHRcdFx0fVxuXHRcdFx0fSBlbHNlIHtcblx0XHRcdFx0Y29uc3QgeyBtb250aCwgZGF5IH0gPSBwcy5iaXJ0aGRheSBhcyB7IG1vbnRoOiBudW1iZXI7IGRheTogbnVtYmVyIH07XG5cdFx0XHRcdC8vIOOBquOBnOOBiyBnZXRfYmlydGhkYXlfZGF0ZSgpID0gOmJpcnRoZGF5IOOBoOOBqOOCpOODs+ODh+ODg+OCr+OCueOBjOWKueOBi+OBquOBhOOBruOBp+OAgUJFVFdFRU4g44Gn5a++5b+cXG5cdFx0XHRcdHF1ZXJ5LmFuZFdoZXJlKCdnZXRfYmlydGhkYXlfZGF0ZShmb2xsb3dlZVByb2ZpbGUuYmlydGhkYXkpIEJFVFdFRU4gOmJpcnRoZGF5IEFORCA6YmlydGhkYXknLCB7IGJpcnRoZGF5OiBtb250aCAqIDEwMCArIGRheSB9KTtcblx0XHRcdH1cblxuXHRcdFx0cXVlcnkuc2VsZWN0KCdmb2xsb3dpbmcuZm9sbG93ZWVJZCcsICd1c2VyX2lkJyk7XG5cdFx0XHRxdWVyeS5hZGRTZWxlY3QoJ2dldF9iaXJ0aGRheV9kYXRlKGZvbGxvd2VlUHJvZmlsZS5iaXJ0aGRheSknLCAnYmlydGhkYXlfZGF0ZScpO1xuXHRcdFx0cXVlcnkub3JkZXJCeSgnYmlydGhkYXlfZGF0ZScsICdBU0MnKTtcblxuXHRcdFx0Y29uc3QgYmlydGhkYXlVc2VycyA9IGF3YWl0IHF1ZXJ5XG5cdFx0XHRcdC5vZmZzZXQocHMub2Zmc2V0KS5saW1pdChwcy5saW1pdClcblx0XHRcdFx0LmdldFJhd01hbnk8eyBiaXJ0aGRheV9kYXRlOiBudW1iZXI7IHVzZXJfaWQ6IHN0cmluZyB9PigpO1xuXG5cdFx0XHRjb25zdCB1c2VycyA9IG5ldyBNYXA8c3RyaW5nLCBQYWNrZWQ8J1VzZXJMaXRlJz4+KChcblx0XHRcdFx0YXdhaXQgdGhpcy51c2VyRW50aXR5U2VydmljZS5wYWNrTWFueShcblx0XHRcdFx0XHRiaXJ0aGRheVVzZXJzLm1hcCh1ID0+IHUudXNlcl9pZCksXG5cdFx0XHRcdFx0bWUsXG5cdFx0XHRcdFx0eyBzY2hlbWE6ICdVc2VyTGl0ZScgfSxcblx0XHRcdFx0KVxuXHRcdFx0KS5tYXAodSA9PiBbdS5pZCwgdV0pKTtcblxuXHRcdFx0cmV0dXJuIGJpcnRoZGF5VXNlcnNcblx0XHRcdFx0Lm1hcChpdGVtID0+IHtcblx0XHRcdFx0XHRjb25zdCBiaXJ0aGRheSA9IG5ldyBEYXRlKCk7XG5cdFx0XHRcdFx0YmlydGhkYXkuc2V0SG91cnMoMCwgMCwgMCwgMCk7XG5cdFx0XHRcdFx0Ly8gaXRlbS5iaXJ0aGRheV9kYXRlIOOBryBtbWRkIOOBruW9ouW8j+OBruacgOWkpzTmoYHjga7mlbDlrZfvvIjkvos6IDjmnIgzMOaXpSDihpIgODMw77yJ44Gn5Ye65Yqb44GV44KM44KL44Gu44Gn44CB5pel5LuY44Gr5oi744GX44GmRGF0ZeOCquODluOCuOOCp+OCr+ODiOOBq+ioreWumlxuXHRcdFx0XHRcdGJpcnRoZGF5LnNldE1vbnRoKE1hdGguZmxvb3IoaXRlbS5iaXJ0aGRheV9kYXRlIC8gMTAwKSAtIDEsIGl0ZW0uYmlydGhkYXlfZGF0ZSAlIDEwMCk7XG5cblx0XHRcdFx0XHRpZiAoYmlydGhkYXkuZ2V0VGltZSgpIDwgbmV3IERhdGUoKS5zZXRIb3VycygwLCAwLCAwLCAwKSkge1xuXHRcdFx0XHRcdFx0YmlydGhkYXkuc2V0RnVsbFllYXIobmV3IERhdGUoKS5nZXRGdWxsWWVhcigpICsgMSk7XG5cdFx0XHRcdFx0fVxuXG5cdFx0XHRcdFx0Y29uc3QgYmlydGhkYXlTdHIgPSBgJHtiaXJ0aGRheS5nZXRGdWxsWWVhcigpfS0keyhiaXJ0aGRheS5nZXRNb250aCgpICsgMSkudG9TdHJpbmcoKS5wYWRTdGFydCgyLCAnMCcpfS0keyhiaXJ0aGRheS5nZXREYXRlKCkpLnRvU3RyaW5nKCkucGFkU3RhcnQoMiwgJzAnKX1gO1xuXHRcdFx0XHRcdHJldHVybiB7XG5cdFx0XHRcdFx0XHRpZDogaXRlbS51c2VyX2lkLFxuXHRcdFx0XHRcdFx0YmlydGhkYXk6IGJpcnRoZGF5U3RyLFxuXHRcdFx0XHRcdFx0dXNlcjogdXNlcnMuZ2V0KGl0ZW0udXNlcl9pZCksXG5cdFx0XHRcdFx0fTtcblx0XHRcdFx0fSlcblx0XHRcdFx0LmZpbHRlcihpdGVtID0+IGl0ZW0udXNlciAhPSBudWxsKVxuXHRcdFx0XHQubWFwKGl0ZW0gPT4gaXRlbSBhcyB7IGlkOiBzdHJpbmc7IGJpcnRoZGF5OiBzdHJpbmc7IHVzZXI6IFBhY2tlZDwnVXNlckxpdGUnPiB9KTtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdCIsIkluamVjdGFibGUiLCJCcmFja2V0cyIsIkRJIiwiRW5kcG9pbnQiLCJVc2VyRW50aXR5U2VydmljZSIsIm1ldGEiLCJ0YWdzIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJraW5kIiwiZGVzY3JpcHRpb24iLCJyZXMiLCJ0eXBlIiwib3B0aW9uYWwiLCJudWxsYWJsZSIsIml0ZW1zIiwicHJvcGVydGllcyIsImlkIiwiZm9ybWF0IiwiYmlydGhkYXkiLCJ1c2VyIiwicmVmIiwicGFyYW1EZWYiLCJsaW1pdCIsIm1pbmltdW0iLCJtYXhpbXVtIiwiZGVmYXVsdCIsIm9mZnNldCIsIm9uZU9mIiwibW9udGgiLCJkYXkiLCJyZXF1aXJlZCIsImJlZ2luIiwiZW5kIiwidXNlclByb2ZpbGVzUmVwb3NpdG9yeSIsImZvbGxvd2luZ3NSZXBvc2l0b3J5IiwidXNlckVudGl0eVNlcnZpY2UiLCJwcyIsIm1lIiwicXVlcnkiLCJjcmVhdGVRdWVyeUJ1aWxkZXIiLCJhbmRXaGVyZSIsInVzZXJJZCIsImlubmVySm9pbiIsIm1ldGFkYXRhIiwidGFyZ2V0TmFtZSIsIk9iamVjdCIsImhhc093biIsInJhbmdlIiwicWIiLCJ3aGVyZSIsIm9yV2hlcmUiLCJzZWxlY3QiLCJhZGRTZWxlY3QiLCJvcmRlckJ5IiwiYmlydGhkYXlVc2VycyIsImdldFJhd01hbnkiLCJ1c2VycyIsIk1hcCIsInBhY2tNYW55IiwibWFwIiwidSIsInVzZXJfaWQiLCJzY2hlbWEiLCJpdGVtIiwiRGF0ZSIsInNldEhvdXJzIiwic2V0TW9udGgiLCJNYXRoIiwiZmxvb3IiLCJiaXJ0aGRheV9kYXRlIiwiZ2V0VGltZSIsInNldEZ1bGxZZWFyIiwiZ2V0RnVsbFllYXIiLCJiaXJ0aGRheVN0ciIsImdldE1vbnRoIiwidG9TdHJpbmciLCJwYWRTdGFydCIsImdldERhdGUiLCJnZXQiLCJmaWx0ZXIiXSwibWFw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