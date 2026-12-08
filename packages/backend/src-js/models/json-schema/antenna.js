/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ export const packedAntennaSchema = {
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
        name: {
            type: 'string',
            optional: false,
            nullable: false
        },
        keywords: {
            type: 'array',
            optional: false,
            nullable: false,
            items: {
                type: 'array',
                optional: false,
                nullable: false,
                items: {
                    type: 'string',
                    optional: false,
                    nullable: false
                }
            }
        },
        excludeKeywords: {
            type: 'array',
            optional: false,
            nullable: false,
            items: {
                type: 'array',
                optional: false,
                nullable: false,
                items: {
                    type: 'string',
                    optional: false,
                    nullable: false
                }
            }
        },
        src: {
            type: 'string',
            optional: false,
            nullable: false,
            enum: [
                'home',
                'all',
                'users',
                'list',
                'users_blacklist'
            ]
        },
        userListId: {
            type: 'string',
            optional: false,
            nullable: true,
            format: 'id'
        },
        users: {
            type: 'array',
            optional: false,
            nullable: false,
            items: {
                type: 'string',
                optional: false,
                nullable: false
            }
        },
        caseSensitive: {
            type: 'boolean',
            optional: false,
            nullable: false,
            default: false
        },
        localOnly: {
            type: 'boolean',
            optional: false,
            nullable: false,
            default: false
        },
        excludeBots: {
            type: 'boolean',
            optional: false,
            nullable: false,
            default: false
        },
        withReplies: {
            type: 'boolean',
            optional: false,
            nullable: false,
            default: false
        },
        withFile: {
            type: 'boolean',
            optional: false,
            nullable: false
        },
        isActive: {
            type: 'boolean',
            optional: false,
            nullable: false
        },
        hasUnreadNote: {
            type: 'boolean',
            optional: false,
            nullable: false,
            default: false
        },
        notify: {
            type: 'boolean',
            optional: false,
            nullable: false,
            default: false
        },
        excludeNotesInSensitiveChannel: {
            type: 'boolean',
            optional: false,
            nullable: false,
            default: false
        }
    }
};

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9tb2RlbHMvanNvbi1zY2hlbWEvYW50ZW5uYS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuZXhwb3J0IGNvbnN0IHBhY2tlZEFudGVubmFTY2hlbWEgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0aWQ6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRmb3JtYXQ6ICdpZCcsXG5cdFx0fSxcblx0XHRjcmVhdGVkQXQ6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRmb3JtYXQ6ICdkYXRlLXRpbWUnLFxuXHRcdH0sXG5cdFx0bmFtZToge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHR9LFxuXHRcdGtleXdvcmRzOiB7XG5cdFx0XHR0eXBlOiAnYXJyYXknLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRpdGVtczoge1xuXHRcdFx0XHR0eXBlOiAnYXJyYXknLFxuXHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdFx0aXRlbXM6IHtcblx0XHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdFx0fSxcblx0XHRcdH0sXG5cdFx0fSxcblx0XHRleGNsdWRlS2V5d29yZHM6IHtcblx0XHRcdHR5cGU6ICdhcnJheScsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdGl0ZW1zOiB7XG5cdFx0XHRcdHR5cGU6ICdhcnJheScsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0XHRpdGVtczoge1xuXHRcdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0XHR9LFxuXHRcdFx0fSxcblx0XHR9LFxuXHRcdHNyYzoge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdGVudW06IFsnaG9tZScsICdhbGwnLCAndXNlcnMnLCAnbGlzdCcsICd1c2Vyc19ibGFja2xpc3QnXSxcblx0XHR9LFxuXHRcdHVzZXJMaXN0SWQ6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogdHJ1ZSxcblx0XHRcdGZvcm1hdDogJ2lkJyxcblx0XHR9LFxuXHRcdHVzZXJzOiB7XG5cdFx0XHR0eXBlOiAnYXJyYXknLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRpdGVtczoge1xuXHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHR9LFxuXHRcdH0sXG5cdFx0Y2FzZVNlbnNpdGl2ZToge1xuXHRcdFx0dHlwZTogJ2Jvb2xlYW4nLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRkZWZhdWx0OiBmYWxzZSxcblx0XHR9LFxuXHRcdGxvY2FsT25seToge1xuXHRcdFx0dHlwZTogJ2Jvb2xlYW4nLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRkZWZhdWx0OiBmYWxzZSxcblx0XHR9LFxuXHRcdGV4Y2x1ZGVCb3RzOiB7XG5cdFx0XHR0eXBlOiAnYm9vbGVhbicsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdGRlZmF1bHQ6IGZhbHNlLFxuXHRcdH0sXG5cdFx0d2l0aFJlcGxpZXM6IHtcblx0XHRcdHR5cGU6ICdib29sZWFuJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0ZGVmYXVsdDogZmFsc2UsXG5cdFx0fSxcblx0XHR3aXRoRmlsZToge1xuXHRcdFx0dHlwZTogJ2Jvb2xlYW4nLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0fSxcblx0XHRpc0FjdGl2ZToge1xuXHRcdFx0dHlwZTogJ2Jvb2xlYW4nLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0fSxcblx0XHRoYXNVbnJlYWROb3RlOiB7XG5cdFx0XHR0eXBlOiAnYm9vbGVhbicsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdGRlZmF1bHQ6IGZhbHNlLFxuXHRcdH0sXG5cdFx0bm90aWZ5OiB7XG5cdFx0XHR0eXBlOiAnYm9vbGVhbicsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdGRlZmF1bHQ6IGZhbHNlLFxuXHRcdH0sXG5cdFx0ZXhjbHVkZU5vdGVzSW5TZW5zaXRpdmVDaGFubmVsOiB7XG5cdFx0XHR0eXBlOiAnYm9vbGVhbicsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdGRlZmF1bHQ6IGZhbHNlLFxuXHRcdH0sXG5cdH0sXG59IGFzIGNvbnN0O1xuIl0sIm5hbWVzIjpbInBhY2tlZEFudGVubmFTY2hlbWEiLCJ0eXBlIiwicHJvcGVydGllcyIsImlkIiwib3B0aW9uYWwiLCJudWxsYWJsZSIsImZvcm1hdCIsImNyZWF0ZWRBdCIsIm5hbWUiLCJrZXl3b3JkcyIsIml0ZW1zIiwiZXhjbHVkZUtleXdvcmRzIiwic3JjIiwiZW51bSIsInVzZXJMaXN0SWQiLCJ1c2VycyIsImNhc2VTZW5zaXRpdmUiLCJkZWZhdWx0IiwibG9jYWxPbmx5IiwiZXhjbHVkZUJvdHMiLCJ3aXRoUmVwbGllcyIsIndpdGhGaWxlIiwiaXNBY3RpdmUiLCJoYXNVbnJlYWROb3RlIiwibm90aWZ5IiwiZXhjbHVkZU5vdGVzSW5TZW5zaXRpdmVDaGFubmVsIl0sIm1hcHBpbmdzIjoiQUFBQTs7O0NBR0MsR0FFRCxPQUFPLE1BQU1BLHNCQUFzQjtJQUNsQ0MsTUFBTTtJQUNOQyxZQUFZO1FBQ1hDLElBQUk7WUFDSEYsTUFBTTtZQUNORyxVQUFVO1lBQU9DLFVBQVU7WUFDM0JDLFFBQVE7UUFDVDtRQUNBQyxXQUFXO1lBQ1ZOLE1BQU07WUFDTkcsVUFBVTtZQUFPQyxVQUFVO1lBQzNCQyxRQUFRO1FBQ1Q7UUFDQUUsTUFBTTtZQUNMUCxNQUFNO1lBQ05HLFVBQVU7WUFBT0MsVUFBVTtRQUM1QjtRQUNBSSxVQUFVO1lBQ1RSLE1BQU07WUFDTkcsVUFBVTtZQUFPQyxVQUFVO1lBQzNCSyxPQUFPO2dCQUNOVCxNQUFNO2dCQUNORyxVQUFVO2dCQUFPQyxVQUFVO2dCQUMzQkssT0FBTztvQkFDTlQsTUFBTTtvQkFDTkcsVUFBVTtvQkFBT0MsVUFBVTtnQkFDNUI7WUFDRDtRQUNEO1FBQ0FNLGlCQUFpQjtZQUNoQlYsTUFBTTtZQUNORyxVQUFVO1lBQU9DLFVBQVU7WUFDM0JLLE9BQU87Z0JBQ05ULE1BQU07Z0JBQ05HLFVBQVU7Z0JBQU9DLFVBQVU7Z0JBQzNCSyxPQUFPO29CQUNOVCxNQUFNO29CQUNORyxVQUFVO29CQUFPQyxVQUFVO2dCQUM1QjtZQUNEO1FBQ0Q7UUFDQU8sS0FBSztZQUNKWCxNQUFNO1lBQ05HLFVBQVU7WUFBT0MsVUFBVTtZQUMzQlEsTUFBTTtnQkFBQztnQkFBUTtnQkFBTztnQkFBUztnQkFBUTthQUFrQjtRQUMxRDtRQUNBQyxZQUFZO1lBQ1hiLE1BQU07WUFDTkcsVUFBVTtZQUFPQyxVQUFVO1lBQzNCQyxRQUFRO1FBQ1Q7UUFDQVMsT0FBTztZQUNOZCxNQUFNO1lBQ05HLFVBQVU7WUFBT0MsVUFBVTtZQUMzQkssT0FBTztnQkFDTlQsTUFBTTtnQkFDTkcsVUFBVTtnQkFBT0MsVUFBVTtZQUM1QjtRQUNEO1FBQ0FXLGVBQWU7WUFDZGYsTUFBTTtZQUNORyxVQUFVO1lBQU9DLFVBQVU7WUFDM0JZLFNBQVM7UUFDVjtRQUNBQyxXQUFXO1lBQ1ZqQixNQUFNO1lBQ05HLFVBQVU7WUFBT0MsVUFBVTtZQUMzQlksU0FBUztRQUNWO1FBQ0FFLGFBQWE7WUFDWmxCLE1BQU07WUFDTkcsVUFBVTtZQUFPQyxVQUFVO1lBQzNCWSxTQUFTO1FBQ1Y7UUFDQUcsYUFBYTtZQUNabkIsTUFBTTtZQUNORyxVQUFVO1lBQU9DLFVBQVU7WUFDM0JZLFNBQVM7UUFDVjtRQUNBSSxVQUFVO1lBQ1RwQixNQUFNO1lBQ05HLFVBQVU7WUFBT0MsVUFBVTtRQUM1QjtRQUNBaUIsVUFBVTtZQUNUckIsTUFBTTtZQUNORyxVQUFVO1lBQU9DLFVBQVU7UUFDNUI7UUFDQWtCLGVBQWU7WUFDZHRCLE1BQU07WUFDTkcsVUFBVTtZQUFPQyxVQUFVO1lBQzNCWSxTQUFTO1FBQ1Y7UUFDQU8sUUFBUTtZQUNQdkIsTUFBTTtZQUNORyxVQUFVO1lBQU9DLFVBQVU7WUFDM0JZLFNBQVM7UUFDVjtRQUNBUSxnQ0FBZ0M7WUFDL0J4QixNQUFNO1lBQ05HLFVBQVU7WUFBT0MsVUFBVTtZQUMzQlksU0FBUztRQUNWO0lBQ0Q7QUFDRCxFQUFXIn0=