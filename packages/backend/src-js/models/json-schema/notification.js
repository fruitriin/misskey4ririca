/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ import { notificationTypes, userExportableEntities } from "../../types.js";
const baseSchema = {
    type: 'object',
    properties: {
        id: {
            type: 'string',
            optional: false,
            nullable: false,
            format: 'id'
        },
        createdAt: {
            type: 'string',
            optional: false,
            nullable: false,
            format: 'date-time'
        },
        type: {
            type: 'string',
            optional: false,
            nullable: false,
            enum: [
                ...notificationTypes,
                'reaction:grouped',
                'renote:grouped'
            ]
        }
    }
};
export const packedNotificationSchema = {
    type: 'object',
    oneOf: [
        {
            type: 'object',
            properties: {
                ...baseSchema.properties,
                type: {
                    type: 'string',
                    optional: false,
                    nullable: false,
                    enum: [
                        'note'
                    ]
                },
                user: {
                    type: 'object',
                    ref: 'UserLite',
                    optional: false,
                    nullable: false
                },
                userId: {
                    type: 'string',
                    optional: false,
                    nullable: false,
                    format: 'id'
                },
                note: {
                    type: 'object',
                    ref: 'Note',
                    optional: false,
                    nullable: false
                }
            }
        },
        {
            type: 'object',
            properties: {
                ...baseSchema.properties,
                type: {
                    type: 'string',
                    optional: false,
                    nullable: false,
                    enum: [
                        'mention'
                    ]
                },
                user: {
                    type: 'object',
                    ref: 'UserLite',
                    optional: false,
                    nullable: false
                },
                userId: {
                    type: 'string',
                    optional: false,
                    nullable: false,
                    format: 'id'
                },
                note: {
                    type: 'object',
                    ref: 'Note',
                    optional: false,
                    nullable: false
                }
            }
        },
        {
            type: 'object',
            properties: {
                ...baseSchema.properties,
                type: {
                    type: 'string',
                    optional: false,
                    nullable: false,
                    enum: [
                        'reply'
                    ]
                },
                user: {
                    type: 'object',
                    ref: 'UserLite',
                    optional: false,
                    nullable: false
                },
                userId: {
                    type: 'string',
                    optional: false,
                    nullable: false,
                    format: 'id'
                },
                note: {
                    type: 'object',
                    ref: 'Note',
                    optional: false,
                    nullable: false
                }
            }
        },
        {
            type: 'object',
            properties: {
                ...baseSchema.properties,
                type: {
                    type: 'string',
                    optional: false,
                    nullable: false,
                    enum: [
                        'renote'
                    ]
                },
                user: {
                    type: 'object',
                    ref: 'UserLite',
                    optional: false,
                    nullable: false
                },
                userId: {
                    type: 'string',
                    optional: false,
                    nullable: false,
                    format: 'id'
                },
                note: {
                    type: 'object',
                    ref: 'Note',
                    optional: false,
                    nullable: false
                }
            }
        },
        {
            type: 'object',
            properties: {
                ...baseSchema.properties,
                type: {
                    type: 'string',
                    optional: false,
                    nullable: false,
                    enum: [
                        'quote'
                    ]
                },
                user: {
                    type: 'object',
                    ref: 'UserLite',
                    optional: false,
                    nullable: false
                },
                userId: {
                    type: 'string',
                    optional: false,
                    nullable: false,
                    format: 'id'
                },
                note: {
                    type: 'object',
                    ref: 'Note',
                    optional: false,
                    nullable: false
                }
            }
        },
        {
            type: 'object',
            properties: {
                ...baseSchema.properties,
                type: {
                    type: 'string',
                    optional: false,
                    nullable: false,
                    enum: [
                        'reaction'
                    ]
                },
                user: {
                    type: 'object',
                    ref: 'UserLite',
                    optional: false,
                    nullable: false
                },
                userId: {
                    type: 'string',
                    optional: false,
                    nullable: false,
                    format: 'id'
                },
                note: {
                    type: 'object',
                    ref: 'Note',
                    optional: false,
                    nullable: false
                },
                reaction: {
                    type: 'string',
                    optional: false,
                    nullable: false
                }
            }
        },
        {
            type: 'object',
            properties: {
                ...baseSchema.properties,
                type: {
                    type: 'string',
                    optional: false,
                    nullable: false,
                    enum: [
                        'pollEnded'
                    ]
                },
                user: {
                    type: 'object',
                    ref: 'UserLite',
                    optional: false,
                    nullable: false
                },
                userId: {
                    type: 'string',
                    optional: false,
                    nullable: false,
                    format: 'id'
                },
                note: {
                    type: 'object',
                    ref: 'Note',
                    optional: false,
                    nullable: false
                }
            }
        },
        {
            type: 'object',
            properties: {
                ...baseSchema.properties,
                type: {
                    type: 'string',
                    optional: false,
                    nullable: false,
                    enum: [
                        'scheduledNotePosted'
                    ]
                },
                note: {
                    type: 'object',
                    ref: 'Note',
                    optional: false,
                    nullable: false
                }
            }
        },
        {
            type: 'object',
            properties: {
                ...baseSchema.properties,
                type: {
                    type: 'string',
                    optional: false,
                    nullable: false,
                    enum: [
                        'scheduledNotePostFailed'
                    ]
                },
                noteDraft: {
                    type: 'object',
                    ref: 'NoteDraft',
                    optional: false,
                    nullable: false
                }
            }
        },
        {
            type: 'object',
            properties: {
                ...baseSchema.properties,
                type: {
                    type: 'string',
                    optional: false,
                    nullable: false,
                    enum: [
                        'follow'
                    ]
                },
                user: {
                    type: 'object',
                    ref: 'UserLite',
                    optional: false,
                    nullable: false
                },
                userId: {
                    type: 'string',
                    optional: false,
                    nullable: false,
                    format: 'id'
                }
            }
        },
        {
            type: 'object',
            properties: {
                ...baseSchema.properties,
                type: {
                    type: 'string',
                    optional: false,
                    nullable: false,
                    enum: [
                        'receiveFollowRequest'
                    ]
                },
                user: {
                    type: 'object',
                    ref: 'UserLite',
                    optional: false,
                    nullable: false
                },
                userId: {
                    type: 'string',
                    optional: false,
                    nullable: false,
                    format: 'id'
                }
            }
        },
        {
            type: 'object',
            properties: {
                ...baseSchema.properties,
                type: {
                    type: 'string',
                    optional: false,
                    nullable: false,
                    enum: [
                        'followRequestAccepted'
                    ]
                },
                user: {
                    type: 'object',
                    ref: 'UserLite',
                    optional: false,
                    nullable: false
                },
                userId: {
                    type: 'string',
                    optional: false,
                    nullable: false,
                    format: 'id'
                },
                message: {
                    type: 'string',
                    optional: false,
                    nullable: true
                }
            }
        },
        {
            type: 'object',
            properties: {
                ...baseSchema.properties,
                type: {
                    type: 'string',
                    optional: false,
                    nullable: false,
                    enum: [
                        'roleAssigned'
                    ]
                },
                role: {
                    type: 'object',
                    ref: 'Role',
                    optional: false,
                    nullable: false
                }
            }
        },
        {
            type: 'object',
            properties: {
                ...baseSchema.properties,
                type: {
                    type: 'string',
                    optional: false,
                    nullable: false,
                    enum: [
                        'chatRoomInvitationReceived'
                    ]
                },
                invitation: {
                    type: 'object',
                    ref: 'ChatRoomInvitation',
                    optional: false,
                    nullable: false
                }
            }
        },
        {
            type: 'object',
            properties: {
                ...baseSchema.properties,
                type: {
                    type: 'string',
                    optional: false,
                    nullable: false,
                    enum: [
                        'achievementEarned'
                    ]
                },
                achievement: {
                    ref: 'AchievementName'
                }
            }
        },
        {
            type: 'object',
            properties: {
                ...baseSchema.properties,
                type: {
                    type: 'string',
                    optional: false,
                    nullable: false,
                    enum: [
                        'exportCompleted'
                    ]
                },
                exportedEntity: {
                    type: 'string',
                    optional: false,
                    nullable: false,
                    enum: userExportableEntities
                },
                fileId: {
                    type: 'string',
                    optional: false,
                    nullable: false,
                    format: 'id'
                }
            }
        },
        {
            type: 'object',
            properties: {
                ...baseSchema.properties,
                type: {
                    type: 'string',
                    optional: false,
                    nullable: false,
                    enum: [
                        'login'
                    ]
                }
            }
        },
        {
            type: 'object',
            properties: {
                ...baseSchema.properties,
                type: {
                    type: 'string',
                    optional: false,
                    nullable: false,
                    enum: [
                        'createToken'
                    ]
                }
            }
        },
        {
            type: 'object',
            properties: {
                ...baseSchema.properties,
                type: {
                    type: 'string',
                    optional: false,
                    nullable: false,
                    enum: [
                        'app'
                    ]
                },
                body: {
                    type: 'string',
                    optional: false,
                    nullable: false
                },
                header: {
                    type: 'string',
                    optional: false,
                    nullable: true
                },
                icon: {
                    type: 'string',
                    optional: false,
                    nullable: true
                }
            }
        },
        {
            type: 'object',
            properties: {
                ...baseSchema.properties,
                type: {
                    type: 'string',
                    optional: false,
                    nullable: false,
                    enum: [
                        'reaction:grouped'
                    ]
                },
                note: {
                    type: 'object',
                    ref: 'Note',
                    optional: false,
                    nullable: false
                },
                reactions: {
                    type: 'array',
                    optional: false,
                    nullable: false,
                    items: {
                        type: 'object',
                        properties: {
                            user: {
                                type: 'object',
                                ref: 'UserLite',
                                optional: false,
                                nullable: false
                            },
                            reaction: {
                                type: 'string',
                                optional: false,
                                nullable: false
                            }
                        },
                        required: [
                            'user',
                            'reaction'
                        ]
                    }
                }
            }
        },
        {
            type: 'object',
            properties: {
                ...baseSchema.properties,
                type: {
                    type: 'string',
                    optional: false,
                    nullable: false,
                    enum: [
                        'renote:grouped'
                    ]
                },
                note: {
                    type: 'object',
                    ref: 'Note',
                    optional: false,
                    nullable: false
                },
                users: {
                    type: 'array',
                    optional: false,
                    nullable: false,
                    items: {
                        type: 'object',
                        ref: 'UserLite',
                        optional: false,
                        nullable: false
                    }
                }
            }
        },
        {
            type: 'object',
            properties: {
                ...baseSchema.properties,
                type: {
                    type: 'string',
                    optional: false,
                    nullable: false,
                    enum: [
                        'test'
                    ]
                }
            }
        }
    ]
};

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9tb2RlbHMvanNvbi1zY2hlbWEvbm90aWZpY2F0aW9uLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBub3RpZmljYXRpb25UeXBlcywgdXNlckV4cG9ydGFibGVFbnRpdGllcyB9IGZyb20gJ0AvdHlwZXMuanMnO1xuXG5jb25zdCBiYXNlU2NoZW1hID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdGlkOiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0Zm9ybWF0OiAnaWQnLFxuXHRcdH0sXG5cdFx0Y3JlYXRlZEF0OiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0Zm9ybWF0OiAnZGF0ZS10aW1lJyxcblx0XHR9LFxuXHRcdHR5cGU6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRlbnVtOiBbLi4ubm90aWZpY2F0aW9uVHlwZXMsICdyZWFjdGlvbjpncm91cGVkJywgJ3Jlbm90ZTpncm91cGVkJ10sXG5cdFx0fSxcblx0fSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYWNrZWROb3RpZmljYXRpb25TY2hlbWEgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRvbmVPZjogW3tcblx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRwcm9wZXJ0aWVzOiB7XG5cdFx0XHQuLi5iYXNlU2NoZW1hLnByb3BlcnRpZXMsXG5cdFx0XHR0eXBlOiB7XG5cdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdFx0ZW51bTogWydub3RlJ10sXG5cdFx0XHR9LFxuXHRcdFx0dXNlcjoge1xuXHRcdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdFx0cmVmOiAnVXNlckxpdGUnLFxuXHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdH0sXG5cdFx0XHR1c2VySWQ6IHtcblx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0XHRmb3JtYXQ6ICdpZCcsXG5cdFx0XHR9LFxuXHRcdFx0bm90ZToge1xuXHRcdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdFx0cmVmOiAnTm90ZScsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0fSxcblx0XHR9LFxuXHR9LCB7XG5cdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0cHJvcGVydGllczoge1xuXHRcdFx0Li4uYmFzZVNjaGVtYS5wcm9wZXJ0aWVzLFxuXHRcdFx0dHlwZToge1xuXHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdGVudW06IFsnbWVudGlvbiddLFxuXHRcdFx0fSxcblx0XHRcdHVzZXI6IHtcblx0XHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRcdHJlZjogJ1VzZXJMaXRlJyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHR9LFxuXHRcdFx0dXNlcklkOiB7XG5cdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdFx0Zm9ybWF0OiAnaWQnLFxuXHRcdFx0fSxcblx0XHRcdG5vdGU6IHtcblx0XHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRcdHJlZjogJ05vdGUnLFxuXHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdH0sXG5cdFx0fSxcblx0fSwge1xuXHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdHByb3BlcnRpZXM6IHtcblx0XHRcdC4uLmJhc2VTY2hlbWEucHJvcGVydGllcyxcblx0XHRcdHR5cGU6IHtcblx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0XHRlbnVtOiBbJ3JlcGx5J10sXG5cdFx0XHR9LFxuXHRcdFx0dXNlcjoge1xuXHRcdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdFx0cmVmOiAnVXNlckxpdGUnLFxuXHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdH0sXG5cdFx0XHR1c2VySWQ6IHtcblx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0XHRmb3JtYXQ6ICdpZCcsXG5cdFx0XHR9LFxuXHRcdFx0bm90ZToge1xuXHRcdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdFx0cmVmOiAnTm90ZScsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0fSxcblx0XHR9LFxuXHR9LCB7XG5cdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0cHJvcGVydGllczoge1xuXHRcdFx0Li4uYmFzZVNjaGVtYS5wcm9wZXJ0aWVzLFxuXHRcdFx0dHlwZToge1xuXHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdGVudW06IFsncmVub3RlJ10sXG5cdFx0XHR9LFxuXHRcdFx0dXNlcjoge1xuXHRcdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdFx0cmVmOiAnVXNlckxpdGUnLFxuXHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdH0sXG5cdFx0XHR1c2VySWQ6IHtcblx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0XHRmb3JtYXQ6ICdpZCcsXG5cdFx0XHR9LFxuXHRcdFx0bm90ZToge1xuXHRcdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdFx0cmVmOiAnTm90ZScsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0fSxcblx0XHR9LFxuXHR9LCB7XG5cdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0cHJvcGVydGllczoge1xuXHRcdFx0Li4uYmFzZVNjaGVtYS5wcm9wZXJ0aWVzLFxuXHRcdFx0dHlwZToge1xuXHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdGVudW06IFsncXVvdGUnXSxcblx0XHRcdH0sXG5cdFx0XHR1c2VyOiB7XG5cdFx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0XHRyZWY6ICdVc2VyTGl0ZScsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0fSxcblx0XHRcdHVzZXJJZDoge1xuXHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdGZvcm1hdDogJ2lkJyxcblx0XHRcdH0sXG5cdFx0XHRub3RlOiB7XG5cdFx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0XHRyZWY6ICdOb3RlJyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHR9LFxuXHRcdH0sXG5cdH0sIHtcblx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRwcm9wZXJ0aWVzOiB7XG5cdFx0XHQuLi5iYXNlU2NoZW1hLnByb3BlcnRpZXMsXG5cdFx0XHR0eXBlOiB7XG5cdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdFx0ZW51bTogWydyZWFjdGlvbiddLFxuXHRcdFx0fSxcblx0XHRcdHVzZXI6IHtcblx0XHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRcdHJlZjogJ1VzZXJMaXRlJyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHR9LFxuXHRcdFx0dXNlcklkOiB7XG5cdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdFx0Zm9ybWF0OiAnaWQnLFxuXHRcdFx0fSxcblx0XHRcdG5vdGU6IHtcblx0XHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRcdHJlZjogJ05vdGUnLFxuXHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdH0sXG5cdFx0XHRyZWFjdGlvbjoge1xuXHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHR9LFxuXHRcdH0sXG5cdH0sIHtcblx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRwcm9wZXJ0aWVzOiB7XG5cdFx0XHQuLi5iYXNlU2NoZW1hLnByb3BlcnRpZXMsXG5cdFx0XHR0eXBlOiB7XG5cdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdFx0ZW51bTogWydwb2xsRW5kZWQnXSxcblx0XHRcdH0sXG5cdFx0XHR1c2VyOiB7XG5cdFx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0XHRyZWY6ICdVc2VyTGl0ZScsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0fSxcblx0XHRcdHVzZXJJZDoge1xuXHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdGZvcm1hdDogJ2lkJyxcblx0XHRcdH0sXG5cdFx0XHRub3RlOiB7XG5cdFx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0XHRyZWY6ICdOb3RlJyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHR9LFxuXHRcdH0sXG5cdH0sIHtcblx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRwcm9wZXJ0aWVzOiB7XG5cdFx0XHQuLi5iYXNlU2NoZW1hLnByb3BlcnRpZXMsXG5cdFx0XHR0eXBlOiB7XG5cdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdFx0ZW51bTogWydzY2hlZHVsZWROb3RlUG9zdGVkJ10sXG5cdFx0XHR9LFxuXHRcdFx0bm90ZToge1xuXHRcdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdFx0cmVmOiAnTm90ZScsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0fSxcblx0XHR9LFxuXHR9LCB7XG5cdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0cHJvcGVydGllczoge1xuXHRcdFx0Li4uYmFzZVNjaGVtYS5wcm9wZXJ0aWVzLFxuXHRcdFx0dHlwZToge1xuXHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdGVudW06IFsnc2NoZWR1bGVkTm90ZVBvc3RGYWlsZWQnXSxcblx0XHRcdH0sXG5cdFx0XHRub3RlRHJhZnQ6IHtcblx0XHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRcdHJlZjogJ05vdGVEcmFmdCcsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0fSxcblx0XHR9LFxuXHR9LCB7XG5cdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0cHJvcGVydGllczoge1xuXHRcdFx0Li4uYmFzZVNjaGVtYS5wcm9wZXJ0aWVzLFxuXHRcdFx0dHlwZToge1xuXHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdGVudW06IFsnZm9sbG93J10sXG5cdFx0XHR9LFxuXHRcdFx0dXNlcjoge1xuXHRcdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdFx0cmVmOiAnVXNlckxpdGUnLFxuXHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdH0sXG5cdFx0XHR1c2VySWQ6IHtcblx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0XHRmb3JtYXQ6ICdpZCcsXG5cdFx0XHR9LFxuXHRcdH0sXG5cdH0sIHtcblx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRwcm9wZXJ0aWVzOiB7XG5cdFx0XHQuLi5iYXNlU2NoZW1hLnByb3BlcnRpZXMsXG5cdFx0XHR0eXBlOiB7XG5cdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdFx0ZW51bTogWydyZWNlaXZlRm9sbG93UmVxdWVzdCddLFxuXHRcdFx0fSxcblx0XHRcdHVzZXI6IHtcblx0XHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRcdHJlZjogJ1VzZXJMaXRlJyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHR9LFxuXHRcdFx0dXNlcklkOiB7XG5cdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdFx0Zm9ybWF0OiAnaWQnLFxuXHRcdFx0fSxcblx0XHR9LFxuXHR9LCB7XG5cdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0cHJvcGVydGllczoge1xuXHRcdFx0Li4uYmFzZVNjaGVtYS5wcm9wZXJ0aWVzLFxuXHRcdFx0dHlwZToge1xuXHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdGVudW06IFsnZm9sbG93UmVxdWVzdEFjY2VwdGVkJ10sXG5cdFx0XHR9LFxuXHRcdFx0dXNlcjoge1xuXHRcdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdFx0cmVmOiAnVXNlckxpdGUnLFxuXHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdH0sXG5cdFx0XHR1c2VySWQ6IHtcblx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0XHRmb3JtYXQ6ICdpZCcsXG5cdFx0XHR9LFxuXHRcdFx0bWVzc2FnZToge1xuXHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogdHJ1ZSxcblx0XHRcdH0sXG5cdFx0fSxcblx0fSwge1xuXHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdHByb3BlcnRpZXM6IHtcblx0XHRcdC4uLmJhc2VTY2hlbWEucHJvcGVydGllcyxcblx0XHRcdHR5cGU6IHtcblx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0XHRlbnVtOiBbJ3JvbGVBc3NpZ25lZCddLFxuXHRcdFx0fSxcblx0XHRcdHJvbGU6IHtcblx0XHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRcdHJlZjogJ1JvbGUnLFxuXHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdH0sXG5cdFx0fSxcblx0fSwge1xuXHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdHByb3BlcnRpZXM6IHtcblx0XHRcdC4uLmJhc2VTY2hlbWEucHJvcGVydGllcyxcblx0XHRcdHR5cGU6IHtcblx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0XHRlbnVtOiBbJ2NoYXRSb29tSW52aXRhdGlvblJlY2VpdmVkJ10sXG5cdFx0XHR9LFxuXHRcdFx0aW52aXRhdGlvbjoge1xuXHRcdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdFx0cmVmOiAnQ2hhdFJvb21JbnZpdGF0aW9uJyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHR9LFxuXHRcdH0sXG5cdH0sIHtcblx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRwcm9wZXJ0aWVzOiB7XG5cdFx0XHQuLi5iYXNlU2NoZW1hLnByb3BlcnRpZXMsXG5cdFx0XHR0eXBlOiB7XG5cdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdFx0ZW51bTogWydhY2hpZXZlbWVudEVhcm5lZCddLFxuXHRcdFx0fSxcblx0XHRcdGFjaGlldmVtZW50OiB7XG5cdFx0XHRcdHJlZjogJ0FjaGlldmVtZW50TmFtZScsXG5cdFx0XHR9LFxuXHRcdH0sXG5cdH0sIHtcblx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRwcm9wZXJ0aWVzOiB7XG5cdFx0XHQuLi5iYXNlU2NoZW1hLnByb3BlcnRpZXMsXG5cdFx0XHR0eXBlOiB7XG5cdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdFx0ZW51bTogWydleHBvcnRDb21wbGV0ZWQnXSxcblx0XHRcdH0sXG5cdFx0XHRleHBvcnRlZEVudGl0eToge1xuXHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdGVudW06IHVzZXJFeHBvcnRhYmxlRW50aXRpZXMsXG5cdFx0XHR9LFxuXHRcdFx0ZmlsZUlkOiB7XG5cdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdFx0Zm9ybWF0OiAnaWQnLFxuXHRcdFx0fSxcblx0XHR9LFxuXHR9LCB7XG5cdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0cHJvcGVydGllczoge1xuXHRcdFx0Li4uYmFzZVNjaGVtYS5wcm9wZXJ0aWVzLFxuXHRcdFx0dHlwZToge1xuXHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdGVudW06IFsnbG9naW4nXSxcblx0XHRcdH0sXG5cdFx0fSxcblx0fSwge1xuXHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdHByb3BlcnRpZXM6IHtcblx0XHRcdC4uLmJhc2VTY2hlbWEucHJvcGVydGllcyxcblx0XHRcdHR5cGU6IHtcblx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0XHRlbnVtOiBbJ2NyZWF0ZVRva2VuJ10sXG5cdFx0XHR9LFxuXHRcdH0sXG5cdH0sIHtcblx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRwcm9wZXJ0aWVzOiB7XG5cdFx0XHQuLi5iYXNlU2NoZW1hLnByb3BlcnRpZXMsXG5cdFx0XHR0eXBlOiB7XG5cdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdFx0ZW51bTogWydhcHAnXSxcblx0XHRcdH0sXG5cdFx0XHRib2R5OiB7XG5cdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdH0sXG5cdFx0XHRoZWFkZXI6IHtcblx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IHRydWUsXG5cdFx0XHR9LFxuXHRcdFx0aWNvbjoge1xuXHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogdHJ1ZSxcblx0XHRcdH0sXG5cdFx0fSxcblx0fSwge1xuXHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdHByb3BlcnRpZXM6IHtcblx0XHRcdC4uLmJhc2VTY2hlbWEucHJvcGVydGllcyxcblx0XHRcdHR5cGU6IHtcblx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0XHRlbnVtOiBbJ3JlYWN0aW9uOmdyb3VwZWQnXSxcblx0XHRcdH0sXG5cdFx0XHRub3RlOiB7XG5cdFx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0XHRyZWY6ICdOb3RlJyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHR9LFxuXHRcdFx0cmVhY3Rpb25zOiB7XG5cdFx0XHRcdHR5cGU6ICdhcnJheScsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0XHRpdGVtczoge1xuXHRcdFx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0XHRcdHByb3BlcnRpZXM6IHtcblx0XHRcdFx0XHRcdHVzZXI6IHtcblx0XHRcdFx0XHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRcdFx0XHRcdHJlZjogJ1VzZXJMaXRlJyxcblx0XHRcdFx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdFx0XHR9LFxuXHRcdFx0XHRcdFx0cmVhY3Rpb246IHtcblx0XHRcdFx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0XHRcdFx0fSxcblx0XHRcdFx0XHR9LFxuXHRcdFx0XHRcdHJlcXVpcmVkOiBbJ3VzZXInLCAncmVhY3Rpb24nXSxcblx0XHRcdFx0fSxcblx0XHRcdH0sXG5cdFx0fSxcblx0fSwge1xuXHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdHByb3BlcnRpZXM6IHtcblx0XHRcdC4uLmJhc2VTY2hlbWEucHJvcGVydGllcyxcblx0XHRcdHR5cGU6IHtcblx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0XHRlbnVtOiBbJ3Jlbm90ZTpncm91cGVkJ10sXG5cdFx0XHR9LFxuXHRcdFx0bm90ZToge1xuXHRcdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdFx0cmVmOiAnTm90ZScsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0fSxcblx0XHRcdHVzZXJzOiB7XG5cdFx0XHRcdHR5cGU6ICdhcnJheScsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0XHRpdGVtczoge1xuXHRcdFx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0XHRcdHJlZjogJ1VzZXJMaXRlJyxcblx0XHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdFx0fSxcblx0XHRcdH0sXG5cdFx0fSxcblx0fSwge1xuXHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdHByb3BlcnRpZXM6IHtcblx0XHRcdC4uLmJhc2VTY2hlbWEucHJvcGVydGllcyxcblx0XHRcdHR5cGU6IHtcblx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0XHRlbnVtOiBbJ3Rlc3QnXSxcblx0XHRcdH0sXG5cdFx0fSxcblx0fV0sXG59IGFzIGNvbnN0O1xuIl0sIm5hbWVzIjpbIm5vdGlmaWNhdGlvblR5cGVzIiwidXNlckV4cG9ydGFibGVFbnRpdGllcyIsImJhc2VTY2hlbWEiLCJ0eXBlIiwicHJvcGVydGllcyIsImlkIiwib3B0aW9uYWwiLCJudWxsYWJsZSIsImZvcm1hdCIsImNyZWF0ZWRBdCIsImVudW0iLCJwYWNrZWROb3RpZmljYXRpb25TY2hlbWEiLCJvbmVPZiIsInVzZXIiLCJyZWYiLCJ1c2VySWQiLCJub3RlIiwicmVhY3Rpb24iLCJub3RlRHJhZnQiLCJtZXNzYWdlIiwicm9sZSIsImludml0YXRpb24iLCJhY2hpZXZlbWVudCIsImV4cG9ydGVkRW50aXR5IiwiZmlsZUlkIiwiYm9keSIsImhlYWRlciIsImljb24iLCJyZWFjdGlvbnMiLCJpdGVtcyIsInJlcXVpcmVkIiwidXNlcnMiXSwibWFwcGluZ3MiOiJBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLGlCQUFpQixFQUFFQyxzQkFBc0IsUUFBUSxpQkFBYTtBQUV2RSxNQUFNQyxhQUFhO0lBQ2xCQyxNQUFNO0lBQ05DLFlBQVk7UUFDWEMsSUFBSTtZQUNIRixNQUFNO1lBQ05HLFVBQVU7WUFBT0MsVUFBVTtZQUMzQkMsUUFBUTtRQUNUO1FBQ0FDLFdBQVc7WUFDVk4sTUFBTTtZQUNORyxVQUFVO1lBQU9DLFVBQVU7WUFDM0JDLFFBQVE7UUFDVDtRQUNBTCxNQUFNO1lBQ0xBLE1BQU07WUFDTkcsVUFBVTtZQUFPQyxVQUFVO1lBQzNCRyxNQUFNO21CQUFJVjtnQkFBbUI7Z0JBQW9CO2FBQWlCO1FBQ25FO0lBQ0Q7QUFDRDtBQUVBLE9BQU8sTUFBTVcsMkJBQTJCO0lBQ3ZDUixNQUFNO0lBQ05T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