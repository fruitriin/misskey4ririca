/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ export const packedChannelSchema = {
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
        lastNotedAt: {
            type: 'string',
            nullable: true,
            optional: false,
            format: 'date-time'
        },
        name: {
            type: 'string',
            optional: false,
            nullable: false
        },
        description: {
            type: 'string',
            optional: false,
            nullable: true
        },
        userId: {
            type: 'string',
            nullable: true,
            optional: false,
            format: 'id'
        },
        bannerUrl: {
            type: 'string',
            format: 'url',
            nullable: true,
            optional: false
        },
        bannerId: {
            type: 'string',
            nullable: true,
            optional: false,
            format: 'id'
        },
        pinnedNoteIds: {
            type: 'array',
            nullable: false,
            optional: false,
            items: {
                type: 'string',
                format: 'id'
            }
        },
        color: {
            type: 'string',
            optional: false,
            nullable: false
        },
        isArchived: {
            type: 'boolean',
            optional: false,
            nullable: false
        },
        usersCount: {
            type: 'number',
            nullable: false,
            optional: false
        },
        notesCount: {
            type: 'number',
            nullable: false,
            optional: false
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
        isFollowing: {
            type: 'boolean',
            optional: true,
            nullable: false
        },
        isFavorited: {
            type: 'boolean',
            optional: true,
            nullable: false
        },
        isMuting: {
            type: 'boolean',
            optional: true,
            nullable: false
        },
        pinnedNotes: {
            type: 'array',
            optional: true,
            nullable: false,
            items: {
                type: 'object',
                optional: false,
                nullable: false,
                ref: 'Note'
            }
        }
    }
};

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9tb2RlbHMvanNvbi1zY2hlbWEvY2hhbm5lbC50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuZXhwb3J0IGNvbnN0IHBhY2tlZENoYW5uZWxTY2hlbWEgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0aWQ6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRmb3JtYXQ6ICdpZCcsXG5cdFx0XHRleGFtcGxlOiAneHh4eHh4eHh4eCcsXG5cdFx0fSxcblx0XHRjcmVhdGVkQXQ6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRmb3JtYXQ6ICdkYXRlLXRpbWUnLFxuXHRcdH0sXG5cdFx0bGFzdE5vdGVkQXQ6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0bnVsbGFibGU6IHRydWUsIG9wdGlvbmFsOiBmYWxzZSxcblx0XHRcdGZvcm1hdDogJ2RhdGUtdGltZScsXG5cdFx0fSxcblx0XHRuYW1lOiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdH0sXG5cdFx0ZGVzY3JpcHRpb246IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogdHJ1ZSxcblx0XHR9LFxuXHRcdHVzZXJJZDoge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRudWxsYWJsZTogdHJ1ZSwgb3B0aW9uYWw6IGZhbHNlLFxuXHRcdFx0Zm9ybWF0OiAnaWQnLFxuXHRcdH0sXG5cdFx0YmFubmVyVXJsOiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdGZvcm1hdDogJ3VybCcsXG5cdFx0XHRudWxsYWJsZTogdHJ1ZSwgb3B0aW9uYWw6IGZhbHNlLFxuXHRcdH0sXG5cdFx0YmFubmVySWQ6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0bnVsbGFibGU6IHRydWUsIG9wdGlvbmFsOiBmYWxzZSxcblx0XHRcdGZvcm1hdDogJ2lkJyxcblx0XHR9LFxuXHRcdHBpbm5lZE5vdGVJZHM6IHtcblx0XHRcdHR5cGU6ICdhcnJheScsXG5cdFx0XHRudWxsYWJsZTogZmFsc2UsIG9wdGlvbmFsOiBmYWxzZSxcblx0XHRcdGl0ZW1zOiB7XG5cdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRmb3JtYXQ6ICdpZCcsXG5cdFx0XHR9LFxuXHRcdH0sXG5cdFx0Y29sb3I6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0fSxcblx0XHRpc0FyY2hpdmVkOiB7XG5cdFx0XHR0eXBlOiAnYm9vbGVhbicsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHR9LFxuXHRcdHVzZXJzQ291bnQ6IHtcblx0XHRcdHR5cGU6ICdudW1iZXInLFxuXHRcdFx0bnVsbGFibGU6IGZhbHNlLCBvcHRpb25hbDogZmFsc2UsXG5cdFx0fSxcblx0XHRub3Rlc0NvdW50OiB7XG5cdFx0XHR0eXBlOiAnbnVtYmVyJyxcblx0XHRcdG51bGxhYmxlOiBmYWxzZSwgb3B0aW9uYWw6IGZhbHNlLFxuXHRcdH0sXG5cdFx0aXNTZW5zaXRpdmU6IHtcblx0XHRcdHR5cGU6ICdib29sZWFuJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdH0sXG5cdFx0YWxsb3dSZW5vdGVUb0V4dGVybmFsOiB7XG5cdFx0XHR0eXBlOiAnYm9vbGVhbicsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHR9LFxuXHRcdGlzRm9sbG93aW5nOiB7XG5cdFx0XHR0eXBlOiAnYm9vbGVhbicsXG5cdFx0XHRvcHRpb25hbDogdHJ1ZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdH0sXG5cdFx0aXNGYXZvcml0ZWQ6IHtcblx0XHRcdHR5cGU6ICdib29sZWFuJyxcblx0XHRcdG9wdGlvbmFsOiB0cnVlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0fSxcblx0XHRpc011dGluZzoge1xuXHRcdFx0dHlwZTogJ2Jvb2xlYW4nLFxuXHRcdFx0b3B0aW9uYWw6IHRydWUsIG51bGxhYmxlOiBmYWxzZSxcblx0XHR9LFxuXHRcdHBpbm5lZE5vdGVzOiB7XG5cdFx0XHR0eXBlOiAnYXJyYXknLFxuXHRcdFx0b3B0aW9uYWw6IHRydWUsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdGl0ZW1zOiB7XG5cdFx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdFx0cmVmOiAnTm90ZScsXG5cdFx0XHR9LFxuXHRcdH0sXG5cdH0sXG59IGFzIGNvbnN0O1xuIl0sIm5hbWVzIjpbInBhY2tlZENoYW5uZWxTY2hlbWEiLCJ0eXBlIiwicHJvcGVydGllcyIsImlkIiwib3B0aW9uYWwiLCJudWxsYWJsZSIsImZvcm1hdCIsImV4YW1wbGUiLCJjcmVhdGVkQXQiLCJsYXN0Tm90ZWRBdCIsIm5hbWUiLCJkZXNjcmlwdGlvbiIsInVzZXJJZCIsImJhbm5lclVybCIsImJhbm5lcklkIiwicGlubmVkTm90ZUlkcyIsIml0ZW1zIiwiY29sb3IiLCJpc0FyY2hpdmVkIiwidXNlcnNDb3VudCIsIm5vdGVzQ291bnQiLCJpc1NlbnNpdGl2ZSIsImFsbG93UmVub3RlVG9FeHRlcm5hbCIsImlzRm9sbG93aW5nIiwiaXNGYXZvcml0ZWQiLCJpc011dGluZyIsInBpbm5lZE5vdGVzIiwicmVmIl0sIm1hcHBpbmdzIjoiQUFBQTs7O0NBR0MsR0FFRCxPQUFPLE1BQU1BLHNCQUFzQjtJQUNsQ0MsTUFBTTtJQUNOQyxZQUFZO1FBQ1hDLElBQUk7WUFDSEYsTUFBTTtZQUNORyxVQUFVO1lBQU9DLFVBQVU7WUFDM0JDLFFBQVE7WUFDUkMsU0FBUztRQUNWO1FBQ0FDLFdBQVc7WUFDVlAsTUFBTTtZQUNORyxVQUFVO1lBQU9DLFVBQVU7WUFDM0JDLFFBQVE7UUFDVDtRQUNBRyxhQUFhO1lBQ1pSLE1BQU07WUFDTkksVUFBVTtZQUFNRCxVQUFVO1lBQzFCRSxRQUFRO1FBQ1Q7UUFDQUksTUFBTTtZQUNMVCxNQUFNO1lBQ05HLFVBQVU7WUFBT0MsVUFBVTtRQUM1QjtRQUNBTSxhQUFhO1lBQ1pWLE1BQU07WUFDTkcsVUFBVTtZQUFPQyxVQUFVO1FBQzVCO1FBQ0FPLFFBQVE7WUFDUFgsTUFBTTtZQUNOSSxVQUFVO1lBQU1ELFVBQVU7WUFDMUJFLFFBQVE7UUFDVDtRQUNBTyxXQUFXO1lBQ1ZaLE1BQU07WUFDTkssUUFBUTtZQUNSRCxVQUFVO1lBQU1ELFVBQVU7UUFDM0I7UUFDQVUsVUFBVTtZQUNUYixNQUFNO1lBQ05JLFVBQVU7WUFBTUQsVUFBVTtZQUMxQkUsUUFBUTtRQUNUO1FBQ0FTLGVBQWU7WUFDZGQsTUFBTTtZQUNOSSxVQUFVO1lBQU9ELFVBQVU7WUFDM0JZLE9BQU87Z0JBQ05mLE1BQU07Z0JBQ05LLFFBQVE7WUFDVDtRQUNEO1FBQ0FXLE9BQU87WUFDTmhCLE1BQU07WUFDTkcsVUFBVTtZQUFPQyxVQUFVO1FBQzVCO1FBQ0FhLFlBQVk7WUFDWGpCLE1BQU07WUFDTkcsVUFBVTtZQUFPQyxVQUFVO1FBQzVCO1FBQ0FjLFlBQVk7WUFDWGxCLE1BQU07WUFDTkksVUFBVTtZQUFPRCxVQUFVO1FBQzVCO1FBQ0FnQixZQUFZO1lBQ1huQixNQUFNO1lBQ05JLFVBQVU7WUFBT0QsVUFBVTtRQUM1QjtRQUNBaUIsYUFBYTtZQUNacEIsTUFBTTtZQUNORyxVQUFVO1lBQU9DLFVBQVU7UUFDNUI7UUFDQWlCLHVCQUF1QjtZQUN0QnJCLE1BQU07WUFDTkcsVUFBVTtZQUFPQyxVQUFVO1FBQzVCO1FBQ0FrQixhQUFhO1lBQ1p0QixNQUFNO1lBQ05HLFVBQVU7WUFBTUMsVUFBVTtRQUMzQjtRQUNBbUIsYUFBYTtZQUNadkIsTUFBTTtZQUNORyxVQUFVO1lBQU1DLFVBQVU7UUFDM0I7UUFDQW9CLFVBQVU7WUFDVHhCLE1BQU07WUFDTkcsVUFBVTtZQUFNQyxVQUFVO1FBQzNCO1FBQ0FxQixhQUFhO1lBQ1p6QixNQUFNO1lBQ05HLFVBQVU7WUFBTUMsVUFBVTtZQUMxQlcsT0FBTztnQkFDTmYsTUFBTTtnQkFDTkcsVUFBVTtnQkFBT0MsVUFBVTtnQkFDM0JzQixLQUFLO1lBQ047UUFDRDtJQUNEO0FBQ0QsRUFBVyJ9