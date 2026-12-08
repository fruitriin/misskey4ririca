/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ export const packedInviteCodeSchema = {
    type: 'object',
    properties: {
        id: {
            type: 'string',
            optional: false,
            nullable: false,
            format: 'id',
            example: 'xxxxxxxxxx'
        },
        code: {
            type: 'string',
            optional: false,
            nullable: false,
            example: 'GR6S02ERUA5VR'
        },
        expiresAt: {
            type: 'string',
            optional: false,
            nullable: true,
            format: 'date-time'
        },
        createdAt: {
            type: 'string',
            optional: false,
            nullable: false,
            format: 'date-time'
        },
        createdBy: {
            type: 'object',
            optional: false,
            nullable: true,
            ref: 'UserLite'
        },
        usedBy: {
            type: 'object',
            optional: false,
            nullable: true,
            ref: 'UserLite'
        },
        usedAt: {
            type: 'string',
            optional: false,
            nullable: true,
            format: 'date-time'
        },
        used: {
            type: 'boolean',
            optional: false,
            nullable: false
        }
    }
};

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9tb2RlbHMvanNvbi1zY2hlbWEvaW52aXRlLWNvZGUudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmV4cG9ydCBjb25zdCBwYWNrZWRJbnZpdGVDb2RlU2NoZW1hID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdGlkOiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0Zm9ybWF0OiAnaWQnLFxuXHRcdFx0ZXhhbXBsZTogJ3h4eHh4eHh4eHgnLFxuXHRcdH0sXG5cdFx0Y29kZToge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdGV4YW1wbGU6ICdHUjZTMDJFUlVBNVZSJyxcblx0XHR9LFxuXHRcdGV4cGlyZXNBdDoge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiB0cnVlLFxuXHRcdFx0Zm9ybWF0OiAnZGF0ZS10aW1lJyxcblx0XHR9LFxuXHRcdGNyZWF0ZWRBdDoge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdGZvcm1hdDogJ2RhdGUtdGltZScsXG5cdFx0fSxcblx0XHRjcmVhdGVkQnk6IHtcblx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogdHJ1ZSxcblx0XHRcdHJlZjogJ1VzZXJMaXRlJyxcblx0XHR9LFxuXHRcdHVzZWRCeToge1xuXHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiB0cnVlLFxuXHRcdFx0cmVmOiAnVXNlckxpdGUnLFxuXHRcdH0sXG5cdFx0dXNlZEF0OiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IHRydWUsXG5cdFx0XHRmb3JtYXQ6ICdkYXRlLXRpbWUnLFxuXHRcdH0sXG5cdFx0dXNlZDoge1xuXHRcdFx0dHlwZTogJ2Jvb2xlYW4nLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0fSxcblx0fSxcbn0gYXMgY29uc3Q7XG4iXSwibmFtZXMiOlsicGFja2VkSW52aXRlQ29kZVNjaGVtYSIsInR5cGUiLCJwcm9wZXJ0aWVzIiwiaWQiLCJvcHRpb25hbCIsIm51bGxhYmxlIiwiZm9ybWF0IiwiZXhhbXBsZSIsImNvZGUiLCJleHBpcmVzQXQiLCJjcmVhdGVkQXQiLCJjcmVhdGVkQnkiLCJyZWYiLCJ1c2VkQnkiLCJ1c2VkQXQiLCJ1c2VkIl0sIm1hcHBpbmdzIjoiQUFBQTs7O0NBR0MsR0FFRCxPQUFPLE1BQU1BLHlCQUF5QjtJQUNyQ0MsTUFBTTtJQUNOQyxZQUFZO1FBQ1hDLElBQUk7WUFDSEYsTUFBTTtZQUNORyxVQUFVO1lBQU9DLFVBQVU7WUFDM0JDLFFBQVE7WUFDUkMsU0FBUztRQUNWO1FBQ0FDLE1BQU07WUFDTFAsTUFBTTtZQUNORyxVQUFVO1lBQU9DLFVBQVU7WUFDM0JFLFNBQVM7UUFDVjtRQUNBRSxXQUFXO1lBQ1ZSLE1BQU07WUFDTkcsVUFBVTtZQUFPQyxVQUFVO1lBQzNCQyxRQUFRO1FBQ1Q7UUFDQUksV0FBVztZQUNWVCxNQUFNO1lBQ05HLFVBQVU7WUFBT0MsVUFBVTtZQUMzQkMsUUFBUTtRQUNUO1FBQ0FLLFdBQVc7WUFDVlYsTUFBTTtZQUNORyxVQUFVO1lBQU9DLFVBQVU7WUFDM0JPLEtBQUs7UUFDTjtRQUNBQyxRQUFRO1lBQ1BaLE1BQU07WUFDTkcsVUFBVTtZQUFPQyxVQUFVO1lBQzNCTyxLQUFLO1FBQ047UUFDQUUsUUFBUTtZQUNQYixNQUFNO1lBQ05HLFVBQVU7WUFBT0MsVUFBVTtZQUMzQkMsUUFBUTtRQUNUO1FBQ0FTLE1BQU07WUFDTGQsTUFBTTtZQUNORyxVQUFVO1lBQU9DLFVBQVU7UUFDNUI7SUFDRDtBQUNELEVBQVcifQ==