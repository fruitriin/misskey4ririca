/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ export const packedAnnouncementSchema = {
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
        updatedAt: {
            type: 'string',
            optional: false,
            nullable: true,
            format: 'date-time'
        },
        text: {
            type: 'string',
            optional: false,
            nullable: false
        },
        title: {
            type: 'string',
            optional: false,
            nullable: false
        },
        imageUrl: {
            type: 'string',
            optional: false,
            nullable: true
        },
        icon: {
            type: 'string',
            optional: false,
            nullable: false,
            enum: [
                'info',
                'warning',
                'error',
                'success'
            ]
        },
        display: {
            type: 'string',
            optional: false,
            nullable: false,
            enum: [
                'dialog',
                'normal',
                'banner'
            ]
        },
        needConfirmationToRead: {
            type: 'boolean',
            optional: false,
            nullable: false
        },
        silence: {
            type: 'boolean',
            optional: false,
            nullable: false
        },
        forYou: {
            type: 'boolean',
            optional: false,
            nullable: false
        },
        isRead: {
            type: 'boolean',
            optional: true,
            nullable: false
        }
    }
};

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9tb2RlbHMvanNvbi1zY2hlbWEvYW5ub3VuY2VtZW50LnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5leHBvcnQgY29uc3QgcGFja2VkQW5ub3VuY2VtZW50U2NoZW1hID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdGlkOiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0Zm9ybWF0OiAnaWQnLFxuXHRcdFx0ZXhhbXBsZTogJ3h4eHh4eHh4eHgnLFxuXHRcdH0sXG5cdFx0Y3JlYXRlZEF0OiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0Zm9ybWF0OiAnZGF0ZS10aW1lJyxcblx0XHR9LFxuXHRcdHVwZGF0ZWRBdDoge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiB0cnVlLFxuXHRcdFx0Zm9ybWF0OiAnZGF0ZS10aW1lJyxcblx0XHR9LFxuXHRcdHRleHQ6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0fSxcblx0XHR0aXRsZToge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHR9LFxuXHRcdGltYWdlVXJsOiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IHRydWUsXG5cdFx0fSxcblx0XHRpY29uOiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0ZW51bTogWydpbmZvJywgJ3dhcm5pbmcnLCAnZXJyb3InLCAnc3VjY2VzcyddLFxuXHRcdH0sXG5cdFx0ZGlzcGxheToge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdGVudW06IFsnZGlhbG9nJywgJ25vcm1hbCcsICdiYW5uZXInXSxcblx0XHR9LFxuXHRcdG5lZWRDb25maXJtYXRpb25Ub1JlYWQ6IHtcblx0XHRcdHR5cGU6ICdib29sZWFuJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdH0sXG5cdFx0c2lsZW5jZToge1xuXHRcdFx0dHlwZTogJ2Jvb2xlYW4nLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0fSxcblx0XHRmb3JZb3U6IHtcblx0XHRcdHR5cGU6ICdib29sZWFuJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdH0sXG5cdFx0aXNSZWFkOiB7XG5cdFx0XHR0eXBlOiAnYm9vbGVhbicsXG5cdFx0XHRvcHRpb25hbDogdHJ1ZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdH0sXG5cdH0sXG59IGFzIGNvbnN0O1xuIl0sIm5hbWVzIjpbInBhY2tlZEFubm91bmNlbWVudFNjaGVtYSIsInR5cGUiLCJwcm9wZXJ0aWVzIiwiaWQiLCJvcHRpb25hbCIsIm51bGxhYmxlIiwiZm9ybWF0IiwiZXhhbXBsZSIsImNyZWF0ZWRBdCIsInVwZGF0ZWRBdCIsInRleHQiLCJ0aXRsZSIsImltYWdlVXJsIiwiaWNvbiIsImVudW0iLCJkaXNwbGF5IiwibmVlZENvbmZpcm1hdGlvblRvUmVhZCIsInNpbGVuY2UiLCJmb3JZb3UiLCJpc1JlYWQiXSwibWFwcGluZ3MiOiJBQUFBOzs7Q0FHQyxHQUVELE9BQU8sTUFBTUEsMkJBQTJCO0lBQ3ZDQyxNQUFNO0lBQ05DLFlBQVk7UUFDWEMsSUFBSTtZQUNIRixNQUFNO1lBQ05HLFVBQVU7WUFBT0MsVUFBVTtZQUMzQkMsUUFBUTtZQUNSQyxTQUFTO1FBQ1Y7UUFDQUMsV0FBVztZQUNWUCxNQUFNO1lBQ05HLFVBQVU7WUFBT0MsVUFBVTtZQUMzQkMsUUFBUTtRQUNUO1FBQ0FHLFdBQVc7WUFDVlIsTUFBTTtZQUNORyxVQUFVO1lBQU9DLFVBQVU7WUFDM0JDLFFBQVE7UUFDVDtRQUNBSSxNQUFNO1lBQ0xULE1BQU07WUFDTkcsVUFBVTtZQUFPQyxVQUFVO1FBQzVCO1FBQ0FNLE9BQU87WUFDTlYsTUFBTTtZQUNORyxVQUFVO1lBQU9DLFVBQVU7UUFDNUI7UUFDQU8sVUFBVTtZQUNUWCxNQUFNO1lBQ05HLFVBQVU7WUFBT0MsVUFBVTtRQUM1QjtRQUNBUSxNQUFNO1lBQ0xaLE1BQU07WUFDTkcsVUFBVTtZQUFPQyxVQUFVO1lBQzNCUyxNQUFNO2dCQUFDO2dCQUFRO2dCQUFXO2dCQUFTO2FBQVU7UUFDOUM7UUFDQUMsU0FBUztZQUNSZCxNQUFNO1lBQ05HLFVBQVU7WUFBT0MsVUFBVTtZQUMzQlMsTUFBTTtnQkFBQztnQkFBVTtnQkFBVTthQUFTO1FBQ3JDO1FBQ0FFLHdCQUF3QjtZQUN2QmYsTUFBTTtZQUNORyxVQUFVO1lBQU9DLFVBQVU7UUFDNUI7UUFDQVksU0FBUztZQUNSaEIsTUFBTTtZQUNORyxVQUFVO1lBQU9DLFVBQVU7UUFDNUI7UUFDQWEsUUFBUTtZQUNQakIsTUFBTTtZQUNORyxVQUFVO1lBQU9DLFVBQVU7UUFDNUI7UUFDQWMsUUFBUTtZQUNQbEIsTUFBTTtZQUNORyxVQUFVO1lBQU1DLFVBQVU7UUFDM0I7SUFDRDtBQUNELEVBQVcifQ==