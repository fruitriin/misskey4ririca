/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ export const packedChatMessageSchema = {
    type: 'object',
    properties: {
        id: {
            type: 'string',
            optional: false,
            nullable: false
        },
        createdAt: {
            type: 'string',
            format: 'date-time',
            optional: false,
            nullable: false
        },
        fromUserId: {
            type: 'string',
            optional: false,
            nullable: false
        },
        fromUser: {
            type: 'object',
            optional: false,
            nullable: false,
            ref: 'UserLite'
        },
        toUserId: {
            type: 'string',
            optional: true,
            nullable: true
        },
        toUser: {
            type: 'object',
            optional: true,
            nullable: true,
            ref: 'UserLite'
        },
        toRoomId: {
            type: 'string',
            optional: true,
            nullable: true
        },
        toRoom: {
            type: 'object',
            optional: true,
            nullable: true,
            ref: 'ChatRoom'
        },
        text: {
            type: 'string',
            optional: true,
            nullable: true
        },
        fileId: {
            type: 'string',
            optional: true,
            nullable: true
        },
        file: {
            type: 'object',
            optional: true,
            nullable: true,
            ref: 'DriveFile'
        },
        isRead: {
            type: 'boolean',
            optional: true,
            nullable: false
        },
        reactions: {
            type: 'array',
            optional: false,
            nullable: false,
            items: {
                type: 'object',
                optional: false,
                nullable: false,
                properties: {
                    reaction: {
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
    }
};
export const packedChatMessageLiteSchema = {
    type: 'object',
    properties: {
        id: {
            type: 'string',
            optional: false,
            nullable: false
        },
        createdAt: {
            type: 'string',
            format: 'date-time',
            optional: false,
            nullable: false
        },
        fromUserId: {
            type: 'string',
            optional: false,
            nullable: false
        },
        fromUser: {
            type: 'object',
            optional: true,
            nullable: false,
            ref: 'UserLite'
        },
        toUserId: {
            type: 'string',
            optional: true,
            nullable: true
        },
        toRoomId: {
            type: 'string',
            optional: true,
            nullable: true
        },
        text: {
            type: 'string',
            optional: true,
            nullable: true
        },
        fileId: {
            type: 'string',
            optional: true,
            nullable: true
        },
        file: {
            type: 'object',
            optional: true,
            nullable: true,
            ref: 'DriveFile'
        },
        reactions: {
            type: 'array',
            optional: false,
            nullable: false,
            items: {
                type: 'object',
                optional: false,
                nullable: false,
                properties: {
                    reaction: {
                        type: 'string',
                        optional: false,
                        nullable: false
                    },
                    user: {
                        type: 'object',
                        optional: true,
                        nullable: true,
                        ref: 'UserLite'
                    }
                }
            }
        }
    }
};
export const packedChatMessageLiteFor1on1Schema = {
    type: 'object',
    properties: {
        id: {
            type: 'string',
            optional: false,
            nullable: false
        },
        createdAt: {
            type: 'string',
            format: 'date-time',
            optional: false,
            nullable: false
        },
        fromUserId: {
            type: 'string',
            optional: false,
            nullable: false
        },
        toUserId: {
            type: 'string',
            optional: false,
            nullable: false
        },
        text: {
            type: 'string',
            optional: true,
            nullable: true
        },
        fileId: {
            type: 'string',
            optional: true,
            nullable: true
        },
        file: {
            type: 'object',
            optional: true,
            nullable: true,
            ref: 'DriveFile'
        },
        reactions: {
            type: 'array',
            optional: false,
            nullable: false,
            items: {
                type: 'object',
                optional: false,
                nullable: false,
                properties: {
                    reaction: {
                        type: 'string',
                        optional: false,
                        nullable: false
                    }
                }
            }
        }
    }
};
export const packedChatMessageLiteForRoomSchema = {
    type: 'object',
    properties: {
        id: {
            type: 'string',
            optional: false,
            nullable: false
        },
        createdAt: {
            type: 'string',
            format: 'date-time',
            optional: false,
            nullable: false
        },
        fromUserId: {
            type: 'string',
            optional: false,
            nullable: false
        },
        fromUser: {
            type: 'object',
            optional: false,
            nullable: false,
            ref: 'UserLite'
        },
        toRoomId: {
            type: 'string',
            optional: false,
            nullable: false
        },
        text: {
            type: 'string',
            optional: true,
            nullable: true
        },
        fileId: {
            type: 'string',
            optional: true,
            nullable: true
        },
        file: {
            type: 'object',
            optional: true,
            nullable: true,
            ref: 'DriveFile'
        },
        reactions: {
            type: 'array',
            optional: false,
            nullable: false,
            items: {
                type: 'object',
                optional: false,
                nullable: false,
                properties: {
                    reaction: {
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
    }
};

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9tb2RlbHMvanNvbi1zY2hlbWEvY2hhdC1tZXNzYWdlLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5leHBvcnQgY29uc3QgcGFja2VkQ2hhdE1lc3NhZ2VTY2hlbWEgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0aWQ6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0fSxcblx0XHRjcmVhdGVkQXQ6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0Zm9ybWF0OiAnZGF0ZS10aW1lJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdH0sXG5cdFx0ZnJvbVVzZXJJZDoge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHR9LFxuXHRcdGZyb21Vc2VyOiB7XG5cdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0cmVmOiAnVXNlckxpdGUnLFxuXHRcdH0sXG5cdFx0dG9Vc2VySWQ6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0b3B0aW9uYWw6IHRydWUsIG51bGxhYmxlOiB0cnVlLFxuXHRcdH0sXG5cdFx0dG9Vc2VyOiB7XG5cdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdG9wdGlvbmFsOiB0cnVlLCBudWxsYWJsZTogdHJ1ZSxcblx0XHRcdHJlZjogJ1VzZXJMaXRlJyxcblx0XHR9LFxuXHRcdHRvUm9vbUlkOiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdG9wdGlvbmFsOiB0cnVlLCBudWxsYWJsZTogdHJ1ZSxcblx0XHR9LFxuXHRcdHRvUm9vbToge1xuXHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRvcHRpb25hbDogdHJ1ZSwgbnVsbGFibGU6IHRydWUsXG5cdFx0XHRyZWY6ICdDaGF0Um9vbScsXG5cdFx0fSxcblx0XHR0ZXh0OiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdG9wdGlvbmFsOiB0cnVlLCBudWxsYWJsZTogdHJ1ZSxcblx0XHR9LFxuXHRcdGZpbGVJZDoge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRvcHRpb25hbDogdHJ1ZSwgbnVsbGFibGU6IHRydWUsXG5cdFx0fSxcblx0XHRmaWxlOiB7XG5cdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdG9wdGlvbmFsOiB0cnVlLCBudWxsYWJsZTogdHJ1ZSxcblx0XHRcdHJlZjogJ0RyaXZlRmlsZScsXG5cdFx0fSxcblx0XHRpc1JlYWQ6IHtcblx0XHRcdHR5cGU6ICdib29sZWFuJyxcblx0XHRcdG9wdGlvbmFsOiB0cnVlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0fSxcblx0XHRyZWFjdGlvbnM6IHtcblx0XHRcdHR5cGU6ICdhcnJheScsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdGl0ZW1zOiB7XG5cdFx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdFx0cHJvcGVydGllczoge1xuXHRcdFx0XHRcdHJlYWN0aW9uOiB7XG5cdFx0XHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0XHRcdH0sXG5cdFx0XHRcdFx0dXNlcjoge1xuXHRcdFx0XHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdFx0XHRcdHJlZjogJ1VzZXJMaXRlJyxcblx0XHRcdFx0XHR9LFxuXHRcdFx0XHR9LFxuXHRcdFx0fSxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhY2tlZENoYXRNZXNzYWdlTGl0ZVNjaGVtYSA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHRpZDoge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHR9LFxuXHRcdGNyZWF0ZWRBdDoge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRmb3JtYXQ6ICdkYXRlLXRpbWUnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0fSxcblx0XHRmcm9tVXNlcklkOiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdH0sXG5cdFx0ZnJvbVVzZXI6IHtcblx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0b3B0aW9uYWw6IHRydWUsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdHJlZjogJ1VzZXJMaXRlJyxcblx0XHR9LFxuXHRcdHRvVXNlcklkOiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdG9wdGlvbmFsOiB0cnVlLCBudWxsYWJsZTogdHJ1ZSxcblx0XHR9LFxuXHRcdHRvUm9vbUlkOiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdG9wdGlvbmFsOiB0cnVlLCBudWxsYWJsZTogdHJ1ZSxcblx0XHR9LFxuXHRcdHRleHQ6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0b3B0aW9uYWw6IHRydWUsIG51bGxhYmxlOiB0cnVlLFxuXHRcdH0sXG5cdFx0ZmlsZUlkOiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdG9wdGlvbmFsOiB0cnVlLCBudWxsYWJsZTogdHJ1ZSxcblx0XHR9LFxuXHRcdGZpbGU6IHtcblx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0b3B0aW9uYWw6IHRydWUsIG51bGxhYmxlOiB0cnVlLFxuXHRcdFx0cmVmOiAnRHJpdmVGaWxlJyxcblx0XHR9LFxuXHRcdHJlYWN0aW9uczoge1xuXHRcdFx0dHlwZTogJ2FycmF5Jyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0aXRlbXM6IHtcblx0XHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0XHRwcm9wZXJ0aWVzOiB7XG5cdFx0XHRcdFx0cmVhY3Rpb246IHtcblx0XHRcdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdFx0fSxcblx0XHRcdFx0XHR1c2VyOiB7XG5cdFx0XHRcdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdFx0XHRcdG9wdGlvbmFsOiB0cnVlLCBudWxsYWJsZTogdHJ1ZSxcblx0XHRcdFx0XHRcdHJlZjogJ1VzZXJMaXRlJyxcblx0XHRcdFx0XHR9LFxuXHRcdFx0XHR9LFxuXHRcdFx0fSxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhY2tlZENoYXRNZXNzYWdlTGl0ZUZvcjFvbjFTY2hlbWEgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0aWQ6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0fSxcblx0XHRjcmVhdGVkQXQ6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0Zm9ybWF0OiAnZGF0ZS10aW1lJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdH0sXG5cdFx0ZnJvbVVzZXJJZDoge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHR9LFxuXHRcdHRvVXNlcklkOiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdH0sXG5cdFx0dGV4dDoge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRvcHRpb25hbDogdHJ1ZSwgbnVsbGFibGU6IHRydWUsXG5cdFx0fSxcblx0XHRmaWxlSWQ6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0b3B0aW9uYWw6IHRydWUsIG51bGxhYmxlOiB0cnVlLFxuXHRcdH0sXG5cdFx0ZmlsZToge1xuXHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRvcHRpb25hbDogdHJ1ZSwgbnVsbGFibGU6IHRydWUsXG5cdFx0XHRyZWY6ICdEcml2ZUZpbGUnLFxuXHRcdH0sXG5cdFx0cmVhY3Rpb25zOiB7XG5cdFx0XHR0eXBlOiAnYXJyYXknLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRpdGVtczoge1xuXHRcdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdHByb3BlcnRpZXM6IHtcblx0XHRcdFx0XHRyZWFjdGlvbjoge1xuXHRcdFx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdFx0XHR9LFxuXHRcdFx0XHR9LFxuXHRcdFx0fSxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhY2tlZENoYXRNZXNzYWdlTGl0ZUZvclJvb21TY2hlbWEgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0aWQ6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0fSxcblx0XHRjcmVhdGVkQXQ6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0Zm9ybWF0OiAnZGF0ZS10aW1lJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdH0sXG5cdFx0ZnJvbVVzZXJJZDoge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHR9LFxuXHRcdGZyb21Vc2VyOiB7XG5cdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0cmVmOiAnVXNlckxpdGUnLFxuXHRcdH0sXG5cdFx0dG9Sb29tSWQ6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0fSxcblx0XHR0ZXh0OiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdG9wdGlvbmFsOiB0cnVlLCBudWxsYWJsZTogdHJ1ZSxcblx0XHR9LFxuXHRcdGZpbGVJZDoge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRvcHRpb25hbDogdHJ1ZSwgbnVsbGFibGU6IHRydWUsXG5cdFx0fSxcblx0XHRmaWxlOiB7XG5cdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdG9wdGlvbmFsOiB0cnVlLCBudWxsYWJsZTogdHJ1ZSxcblx0XHRcdHJlZjogJ0RyaXZlRmlsZScsXG5cdFx0fSxcblx0XHRyZWFjdGlvbnM6IHtcblx0XHRcdHR5cGU6ICdhcnJheScsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdGl0ZW1zOiB7XG5cdFx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdFx0cHJvcGVydGllczoge1xuXHRcdFx0XHRcdHJlYWN0aW9uOiB7XG5cdFx0XHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0XHRcdH0sXG5cdFx0XHRcdFx0dXNlcjoge1xuXHRcdFx0XHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdFx0XHRcdHJlZjogJ1VzZXJMaXRlJyxcblx0XHRcdFx0XHR9LFxuXHRcdFx0XHR9LFxuXHRcdFx0fSxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcbiJdLCJuYW1lcyI6WyJwYWNrZWRDaGF0TWVzc2FnZVNjaGVtYSIsInR5cGUiLCJwcm9wZXJ0aWVzIiwiaWQiLCJvcHRpb25hbCIsIm51bGxhYmxlIiwiY3JlYXRlZEF0IiwiZm9ybWF0IiwiZnJvbVVzZXJJZCIsImZyb21Vc2VyIiwicmVmIiwidG9Vc2VySWQiLCJ0b1VzZXIiLCJ0b1Jvb21JZCIsInRvUm9vbSIsInRleHQiLCJmaWxlSWQiLCJmaWxlIiwiaXNSZWFkIiwicmVhY3Rpb25zIiwiaXRlbXMiLCJyZWFjdGlvbiIsInVzZXIiLCJwYWNrZWRDaGF0TWVzc2FnZUxpdGVTY2hlbWEiLCJwYWNrZWRDaGF0TWVzc2FnZUxpdGVGb3Ixb24xU2NoZW1hIiwicGFja2VkQ2hhdE1lc3NhZ2VMaXRlRm9yUm9vbVNjaGVtYSJdLCJtYXBwaW5ncyI6IkFBQUE7OztDQUdDLEdBRUQsT0FBTyxNQUFNQSwwQkFBMEI7SUFDdENDLE1BQU07SUFDTkMsWUFBWTtRQUNYQyxJQUFJO1lBQ0hGLE1BQU07WUFDTkcsVUFBVTtZQUFPQyxVQUFVO1FBQzVCO1FBQ0FDLFdBQVc7WUFDVkwsTUFBTTtZQUNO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