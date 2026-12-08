/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ export const packedAdSchema = {
    type: 'object',
    properties: {
        id: {
            type: 'string',
            optional: false,
            nullable: false,
            format: 'id',
            example: 'xxxxxxxxxx'
        },
        expiresAt: {
            type: 'string',
            optional: false,
            nullable: false,
            format: 'date-time'
        },
        startsAt: {
            type: 'string',
            optional: false,
            nullable: false,
            format: 'date-time'
        },
        place: {
            type: 'string',
            optional: false,
            nullable: false
        },
        priority: {
            type: 'string',
            optional: false,
            nullable: false
        },
        ratio: {
            type: 'number',
            optional: false,
            nullable: false
        },
        url: {
            type: 'string',
            optional: false,
            nullable: false
        },
        imageUrl: {
            type: 'string',
            optional: false,
            nullable: false
        },
        memo: {
            type: 'string',
            optional: false,
            nullable: false
        },
        dayOfWeek: {
            type: 'integer',
            optional: false,
            nullable: false
        },
        isSensitive: {
            type: 'boolean',
            optional: false,
            nullable: false
        }
    }
};

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9tb2RlbHMvanNvbi1zY2hlbWEvYWQudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmV4cG9ydCBjb25zdCBwYWNrZWRBZFNjaGVtYSA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHRpZDoge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsXG5cdFx0XHRudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRmb3JtYXQ6ICdpZCcsXG5cdFx0XHRleGFtcGxlOiAneHh4eHh4eHh4eCcsXG5cdFx0fSxcblx0XHRleHBpcmVzQXQ6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLFxuXHRcdFx0bnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0Zm9ybWF0OiAnZGF0ZS10aW1lJyxcblx0XHR9LFxuXHRcdHN0YXJ0c0F0OiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSxcblx0XHRcdG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdGZvcm1hdDogJ2RhdGUtdGltZScsXG5cdFx0fSxcblx0XHRwbGFjZToge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsXG5cdFx0XHRudWxsYWJsZTogZmFsc2UsXG5cdFx0fSxcblx0XHRwcmlvcml0eToge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsXG5cdFx0XHRudWxsYWJsZTogZmFsc2UsXG5cdFx0fSxcblx0XHRyYXRpbzoge1xuXHRcdFx0dHlwZTogJ251bWJlcicsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsXG5cdFx0XHRudWxsYWJsZTogZmFsc2UsXG5cdFx0fSxcblx0XHR1cmw6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLFxuXHRcdFx0bnVsbGFibGU6IGZhbHNlLFxuXHRcdH0sXG5cdFx0aW1hZ2VVcmw6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLFxuXHRcdFx0bnVsbGFibGU6IGZhbHNlLFxuXHRcdH0sXG5cdFx0bWVtbzoge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsXG5cdFx0XHRudWxsYWJsZTogZmFsc2UsXG5cdFx0fSxcblx0XHRkYXlPZldlZWs6IHtcblx0XHRcdHR5cGU6ICdpbnRlZ2VyJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSxcblx0XHRcdG51bGxhYmxlOiBmYWxzZSxcblx0XHR9LFxuXHRcdGlzU2Vuc2l0aXZlOiB7XG5cdFx0XHR0eXBlOiAnYm9vbGVhbicsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsXG5cdFx0XHRudWxsYWJsZTogZmFsc2UsXG5cdFx0fSxcblx0fSxcbn0gYXMgY29uc3Q7XG4iXSwibmFtZXMiOlsicGFja2VkQWRTY2hlbWEiLCJ0eXBlIiwicHJvcGVydGllcyIsImlkIiwib3B0aW9uYWwiLCJudWxsYWJsZSIsImZvcm1hdCIsImV4YW1wbGUiLCJleHBpcmVzQXQiLCJzdGFydHNBdCIsInBsYWNlIiwicHJpb3JpdHkiLCJyYXRpbyIsInVybCIsImltYWdlVXJsIiwibWVtbyIsImRheU9mV2VlayIsImlzU2Vuc2l0aXZlIl0sIm1hcHBpbmdzIjoiQUFBQTs7O0NBR0MsR0FFRCxPQUFPLE1BQU1BLGlCQUFpQjtJQUM3QkMsTUFBTTtJQUNOQyxZQUFZO1FBQ1hDLElBQUk7WUFDSEYsTUFBTTtZQUNORyxVQUFVO1lBQ1ZDLFVBQVU7WUFDVkMsUUFBUTtZQUNSQyxTQUFTO1FBQ1Y7UUFDQUMsV0FBVztZQUNWUCxNQUFNO1lBQ05HLFVBQVU7WUFDVkMsVUFBVTtZQUNWQyxRQUFRO1FBQ1Q7UUFDQUcsVUFBVTtZQUNUUixNQUFNO1lBQ05HLFVBQVU7WUFDVkMsVUFBVTtZQUNWQyxRQUFRO1FBQ1Q7UUFDQUksT0FBTztZQUNOVCxNQUFNO1lBQ05HLFVBQVU7WUFDVkMsVUFBVTtRQUNYO1FBQ0FNLFVBQVU7WUFDVFYsTUFBTTtZQUNORyxVQUFVO1lBQ1ZDLFVBQVU7UUFDWDtRQUNBTyxPQUFPO1lBQ05YLE1BQU07WUFDTkcsVUFBVTtZQUNWQyxVQUFVO1FBQ1g7UUFDQVEsS0FBSztZQUNKWixNQUFNO1lBQ05HLFVBQVU7WUFDVkMsVUFBVTtRQUNYO1FBQ0FTLFVBQVU7WUFDVGIsTUFBTTtZQUNORyxVQUFVO1lBQ1ZDLFVBQVU7UUFDWDtRQUNBVSxNQUFNO1lBQ0xkLE1BQU07WUFDTkcsVUFBVTtZQUNWQyxVQUFVO1FBQ1g7UUFDQVcsV0FBVztZQUNWZixNQUFNO1lBQ05HLFVBQVU7WUFDVkMsVUFBVTtRQUNYO1FBQ0FZLGFBQWE7WUFDWmhCLE1BQU07WUFDTkcsVUFBVTtZQUNWQyxVQUFVO1FBQ1g7SUFDRDtBQUNELEVBQVcifQ==