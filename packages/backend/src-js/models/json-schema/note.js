/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ export const packedNoteSchema = {
    type: 'object',
    properties: {
        id: {
            type: 'string',
            optional: false,
            nullable: false,
            format: 'id',
            example: 'xxxxxxxxxx'
        },
        createdAt: {
            type: 'string',
            optional: false,
            nullable: false,
            format: 'date-time'
        },
        deletedAt: {
            type: 'string',
            optional: true,
            nullable: true,
            format: 'date-time'
        },
        text: {
            type: 'string',
            optional: false,
            nullable: true
        },
        cw: {
            type: 'string',
            optional: true,
            nullable: true
        },
        userId: {
            type: 'string',
            optional: false,
            nullable: false,
            format: 'id'
        },
        user: {
            type: 'object',
            ref: 'UserLite',
            optional: false,
            nullable: false
        },
        replyId: {
            type: 'string',
            optional: true,
            nullable: true,
            format: 'id',
            example: 'xxxxxxxxxx'
        },
        renoteId: {
            type: 'string',
            optional: true,
            nullable: true,
            format: 'id',
            example: 'xxxxxxxxxx'
        },
        reply: {
            type: 'object',
            optional: true,
            nullable: true,
            ref: 'Note'
        },
        renote: {
            type: 'object',
            optional: true,
            nullable: true,
            ref: 'Note'
        },
        isHidden: {
            type: 'boolean',
            optional: true,
            nullable: false
        },
        visibility: {
            type: 'string',
            optional: false,
            nullable: false,
            enum: [
                'public',
                'home',
                'followers',
                'specified'
            ]
        },
        mentions: {
            type: 'array',
            optional: true,
            nullable: false,
            items: {
                type: 'string',
                optional: false,
                nullable: false,
                format: 'id'
            }
        },
        visibleUserIds: {
            type: 'array',
            optional: true,
            nullable: false,
            items: {
                type: 'string',
                optional: false,
                nullable: false,
                format: 'id'
            }
        },
        fileIds: {
            type: 'array',
            optional: true,
            nullable: false,
            items: {
                type: 'string',
                optional: false,
                nullable: false,
                format: 'id'
            }
        },
        files: {
            type: 'array',
            optional: true,
            nullable: false,
            items: {
                type: 'object',
                optional: false,
                nullable: false,
                ref: 'DriveFile'
            }
        },
        tags: {
            type: 'array',
            optional: true,
            nullable: false,
            items: {
                type: 'string',
                optional: false,
                nullable: false
            }
        },
        poll: {
            type: 'object',
            optional: true,
            nullable: true,
            properties: {
                expiresAt: {
                    type: 'string',
                    optional: true,
                    nullable: true,
                    format: 'date-time'
                },
                multiple: {
                    type: 'boolean',
                    optional: false,
                    nullable: false
                },
                choices: {
                    type: 'array',
                    optional: false,
                    nullable: false,
                    items: {
                        type: 'object',
                        optional: false,
                        nullable: false,
                        properties: {
                            isVoted: {
                                type: 'boolean',
                                optional: false,
                                nullable: false
                            },
                            text: {
                                type: 'string',
                                optional: false,
                                nullable: false
                            },
                            votes: {
                                type: 'number',
                                optional: false,
                                nullable: false
                            }
                        }
                    }
                }
            }
        },
        emojis: {
            type: 'object',
            optional: true,
            nullable: false,
            additionalProperties: {
                anyOf: [
                    {
                        type: 'string'
                    }
                ]
            }
        },
        channelId: {
            type: 'string',
            optional: true,
            nullable: true,
            format: 'id',
            example: 'xxxxxxxxxx'
        },
        channel: {
            type: 'object',
            optional: true,
            nullable: true,
            properties: {
                id: {
                    type: 'string',
                    optional: false,
                    nullable: false
                },
                name: {
                    type: 'string',
                    optional: false,
                    nullable: false
                },
                color: {
                    type: 'string',
                    optional: false,
                    nullable: false
                },
                isSensitive: {
                    type: 'boolean',
                    optional: false,
                    nullable: false
                },
                allowRenoteToExternal: {
                    type: 'boolean',
                    optional: false,
                    nullable: false
                },
                userId: {
                    type: 'string',
                    optional: false,
                    nullable: true
                }
            }
        },
        localOnly: {
            type: 'boolean',
            optional: true,
            nullable: false
        },
        reactionAcceptance: {
            type: 'string',
            optional: false,
            nullable: true,
            enum: [
                'likeOnly',
                'likeOnlyForRemote',
                'nonSensitiveOnly',
                'nonSensitiveOnlyForLocalLikeOnlyForRemote',
                null
            ]
        },
        reactionEmojis: {
            type: 'object',
            optional: false,
            nullable: false,
            additionalProperties: {
                anyOf: [
                    {
                        type: 'string'
                    }
                ]
            }
        },
        reactions: {
            type: 'object',
            optional: false,
            nullable: false,
            additionalProperties: {
                anyOf: [
                    {
                        type: 'number'
                    }
                ]
            }
        },
        reactionCount: {
            type: 'number',
            optional: false,
            nullable: false
        },
        renoteCount: {
            type: 'number',
            optional: false,
            nullable: false
        },
        repliesCount: {
            type: 'number',
            optional: false,
            nullable: false
        },
        uri: {
            type: 'string',
            optional: true,
            nullable: false
        },
        url: {
            type: 'string',
            optional: true,
            nullable: false
        },
        reactionAndUserPairCache: {
            type: 'array',
            optional: true,
            nullable: false,
            items: {
                type: 'string',
                optional: false,
                nullable: false
            }
        },
        clippedCount: {
            type: 'number',
            optional: true,
            nullable: false
        },
        hasPoll: {
            type: 'boolean',
            optional: true,
            nullable: false
        },
        myReaction: {
            type: 'string',
            optional: true,
            nullable: true
        }
    }
};

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9tb2RlbHMvanNvbi1zY2hlbWEvbm90ZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuZXhwb3J0IGNvbnN0IHBhY2tlZE5vdGVTY2hlbWEgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0aWQ6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRmb3JtYXQ6ICdpZCcsXG5cdFx0XHRleGFtcGxlOiAneHh4eHh4eHh4eCcsXG5cdFx0fSxcblx0XHRjcmVhdGVkQXQ6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRmb3JtYXQ6ICdkYXRlLXRpbWUnLFxuXHRcdH0sXG5cdFx0ZGVsZXRlZEF0OiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdG9wdGlvbmFsOiB0cnVlLCBudWxsYWJsZTogdHJ1ZSxcblx0XHRcdGZvcm1hdDogJ2RhdGUtdGltZScsXG5cdFx0fSxcblx0XHR0ZXh0OiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IHRydWUsXG5cdFx0fSxcblx0XHRjdzoge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRvcHRpb25hbDogdHJ1ZSwgbnVsbGFibGU6IHRydWUsXG5cdFx0fSxcblx0XHR1c2VySWQ6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRmb3JtYXQ6ICdpZCcsXG5cdFx0fSxcblx0XHR1c2VyOiB7XG5cdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdHJlZjogJ1VzZXJMaXRlJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdH0sXG5cdFx0cmVwbHlJZDoge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRvcHRpb25hbDogdHJ1ZSwgbnVsbGFibGU6IHRydWUsXG5cdFx0XHRmb3JtYXQ6ICdpZCcsXG5cdFx0XHRleGFtcGxlOiAneHh4eHh4eHh4eCcsXG5cdFx0fSxcblx0XHRyZW5vdGVJZDoge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRvcHRpb25hbDogdHJ1ZSwgbnVsbGFibGU6IHRydWUsXG5cdFx0XHRmb3JtYXQ6ICdpZCcsXG5cdFx0XHRleGFtcGxlOiAneHh4eHh4eHh4eCcsXG5cdFx0fSxcblx0XHRyZXBseToge1xuXHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRvcHRpb25hbDogdHJ1ZSwgbnVsbGFibGU6IHRydWUsXG5cdFx0XHRyZWY6ICdOb3RlJyxcblx0XHR9LFxuXHRcdHJlbm90ZToge1xuXHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRvcHRpb25hbDogdHJ1ZSwgbnVsbGFibGU6IHRydWUsXG5cdFx0XHRyZWY6ICdOb3RlJyxcblx0XHR9LFxuXHRcdGlzSGlkZGVuOiB7XG5cdFx0XHR0eXBlOiAnYm9vbGVhbicsXG5cdFx0XHRvcHRpb25hbDogdHJ1ZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdH0sXG5cdFx0dmlzaWJpbGl0eToge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdGVudW06IFsncHVibGljJywgJ2hvbWUnLCAnZm9sbG93ZXJzJywgJ3NwZWNpZmllZCddLFxuXHRcdH0sXG5cdFx0bWVudGlvbnM6IHtcblx0XHRcdHR5cGU6ICdhcnJheScsXG5cdFx0XHRvcHRpb25hbDogdHJ1ZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0aXRlbXM6IHtcblx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0XHRmb3JtYXQ6ICdpZCcsXG5cdFx0XHR9LFxuXHRcdH0sXG5cdFx0dmlzaWJsZVVzZXJJZHM6IHtcblx0XHRcdHR5cGU6ICdhcnJheScsXG5cdFx0XHRvcHRpb25hbDogdHJ1ZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0aXRlbXM6IHtcblx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0XHRmb3JtYXQ6ICdpZCcsXG5cdFx0XHR9LFxuXHRcdH0sXG5cdFx0ZmlsZUlkczoge1xuXHRcdFx0dHlwZTogJ2FycmF5Jyxcblx0XHRcdG9wdGlvbmFsOiB0cnVlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRpdGVtczoge1xuXHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdGZvcm1hdDogJ2lkJyxcblx0XHRcdH0sXG5cdFx0fSxcblx0XHRmaWxlczoge1xuXHRcdFx0dHlwZTogJ2FycmF5Jyxcblx0XHRcdG9wdGlvbmFsOiB0cnVlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRpdGVtczoge1xuXHRcdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdHJlZjogJ0RyaXZlRmlsZScsXG5cdFx0XHR9LFxuXHRcdH0sXG5cdFx0dGFnczoge1xuXHRcdFx0dHlwZTogJ2FycmF5Jyxcblx0XHRcdG9wdGlvbmFsOiB0cnVlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRpdGVtczoge1xuXHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHR9LFxuXHRcdH0sXG5cdFx0cG9sbDoge1xuXHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRvcHRpb25hbDogdHJ1ZSwgbnVsbGFibGU6IHRydWUsXG5cdFx0XHRwcm9wZXJ0aWVzOiB7XG5cdFx0XHRcdGV4cGlyZXNBdDoge1xuXHRcdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRcdG9wdGlvbmFsOiB0cnVlLCBudWxsYWJsZTogdHJ1ZSxcblx0XHRcdFx0XHRmb3JtYXQ6ICdkYXRlLXRpbWUnLFxuXHRcdFx0XHR9LFxuXHRcdFx0XHRtdWx0aXBsZToge1xuXHRcdFx0XHRcdHR5cGU6ICdib29sZWFuJyxcblx0XHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdFx0fSxcblx0XHRcdFx0Y2hvaWNlczoge1xuXHRcdFx0XHRcdHR5cGU6ICdhcnJheScsXG5cdFx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdFx0aXRlbXM6IHtcblx0XHRcdFx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdFx0XHRwcm9wZXJ0aWVzOiB7XG5cdFx0XHRcdFx0XHRcdGlzVm90ZWQ6IHtcblx0XHRcdFx0XHRcdFx0XHR0eXBlOiAnYm9vbGVhbicsXG5cdFx0XHRcdFx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdFx0XHRcdH0sXG5cdFx0XHRcdFx0XHRcdHRleHQ6IHtcblx0XHRcdFx0XHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0XHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdFx0XHRcdFx0fSxcblx0XHRcdFx0XHRcdFx0dm90ZXM6IHtcblx0XHRcdFx0XHRcdFx0XHR0eXBlOiAnbnVtYmVyJyxcblx0XHRcdFx0XHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdFx0XHRcdFx0fSxcblx0XHRcdFx0XHRcdH0sXG5cdFx0XHRcdFx0fSxcblx0XHRcdFx0fSxcblx0XHRcdH0sXG5cdFx0fSxcblx0XHRlbW9qaXM6IHtcblx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0b3B0aW9uYWw6IHRydWUsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdGFkZGl0aW9uYWxQcm9wZXJ0aWVzOiB7XG5cdFx0XHRcdGFueU9mOiBbe1xuXHRcdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHR9XSxcblx0XHRcdH0sXG5cdFx0fSxcblx0XHRjaGFubmVsSWQ6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0b3B0aW9uYWw6IHRydWUsIG51bGxhYmxlOiB0cnVlLFxuXHRcdFx0Zm9ybWF0OiAnaWQnLFxuXHRcdFx0ZXhhbXBsZTogJ3h4eHh4eHh4eHgnLFxuXHRcdH0sXG5cdFx0Y2hhbm5lbDoge1xuXHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRvcHRpb25hbDogdHJ1ZSwgbnVsbGFibGU6IHRydWUsXG5cdFx0XHRwcm9wZXJ0aWVzOiB7XG5cdFx0XHRcdGlkOiB7XG5cdFx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdH0sXG5cdFx0XHRcdG5hbWU6IHtcblx0XHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdFx0fSxcblx0XHRcdFx0Y29sb3I6IHtcblx0XHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdFx0fSxcblx0XHRcdFx0aXNTZW5zaXRpdmU6IHtcblx0XHRcdFx0XHR0eXBlOiAnYm9vbGVhbicsXG5cdFx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdH0sXG5cdFx0XHRcdGFsbG93UmVub3RlVG9FeHRlcm5hbDoge1xuXHRcdFx0XHRcdHR5cGU6ICdib29sZWFuJyxcblx0XHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdFx0fSxcblx0XHRcdFx0dXNlcklkOiB7XG5cdFx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogdHJ1ZSxcblx0XHRcdFx0fSxcblx0XHRcdH0sXG5cdFx0fSxcblx0XHRsb2NhbE9ubHk6IHtcblx0XHRcdHR5cGU6ICdib29sZWFuJyxcblx0XHRcdG9wdGlvbmFsOiB0cnVlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0fSxcblx0XHRyZWFjdGlvbkFjY2VwdGFuY2U6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogdHJ1ZSxcblx0XHRcdGVudW06IFsnbGlrZU9ubHknLCAnbGlrZU9ubHlGb3JSZW1vdGUnLCAnbm9uU2Vuc2l0aXZlT25seScsICdub25TZW5zaXRpdmVPbmx5Rm9yTG9jYWxMaWtlT25seUZvclJlbW90ZScsIG51bGxdLFxuXHRcdH0sXG5cdFx0cmVhY3Rpb25FbW9qaXM6IHtcblx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRhZGRpdGlvbmFsUHJvcGVydGllczoge1xuXHRcdFx0XHRhbnlPZjogW3tcblx0XHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0fV0sXG5cdFx0XHR9LFxuXHRcdH0sXG5cdFx0cmVhY3Rpb25zOiB7XG5cdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0YWRkaXRpb25hbFByb3BlcnRpZXM6IHtcblx0XHRcdFx0YW55T2Y6IFt7XG5cdFx0XHRcdFx0dHlwZTogJ251bWJlcicsXG5cdFx0XHRcdH1dLFxuXHRcdFx0fSxcblx0XHR9LFxuXHRcdHJlYWN0aW9uQ291bnQ6IHtcblx0XHRcdHR5cGU6ICdudW1iZXInLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0fSxcblx0XHRyZW5vdGVDb3VudDoge1xuXHRcdFx0dHlwZTogJ251bWJlcicsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHR9LFxuXHRcdHJlcGxpZXNDb3VudDoge1xuXHRcdFx0dHlwZTogJ251bWJlcicsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHR9LFxuXHRcdHVyaToge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRvcHRpb25hbDogdHJ1ZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdH0sXG5cdFx0dXJsOiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdG9wdGlvbmFsOiB0cnVlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0fSxcblx0XHRyZWFjdGlvbkFuZFVzZXJQYWlyQ2FjaGU6IHtcblx0XHRcdHR5cGU6ICdhcnJheScsXG5cdFx0XHRvcHRpb25hbDogdHJ1ZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0aXRlbXM6IHtcblx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0fSxcblx0XHR9LFxuXHRcdGNsaXBwZWRDb3VudDoge1xuXHRcdFx0dHlwZTogJ251bWJlcicsXG5cdFx0XHRvcHRpb25hbDogdHJ1ZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdH0sXG5cdFx0aGFzUG9sbDoge1xuXHRcdFx0dHlwZTogJ2Jvb2xlYW4nLFxuXHRcdFx0b3B0aW9uYWw6IHRydWUsIG51bGxhYmxlOiBmYWxzZSxcblx0XHR9LFxuXG5cdFx0bXlSZWFjdGlvbjoge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRvcHRpb25hbDogdHJ1ZSwgbnVsbGFibGU6IHRydWUsXG5cdFx0fSxcblx0fSxcbn0gYXMgY29uc3Q7XG4iXSwibmFtZXMiOlsicGFja2VkTm90ZVNjaGVtYSIsInR5cGUiLCJwcm9wZXJ0aWVzIiwiaWQiLCJvcHRpb25hbCIsIm51bGxhYmxlIiwiZm9ybWF0IiwiZXhhbXBsZSIsImNyZWF0ZWRBdCIsImRlbGV0ZWRBdCIsInRleHQiLCJjdyIsInVzZXJJZCIsInVzZXIiLCJyZWYiLCJyZXBseUlkIiwicmVub3RlSWQiLCJyZXBseSIsInJlbm90ZSIsImlzSGlkZGVuIiwidmlzaWJpbGl0eSIsImVudW0iLCJtZW50aW9ucyIsIml0ZW1zIiwidmlzaWJsZVVzZXJJZHMiLCJmaWxlSWRzIiwiZmlsZXMiLCJ0YWdzIiwicG9sbCIsImV4cGlyZXNBdCIsIm11bHRpcGxlIiwiY2hvaWNlcyIsImlzVm90ZWQiLCJ2b3RlcyIsImVtb2ppcyIsImFkZGl0aW9uYWxQcm9wZXJ0aWVzIiwiYW55T2YiLCJjaGFubmVsSWQiLCJjaGFubmVsIiwibmFtZSIsImNvbG9yIiwiaXNTZW5zaXRpdmUiLCJhbGxvd1Jlbm90ZVRvRXh0ZXJuYWwiLCJsb2NhbE9ubHkiLCJyZWFjdGlvbkFjY2VwdGFuY2UiLCJyZWFjdGlvbkVtb2ppcyIsInJlYWN0aW9ucyIsInJlYWN0aW9uQ291bnQiLCJyZW5vdGVDb3VudCIsInJlcGxpZXNDb3VudCIsInVyaSIsInVybCIsInJlYWN0aW9uQW5kVXNlclBhaXJDYWNoZSIsImNsaXBwZWRDb3VudCIsImhhc1BvbGwiLCJteVJlYWN0aW9uIl0sIm1hcHBpbmdzIjoiQUFBQTs7O0NBR0MsR0FFRCxPQUFPLE1BQU1BLG1CQUFtQjtJQUMvQkMsTUFBTTtJQUNOQyxZQUFZO1FBQ1hDLElBQUk7WUFDSEYsTUFBTTtZQUNORyxVQUFVO1lBQU9DLFVBQVU7WUFDM0JDLFFBQVE7WUFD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