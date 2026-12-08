/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ export const packedNoteDraftSchema = {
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
        text: {
            type: 'string',
            optional: false,
            nullable: true
        },
        cw: {
            type: 'string',
            optional: false,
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
            optional: false,
            nullable: true,
            format: 'id'
        },
        renoteId: {
            type: 'string',
            optional: false,
            nullable: true,
            format: 'id'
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
        visibleUserIds: {
            type: 'array',
            optional: false,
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
            optional: false,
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
        hashtag: {
            type: 'string',
            optional: false,
            nullable: true
        },
        poll: {
            type: 'object',
            optional: false,
            nullable: true,
            properties: {
                expiresAt: {
                    type: 'string',
                    optional: true,
                    nullable: true,
                    format: 'date-time'
                },
                expiredAfter: {
                    type: 'number',
                    optional: true,
                    nullable: true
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
                        type: 'string',
                        optional: false,
                        nullable: false
                    }
                }
            }
        },
        channelId: {
            type: 'string',
            optional: false,
            nullable: true,
            format: 'id'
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
            optional: false,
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
        scheduledAt: {
            type: 'number',
            optional: false,
            nullable: true
        },
        isActuallyScheduled: {
            type: 'boolean',
            optional: false,
            nullable: false
        }
    }
};

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9tb2RlbHMvanNvbi1zY2hlbWEvbm90ZS1kcmFmdC50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuZXhwb3J0IGNvbnN0IHBhY2tlZE5vdGVEcmFmdFNjaGVtYSA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHRpZDoge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdGZvcm1hdDogJ2lkJyxcblx0XHRcdGV4YW1wbGU6ICd4eHh4eHh4eHh4Jyxcblx0XHR9LFxuXHRcdGNyZWF0ZWRBdDoge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdGZvcm1hdDogJ2RhdGUtdGltZScsXG5cdFx0fSxcblx0XHR0ZXh0OiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IHRydWUsXG5cdFx0fSxcblx0XHRjdzoge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiB0cnVlLFxuXHRcdH0sXG5cdFx0dXNlcklkOiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0Zm9ybWF0OiAnaWQnLFxuXHRcdH0sXG5cdFx0dXNlcjoge1xuXHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRyZWY6ICdVc2VyTGl0ZScsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHR9LFxuXHRcdHJlcGx5SWQ6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogdHJ1ZSxcblx0XHRcdGZvcm1hdDogJ2lkJyxcblx0XHR9LFxuXHRcdHJlbm90ZUlkOiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IHRydWUsXG5cdFx0XHRmb3JtYXQ6ICdpZCcsXG5cdFx0fSxcblx0XHRyZXBseToge1xuXHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRvcHRpb25hbDogdHJ1ZSwgbnVsbGFibGU6IHRydWUsXG5cdFx0XHRyZWY6ICdOb3RlJyxcblx0XHR9LFxuXHRcdHJlbm90ZToge1xuXHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRvcHRpb25hbDogdHJ1ZSwgbnVsbGFibGU6IHRydWUsXG5cdFx0XHRyZWY6ICdOb3RlJyxcblx0XHR9LFxuXHRcdHZpc2liaWxpdHk6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRlbnVtOiBbJ3B1YmxpYycsICdob21lJywgJ2ZvbGxvd2VycycsICdzcGVjaWZpZWQnXSxcblx0XHR9LFxuXHRcdHZpc2libGVVc2VySWRzOiB7XG5cdFx0XHR0eXBlOiAnYXJyYXknLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRpdGVtczoge1xuXHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdGZvcm1hdDogJ2lkJyxcblx0XHRcdH0sXG5cdFx0fSxcblx0XHRmaWxlSWRzOiB7XG5cdFx0XHR0eXBlOiAnYXJyYXknLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRpdGVtczoge1xuXHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdGZvcm1hdDogJ2lkJyxcblx0XHRcdH0sXG5cdFx0fSxcblx0XHRmaWxlczoge1xuXHRcdFx0dHlwZTogJ2FycmF5Jyxcblx0XHRcdG9wdGlvbmFsOiB0cnVlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRpdGVtczoge1xuXHRcdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdHJlZjogJ0RyaXZlRmlsZScsXG5cdFx0XHR9LFxuXHRcdH0sXG5cdFx0aGFzaHRhZzoge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiB0cnVlLFxuXHRcdH0sXG5cdFx0cG9sbDoge1xuXHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiB0cnVlLFxuXHRcdFx0cHJvcGVydGllczoge1xuXHRcdFx0XHRleHBpcmVzQXQ6IHtcblx0XHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0XHRvcHRpb25hbDogdHJ1ZSwgbnVsbGFibGU6IHRydWUsXG5cdFx0XHRcdFx0Zm9ybWF0OiAnZGF0ZS10aW1lJyxcblx0XHRcdFx0fSxcblx0XHRcdFx0ZXhwaXJlZEFmdGVyOiB7XG5cdFx0XHRcdFx0dHlwZTogJ251bWJlcicsXG5cdFx0XHRcdFx0b3B0aW9uYWw6IHRydWUsIG51bGxhYmxlOiB0cnVlLFxuXHRcdFx0XHR9LFxuXHRcdFx0XHRtdWx0aXBsZToge1xuXHRcdFx0XHRcdHR5cGU6ICdib29sZWFuJyxcblx0XHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdFx0fSxcblx0XHRcdFx0Y2hvaWNlczoge1xuXHRcdFx0XHRcdHR5cGU6ICdhcnJheScsXG5cdFx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdFx0aXRlbXM6IHtcblx0XHRcdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdFx0fSxcblx0XHRcdFx0fSxcblx0XHRcdH0sXG5cdFx0fSxcblx0XHRjaGFubmVsSWQ6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogdHJ1ZSxcblx0XHRcdGZvcm1hdDogJ2lkJyxcblx0XHR9LFxuXHRcdGNoYW5uZWw6IHtcblx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0b3B0aW9uYWw6IHRydWUsIG51bGxhYmxlOiB0cnVlLFxuXHRcdFx0cHJvcGVydGllczoge1xuXHRcdFx0XHRpZDoge1xuXHRcdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0XHR9LFxuXHRcdFx0XHRuYW1lOiB7XG5cdFx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdH0sXG5cdFx0XHRcdGNvbG9yOiB7XG5cdFx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdH0sXG5cdFx0XHRcdGlzU2Vuc2l0aXZlOiB7XG5cdFx0XHRcdFx0dHlwZTogJ2Jvb2xlYW4nLFxuXHRcdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0XHR9LFxuXHRcdFx0XHRhbGxvd1Jlbm90ZVRvRXh0ZXJuYWw6IHtcblx0XHRcdFx0XHR0eXBlOiAnYm9vbGVhbicsXG5cdFx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdH0sXG5cdFx0XHRcdHVzZXJJZDoge1xuXHRcdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IHRydWUsXG5cdFx0XHRcdH0sXG5cdFx0XHR9LFxuXHRcdH0sXG5cdFx0bG9jYWxPbmx5OiB7XG5cdFx0XHR0eXBlOiAnYm9vbGVhbicsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHR9LFxuXHRcdHJlYWN0aW9uQWNjZXB0YW5jZToge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiB0cnVlLFxuXHRcdFx0ZW51bTogWydsaWtlT25seScsICdsaWtlT25seUZvclJlbW90ZScsICdub25TZW5zaXRpdmVPbmx5JywgJ25vblNlbnNpdGl2ZU9ubHlGb3JMb2NhbExpa2VPbmx5Rm9yUmVtb3RlJywgbnVsbF0sXG5cdFx0fSxcblx0XHRzY2hlZHVsZWRBdDoge1xuXHRcdFx0dHlwZTogJ251bWJlcicsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiB0cnVlLFxuXHRcdH0sXG5cdFx0aXNBY3R1YWxseVNjaGVkdWxlZDoge1xuXHRcdFx0dHlwZTogJ2Jvb2xlYW4nLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0fSxcblx0fSxcbn0gYXMgY29uc3Q7XG4iXSwibmFtZXMiOlsicGFja2VkTm90ZURyYWZ0U2NoZW1hIiwidHlwZSIsInByb3BlcnRpZXMiLCJpZCIsIm9wdGlvbmFsIiwibnVsbGFibGUiLCJmb3JtYXQiLCJleGFtcGxlIiwiY3JlYXRlZEF0IiwidGV4dCIsImN3IiwidXNlcklkIiwidXNlciIsInJlZiIsInJlcGx5SWQiLCJyZW5vdGVJZCIsInJlcGx5IiwicmVub3RlIiwidmlzaWJpbGl0eSIsImVudW0iLCJ2aXNpYmxlVXNlcklkcyIsIml0ZW1zIiwiZmlsZUlkcyIsImZpbGVzIiwiaGFzaHRhZyIsInBvbGwiLCJleHBpcmVzQXQiLCJleHBpcmVkQWZ0ZXIiLCJtdWx0aXBsZSIsImNob2ljZXMiLCJjaGFubmVsSWQiLCJjaGFubmVsIiwibmFtZSIsImNvbG9yIiwiaXNTZW5zaXRpdmUiLCJhbGxvd1Jlbm90ZVRvRXh0ZXJuYWwiLCJsb2NhbE9ubHkiLCJyZWFjdGlvbkFjY2VwdGFuY2UiLCJzY2hlZHVsZWRBdCIsImlzQWN0dWFsbHlTY2hlZHVsZWQiXSwibWFwcGluZ3MiOiJBQUFBOzs7Q0FHQyxHQUVELE9BQU8sTUFBTUEsd0JBQXdCO0lBQ3BDQyxNQUFNO0lBQ05DLFlBQVk7UUFDWEMsSUFBSTtZQUNIRixNQUFNO1lBQ05HLFVBQVU7WUFBT0MsVUFBVTtZQUMzQkMsUUFBUTtZQUNSQyxTQUFTO1FBQ1Y7UUFDQUMsV0FBVztZQUNWUCxNQUFNO1lBQ05HLFVBQVU7WUFBT0MsVUFBVTtZQUMzQkMsUUFBUTtRQUNUO1FBQ0FHLE1BQU07WUFDTFIsTUFBTTtZQUNORyxVQUFVO1lBQU9DLFVBQVU7UUFDNUI7UUFDQUssSUFBSTtZQUNIVCxNQUFNO1lBQ05HLFVBQVU7WUFBT0MsVUFBVTtRQUM1QjtRQUNBTSxRQUFRO1lBQ1BWLE1BQU07WUFDTkcsVUFBVTtZQUFPQyxVQUFVO1lBQzNCQyxRQUFRO1FBQ1Q7UUFDQU0sTUFBTTtZQUNMWCxNQUFNO1lBQ05ZLEtBQUs7WUFDTFQsVUFBVTtZQUFPQyxVQUFVO1FBQzVCO1FBQ0FTLFNBQVM7WUFDUmIsTUFBTTtZQUNORyxVQUFVO1lBQU9DLFVBQVU7WUFDM0JDLFFBQVE7UUFDVDtRQUNBUyxVQUFVO1lBQ1RkLE1BQU07WUFDTkcsVUFBVTtZQUFPQyxVQUFVO1lBQzNCQyxRQUFRO1FBQ1Q7UUFDQVUsT0FBTztZQUNOZixNQUFNO1lBQ05HLFVBQVU7WUFBTUMsVUFBVTtZQUMxQlEsS0FBSztRQUNOO1FBQ0FJLFFBQVE7WUFDUGhCLE1BQU07WUFDTkcsVUFBVTtZQUFNQyxVQUFVO1lBQzFCUSxLQUFLO1FBQ047UUFDQUssWUFBWTtZQUNYakIsTUFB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