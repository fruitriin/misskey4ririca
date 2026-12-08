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
import { RoleService } from "../../../../core/RoleService.js";
import { RoleEntityService } from "../../../../core/entities/RoleEntityService.js";
import { IdService } from "../../../../core/IdService.js";
import { notificationRecieveConfig } from "../../../../models/json-schema/user.js";
export const meta = {
    tags: [
        'admin'
    ],
    requireCredential: true,
    requireModerator: true,
    kind: 'read:admin:show-user',
    res: {
        type: 'object',
        nullable: false,
        optional: false,
        properties: {
            email: {
                type: 'string',
                optional: false,
                nullable: true
            },
            emailVerified: {
                type: 'boolean',
                optional: false,
                nullable: false
            },
            followedMessage: {
                type: 'string',
                optional: false,
                nullable: true
            },
            autoAcceptFollowed: {
                type: 'boolean',
                optional: false,
                nullable: false
            },
            noCrawle: {
                type: 'boolean',
                optional: false,
                nullable: false
            },
            preventAiLearning: {
                type: 'boolean',
                optional: false,
                nullable: false
            },
            alwaysMarkNsfw: {
                type: 'boolean',
                optional: false,
                nullable: false
            },
            autoSensitive: {
                type: 'boolean',
                optional: false,
                nullable: false
            },
            carefulBot: {
                type: 'boolean',
                optional: false,
                nullable: false
            },
            injectFeaturedNote: {
                type: 'boolean',
                optional: false,
                nullable: false
            },
            receiveAnnouncementEmail: {
                type: 'boolean',
                optional: false,
                nullable: false
            },
            mutedWords: {
                type: 'array',
                optional: false,
                nullable: false,
                items: {
                    anyOf: [
                        {
                            type: 'string'
                        },
                        {
                            type: 'array',
                            items: {
                                type: 'string'
                            }
                        }
                    ]
                }
            },
            mutedInstances: {
                type: 'array',
                optional: false,
                nullable: false,
                items: {
                    type: 'string'
                }
            },
            notificationRecieveConfig: {
                type: 'object',
                optional: false,
                nullable: false,
                properties: {
                    note: {
                        optional: true,
                        ...notificationRecieveConfig
                    },
                    follow: {
                        optional: true,
                        ...notificationRecieveConfig
                    },
                    mention: {
                        optional: true,
                        ...notificationRecieveConfig
                    },
                    reply: {
                        optional: true,
                        ...notificationRecieveConfig
                    },
                    renote: {
                        optional: true,
                        ...notificationRecieveConfig
                    },
                    quote: {
                        optional: true,
                        ...notificationRecieveConfig
                    },
                    reaction: {
                        optional: true,
                        ...notificationRecieveConfig
                    },
                    pollEnded: {
                        optional: true,
                        ...notificationRecieveConfig
                    },
                    scheduledNotePosted: {
                        optional: true,
                        ...notificationRecieveConfig
                    },
                    scheduledNotePostFailed: {
                        optional: true,
                        ...notificationRecieveConfig
                    },
                    receiveFollowRequest: {
                        optional: true,
                        ...notificationRecieveConfig
                    },
                    followRequestAccepted: {
                        optional: true,
                        ...notificationRecieveConfig
                    },
                    roleAssigned: {
                        optional: true,
                        ...notificationRecieveConfig
                    },
                    chatRoomInvitationReceived: {
                        optional: true,
                        ...notificationRecieveConfig
                    },
                    achievementEarned: {
                        optional: true,
                        ...notificationRecieveConfig
                    },
                    app: {
                        optional: true,
                        ...notificationRecieveConfig
                    },
                    test: {
                        optional: true,
                        ...notificationRecieveConfig
                    }
                }
            },
            isModerator: {
                type: 'boolean',
                optional: false,
                nullable: false
            },
            isSilenced: {
                type: 'boolean',
                optional: false,
                nullable: false
            },
            isSuspended: {
                type: 'boolean',
                optional: false,
                nullable: false
            },
            isHibernated: {
                type: 'boolean',
                optional: false,
                nullable: false
            },
            lastActiveDate: {
                type: 'string',
                optional: false,
                nullable: true
            },
            moderationNote: {
                type: 'string',
                optional: false,
                nullable: false
            },
            signins: {
                type: 'array',
                optional: false,
                nullable: false,
                items: {
                    ref: 'Signin'
                }
            },
            policies: {
                type: 'object',
                optional: false,
                nullable: false,
                ref: 'RolePolicies'
            },
            roles: {
                type: 'array',
                optional: false,
                nullable: false,
                items: {
                    type: 'object',
                    ref: 'Role'
                }
            },
            roleAssigns: {
                type: 'array',
                optional: false,
                nullable: false,
                items: {
                    type: 'object',
                    properties: {
                        createdAt: {
                            type: 'string',
                            optional: false,
                            nullable: false
                        },
                        expiresAt: {
                            type: 'string',
                            optional: false,
                            nullable: true
                        },
                        roleId: {
                            type: 'string',
                            optional: false,
                            nullable: false
                        }
                    }
                }
            }
        }
    }
};
export const paramDef = {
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
};
export default class _class extends Endpoint {
    usersRepository;
    userProfilesRepository;
    signinsRepository;
    roleService;
    roleEntityService;
    idService;
    constructor(usersRepository, userProfilesRepository, signinsRepository, roleService, roleEntityService, idService){
        super(meta, paramDef, async (ps, me)=>{
            const [user, profile] = await Promise.all([
                this.usersRepository.findOneBy({
                    id: ps.userId
                }),
                this.userProfilesRepository.findOneBy({
                    userId: ps.userId
                })
            ]);
            if (user == null || profile == null) {
                throw new Error('user not found');
            }
            const isModerator = await this.roleService.isModerator(user);
            const isSilenced = !(await this.roleService.getUserPolicies(user.id)).canPublicNote;
            const _me = await this.usersRepository.findOneByOrFail({
                id: me.id
            });
            if (!await this.roleService.isAdministrator(_me) && await this.roleService.isAdministrator(user)) {
                throw new Error('cannot show info of admin');
            }
            const signins = await this.signinsRepository.findBy({
                userId: user.id
            });
            const roleAssigns = await this.roleService.getUserAssigns(user.id);
            const roles = await this.roleService.getUserRoles(user.id);
            return {
                email: profile.email,
                emailVerified: profile.emailVerified,
                followedMessage: profile.followedMessage,
                autoAcceptFollowed: profile.autoAcceptFollowed,
                noCrawle: profile.noCrawle,
                preventAiLearning: profile.preventAiLearning,
                alwaysMarkNsfw: profile.alwaysMarkNsfw,
                autoSensitive: profile.autoSensitive,
                carefulBot: profile.carefulBot,
                injectFeaturedNote: profile.injectFeaturedNote,
                receiveAnnouncementEmail: profile.receiveAnnouncementEmail,
                mutedWords: profile.mutedWords,
                mutedInstances: profile.mutedInstances,
                notificationRecieveConfig: profile.notificationRecieveConfig,
                isModerator: isModerator,
                isSilenced: isSilenced,
                isSuspended: user.isSuspended,
                isHibernated: user.isHibernated,
                lastActiveDate: user.lastActiveDate ? user.lastActiveDate.toISOString() : null,
                moderationNote: profile.moderationNote ?? '',
                signins,
                policies: await this.roleService.getUserPolicies(user.id),
                roles: await this.roleEntityService.packMany(roles, me),
                roleAssigns: roleAssigns.map((a)=>({
                        createdAt: this.idService.parse(a.id).date.toISOString(),
                        expiresAt: a.expiresAt ? a.expiresAt.toISOString() : null,
                        roleId: a.roleId
                    }))
            };
        }), this.usersRepository = usersRepository, this.userProfilesRepository = userProfilesRepository, this.signinsRepository = signinsRepository, this.roleService = roleService, this.roleEntityService = roleEntityService, this.idService = idService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.usersRepository)),
    _ts_param(1, Inject(DI.userProfilesRepository)),
    _ts_param(2, Inject(DI.signinsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof UsersRepository === "undefined" ? Object : UsersRepository,
        typeof UserProfilesRepository === "undefined" ? Object : UserProfilesRepository,
        typeof SigninsRepository === "undefined" ? Object : SigninsRepository,
        typeof RoleService === "undefined" ? Object : RoleService,
        typeof RoleEntityService === "undefined" ? Object : RoleEntityService,
        typeof IdService === "undefined" ? Object : IdService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9hZG1pbi9zaG93LXVzZXIudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB0eXBlIHsgVXNlcnNSZXBvc2l0b3J5LCBTaWduaW5zUmVwb3NpdG9yeSwgVXNlclByb2ZpbGVzUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgeyBSb2xlU2VydmljZSB9IGZyb20gJ0AvY29yZS9Sb2xlU2VydmljZS5qcyc7XG5pbXBvcnQgeyBSb2xlRW50aXR5U2VydmljZSB9IGZyb20gJ0AvY29yZS9lbnRpdGllcy9Sb2xlRW50aXR5U2VydmljZS5qcyc7XG5pbXBvcnQgeyBJZFNlcnZpY2UgfSBmcm9tICdAL2NvcmUvSWRTZXJ2aWNlLmpzJztcbmltcG9ydCB7IG5vdGlmaWNhdGlvblJlY2lldmVDb25maWcgfSBmcm9tICdAL21vZGVscy9qc29uLXNjaGVtYS91c2VyLmpzJztcblxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdHRhZ3M6IFsnYWRtaW4nXSxcblxuXHRyZXF1aXJlQ3JlZGVudGlhbDogdHJ1ZSxcblx0cmVxdWlyZU1vZGVyYXRvcjogdHJ1ZSxcblx0a2luZDogJ3JlYWQ6YWRtaW46c2hvdy11c2VyJyxcblxuXHRyZXM6IHtcblx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRudWxsYWJsZTogZmFsc2UsIG9wdGlvbmFsOiBmYWxzZSxcblx0XHRwcm9wZXJ0aWVzOiB7XG5cdFx0XHRlbWFpbDoge1xuXHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogdHJ1ZSxcblx0XHRcdH0sXG5cdFx0XHRlbWFpbFZlcmlmaWVkOiB7XG5cdFx0XHRcdHR5cGU6ICdib29sZWFuJyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHR9LFxuXHRcdFx0Zm9sbG93ZWRNZXNzYWdlOiB7XG5cdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiB0cnVlLFxuXHRcdFx0fSxcblx0XHRcdGF1dG9BY2NlcHRGb2xsb3dlZDoge1xuXHRcdFx0XHR0eXBlOiAnYm9vbGVhbicsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0fSxcblx0XHRcdG5vQ3Jhd2xlOiB7XG5cdFx0XHRcdHR5cGU6ICdib29sZWFuJyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHR9LFxuXHRcdFx0cHJldmVudEFpTGVhcm5pbmc6IHtcblx0XHRcdFx0dHlwZTogJ2Jvb2xlYW4nLFxuXHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdH0sXG5cdFx0XHRhbHdheXNNYXJrTnNmdzoge1xuXHRcdFx0XHR0eXBlOiAnYm9vbGVhbicsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0fSxcblx0XHRcdGF1dG9TZW5zaXRpdmU6IHtcblx0XHRcdFx0dHlwZTogJ2Jvb2xlYW4nLFxuXHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdH0sXG5cdFx0XHRjYXJlZnVsQm90OiB7XG5cdFx0XHRcdHR5cGU6ICdib29sZWFuJyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHR9LFxuXHRcdFx0aW5qZWN0RmVhdHVyZWROb3RlOiB7XG5cdFx0XHRcdHR5cGU6ICdib29sZWFuJyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHR9LFxuXHRcdFx0cmVjZWl2ZUFubm91bmNlbWVudEVtYWlsOiB7XG5cdFx0XHRcdHR5cGU6ICdib29sZWFuJyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHR9LFxuXHRcdFx0bXV0ZWRXb3Jkczoge1xuXHRcdFx0XHR0eXBlOiAnYXJyYXknLFxuXHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdFx0aXRlbXM6IHtcblx0XHRcdFx0XHRhbnlPZjogW1xuXHRcdFx0XHRcdFx0e1xuXHRcdFx0XHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0XHRcdH0sXG5cdFx0XHRcdFx0XHR7XG5cdFx0XHRcdFx0XHRcdHR5cGU6ICdhcnJheScsXG5cdFx0XHRcdFx0XHRcdGl0ZW1zOiB7XG5cdFx0XHRcdFx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdFx0XHRcdH0sXG5cdFx0XHRcdFx0XHR9LFxuXHRcdFx0XHRcdF0sXG5cdFx0XHRcdH0sXG5cdFx0XHR9LFxuXHRcdFx0bXV0ZWRJbnN0YW5jZXM6IHtcblx0XHRcdFx0dHlwZTogJ2FycmF5Jyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdGl0ZW1zOiB7XG5cdFx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdH0sXG5cdFx0XHR9LFxuXHRcdFx0bm90aWZpY2F0aW9uUmVjaWV2ZUNvbmZpZzoge1xuXHRcdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdHByb3BlcnRpZXM6IHtcblx0XHRcdFx0XHRub3RlOiB7IG9wdGlvbmFsOiB0cnVlLCAuLi5ub3RpZmljYXRpb25SZWNpZXZlQ29uZmlnIH0sXG5cdFx0XHRcdFx0Zm9sbG93OiB7IG9wdGlvbmFsOiB0cnVlLCAuLi5ub3RpZmljYXRpb25SZWNpZXZlQ29uZmlnIH0sXG5cdFx0XHRcdFx0bWVudGlvbjogeyBvcHRpb25hbDogdHJ1ZSwgLi4ubm90aWZpY2F0aW9uUmVjaWV2ZUNvbmZpZyB9LFxuXHRcdFx0XHRcdHJlcGx5OiB7IG9wdGlvbmFsOiB0cnVlLCAuLi5ub3RpZmljYXRpb25SZWNpZXZlQ29uZmlnIH0sXG5cdFx0XHRcdFx0cmVub3RlOiB7IG9wdGlvbmFsOiB0cnVlLCAuLi5ub3RpZmljYXRpb25SZWNpZXZlQ29uZmlnIH0sXG5cdFx0XHRcdFx0cXVvdGU6IHsgb3B0aW9uYWw6IHRydWUsIC4uLm5vdGlmaWNhdGlvblJlY2lldmVDb25maWcgfSxcblx0XHRcdFx0XHRyZWFjdGlvbjogeyBvcHRpb25hbDogdHJ1ZSwgLi4ubm90aWZpY2F0aW9uUmVjaWV2ZUNvbmZpZyB9LFxuXHRcdFx0XHRcdHBvbGxFbmRlZDogeyBvcHRpb25hbDogdHJ1ZSwgLi4ubm90aWZpY2F0aW9uUmVjaWV2ZUNvbmZpZyB9LFxuXHRcdFx0XHRcdHNjaGVkdWxlZE5vdGVQb3N0ZWQ6IHsgb3B0aW9uYWw6IHRydWUsIC4uLm5vdGlmaWNhdGlvblJlY2lldmVDb25maWcgfSxcblx0XHRcdFx0XHRzY2hlZHVsZWROb3RlUG9zdEZhaWxlZDogeyBvcHRpb25hbDogdHJ1ZSwgLi4ubm90aWZpY2F0aW9uUmVjaWV2ZUNvbmZpZyB9LFxuXHRcdFx0XHRcdHJlY2VpdmVGb2xsb3dSZXF1ZXN0OiB7IG9wdGlvbmFsOiB0cnVlLCAuLi5ub3RpZmljYXRpb25SZWNpZXZlQ29uZmlnIH0sXG5cdFx0XHRcdFx0Zm9sbG93UmVxdWVzdEFjY2VwdGVkOiB7IG9wdGlvbmFsOiB0cnVlLCAuLi5ub3RpZmljYXRpb25SZWNpZXZlQ29uZmlnIH0sXG5cdFx0XHRcdFx0cm9sZUFzc2lnbmVkOiB7IG9wdGlvbmFsOiB0cnVlLCAuLi5ub3RpZmljYXRpb25SZWNpZXZlQ29uZmlnIH0sXG5cdFx0XHRcdFx0Y2hhdFJvb21JbnZpdGF0aW9uUmVjZWl2ZWQ6IHsgb3B0aW9uYWw6IHRydWUsIC4uLm5vdGlmaWNhdGlvblJlY2lldmVDb25maWcgfSxcblx0XHRcdFx0XHRhY2hpZXZlbWVudEVhcm5lZDogeyBvcHRpb25hbDogdHJ1ZSwgLi4ubm90aWZpY2F0aW9uUmVjaWV2ZUNvbmZpZyB9LFxuXHRcdFx0XHRcdGFwcDogeyBvcHRpb25hbDogdHJ1ZSwgLi4ubm90aWZpY2F0aW9uUmVjaWV2ZUNvbmZpZyB9LFxuXHRcdFx0XHRcdHRlc3Q6IHsgb3B0aW9uYWw6IHRydWUsIC4uLm5vdGlmaWNhdGlvblJlY2lldmVDb25maWcgfSxcblx0XHRcdFx0fSxcblx0XHRcdH0sXG5cdFx0XHRpc01vZGVyYXRvcjoge1xuXHRcdFx0XHR0eXBlOiAnYm9vbGVhbicsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0fSxcblx0XHRcdGlzU2lsZW5jZWQ6IHtcblx0XHRcdFx0dHlwZTogJ2Jvb2xlYW4nLFxuXHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdH0sXG5cdFx0XHRpc1N1c3BlbmRlZDoge1xuXHRcdFx0XHR0eXBlOiAnYm9vbGVhbicsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0fSxcblx0XHRcdGlzSGliZXJuYXRlZDoge1xuXHRcdFx0XHR0eXBlOiAnYm9vbGVhbicsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0fSxcblx0XHRcdGxhc3RBY3RpdmVEYXRlOiB7XG5cdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiB0cnVlLFxuXHRcdFx0fSxcblx0XHRcdG1vZGVyYXRpb25Ob3RlOiB7XG5cdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdH0sXG5cdFx0XHRzaWduaW5zOiB7XG5cdFx0XHRcdHR5cGU6ICdhcnJheScsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0XHRpdGVtczoge1xuXHRcdFx0XHRcdHJlZjogJ1NpZ25pbicsXG5cdFx0XHRcdH0sXG5cdFx0XHR9LFxuXHRcdFx0cG9saWNpZXM6IHtcblx0XHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0XHRyZWY6ICdSb2xlUG9saWNpZXMnLFxuXHRcdFx0fSxcblx0XHRcdHJvbGVzOiB7XG5cdFx0XHRcdHR5cGU6ICdhcnJheScsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0XHRpdGVtczoge1xuXHRcdFx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0XHRcdHJlZjogJ1JvbGUnLFxuXHRcdFx0XHR9LFxuXHRcdFx0fSxcblx0XHRcdHJvbGVBc3NpZ25zOiB7XG5cdFx0XHRcdHR5cGU6ICdhcnJheScsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0XHRpdGVtczoge1xuXHRcdFx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0XHRcdHByb3BlcnRpZXM6IHtcblx0XHRcdFx0XHRcdGNyZWF0ZWRBdDoge1xuXHRcdFx0XHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdFx0XHR9LFxuXHRcdFx0XHRcdFx0ZXhwaXJlc0F0OiB7XG5cdFx0XHRcdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiB0cnVlLFxuXHRcdFx0XHRcdFx0fSxcblx0XHRcdFx0XHRcdHJvbGVJZDoge1xuXHRcdFx0XHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdFx0XHR9LFxuXHRcdFx0XHRcdH0sXG5cdFx0XHRcdH0sXG5cdFx0XHR9LFxuXHRcdH0sXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0dXNlcklkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJyB9LFxuXHR9LFxuXHRyZXF1aXJlZDogWyd1c2VySWQnXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLnVzZXJzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIHVzZXJzUmVwb3NpdG9yeTogVXNlcnNSZXBvc2l0b3J5LFxuXG5cdFx0QEluamVjdChESS51c2VyUHJvZmlsZXNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgdXNlclByb2ZpbGVzUmVwb3NpdG9yeTogVXNlclByb2ZpbGVzUmVwb3NpdG9yeSxcblxuXHRcdEBJbmplY3QoREkuc2lnbmluc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBzaWduaW5zUmVwb3NpdG9yeTogU2lnbmluc1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIHJvbGVTZXJ2aWNlOiBSb2xlU2VydmljZSxcblx0XHRwcml2YXRlIHJvbGVFbnRpdHlTZXJ2aWNlOiBSb2xlRW50aXR5U2VydmljZSxcblx0XHRwcml2YXRlIGlkU2VydmljZTogSWRTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzLCBtZSkgPT4ge1xuXHRcdFx0Y29uc3QgW3VzZXIsIHByb2ZpbGVdID0gYXdhaXQgUHJvbWlzZS5hbGwoW1xuXHRcdFx0XHR0aGlzLnVzZXJzUmVwb3NpdG9yeS5maW5kT25lQnkoeyBpZDogcHMudXNlcklkIH0pLFxuXHRcdFx0XHR0aGlzLnVzZXJQcm9maWxlc1JlcG9zaXRvcnkuZmluZE9uZUJ5KHsgdXNlcklkOiBwcy51c2VySWQgfSksXG5cdFx0XHRdKTtcblxuXHRcdFx0aWYgKHVzZXIgPT0gbnVsbCB8fCBwcm9maWxlID09IG51bGwpIHtcblx0XHRcdFx0dGhyb3cgbmV3IEVycm9yKCd1c2VyIG5vdCBmb3VuZCcpO1xuXHRcdFx0fVxuXG5cdFx0XHRjb25zdCBpc01vZGVyYXRvciA9IGF3YWl0IHRoaXMucm9sZVNlcnZpY2UuaXNNb2RlcmF0b3IodXNlcik7XG5cdFx0XHRjb25zdCBpc1NpbGVuY2VkID0gIShhd2FpdCB0aGlzLnJvbGVTZXJ2aWNlLmdldFVzZXJQb2xpY2llcyh1c2VyLmlkKSkuY2FuUHVibGljTm90ZTtcblxuXHRcdFx0Y29uc3QgX21lID0gYXdhaXQgdGhpcy51c2Vyc1JlcG9zaXRvcnkuZmluZE9uZUJ5T3JGYWlsKHsgaWQ6IG1lLmlkIH0pO1xuXHRcdFx0aWYgKCFhd2FpdCB0aGlzLnJvbGVTZXJ2aWNlLmlzQWRtaW5pc3RyYXRvcihfbWUpICYmIGF3YWl0IHRoaXMucm9sZVNlcnZpY2UuaXNBZG1pbmlzdHJhdG9yKHVzZXIpKSB7XG5cdFx0XHRcdHRocm93IG5ldyBFcnJvcignY2Fubm90IHNob3cgaW5mbyBvZiBhZG1pbicpO1xuXHRcdFx0fVxuXG5cdFx0XHRjb25zdCBzaWduaW5zID0gYXdhaXQgdGhpcy5zaWduaW5zUmVwb3NpdG9yeS5maW5kQnkoeyB1c2VySWQ6IHVzZXIuaWQgfSk7XG5cblx0XHRcdGNvbnN0IHJvbGVBc3NpZ25zID0gYXdhaXQgdGhpcy5yb2xlU2VydmljZS5nZXRVc2VyQXNzaWducyh1c2VyLmlkKTtcblx0XHRcdGNvbnN0IHJvbGVzID0gYXdhaXQgdGhpcy5yb2xlU2VydmljZS5nZXRVc2VyUm9sZXModXNlci5pZCk7XG5cblx0XHRcdHJldHVybiB7XG5cdFx0XHRcdGVtYWlsOiBwcm9maWxlLmVtYWlsLFxuXHRcdFx0XHRlbWFpbFZlcmlmaWVkOiBwcm9maWxlLmVtYWlsVmVyaWZpZWQsXG5cdFx0XHRcdGZvbGxvd2VkTWVzc2FnZTogcHJvZmlsZS5mb2xsb3dlZE1lc3NhZ2UsXG5cdFx0XHRcdGF1dG9BY2NlcHRGb2xsb3dlZDogcHJvZmlsZS5hdXRvQWNjZXB0Rm9sbG93ZWQsXG5cdFx0XHRcdG5vQ3Jhd2xlOiBwcm9maWxlLm5vQ3Jhd2xlLFxuXHRcdFx0XHRwcmV2ZW50QWlMZWFybmluZzogcHJvZmlsZS5wcmV2ZW50QWlMZWFybmluZyxcblx0XHRcdFx0YWx3YXlzTWFya05zZnc6IHByb2ZpbGUuYWx3YXlzTWFya05zZncsXG5cdFx0XHRcdGF1dG9TZW5zaXRpdmU6IHByb2ZpbGUuYXV0b1NlbnNpdGl2ZSxcblx0XHRcdFx0Y2FyZWZ1bEJvdDogcHJvZmlsZS5jYXJlZnVsQm90LFxuXHRcdFx0XHRpbmplY3RGZWF0dXJlZE5vdGU6IHByb2ZpbGUuaW5qZWN0RmVhdHVyZWROb3RlLFxuXHRcdFx0XHRyZWNlaXZlQW5ub3VuY2VtZW50RW1haWw6IHByb2ZpbGUucmVjZWl2ZUFubm91bmNlbWVudEVtYWlsLFxuXHRcdFx0XHRtdXRlZFdvcmRzOiBwcm9maWxlLm11dGVkV29yZHMsXG5cdFx0XHRcdG11dGVkSW5zdGFuY2VzOiBwcm9maWxlLm11dGVkSW5zdGFuY2VzLFxuXHRcdFx0XHRub3RpZmljYXRpb25SZWNpZXZlQ29uZmlnOiBwcm9maWxlLm5vdGlmaWNhdGlvblJlY2lldmVDb25maWcsXG5cdFx0XHRcdGlzTW9kZXJhdG9yOiBpc01vZGVyYXRvcixcblx0XHRcdFx0aXNTaWxlbmNlZDogaXNTaWxlbmNlZCxcblx0XHRcdFx0aXNTdXNwZW5kZWQ6IHVzZXIuaXNTdXNwZW5kZWQsXG5cdFx0XHRcdGlzSGliZXJuYXRlZDogdXNlci5pc0hpYmVybmF0ZWQsXG5cdFx0XHRcdGxhc3RBY3RpdmVEYXRlOiB1c2VyLmxhc3RBY3RpdmVEYXRlID8gdXNlci5sYXN0QWN0aXZlRGF0ZS50b0lTT1N0cmluZygpIDogbnVsbCxcblx0XHRcdFx0bW9kZXJhdGlvbk5vdGU6IHByb2ZpbGUubW9kZXJhdGlvbk5vdGUgPz8gJycsXG5cdFx0XHRcdHNpZ25pbnMsXG5cdFx0XHRcdHBvbGljaWVzOiBhd2FpdCB0aGlzLnJvbGVTZXJ2aWNlLmdldFVzZXJQb2xpY2llcyh1c2VyLmlkKSxcblx0XHRcdFx0cm9sZXM6IGF3YWl0IHRoaXMucm9sZUVudGl0eVNlcnZpY2UucGFja01hbnkocm9sZXMsIG1lKSxcblx0XHRcdFx0cm9sZUFzc2lnbnM6IHJvbGVBc3NpZ25zLm1hcChhID0+ICh7XG5cdFx0XHRcdFx0Y3JlYXRlZEF0OiB0aGlzLmlkU2VydmljZS5wYXJzZShhLmlkKS5kYXRlLnRvSVNPU3RyaW5nKCksXG5cdFx0XHRcdFx0ZXhwaXJlc0F0OiBhLmV4cGlyZXNBdCA/IGEuZXhwaXJlc0F0LnRvSVNPU3RyaW5nKCkgOiBudWxsLFxuXHRcdFx0XHRcdHJvbGVJZDogYS5yb2xlSWQsXG5cdFx0XHRcdH0pKSxcblx0XHRcdH07XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwiRW5kcG9pbnQiLCJESSIsIlJvbGVTZXJ2aWNlIiwiUm9sZUVudGl0eVNlcnZpY2UiLCJJZFNlcnZpY2UiLCJub3RpZmljYXRpb25SZWNpZXZlQ29uZmlnIiwibWV0YSIsInRhZ3MiLCJyZXF1aXJlQ3JlZGVudGlhbCIsInJlcXVpcmVNb2RlcmF0b3IiLCJraW5kIiwicmVzIiwidHlwZSIsIm51bGxhYmxlIiwib3B0aW9uYWwiLCJwcm9wZXJ0aWVzIiwiZW1haWwiLCJlbWFpbFZlcmlmaWVkIiwiZm9sbG93ZWRNZXNzYWdlIiwiYXV0b0FjY2VwdEZvbGxvd2VkIiwibm9DcmF3bGUiLCJwcmV2ZW50QWlMZWFybmluZyIsImFsd2F5c01hcmtOc2Z3IiwiYXV0b1NlbnNpdGl2ZSIsImNhcmVmdWxCb3QiLCJpbmplY3RGZWF0dXJlZE5vdGUiLCJyZWNlaXZlQW5ub3VuY2VtZW50RW1haWwiLCJtdXRlZFdvcmRzIiwiaXRlbXMiLCJhbnlPZiIsIm11dGVkSW5zdGFuY2VzIiwibm90ZSIsImZvbGxvdyIsIm1lbnRpb24iLCJyZXBseSIsInJlbm90ZSIsInF1b3RlIiwicmVhY3Rpb24iLCJwb2xsRW5kZWQiLCJzY2hlZHVsZWROb3RlUG9zdGVkIiwic2NoZWR1bGVkTm90ZVBvc3RGYWlsZWQiLCJyZWNlaXZlRm9sbG93UmVxdWVzdCIsImZvbGxvd1JlcXVlc3RBY2NlcHRlZCIsInJvbGVBc3NpZ25lZCIsImNoYXRSb29tSW52aXRhdGlvblJlY2VpdmVkIiwiYWNoaWV2ZW1lbnRFYXJuZWQiLCJhcHAiLCJ0ZXN0IiwiaXNNb2RlcmF0b3IiLCJpc1NpbGVuY2VkIiwiaXNTdXNwZW5kZWQiLCJpc0hpYmVybmF0ZWQiLCJsYXN0QWN0aXZlRGF0ZSIsIm1vZGVyYXRpb25Ob3RlIiwic2lnbmlucyIsInJlZiIsInBvbGljaWVzIiwicm9sZXMiLCJyb2xlQXNzaWducyIsImNyZWF0ZWRBdCIsImV4cGlyZXNBdCIsInJvbGVJZCIsInBhcmFtRGVmIiwidXNlcklkIiwiZm9ybWF0IiwicmVxdWlyZWQiLCJ1c2Vyc1JlcG9zaXRvcnkiLCJ1c2VyUHJvZmlsZXNSZXBvc2l0b3J5Iiwic2lnbmluc1JlcG9zaXRvcnkiLCJyb2xlU2VydmljZSIsInJvbGVFbnRpdHlTZXJ2aWNlIiwiaWRTZXJ2aWNlIiwicHMiLCJtZSIsInVzZXIiLCJwcm9maWxlIiwiUHJvbWlzZSIsImFsbCIsImZpbmRPbmVCeSIsImlkIiwiRXJyb3IiLCJnZXRVc2VyUG9saWNpZXMiLCJjYW5QdWJsaWNOb3RlIiwiX21lIiwiZmluZE9uZUJ5T3JGYWlsIiwiaXNBZG1pbmlzdHJhdG9yIiwiZmluZEJ5IiwiZ2V0VXNlckFzc2lnbnMiLCJnZXRVc2VyUm9sZXMiLCJ0b0lTT1N0cmluZyIsInBhY2tNYW55IiwibWFwIiwiYSIsInBhcnNlIiwiZGF0ZSJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFFcEQsU0FBU0MsUUFBUSxRQUFRLHlCQUFnQztBQUN6RCxTQUFTQyxFQUFFLFFBQVEsNEJBQWtCO0FBQ3JDLFNBQVNDLFdBQVcsUUFBUSxrQ0FBd0I7QUFDcEQsU0FBU0MsaUJBQWlCLFFBQVEsaURBQXVDO0FBQ3pFLFNBQVNDLFNBQVMsUUFBUSxnQ0FBc0I7QUFDaEQsU0FBU0MseUJBQXlCLFFBQVEseUNBQStCO0FBRXpFLE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsTUFBTTtRQUFDO0tBQVE7SUFFZkMsbUJBQW1CO0lBQ25CQyxrQkFBa0I7SUFDbEJDLE1BQU07SUFFTkMsS0FBSztRQUNKQyxNQUFNO1FBQ05DLFVBQVU7UUFBT0MsVUFBVTtRQUMzQkMsWUFBWTtZQUNYQyxPQUFPO2dCQUNOSixNQUFNO2dCQUNORSxVQUFVO2dCQUFPRCxVQUFVO1lBQzVCO1lBQ0FJLGVBQWU7Z0JBQ2RMLE1BQU07Z0JBQ05FLFVBQVU7Z0JBQU9ELFVBQVU7WUFDNUI7WUFDQUssaUJBQWlCO2dCQUNoQk4sTUFBTTtnQkFDTkUsVUFBVTtnQkFBT0QsVUFBVTtZQUM1QjtZQUNBTSxvQkFBb0I7Z0JBQ25CUCxNQUFNO2dCQUNORSxVQUFVO2dCQUFPRCxVQUFVO1lBQzVCO1lBQ0FPLFVBQVU7Z0JBQ1RSLE1BQU07Z0JBQ05FLFVBQVU7Z0JBQU9ELFVBQVU7WUFDNUI7WUFDQVEsbUJBQW1CO2dCQUNsQlQsTUFBTTtnQkFDTkUsVUFBVTtnQkFBT0QsVUFBVTtZQUM1QjtZQUNBUyxnQkFBZ0I7Z0JBQ2ZWLE1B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