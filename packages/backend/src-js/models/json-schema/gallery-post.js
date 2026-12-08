/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ export const packedGalleryPostSchema = {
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
        description: {
            type: 'string',
            optional: false,
            nullable: true
        },
        fileIds: {
            type: 'array',
            optional: true,
            nullable: false,
            items: {
                type: 'string',
                optional: false,
                nullable: false,
                format: 'id'
            }
        },
        files: {
            type: 'array',
            optional: true,
            nullable: false,
            items: {
                type: 'object',
                optional: false,
                nullable: false,
                ref: 'DriveFile'
            }
        },
        tags: {
            type: 'array',
            optional: true,
            nullable: false,
            items: {
                type: 'string',
                optional: false,
                nullable: false
            }
        },
        isSensitive: {
            type: 'boolean',
            optional: false,
            nullable: false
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

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9tb2RlbHMvanNvbi1zY2hlbWEvZ2FsbGVyeS1wb3N0LnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5leHBvcnQgY29uc3QgcGFja2VkR2FsbGVyeVBvc3RTY2hlbWEgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0aWQ6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRmb3JtYXQ6ICdpZCcsXG5cdFx0XHRleGFtcGxlOiAneHh4eHh4eHh4eCcsXG5cdFx0fSxcblx0XHRjcmVhdGVkQXQ6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRmb3JtYXQ6ICdkYXRlLXRpbWUnLFxuXHRcdH0sXG5cdFx0dXBkYXRlZEF0OiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0Zm9ybWF0OiAnZGF0ZS10aW1lJyxcblx0XHR9LFxuXHRcdHVzZXJJZDoge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdGZvcm1hdDogJ2lkJyxcblx0XHR9LFxuXHRcdHVzZXI6IHtcblx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0cmVmOiAnVXNlckxpdGUnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0fSxcblx0XHR0aXRsZToge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHR9LFxuXHRcdGRlc2NyaXB0aW9uOiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IHRydWUsXG5cdFx0fSxcblx0XHRmaWxlSWRzOiB7XG5cdFx0XHR0eXBlOiAnYXJyYXknLFxuXHRcdFx0b3B0aW9uYWw6IHRydWUsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdGl0ZW1zOiB7XG5cdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdFx0Zm9ybWF0OiAnaWQnLFxuXHRcdFx0fSxcblx0XHR9LFxuXHRcdGZpbGVzOiB7XG5cdFx0XHR0eXBlOiAnYXJyYXknLFxuXHRcdFx0b3B0aW9uYWw6IHRydWUsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdGl0ZW1zOiB7XG5cdFx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdFx0cmVmOiAnRHJpdmVGaWxlJyxcblx0XHRcdH0sXG5cdFx0fSxcblx0XHR0YWdzOiB7XG5cdFx0XHR0eXBlOiAnYXJyYXknLFxuXHRcdFx0b3B0aW9uYWw6IHRydWUsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdGl0ZW1zOiB7XG5cdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdH0sXG5cdFx0fSxcblx0XHRpc1NlbnNpdGl2ZToge1xuXHRcdFx0dHlwZTogJ2Jvb2xlYW4nLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0fSxcblx0XHRsaWtlZENvdW50OiB7XG5cdFx0XHR0eXBlOiAnbnVtYmVyJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdH0sXG5cdFx0aXNMaWtlZDoge1xuXHRcdFx0dHlwZTogJ2Jvb2xlYW4nLFxuXHRcdFx0b3B0aW9uYWw6IHRydWUsIG51bGxhYmxlOiBmYWxzZSxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcbiJdLCJuYW1lcyI6WyJwYWNrZWRHYWxsZXJ5UG9zdFNjaGVtYSIsInR5cGUiLCJwcm9wZXJ0aWVzIiwiaWQiLCJvcHRpb25hbCIsIm51bGxhYmxlIiwiZm9ybWF0IiwiZXhhbXBsZSIsImNyZWF0ZWRBdCIsInVwZGF0ZWRBdCIsInVzZXJJZCIsInVzZXIiLCJyZWYiLCJ0aXRsZSIsImRlc2NyaXB0aW9uIiwiZmlsZUlkcyIsIml0ZW1zIiwiZmlsZXMiLCJ0YWdzIiwiaXNTZW5zaXRpdmUiLCJsaWtlZENvdW50IiwiaXNMaWtlZCJdLCJtYXBwaW5ncyI6IkFBQUE7OztDQUdDLEdBRUQsT0FBTyxNQUFNQSwwQkFBMEI7SUFDdENDLE1BQU07SUFDTkMsWUFBWTtRQUNYQyxJQUFJO1lBQ0hGLE1BQU07WUFDTkcsVUFBVTtZQUFPQyxVQUFVO1lBQzNCQyxRQUFRO1lBQ1JDLFNBQVM7UUFDVjtRQUNBQyxXQUFXO1lBQ1ZQLE1BQU07WUFDTkcsVUFBVTtZQUFPQyxVQUFVO1lBQzNCQyxRQUFRO1FBQ1Q7UUFDQUcsV0FBVztZQUNWUixNQUFNO1lBQ05HLFVBQVU7WUFBT0MsVUFBVTtZQUMzQkMsUUFBUTtRQUNUO1FBQ0FJLFFBQVE7WUFDUFQsTUFBTTtZQUNORyxVQUFVO1lBQU9DLFVBQVU7WUFDM0JDLFFBQVE7UUFDVDtRQUNBSyxNQUFNO1lBQ0xWLE1BQU07WUFDTlcsS0FBSztZQUNMUixVQUFVO1lBQU9DLFVBQVU7UUFDNUI7UUFDQVEsT0FBTztZQUNOWixNQUFNO1lBQ05HLFVBQVU7WUFBT0MsVUFBVTtRQUM1QjtRQUNBUyxhQUFhO1lBQ1piLE1BQU07WUFDTkcsVUFBVTtZQUFPQyxVQUFVO1FBQzVCO1FBQ0FVLFNBQVM7WUFDUmQsTUFBTTtZQUNORyxVQUFVO1lBQU1DLFVBQVU7WUFDMUJXLE9BQU87Z0JBQ05mLE1BQU07Z0JBQ05HLFVBQVU7Z0JBQU9DLFVBQVU7Z0JBQzNCQyxRQUFRO1lBQ1Q7UUFDRDtRQUNBVyxPQUFPO1lBQ05oQixNQUFNO1lBQ05HLFVBQVU7WUFBTUMsVUFBVTtZQUMxQlcsT0FBTztnQkFDTmYsTUFBTTtnQkFDTkcsVUFBVTtnQkFBT0MsVUFBVTtnQkFDM0JPLEtBQUs7WUFDTjtRQUNEO1FBQ0FNLE1BQU07WUFDTGpCLE1BQU07WUFDTkcsVUFBVTtZQUFNQyxVQUFVO1lBQzFCVyxPQUFPO2dCQUNOZixNQUFNO2dCQUNORyxVQUFVO2dCQUFPQyxVQUFVO1lBQzVCO1FBQ0Q7UUFDQWMsYUFBYTtZQUNabEIsTUFBTTtZQUNORyxVQUFVO1lBQU9DLFVBQVU7UUFDNUI7UUFDQWUsWUFBWTtZQUNYbkIsTUFBTTtZQUNORyxVQUFVO1lBQU9DLFVBQVU7UUFDNUI7UUFDQWdCLFNBQVM7WUFDUnBCLE1BQU07WUFDTkcsVUFBVTtZQUFNQyxVQUFVO1FBQzNCO0lBQ0Q7QUFDRCxFQUFXIn0=