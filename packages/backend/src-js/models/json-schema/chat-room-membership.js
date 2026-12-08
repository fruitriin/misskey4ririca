/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ export const packedChatRoomMembershipSchema = {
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
            optional: true,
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
            optional: true,
            nullable: false,
            ref: 'ChatRoom'
        }
    }
};

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9tb2RlbHMvanNvbi1zY2hlbWEvY2hhdC1yb29tLW1lbWJlcnNoaXAudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmV4cG9ydCBjb25zdCBwYWNrZWRDaGF0Um9vbU1lbWJlcnNoaXBTY2hlbWEgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0aWQ6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0fSxcblx0XHRjcmVhdGVkQXQ6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0Zm9ybWF0OiAnZGF0ZS10aW1lJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdH0sXG5cdFx0dXNlcklkOiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdH0sXG5cdFx0dXNlcjoge1xuXHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRvcHRpb25hbDogdHJ1ZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0cmVmOiAnVXNlckxpdGUnLFxuXHRcdH0sXG5cdFx0cm9vbUlkOiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdH0sXG5cdFx0cm9vbToge1xuXHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRvcHRpb25hbDogdHJ1ZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0cmVmOiAnQ2hhdFJvb20nLFxuXHRcdH0sXG5cdH0sXG59IGFzIGNvbnN0O1xuIl0sIm5hbWVzIjpbInBhY2tlZENoYXRSb29tTWVtYmVyc2hpcFNjaGVtYSIsInR5cGUiLCJwcm9wZXJ0aWVzIiwiaWQiLCJvcHRpb25hbCIsIm51bGxhYmxlIiwiY3JlYXRlZEF0IiwiZm9ybWF0IiwidXNlcklkIiwidXNlciIsInJlZiIsInJvb21JZCIsInJvb20iXSwibWFwcGluZ3MiOiJBQUFBOzs7Q0FHQyxHQUVELE9BQU8sTUFBTUEsaUNBQWlDO0lBQzdDQyxNQUFNO0lBQ05DLFlBQVk7UUFDWEMsSUFBSTtZQUNIRixNQUFNO1lBQ05HLFVBQVU7WUFBT0MsVUFBVTtRQUM1QjtRQUNBQyxXQUFXO1lBQ1ZMLE1BQU07WUFDTk0sUUFBUTtZQUNSSCxVQUFVO1lBQU9DLFVBQVU7UUFDNUI7UUFDQUcsUUFBUTtZQUNQUCxNQUFNO1lBQ05HLFVBQVU7WUFBT0MsVUFBVTtRQUM1QjtRQUNBSSxNQUFNO1lBQ0xSLE1BQU07WUFDTkcsVUFBVTtZQUFNQyxVQUFVO1lBQzFCSyxLQUFLO1FBQ047UUFDQUMsUUFBUTtZQUNQVixNQUFNO1lBQ05HLFVBQVU7WUFBT0MsVUFBVTtRQUM1QjtRQUNBTyxNQUFNO1lBQ0xYLE1BQU07WUFDTkcsVUFBVTtZQUFNQyxVQUFVO1lBQzFCSyxLQUFLO1FBQ047SUFDRDtBQUNELEVBQVcifQ==