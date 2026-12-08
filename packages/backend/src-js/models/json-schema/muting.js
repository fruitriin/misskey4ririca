/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ export const packedMutingSchema = {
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
        expiresAt: {
            type: 'string',
            optional: false,
            nullable: true,
            format: 'date-time'
        },
        muteeId: {
            type: 'string',
            optional: false,
            nullable: false,
            format: 'id'
        },
        mutee: {
            type: 'object',
            optional: false,
            nullable: false,
            ref: 'UserDetailedNotMe'
        }
    }
};

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9tb2RlbHMvanNvbi1zY2hlbWEvbXV0aW5nLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5leHBvcnQgY29uc3QgcGFja2VkTXV0aW5nU2NoZW1hID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdGlkOiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0Zm9ybWF0OiAnaWQnLFxuXHRcdFx0ZXhhbXBsZTogJ3h4eHh4eHh4eHgnLFxuXHRcdH0sXG5cdFx0Y3JlYXRlZEF0OiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0Zm9ybWF0OiAnZGF0ZS10aW1lJyxcblx0XHR9LFxuXHRcdGV4cGlyZXNBdDoge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiB0cnVlLFxuXHRcdFx0Zm9ybWF0OiAnZGF0ZS10aW1lJyxcblx0XHR9LFxuXHRcdG11dGVlSWQ6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRmb3JtYXQ6ICdpZCcsXG5cdFx0fSxcblx0XHRtdXRlZToge1xuXHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdHJlZjogJ1VzZXJEZXRhaWxlZE5vdE1lJyxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcbiJdLCJuYW1lcyI6WyJwYWNrZWRNdXRpbmdTY2hlbWEiLCJ0eXBlIiwicHJvcGVydGllcyIsImlkIiwib3B0aW9uYWwiLCJudWxsYWJsZSIsImZvcm1hdCIsImV4YW1wbGUiLCJjcmVhdGVkQXQiLCJleHBpcmVzQXQiLCJtdXRlZUlkIiwibXV0ZWUiLCJyZWYiXSwibWFwcGluZ3MiOiJBQUFBOzs7Q0FHQyxHQUVELE9BQU8sTUFBTUEscUJBQXFCO0lBQ2pDQyxNQUFNO0lBQ05DLFlBQVk7UUFDWEMsSUFBSTtZQUNIRixNQUFNO1lBQ05HLFVBQVU7WUFBT0MsVUFBVTtZQUMzQkMsUUFBUTtZQUNSQyxTQUFTO1FBQ1Y7UUFDQUMsV0FBVztZQUNWUCxNQUFNO1lBQ05HLFVBQVU7WUFBT0MsVUFBVTtZQUMzQkMsUUFBUTtRQUNUO1FBQ0FHLFdBQVc7WUFDVlIsTUFBTTtZQUNORyxVQUFVO1lBQU9DLFVBQVU7WUFDM0JDLFFBQVE7UUFDVDtRQUNBSSxTQUFTO1lBQ1JULE1BQU07WUFDTkcsVUFBVTtZQUFPQyxVQUFVO1lBQzNCQyxRQUFRO1FBQ1Q7UUFDQUssT0FBTztZQUNOVixNQUFNO1lBQ05HLFVBQVU7WUFBT0MsVUFBVTtZQUMzQk8sS0FBSztRQUNOO0lBQ0Q7QUFDRCxFQUFXIn0=