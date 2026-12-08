/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ export const packedFlashSchema = {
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
            nullable: false,
            format: 'date-time'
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
        title: {
            type: 'string',
            optional: false,
            nullable: false
        },
        summary: {
            type: 'string',
            optional: false,
            nullable: false
        },
        script: {
            type: 'string',
            optional: false,
            nullable: false
        },
        visibility: {
            type: 'string',
            optional: false,
            nullable: false,
            enum: [
                'private',
                'public'
            ]
        },
        likedCount: {
            type: 'number',
            optional: false,
            nullable: false
        },
        isLiked: {
            type: 'boolean',
            optional: true,
            nullable: false
        }
    }
};

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9tb2RlbHMvanNvbi1zY2hlbWEvZmxhc2gudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmV4cG9ydCBjb25zdCBwYWNrZWRGbGFzaFNjaGVtYSA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHRpZDoge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdGZvcm1hdDogJ2lkJyxcblx0XHRcdGV4YW1wbGU6ICd4eHh4eHh4eHh4Jyxcblx0XHR9LFxuXHRcdGNyZWF0ZWRBdDoge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdGZvcm1hdDogJ2RhdGUtdGltZScsXG5cdFx0fSxcblx0XHR1cGRhdGVkQXQ6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRmb3JtYXQ6ICdkYXRlLXRpbWUnLFxuXHRcdH0sXG5cdFx0dXNlcklkOiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0Zm9ybWF0OiAnaWQnLFxuXHRcdH0sXG5cdFx0dXNlcjoge1xuXHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRyZWY6ICdVc2VyTGl0ZScsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHR9LFxuXHRcdHRpdGxlOiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdH0sXG5cdFx0c3VtbWFyeToge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHR9LFxuXHRcdHNjcmlwdDoge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHR9LFxuXHRcdHZpc2liaWxpdHk6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRlbnVtOiBbJ3ByaXZhdGUnLCAncHVibGljJ10sXG5cdFx0fSxcblx0XHRsaWtlZENvdW50OiB7XG5cdFx0XHR0eXBlOiAnbnVtYmVyJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdH0sXG5cdFx0aXNMaWtlZDoge1xuXHRcdFx0dHlwZTogJ2Jvb2xlYW4nLFxuXHRcdFx0b3B0aW9uYWw6IHRydWUsIG51bGxhYmxlOiBmYWxzZSxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcbiJdLCJuYW1lcyI6WyJwYWNrZWRGbGFzaFNjaGVtYSIsInR5cGUiLCJwcm9wZXJ0aWVzIiwiaWQiLCJvcHRpb25hbCIsIm51bGxhYmxlIiwiZm9ybWF0IiwiZXhhbXBsZSIsImNyZWF0ZWRBdCIsInVwZGF0ZWRBdCIsInVzZXJJZCIsInVzZXIiLCJyZWYiLCJ0aXRsZSIsInN1bW1hcnkiLCJzY3JpcHQiLCJ2aXNpYmlsaXR5IiwiZW51bSIsImxpa2VkQ291bnQiLCJpc0xpa2VkIl0sIm1hcHBpbmdzIjoiQUFBQTs7O0NBR0MsR0FFRCxPQUFPLE1BQU1BLG9CQUFvQjtJQUNoQ0MsTUFBTTtJQUNOQyxZQUFZO1FBQ1hDLElBQUk7WUFDSEYsTUFBTTtZQUNORyxVQUFVO1lBQU9DLFVBQVU7WUFDM0JDLFFBQVE7WUFDUkMsU0FBUztRQUNWO1FBQ0FDLFdBQVc7WUFDVlAsTUFBTTtZQUNORyxVQUFVO1lBQU9DLFVBQVU7WUFDM0JDLFFBQVE7UUFDVDtRQUNBRyxXQUFXO1lBQ1ZSLE1BQU07WUFDTkcsVUFBVTtZQUFPQyxVQUFVO1lBQzNCQyxRQUFRO1FBQ1Q7UUFDQUksUUFBUTtZQUNQVCxNQUFNO1lBQ05HLFVBQVU7WUFBT0MsVUFBVTtZQUMzQkMsUUFBUTtRQUNUO1FBQ0FLLE1BQU07WUFDTFYsTUFBTTtZQUNOVyxLQUFLO1lBQ0xSLFVBQVU7WUFBT0MsVUFBVTtRQUM1QjtRQUNBUSxPQUFPO1lBQ05aLE1BQU07WUFDTkcsVUFBVTtZQUFPQyxVQUFVO1FBQzVCO1FBQ0FTLFNBQVM7WUFDUmIsTUFBTTtZQUNORyxVQUFVO1lBQU9DLFVBQVU7UUFDNUI7UUFDQVUsUUFBUTtZQUNQZCxNQUFNO1lBQ05HLFVBQVU7WUFBT0MsVUFBVTtRQUM1QjtRQUNBVyxZQUFZO1lBQ1hmLE1BQU07WUFDTkcsVUFBVTtZQUFPQyxVQUFVO1lBQzNCWSxNQUFNO2dCQUFDO2dCQUFXO2FBQVM7UUFDNUI7UUFDQUMsWUFBWTtZQUNYakIsTUFBTTtZQUNORyxVQUFVO1lBQU9DLFVBQVU7UUFDNUI7UUFDQWMsU0FBUztZQUNSbEIsTUFBTTtZQUNORyxVQUFVO1lBQU1DLFVBQVU7UUFDM0I7SUFDRDtBQUNELEVBQVcifQ==