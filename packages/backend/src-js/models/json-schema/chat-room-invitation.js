/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ export const packedChatRoomInvitationSchema = {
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
        userId: {
            type: 'string',
            optional: false,
            nullable: false
        },
        user: {
            type: 'object',
            optional: false,
            nullable: false,
            ref: 'UserLite'
        },
        roomId: {
            type: 'string',
            optional: false,
            nullable: false
        },
        room: {
            type: 'object',
            optional: false,
            nullable: false,
            ref: 'ChatRoom'
        }
    }
};

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9tb2RlbHMvanNvbi1zY2hlbWEvY2hhdC1yb29tLWludml0YXRpb24udHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmV4cG9ydCBjb25zdCBwYWNrZWRDaGF0Um9vbUludml0YXRpb25TY2hlbWEgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0aWQ6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0fSxcblx0XHRjcmVhdGVkQXQ6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0Zm9ybWF0OiAnZGF0ZS10aW1lJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdH0sXG5cdFx0dXNlcklkOiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdH0sXG5cdFx0dXNlcjoge1xuXHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdHJlZjogJ1VzZXJMaXRlJyxcblx0XHR9LFxuXHRcdHJvb21JZDoge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHR9LFxuXHRcdHJvb206IHtcblx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRyZWY6ICdDaGF0Um9vbScsXG5cdFx0fSxcblx0fSxcbn0gYXMgY29uc3Q7XG4iXSwibmFtZXMiOlsicGFja2VkQ2hhdFJvb21JbnZpdGF0aW9uU2NoZW1hIiwidHlwZSIsInByb3BlcnRpZXMiLCJpZCIsIm9wdGlvbmFsIiwibnVsbGFibGUiLCJjcmVhdGVkQXQiLCJmb3JtYXQiLCJ1c2VySWQiLCJ1c2VyIiwicmVmIiwicm9vbUlkIiwicm9vbSJdLCJtYXBwaW5ncyI6IkFBQUE7OztDQUdDLEdBRUQsT0FBTyxNQUFNQSxpQ0FBaUM7SUFDN0NDLE1BQU07SUFDTkMsWUFBWTtRQUNYQyxJQUFJO1lBQ0hGLE1BQU07WUFDTkcsVUFBVTtZQUFPQyxVQUFVO1FBQzVCO1FBQ0FDLFdBQVc7WUFDVkwsTUFBTTtZQUNOTSxRQUFRO1lBQ1JILFVBQVU7WUFBT0MsVUFBVTtRQUM1QjtRQUNBRyxRQUFRO1lBQ1BQLE1BQU07WUFDTkcsVUFBVTtZQUFPQyxVQUFVO1FBQzVCO1FBQ0FJLE1BQU07WUFDTFIsTUFBTTtZQUNORyxVQUFVO1lBQU9DLFVBQVU7WUFDM0JLLEtBQUs7UUFDTjtRQUNBQyxRQUFRO1lBQ1BWLE1BQU07WUFDTkcsVUFBVTtZQUFPQyxVQUFVO1FBQzVCO1FBQ0FPLE1BQU07WUFDTFgsTUFBTTtZQUNORyxVQUFVO1lBQU9DLFVBQVU7WUFDM0JLLEtBQUs7UUFDTjtJQUNEO0FBQ0QsRUFBVyJ9