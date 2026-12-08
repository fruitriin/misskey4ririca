/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ export const packedUserListSchema = {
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
        name: {
            type: 'string',
            optional: false,
            nullable: false
        },
        userIds: {
            type: 'array',
            nullable: false,
            optional: true,
            items: {
                type: 'string',
                nullable: false,
                optional: false,
                format: 'id'
            }
        },
        isPublic: {
            type: 'boolean',
            nullable: false,
            optional: false
        }
    }
};

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9tb2RlbHMvanNvbi1zY2hlbWEvdXNlci1saXN0LnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5leHBvcnQgY29uc3QgcGFja2VkVXNlckxpc3RTY2hlbWEgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0aWQ6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRmb3JtYXQ6ICdpZCcsXG5cdFx0XHRleGFtcGxlOiAneHh4eHh4eHh4eCcsXG5cdFx0fSxcblx0XHRjcmVhdGVkQXQ6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRmb3JtYXQ6ICdkYXRlLXRpbWUnLFxuXHRcdH0sXG5cdFx0bmFtZToge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHR9LFxuXHRcdHVzZXJJZHM6IHtcblx0XHRcdHR5cGU6ICdhcnJheScsXG5cdFx0XHRudWxsYWJsZTogZmFsc2UsIG9wdGlvbmFsOiB0cnVlLFxuXHRcdFx0aXRlbXM6IHtcblx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdG51bGxhYmxlOiBmYWxzZSwgb3B0aW9uYWw6IGZhbHNlLFxuXHRcdFx0XHRmb3JtYXQ6ICdpZCcsXG5cdFx0XHR9LFxuXHRcdH0sXG5cdFx0aXNQdWJsaWM6IHtcblx0XHRcdHR5cGU6ICdib29sZWFuJyxcblx0XHRcdG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcbiJdLCJuYW1lcyI6WyJwYWNrZWRVc2VyTGlzdFNjaGVtYSIsInR5cGUiLCJwcm9wZXJ0aWVzIiwiaWQiLCJvcHRpb25hbCIsIm51bGxhYmxlIiwiZm9ybWF0IiwiZXhhbXBsZSIsImNyZWF0ZWRBdCIsIm5hbWUiLCJ1c2VySWRzIiwiaXRlbXMiLCJpc1B1YmxpYyJdLCJtYXBwaW5ncyI6IkFBQUE7OztDQUdDLEdBRUQsT0FBTyxNQUFNQSx1QkFBdUI7SUFDbkNDLE1BQU07SUFDTkMsWUFBWTtRQUNYQyxJQUFJO1lBQ0hGLE1BQU07WUFDTkcsVUFBVTtZQUFPQyxVQUFVO1lBQzNCQyxRQUFRO1lBQ1JDLFNBQVM7UUFDVjtRQUNBQyxXQUFXO1lBQ1ZQLE1BQU07WUFDTkcsVUFBVTtZQUFPQyxVQUFVO1lBQzNCQyxRQUFRO1FBQ1Q7UUFDQUcsTUFBTTtZQUNMUixNQUFNO1lBQ05HLFVBQVU7WUFBT0MsVUFBVTtRQUM1QjtRQUNBSyxTQUFTO1lBQ1JULE1BQU07WUFDTkksVUFBVTtZQUFPRCxVQUFVO1lBQzNCTyxPQUFPO2dCQUNOVixNQUFNO2dCQUNOSSxVQUFVO2dCQUFPRCxVQUFVO2dCQUMzQkUsUUFBUTtZQUNUO1FBQ0Q7UUFDQU0sVUFBVTtZQUNUWCxNQUFNO1lBQ05JLFVBQVU7WUFDVkQsVUFBVTtRQUNYO0lBQ0Q7QUFDRCxFQUFXIn0=