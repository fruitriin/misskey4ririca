/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ export const packedRoleCondFormulaLogicsSchema = {
    type: 'object',
    properties: {
        id: {
            type: 'string',
            optional: false
        },
        type: {
            type: 'string',
            nullable: false,
            optional: false,
            enum: [
                'and',
                'or'
            ]
        },
        values: {
            type: 'array',
            nullable: false,
            optional: false,
            items: {
                ref: 'RoleCondFormulaValue'
            }
        }
    }
};
export const packedRoleCondFormulaValueNot = {
    type: 'object',
    properties: {
        id: {
            type: 'string',
            optional: false
        },
        type: {
            type: 'string',
            nullable: false,
            optional: false,
            enum: [
                'not'
            ]
        },
        value: {
            type: 'object',
            optional: false,
            ref: 'RoleCondFormulaValue'
        }
    }
};
export const packedRoleCondFormulaValueIsLocalOrRemoteSchema = {
    type: 'object',
    properties: {
        id: {
            type: 'string',
            optional: false
        },
        type: {
            type: 'string',
            nullable: false,
            optional: false,
            enum: [
                'isLocal',
                'isRemote'
            ]
        }
    }
};
export const packedRoleCondFormulaValueUserSettingBooleanSchema = {
    type: 'object',
    properties: {
        id: {
            type: 'string',
            optional: false
        },
        type: {
            type: 'string',
            nullable: false,
            optional: false,
            enum: [
                'isSuspended',
                'isLocked',
                'isBot',
                'isCat',
                'isExplorable'
            ]
        }
    }
};
export const packedRoleCondFormulaValueAssignedRoleSchema = {
    type: 'object',
    properties: {
        id: {
            type: 'string',
            optional: false
        },
        type: {
            type: 'string',
            nullable: false,
            optional: false,
            enum: [
                'roleAssignedTo'
            ]
        },
        roleId: {
            type: 'string',
            nullable: false,
            optional: false,
            format: 'id',
            example: 'xxxxxxxxxx'
        }
    }
};
export const packedRoleCondFormulaValueCreatedSchema = {
    type: 'object',
    properties: {
        id: {
            type: 'string',
            optional: false
        },
        type: {
            type: 'string',
            nullable: false,
            optional: false,
            enum: [
                'createdLessThan',
                'createdMoreThan'
            ]
        },
        sec: {
            type: 'number',
            nullable: false,
            optional: false
        }
    }
};
export const packedRoleCondFormulaFollowersOrFollowingOrNotesSchema = {
    type: 'object',
    properties: {
        id: {
            type: 'string',
            optional: false
        },
        type: {
            type: 'string',
            nullable: false,
            optional: false,
            enum: [
                'followersLessThanOrEq',
                'followersMoreThanOrEq',
                'followingLessThanOrEq',
                'followingMoreThanOrEq',
                'notesLessThanOrEq',
                'notesMoreThanOrEq'
            ]
        },
        value: {
            type: 'number',
            nullable: false,
            optional: false
        }
    }
};
export const packedRoleCondFormulaValueSchema = {
    type: 'object',
    oneOf: [
        {
            ref: 'RoleCondFormulaLogics'
        },
        {
            ref: 'RoleCondFormulaValueNot'
        },
        {
            ref: 'RoleCondFormulaValueIsLocalOrRemote'
        },
        {
            ref: 'RoleCondFormulaValueUserSettingBooleanSchema'
        },
        {
            ref: 'RoleCondFormulaValueAssignedRole'
        },
        {
            ref: 'RoleCondFormulaValueCreated'
        },
        {
            ref: 'RoleCondFormulaFollowersOrFollowingOrNotes'
        }
    ]
};
export const packedRolePoliciesSchema = {
    type: 'object',
    optional: false,
    nullable: false,
    properties: {
        gtlAvailable: {
            type: 'boolean',
            optional: false,
            nullable: false
        },
        ltlAvailable: {
            type: 'boolean',
            optional: false,
            nullable: false
        },
        canPublicNote: {
            type: 'boolean',
            optional: false,
            nullable: false
        },
        mentionLimit: {
            type: 'integer',
            optional: false,
            nullable: false
        },
        canInvite: {
            type: 'boolean',
            optional: false,
            nullable: false
        },
        inviteLimit: {
            type: 'integer',
            optional: false,
            nullable: false
        },
        inviteLimitCycle: {
            type: 'integer',
            optional: false,
            nullable: false
        },
        inviteExpirationTime: {
            type: 'integer',
            optional: false,
            nullable: false
        },
        canManageCustomEmojis: {
            type: 'boolean',
            optional: false,
            nullable: false
        },
        canManageAvatarDecorations: {
            type: 'boolean',
            optional: false,
            nullable: false
        },
        canSearchNotes: {
            type: 'boolean',
            optional: false,
            nullable: false
        },
        canSearchUsers: {
            type: 'boolean',
            optional: false,
            nullable: false
        },
        canUseTranslator: {
            type: 'boolean',
            optional: false,
            nullable: false
        },
        canHideAds: {
            type: 'boolean',
            optional: false,
            nullable: false
        },
        driveCapacityMb: {
            type: 'integer',
            optional: false,
            nullable: false
        },
        maxFileSizeMb: {
            type: 'integer',
            optional: false,
            nullable: false
        },
        uploadableFileTypes: {
            type: 'array',
            optional: false,
            nullable: false,
            items: {
                type: 'string',
                optional: false,
                nullable: false
            }
        },
        alwaysMarkNsfw: {
            type: 'boolean',
            optional: false,
            nullable: false
        },
        canUpdateBioMedia: {
            type: 'boolean',
            optional: false,
            nullable: false
        },
        pinLimit: {
            type: 'integer',
            optional: false,
            nullable: false
        },
        antennaLimit: {
            type: 'integer',
            optional: false,
            nullable: false
        },
        wordMuteLimit: {
            type: 'integer',
            optional: false,
            nullable: false
        },
        webhookLimit: {
            type: 'integer',
            optional: false,
            nullable: false
        },
        clipLimit: {
            type: 'integer',
            optional: false,
            nullable: false
        },
        noteEachClipsLimit: {
            type: 'integer',
            optional: false,
            nullable: false
        },
        userListLimit: {
            type: 'integer',
            optional: false,
            nullable: false
        },
        userEachUserListsLimit: {
            type: 'integer',
            optional: false,
            nullable: false
        },
        rateLimitFactor: {
            type: 'integer',
            optional: false,
            nullable: false
        },
        avatarDecorationLimit: {
            type: 'integer',
            optional: false,
            nullable: false
        },
        canImportAntennas: {
            type: 'boolean',
            optional: false,
            nullable: false
        },
        canImportBlocking: {
            type: 'boolean',
            optional: false,
            nullable: false
        },
        canImportFollowing: {
            type: 'boolean',
            optional: false,
            nullable: false
        },
        canImportMuting: {
            type: 'boolean',
            optional: false,
            nullable: false
        },
        canImportUserLists: {
            type: 'boolean',
            optional: false,
            nullable: false
        },
        chatAvailability: {
            type: 'string',
            optional: false,
            nullable: false,
            enum: [
                'available',
                'readonly',
                'unavailable'
            ]
        },
        noteDraftLimit: {
            type: 'integer',
            optional: false,
            nullable: false
        },
        scheduledNoteLimit: {
            type: 'integer',
            optional: false,
            nullable: false
        },
        watermarkAvailable: {
            type: 'boolean',
            optional: false,
            nullable: false
        }
    }
};
export const packedRoleLiteSchema = {
    type: 'object',
    properties: {
        id: {
            type: 'string',
            optional: false,
            nullable: false,
            format: 'id',
            example: 'xxxxxxxxxx'
        },
        name: {
            type: 'string',
            optional: false,
            nullable: false,
            example: 'New Role'
        },
        color: {
            type: 'string',
            optional: false,
            nullable: true,
            example: '#000000'
        },
        iconUrl: {
            type: 'string',
            optional: false,
            nullable: true
        },
        description: {
            type: 'string',
            optional: false,
            nullable: false
        },
        isModerator: {
            type: 'boolean',
            optional: false,
            nullable: false,
            example: false
        },
        isAdministrator: {
            type: 'boolean',
            optional: false,
            nullable: false,
            example: false
        },
        displayOrder: {
            type: 'integer',
            optional: false,
            nullable: false,
            example: 0
        }
    }
};
export const packedRoleSchema = {
    type: 'object',
    allOf: [
        {
            type: 'object',
            ref: 'RoleLite'
        },
        {
            type: 'object',
            properties: {
                createdAt: {
                    type: 'string',
                    optional: false,
                    nullable: false,
                    format: 'date-time'
                },
                updatedAt: {
                    type: 'string',
                    optional: false,
                    nullable: false,
                    format: 'date-time'
                },
                target: {
                    type: 'string',
                    optional: false,
                    nullable: false,
                    enum: [
                        'manual',
                        'conditional'
                    ]
                },
                condFormula: {
                    type: 'object',
                    optional: false,
                    nullable: false,
                    ref: 'RoleCondFormulaValue'
                },
                isPublic: {
                    type: 'boolean',
                    optional: false,
                    nullable: false,
                    example: false
                },
                isExplorable: {
                    type: 'boolean',
                    optional: false,
                    nullable: false,
                    example: false
                },
                asBadge: {
                    type: 'boolean',
                    optional: false,
                    nullable: false,
                    example: false
                },
                preserveAssignmentOnMoveAccount: {
                    type: 'boolean',
                    optional: false,
                    nullable: false,
                    example: false
                },
                canEditMembersByModerator: {
                    type: 'boolean',
                    optional: false,
                    nullable: false,
                    example: false
                },
                policies: {
                    type: 'object',
                    optional: false,
                    nullable: false,
                    additionalProperties: {
                        anyOf: [
                            {
                                type: 'object',
                                properties: {
                                    value: {
                                        oneOf: [
                                            {
                                                type: 'integer'
                                            },
                                            {
                                                type: 'boolean'
                                            }
                                        ]
                                    },
                                    priority: {
                                        type: 'integer'
                                    },
                                    useDefault: {
                                        type: 'boolean'
                                    }
                                }
                            }
                        ]
                    }
                },
                usersCount: {
                    type: 'integer',
                    optional: false,
                    nullable: false
                }
            }
        }
    ]
};

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9tb2RlbHMvanNvbi1zY2hlbWEvcm9sZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuZXhwb3J0IGNvbnN0IHBhY2tlZFJvbGVDb25kRm9ybXVsYUxvZ2ljc1NjaGVtYSA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHRpZDoge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsIG9wdGlvbmFsOiBmYWxzZSxcblx0XHR9LFxuXHRcdHR5cGU6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0bnVsbGFibGU6IGZhbHNlLCBvcHRpb25hbDogZmFsc2UsXG5cdFx0XHRlbnVtOiBbJ2FuZCcsICdvciddLFxuXHRcdH0sXG5cdFx0dmFsdWVzOiB7XG5cdFx0XHR0eXBlOiAnYXJyYXknLFxuXHRcdFx0bnVsbGFibGU6IGZhbHNlLCBvcHRpb25hbDogZmFsc2UsXG5cdFx0XHRpdGVtczoge1xuXHRcdFx0XHRyZWY6ICdSb2xlQ29uZEZvcm11bGFWYWx1ZScsXG5cdFx0XHR9LFxuXHRcdH0sXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFja2VkUm9sZUNvbmRGb3JtdWxhVmFsdWVOb3QgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0aWQ6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLCBvcHRpb25hbDogZmFsc2UsXG5cdFx0fSxcblx0XHR0eXBlOiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdG51bGxhYmxlOiBmYWxzZSwgb3B0aW9uYWw6IGZhbHNlLFxuXHRcdFx0ZW51bTogWydub3QnXSxcblx0XHR9LFxuXHRcdHZhbHVlOiB7XG5cdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSxcblx0XHRcdHJlZjogJ1JvbGVDb25kRm9ybXVsYVZhbHVlJyxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhY2tlZFJvbGVDb25kRm9ybXVsYVZhbHVlSXNMb2NhbE9yUmVtb3RlU2NoZW1hID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdGlkOiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJywgb3B0aW9uYWw6IGZhbHNlLFxuXHRcdH0sXG5cdFx0dHlwZToge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRudWxsYWJsZTogZmFsc2UsIG9wdGlvbmFsOiBmYWxzZSxcblx0XHRcdGVudW06IFsnaXNMb2NhbCcsICdpc1JlbW90ZSddLFxuXHRcdH0sXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFja2VkUm9sZUNvbmRGb3JtdWxhVmFsdWVVc2VyU2V0dGluZ0Jvb2xlYW5TY2hlbWEgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0aWQ6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLCBvcHRpb25hbDogZmFsc2UsXG5cdFx0fSxcblx0XHR0eXBlOiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdG51bGxhYmxlOiBmYWxzZSwgb3B0aW9uYWw6IGZhbHNlLFxuXHRcdFx0ZW51bTogWydpc1N1c3BlbmRlZCcsICdpc0xvY2tlZCcsICdpc0JvdCcsICdpc0NhdCcsICdpc0V4cGxvcmFibGUnXSxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhY2tlZFJvbGVDb25kRm9ybXVsYVZhbHVlQXNzaWduZWRSb2xlU2NoZW1hID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdGlkOiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJywgb3B0aW9uYWw6IGZhbHNlLFxuXHRcdH0sXG5cdFx0dHlwZToge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRudWxsYWJsZTogZmFsc2UsIG9wdGlvbmFsOiBmYWxzZSxcblx0XHRcdGVudW06IFsncm9sZUFzc2lnbmVkVG8nXSxcblx0XHR9LFxuXHRcdHJvbGVJZDoge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRudWxsYWJsZTogZmFsc2UsIG9wdGlvbmFsOiBmYWxzZSxcblx0XHRcdGZvcm1hdDogJ2lkJyxcblx0XHRcdGV4YW1wbGU6ICd4eHh4eHh4eHh4Jyxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhY2tlZFJvbGVDb25kRm9ybXVsYVZhbHVlQ3JlYXRlZFNjaGVtYSA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHRpZDoge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsIG9wdGlvbmFsOiBmYWxzZSxcblx0XHR9LFxuXHRcdHR5cGU6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0bnVsbGFibGU6IGZhbHNlLCBvcHRpb25hbDogZmFsc2UsXG5cdFx0XHRlbnVtOiBbXG5cdFx0XHRcdCdjcmVhdGVkTGVzc1RoYW4nLFxuXHRcdFx0XHQnY3JlYXRlZE1vcmVUaGFuJyxcblx0XHRcdF0sXG5cdFx0fSxcblx0XHRzZWM6IHtcblx0XHRcdHR5cGU6ICdudW1iZXInLFxuXHRcdFx0bnVsbGFibGU6IGZhbHNlLCBvcHRpb25hbDogZmFsc2UsXG5cdFx0fSxcblx0fSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYWNrZWRSb2xlQ29uZEZvcm11bGFGb2xsb3dlcnNPckZvbGxvd2luZ09yTm90ZXNTY2hlbWEgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0aWQ6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLCBvcHRpb25hbDogZmFsc2UsXG5cdFx0fSxcblx0XHR0eXBlOiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdG51bGxhYmxlOiBmYWxzZSwgb3B0aW9uYWw6IGZhbHNlLFxuXHRcdFx0ZW51bTogW1xuXHRcdFx0XHQnZm9sbG93ZXJzTGVzc1RoYW5PckVxJyxcblx0XHRcdFx0J2ZvbGxvd2Vyc01vcmVUaGFuT3JFcScsXG5cdFx0XHRcdCdmb2xsb3dpbmdMZXNzVGhhbk9yRXEnLFxuXHRcdFx0XHQnZm9sbG93aW5nTW9yZVRoYW5PckVxJyxcblx0XHRcdFx0J25vdGVzTGVzc1RoYW5PckVxJyxcblx0XHRcdFx0J25vdGVzTW9yZVRoYW5PckVxJyxcblx0XHRcdF0sXG5cdFx0fSxcblx0XHR2YWx1ZToge1xuXHRcdFx0dHlwZTogJ251bWJlcicsXG5cdFx0XHRudWxsYWJsZTogZmFsc2UsIG9wdGlvbmFsOiBmYWxzZSxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhY2tlZFJvbGVDb25kRm9ybXVsYVZhbHVlU2NoZW1hID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0b25lT2Y6IFtcblx0XHR7XG5cdFx0XHRyZWY6ICdSb2xlQ29uZEZvcm11bGFMb2dpY3MnLFxuXHRcdH0sXG5cdFx0e1xuXHRcdFx0cmVmOiAnUm9sZUNvbmRGb3JtdWxhVmFsdWVOb3QnLFxuXHRcdH0sXG5cdFx0e1xuXHRcdFx0cmVmOiAnUm9sZUNvbmRGb3JtdWxhVmFsdWVJc0xvY2FsT3JSZW1vdGUnLFxuXHRcdH0sXG5cdFx0e1xuXHRcdFx0cmVmOiAnUm9sZUNvbmRGb3JtdWxhVmFsdWVVc2VyU2V0dGluZ0Jvb2xlYW5TY2hlbWEnLFxuXHRcdH0sXG5cdFx0e1xuXHRcdFx0cmVmOiAnUm9sZUNvbmRGb3JtdWxhVmFsdWVBc3NpZ25lZFJvbGUnLFxuXHRcdH0sXG5cdFx0e1xuXHRcdFx0cmVmOiAnUm9sZUNvbmRGb3JtdWxhVmFsdWVDcmVhdGVkJyxcblx0XHR9LFxuXHRcdHtcblx0XHRcdHJlZjogJ1JvbGVDb25kRm9ybXVsYUZvbGxvd2Vyc09yRm9sbG93aW5nT3JOb3RlcycsXG5cdFx0fSxcblx0XSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYWNrZWRSb2xlUG9saWNpZXNTY2hlbWEgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0cHJvcGVydGllczoge1xuXHRcdGd0bEF2YWlsYWJsZToge1xuXHRcdFx0dHlwZTogJ2Jvb2xlYW4nLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0fSxcblx0XHRsdGxBdmFpbGFibGU6IHtcblx0XHRcdHR5cGU6ICdib29sZWFuJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdH0sXG5cdFx0Y2FuUHVibGljTm90ZToge1xuXHRcdFx0dHlwZTogJ2Jvb2xlYW4nLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0fSxcblx0XHRtZW50aW9uTGltaXQ6IHtcblx0XHRcdHR5cGU6ICdpbnRlZ2VyJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdH0sXG5cdFx0Y2FuSW52aXRlOiB7XG5cdFx0XHR0eXBlOiAnYm9vbGVhbicsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHR9LFxuXHRcdGludml0ZUxpbWl0OiB7XG5cdFx0XHR0eXBlOiAnaW50ZWdlcicsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHR9LFxuXHRcdGludml0ZUxpbWl0Q3ljbGU6IHtcblx0XHRcdHR5cGU6ICdpbnRlZ2VyJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdH0sXG5cdFx0aW52aXRlRXhwaXJhdGlvblRpbWU6IHtcblx0XHRcdHR5cGU6ICdpbnRlZ2VyJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdH0sXG5cdFx0Y2FuTWFuYWdlQ3VzdG9tRW1vamlzOiB7XG5cdFx0XHR0eXBlOiAnYm9vbGVhbicsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHR9LFxuXHRcdGNhbk1hbmFnZUF2YXRhckRlY29yYXRpb25zOiB7XG5cdFx0XHR0eXBlOiAnYm9vbGVhbicsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHR9LFxuXHRcdGNhblNlYXJjaE5vdGVzOiB7XG5cdFx0XHR0eXBlOiAnYm9vbGVhbicsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHR9LFxuXHRcdGNhblNlYXJjaFVzZXJzOiB7XG5cdFx0XHR0eXBlOiAnYm9vbGVhbicsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHR9LFxuXHRcdGNhblVzZVRyYW5zbGF0b3I6IHtcblx0XHRcdHR5cGU6ICdib29sZWFuJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdH0sXG5cdFx0Y2FuSGlkZUFkczoge1xuXHRcdFx0dHlwZTogJ2Jvb2xlYW4nLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0fSxcblx0XHRkcml2ZUNhcGFjaXR5TWI6IHtcblx0XHRcdHR5cGU6ICdpbnRlZ2VyJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdH0sXG5cdFx0bWF4RmlsZVNpemVNYjoge1xuXHRcdFx0dHlwZTogJ2ludGVnZXInLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0fSxcblx0XHR1cGxvYWRhYmxlRmlsZVR5cGVzOiB7XG5cdFx0XHR0eXBlOiAnYXJyYXknLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRpdGVtczoge1xuXHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHR9LFxuXHRcdH0sXG5cdFx0YWx3YXlzTWFya05zZnc6IHtcblx0XHRcdHR5cGU6ICdib29sZWFuJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdH0sXG5cdFx0Y2FuVXBkYXRlQmlvTWVkaWE6IHtcblx0XHRcdHR5cGU6ICdib29sZWFuJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdH0sXG5cdFx0cGluTGltaXQ6IHtcblx0XHRcdHR5cGU6ICdpbnRlZ2VyJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdH0sXG5cdFx0YW50ZW5uYUxpbWl0OiB7XG5cdFx0XHR0eXBlOiAnaW50ZWdlcicsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHR9LFxuXHRcdHdvcmRNdXRlTGltaXQ6IHtcblx0XHRcdHR5cGU6ICdpbnRlZ2VyJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdH0sXG5cdFx0d2ViaG9va0xpbWl0OiB7XG5cdFx0XHR0eXBlOiAnaW50ZWdlcicsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHR9LFxuXHRcdGNsaXBMaW1pdDoge1xuXHRcdFx0dHlwZTogJ2ludGVnZXInLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0fSxcblx0XHRub3RlRWFjaENsaXBzTGltaXQ6IHtcblx0XHRcdHR5cGU6ICdpbnRlZ2VyJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdH0sXG5cdFx0dXNlckxpc3RMaW1pdDoge1xuXHRcdFx0dHlwZTogJ2ludGVnZXInLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0fSxcblx0XHR1c2VyRWFjaFVzZXJMaXN0c0xpbWl0OiB7XG5cdFx0XHR0eXBlOiAnaW50ZWdlcicsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHR9LFxuXHRcdHJhdGVMaW1pdEZhY3Rvcjoge1xuXHRcdFx0dHlwZTogJ2ludGVnZXInLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0fSxcblx0XHRhdmF0YXJEZWNvcmF0aW9uTGltaXQ6IHtcblx0XHRcdHR5cGU6ICdpbnRlZ2VyJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdH0sXG5cdFx0Y2FuSW1wb3J0QW50ZW5uYXM6IHtcblx0XHRcdHR5cGU6ICdib29sZWFuJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdH0sXG5cdFx0Y2FuSW1wb3J0QmxvY2tpbmc6IHtcblx0XHRcdHR5cGU6ICdib29sZWFuJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdH0sXG5cdFx0Y2FuSW1wb3J0Rm9sbG93aW5nOiB7XG5cdFx0XHR0eXBlOiAnYm9vbGVhbicsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHR9LFxuXHRcdGNhbkltcG9ydE11dGluZzoge1xuXHRcdFx0dHlwZTogJ2Jvb2xlYW4nLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0fSxcblx0XHRjYW5JbXBvcnRVc2VyTGlzdHM6IHtcblx0XHRcdHR5cGU6ICdib29sZWFuJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdH0sXG5cdFx0Y2hhdEF2YWlsYWJpbGl0eToge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdGVudW06IFsnYXZhaWxhYmxlJywgJ3JlYWRvbmx5JywgJ3VuYXZhaWxhYmxlJ10sXG5cdFx0fSxcblx0XHRub3RlRHJhZnRMaW1pdDoge1xuXHRcdFx0dHlwZTogJ2ludGVnZXInLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0fSxcblx0XHRzY2hlZHVsZWROb3RlTGltaXQ6IHtcblx0XHRcdHR5cGU6ICdpbnRlZ2VyJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdH0sXG5cdFx0d2F0ZXJtYXJrQXZhaWxhYmxlOiB7XG5cdFx0XHR0eXBlOiAnYm9vbGVhbicsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhY2tlZFJvbGVMaXRlU2NoZW1hID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdGlkOiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0Zm9ybWF0OiAnaWQnLFxuXHRcdFx0ZXhhbXBsZTogJ3h4eHh4eHh4eHgnLFxuXHRcdH0sXG5cdFx0bmFtZToge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdGV4YW1wbGU6ICdOZXcgUm9sZScsXG5cdFx0fSxcblx0XHRjb2xvcjoge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiB0cnVlLFxuXHRcdFx0ZXhhbXBsZTogJyMwMDAwMDAnLFxuXHRcdH0sXG5cdFx0aWNvblVybDoge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiB0cnVlLFxuXHRcdH0sXG5cdFx0ZGVzY3JpcHRpb246IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0fSxcblx0XHRpc01vZGVyYXRvcjoge1xuXHRcdFx0dHlwZTogJ2Jvb2xlYW4nLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRleGFtcGxlOiBmYWxzZSxcblx0XHR9LFxuXHRcdGlzQWRtaW5pc3RyYXRvcjoge1xuXHRcdFx0dHlwZTogJ2Jvb2xlYW4nLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRleGFtcGxlOiBmYWxzZSxcblx0XHR9LFxuXHRcdGRpc3BsYXlPcmRlcjoge1xuXHRcdFx0dHlwZTogJ2ludGVnZXInLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRleGFtcGxlOiAwLFxuXHRcdH0sXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFja2VkUm9sZVNjaGVtYSA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdGFsbE9mOiBbXG5cdFx0e1xuXHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRyZWY6ICdSb2xlTGl0ZScsXG5cdFx0fSxcblx0XHR7XG5cdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdHByb3BlcnRpZXM6IHtcblx0XHRcdFx0Y3JlYXRlZEF0OiB7XG5cdFx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdFx0Zm9ybWF0OiAnZGF0ZS10aW1lJyxcblx0XHRcdFx0fSxcblx0XHRcdFx0dXBkYXRlZEF0OiB7XG5cdFx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdFx0Zm9ybWF0OiAnZGF0ZS10aW1lJyxcblx0XHRcdFx0fSxcblx0XHRcdFx0dGFyZ2V0OiB7XG5cdFx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdFx0ZW51bTogWydtYW51YWwnLCAnY29uZGl0aW9uYWwnXSxcblx0XHRcdFx0fSxcblx0XHRcdFx0Y29uZEZvcm11bGE6IHtcblx0XHRcdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdFx0XHRyZWY6ICdSb2xlQ29uZEZvcm11bGFWYWx1ZScsXG5cdFx0XHRcdH0sXG5cdFx0XHRcdGlzUHVibGljOiB7XG5cdFx0XHRcdFx0dHlwZTogJ2Jvb2xlYW4nLFxuXHRcdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0XHRcdGV4YW1wbGU6IGZhbHNlLFxuXHRcdFx0XHR9LFxuXHRcdFx0XHRpc0V4cGxvcmFibGU6IHtcblx0XHRcdFx0XHR0eXBlOiAnYm9vbGVhbicsXG5cdFx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdFx0ZXhhbXBsZTogZmFsc2UsXG5cdFx0XHRcdH0sXG5cdFx0XHRcdGFzQmFkZ2U6IHtcblx0XHRcdFx0XHR0eXBlOiAnYm9vbGVhbicsXG5cdFx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdFx0ZXhhbXBsZTogZmFsc2UsXG5cdFx0XHRcdH0sXG5cdFx0XHRcdHByZXNlcnZlQXNzaWdubWVudE9uTW92ZUFjY291bnQ6IHtcblx0XHRcdFx0XHR0eXBlOiAnYm9vbGVhbicsXG5cdFx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdFx0ZXhhbXBsZTogZmFsc2UsXG5cdFx0XHRcdH0sXG5cdFx0XHRcdGNhbkVkaXRNZW1iZXJzQnlNb2RlcmF0b3I6IHtcblx0XHRcdFx0XHR0eXBlOiAnYm9vbGVhbicsXG5cdFx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdFx0ZXhhbXBsZTogZmFsc2UsXG5cdFx0XHRcdH0sXG5cdFx0XHRcdHBvbGljaWVzOiB7XG5cdFx0XHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdFx0YWRkaXRpb25hbFByb3BlcnRpZXM6IHtcblx0XHRcdFx0XHRcdGFueU9mOiBbe1xuXHRcdFx0XHRcdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdFx0XHRcdFx0cHJvcGVydGllczoge1xuXHRcdFx0XHRcdFx0XHRcdHZhbHVlOiB7XG5cdFx0XHRcdFx0XHRcdFx0XHRvbmVPZjogW1xuXHRcdFx0XHRcdFx0XHRcdFx0XHR7XG5cdFx0XHRcdFx0XHRcdFx0XHRcdFx0dHlwZTogJ2ludGVnZXInLFxuXHRcdFx0XHRcdFx0XHRcdFx0XHR9LFxuXHRcdFx0XHRcdFx0XHRcdFx0XHR7XG5cdFx0XHRcdFx0XHRcdFx0XHRcdFx0dHlwZTogJ2Jvb2xlYW4nLFxuXHRcdFx0XHRcdFx0XHRcdFx0XHR9LFxuXHRcdFx0XHRcdFx0XHRcdFx0XSxcblx0XHRcdFx0XHRcdFx0XHR9LFxuXHRcdFx0XHRcdFx0XHRcdHByaW9yaXR5OiB7XG5cdFx0XHRcdFx0XHRcdFx0XHR0eXBlOiAnaW50ZWdlcicsXG5cdFx0XHRcdFx0XHRcdFx0fSxcblx0XHRcdFx0XHRcdFx0XHR1c2VEZWZhdWx0OiB7XG5cdFx0XHRcdFx0XHRcdFx0XHR0eXBlOiAnYm9vbGVhbicsXG5cdFx0XHRcdFx0XHRcdFx0fSxcblx0XHRcdFx0XHRcdFx0fSxcblx0XHRcdFx0XHRcdH1dLFxuXHRcdFx0XHRcdH0sXG5cdFx0XHRcdH0sXG5cdFx0XHRcdHVzZXJzQ291bnQ6IHtcblx0XHRcdFx0XHR0eXBlOiAnaW50ZWdlcicsXG5cdFx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdH0sXG5cdFx0XHR9LFxuXHRcdH0sXG5cdF0sXG59IGFzIGNvbnN0O1xuIl0sIm5hbWVzIjpbInBhY2tlZFJvbGVDb25kRm9ybXVsYUxvZ2ljc1NjaGVtYSIsInR5cGUiLCJwcm9wZXJ0aWVzIiwiaWQiLCJvcHRpb25hbCIsIm51bGxhYmxlIiwiZW51bSIsInZhbHVlcyIsIml0ZW1zIiwicmVmIiwicGFja2VkUm9sZUNvbmRGb3JtdWxhVmFsdWVOb3QiLCJ2YWx1ZSIsInBhY2tlZFJvbGVDb25kRm9ybXVsYVZhbHVlSXNMb2NhbE9yUmVtb3RlU2NoZW1hIiwicGFja2VkUm9sZUNvbmRGb3JtdWxhVmFsdWVVc2VyU2V0dGluZ0Jvb2xlYW5TY2hlbWEiLCJwYWNrZWRSb2xlQ29uZEZvcm11bGFWYWx1ZUFzc2lnbmVkUm9sZVNjaGVtYSIsInJvbGVJZCIsImZvcm1hdCIsImV4YW1wbGUiLCJwYWNrZWRSb2xlQ29uZEZvcm11bGFWYWx1ZUNyZWF0ZWRTY2hlbWEiLCJzZWMiLCJwYWNrZWRSb2xlQ29uZEZvcm11bGFGb2xsb3dlcnNPckZvbGxvd2luZ09yTm90ZXNTY2hlbWEiLCJwYWNrZWRSb2xlQ29uZEZvcm11bGFWYWx1ZVNjaGVtYSIsIm9uZU9mIiwicGFja2VkUm9sZVBvbGljaWVzU2NoZW1hIiwiZ3RsQXZhaWxhYmxlIiwibHRsQXZhaWxhYmxlIiwiY2FuUHVibGljTm90ZSIsIm1lbnRpb25MaW1pdCIsImNhbkludml0ZSIsImludml0ZUxpbWl0IiwiaW52aXRlTGltaXRDeWNsZSIsImludml0ZUV4cGlyYXRpb25UaW1lIiwiY2FuTWFuYWdlQ3VzdG9tRW1vamlzIiwiY2FuTWFuYWdlQXZhdGFyRGVjb3JhdGlvbnMiLCJjYW5TZWFyY2hOb3RlcyIsImNhblNlYXJjaFVzZXJzIiwiY2FuVXNlVHJhbnNsYXRvciIsImNhbkhpZGVBZHMiLCJkcml2ZUNhcGFjaXR5TWIiLCJtYXhGaWxlU2l6ZU1iIiwidXBsb2FkYWJsZUZpbGVUeXBlcyIsImFsd2F5c01hcmtOc2Z3IiwiY2FuVXBkYXRlQmlvTWVkaWEiLCJwaW5MaW1pdCIsImFudGVubmFMaW1pdCIsIndvcmRNdXRlTGltaXQiLCJ3ZWJob29rTGltaXQiLCJjbGlwTGltaXQiLCJub3RlRWFjaENsaXBzTGltaXQiLCJ1c2VyTGlzdExpbWl0IiwidXNlckVhY2hVc2VyTGlzdHNMaW1pdCIsInJhdGVMaW1pdEZhY3RvciIsImF2YXRhckRlY29yYXRpb25MaW1pdCIsImNhbkltcG9ydEFudGVubmFzIiwiY2FuSW1wb3J0QmxvY2tpbmciLCJjYW5JbXBvcnRGb2xsb3dpbmciLCJjYW5JbXBvcnRNdXRpbmciLCJjYW5JbXBvcnRVc2VyTGlzdHMiLCJjaGF0QXZhaWxhYmlsaXR5Iiwibm90ZURyYWZ0TGltaXQiLCJzY2hlZHVsZWROb3RlTGltaXQiLCJ3YXRlcm1hcmtBdmFpbGFibGUiLCJwYWNrZWRSb2xlTGl0ZVNjaGVtYSIsIm5hbWUiLCJjb2xvciIsImljb25VcmwiLCJkZXNjcmlwdGlvbiIsImlzTW9kZXJhdG9yIiwiaXNBZG1pbmlzdHJhdG9yIiwiZGlzcGxheU9yZGVyIiwicGFja2VkUm9sZVNjaGVtYSIsImFsbE9mIiwiY3JlYXRlZEF0IiwidXBkYXRlZEF0IiwidGFyZ2V0IiwiY29uZEZvcm11bGEiLCJpc1B1YmxpYyIsImlzRXhwbG9yYWJsZSIsImFzQmFkZ2UiLCJwcmVzZXJ2ZUFzc2lnbm1lbnRPbk1vdmVBY2NvdW50IiwiY2FuRWRpdE1lbWJlcnNCeU1vZGVyYXRvciIsInBvbGljaWVzIiwiYWRkaXRpb25hbFByb3BlcnRpZXMiLCJhbnlPZiIsInByaW9yaXR5IiwidXNlRGVmYXVsdCIsInVzZXJzQ291bnQiXSwibWFwcGluZ3MiOiJBQUFBOzs7Q0FHQyxHQUVELE9BQU8sTUFBTUEsb0NBQW9DO0lBQ2hEQyxNQUFNO0lBQ05DLFlBQVk7UUFDWEMsSUFBSTtZQUNIRixNQUFNO1lBQVVHLFVBQVU7UUFDM0I7UUFDQUgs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