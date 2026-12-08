/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ export const packedAbuseReportNotificationRecipientSchema = {
    type: 'object',
    properties: {
        id: {
            type: 'string',
            optional: false,
            nullable: false
        },
        isActive: {
            type: 'boolean',
            optional: false,
            nullable: false
        },
        updatedAt: {
            type: 'string',
            format: 'date-time',
            optional: false,
            nullable: false
        },
        name: {
            type: 'string',
            optional: false,
            nullable: false
        },
        method: {
            type: 'string',
            optional: false,
            nullable: false,
            enum: [
                'email',
                'webhook'
            ]
        },
        userId: {
            type: 'string',
            optional: true,
            nullable: false
        },
        user: {
            type: 'object',
            optional: true,
            nullable: false,
            ref: 'UserLite'
        },
        systemWebhookId: {
            type: 'string',
            optional: true,
            nullable: false
        },
        systemWebhook: {
            type: 'object',
            optional: true,
            nullable: false,
            ref: 'SystemWebhook'
        }
    }
};

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9tb2RlbHMvanNvbi1zY2hlbWEvYWJ1c2UtcmVwb3J0LW5vdGlmaWNhdGlvbi1yZWNpcGllbnQudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmV4cG9ydCBjb25zdCBwYWNrZWRBYnVzZVJlcG9ydE5vdGlmaWNhdGlvblJlY2lwaWVudFNjaGVtYSA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHRpZDoge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHR9LFxuXHRcdGlzQWN0aXZlOiB7XG5cdFx0XHR0eXBlOiAnYm9vbGVhbicsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHR9LFxuXHRcdHVwZGF0ZWRBdDoge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRmb3JtYXQ6ICdkYXRlLXRpbWUnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0fSxcblx0XHRuYW1lOiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdH0sXG5cdFx0bWV0aG9kOiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0ZW51bTogWydlbWFpbCcsICd3ZWJob29rJ10sXG5cdFx0fSxcblx0XHR1c2VySWQ6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0b3B0aW9uYWw6IHRydWUsIG51bGxhYmxlOiBmYWxzZSxcblx0XHR9LFxuXHRcdHVzZXI6IHtcblx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0b3B0aW9uYWw6IHRydWUsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdHJlZjogJ1VzZXJMaXRlJyxcblx0XHR9LFxuXHRcdHN5c3RlbVdlYmhvb2tJZDoge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRvcHRpb25hbDogdHJ1ZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdH0sXG5cdFx0c3lzdGVtV2ViaG9vazoge1xuXHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRvcHRpb25hbDogdHJ1ZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0cmVmOiAnU3lzdGVtV2ViaG9vaycsXG5cdFx0fSxcblx0fSxcbn0gYXMgY29uc3Q7XG4iXSwibmFtZXMiOlsicGFja2VkQWJ1c2VSZXBvcnROb3RpZmljYXRpb25SZWNpcGllbnRTY2hlbWEiLCJ0eXBlIiwicHJvcGVydGllcyIsImlkIiwib3B0aW9uYWwiLCJudWxsYWJsZSIsImlzQWN0aXZlIiwidXBkYXRlZEF0IiwiZm9ybWF0IiwibmFtZSIsIm1ldGhvZCIsImVudW0iLCJ1c2VySWQiLCJ1c2VyIiwicmVmIiwic3lzdGVtV2ViaG9va0lkIiwic3lzdGVtV2ViaG9vayJdLCJtYXBwaW5ncyI6IkFBQUE7OztDQUdDLEdBRUQsT0FBTyxNQUFNQSwrQ0FBK0M7SUFDM0RDLE1BQU07SUFDTkMsWUFBWTtRQUNYQyxJQUFJO1lBQ0hGLE1BQU07WUFDTkcsVUFBVTtZQUFPQyxVQUFVO1FBQzVCO1FBQ0FDLFVBQVU7WUFDVEwsTUFBTTtZQUNORyxVQUFVO1lBQU9DLFVBQVU7UUFDNUI7UUFDQUUsV0FBVztZQUNWTixNQUFNO1lBQ05PLFFBQVE7WUFDUkosVUFBVTtZQUFPQyxVQUFVO1FBQzVCO1FBQ0FJLE1BQU07WUFDTFIsTUFBTTtZQUNORyxVQUFVO1lBQU9DLFVBQVU7UUFDNUI7UUFDQUssUUFBUTtZQUNQVCxNQUFNO1lBQ05HLFVBQVU7WUFBT0MsVUFBVTtZQUMzQk0sTUFBTTtnQkFBQztnQkFBUzthQUFVO1FBQzNCO1FBQ0FDLFFBQVE7WUFDUFgsTUFBTTtZQUNORyxVQUFVO1lBQU1DLFVBQVU7UUFDM0I7UUFDQVEsTUFBTTtZQUNMWixNQUFNO1lBQ05HLFVBQVU7WUFBTUMsVUFBVTtZQUMxQlMsS0FBSztRQUNOO1FBQ0FDLGlCQUFpQjtZQUNoQmQsTUFBTTtZQUNORyxVQUFVO1lBQU1DLFVBQVU7UUFDM0I7UUFDQVcsZUFBZTtZQUNkZixNQUFNO1lBQ05HLFVBQVU7WUFBTUMsVUFBVTtZQUMxQlMsS0FBSztRQUNOO0lBQ0Q7QUFDRCxFQUFXIn0=