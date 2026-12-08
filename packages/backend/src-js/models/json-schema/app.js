/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ export const packedAppSchema = {
    type: 'object',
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
        callbackUrl: {
            type: 'string',
            optional: false,
            nullable: true
        },
        permission: {
            type: 'array',
            optional: false,
            nullable: false,
            items: {
                type: 'string',
                optional: false,
                nullable: false
            }
        },
        secret: {
            type: 'string',
            optional: true,
            nullable: false
        },
        isAuthorized: {
            type: 'boolean',
            optional: true,
            nullable: false
        }
    }
};

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9tb2RlbHMvanNvbi1zY2hlbWEvYXBwLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5leHBvcnQgY29uc3QgcGFja2VkQXBwU2NoZW1hID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdGlkOiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdH0sXG5cdFx0bmFtZToge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHR9LFxuXHRcdGNhbGxiYWNrVXJsOiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IHRydWUsXG5cdFx0fSxcblx0XHRwZXJtaXNzaW9uOiB7XG5cdFx0XHR0eXBlOiAnYXJyYXknLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRpdGVtczoge1xuXHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHR9LFxuXHRcdH0sXG5cdFx0c2VjcmV0OiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdG9wdGlvbmFsOiB0cnVlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0fSxcblx0XHRpc0F1dGhvcml6ZWQ6IHtcblx0XHRcdHR5cGU6ICdib29sZWFuJyxcblx0XHRcdG9wdGlvbmFsOiB0cnVlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0fSxcblx0fSxcbn0gYXMgY29uc3Q7XG4iXSwibmFtZXMiOlsicGFja2VkQXBwU2NoZW1hIiwidHlwZSIsInByb3BlcnRpZXMiLCJpZCIsIm9wdGlvbmFsIiwibnVsbGFibGUiLCJuYW1lIiwiY2FsbGJhY2tVcmwiLCJwZXJtaXNzaW9uIiwiaXRlbXMiLCJzZWNyZXQiLCJpc0F1dGhvcml6ZWQiXSwibWFwcGluZ3MiOiJBQUFBOzs7Q0FHQyxHQUVELE9BQU8sTUFBTUEsa0JBQWtCO0lBQzlCQyxNQUFNO0lBQ05DLFlBQVk7UUFDWEMsSUFBSTtZQUNIRixNQUFNO1lBQ05HLFVBQVU7WUFBT0MsVUFBVTtRQUM1QjtRQUNBQyxNQUFNO1lBQ0xMLE1BQU07WUFDTkcsVUFBVTtZQUFPQyxVQUFVO1FBQzVCO1FBQ0FFLGFBQWE7WUFDWk4sTUFBTTtZQUNORyxVQUFVO1lBQU9DLFVBQVU7UUFDNUI7UUFDQUcsWUFBWTtZQUNYUCxNQUFNO1lBQ05HLFVBQVU7WUFBT0MsVUFBVTtZQUMzQkksT0FBTztnQkFDTlIsTUFBTTtnQkFDTkcsVUFBVTtnQkFBT0MsVUFBVTtZQUM1QjtRQUNEO1FBQ0FLLFFBQVE7WUFDUFQsTUFBTTtZQUNORyxVQUFVO1lBQU1DLFVBQVU7UUFDM0I7UUFDQU0sY0FBYztZQUNiVixNQUFNO1lBQ05HLFVBQVU7WUFBTUMsVUFBVTtRQUMzQjtJQUNEO0FBQ0QsRUFBVyJ9