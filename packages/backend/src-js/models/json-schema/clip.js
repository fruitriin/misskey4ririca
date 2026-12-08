/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ export const packedClipSchema = {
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
        lastClippedAt: {
            type: 'string',
            optional: false,
            nullable: true,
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
        name: {
            type: 'string',
            optional: false,
            nullable: false
        },
        description: {
            type: 'string',
            optional: false,
            nullable: true
        },
        isPublic: {
            type: 'boolean',
            optional: false,
            nullable: false
        },
        favoritedCount: {
            type: 'number',
            optional: false,
            nullable: false
        },
        isFavorited: {
            type: 'boolean',
            optional: true,
            nullable: false
        },
        notesCount: {
            type: 'integer',
            optional: true,
            nullable: false
        }
    }
};

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9tb2RlbHMvanNvbi1zY2hlbWEvY2xpcC50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuZXhwb3J0IGNvbnN0IHBhY2tlZENsaXBTY2hlbWEgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0aWQ6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRmb3JtYXQ6ICdpZCcsXG5cdFx0XHRleGFtcGxlOiAneHh4eHh4eHh4eCcsXG5cdFx0fSxcblx0XHRjcmVhdGVkQXQ6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRmb3JtYXQ6ICdkYXRlLXRpbWUnLFxuXHRcdH0sXG5cdFx0bGFzdENsaXBwZWRBdDoge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiB0cnVlLFxuXHRcdFx0Zm9ybWF0OiAnZGF0ZS10aW1lJyxcblx0XHR9LFxuXHRcdHVzZXJJZDoge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdGZvcm1hdDogJ2lkJyxcblx0XHR9LFxuXHRcdHVzZXI6IHtcblx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0cmVmOiAnVXNlckxpdGUnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0fSxcblx0XHRuYW1lOiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdH0sXG5cdFx0ZGVzY3JpcHRpb246IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogdHJ1ZSxcblx0XHR9LFxuXHRcdGlzUHVibGljOiB7XG5cdFx0XHR0eXBlOiAnYm9vbGVhbicsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHR9LFxuXHRcdGZhdm9yaXRlZENvdW50OiB7XG5cdFx0XHR0eXBlOiAnbnVtYmVyJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdH0sXG5cdFx0aXNGYXZvcml0ZWQ6IHtcblx0XHRcdHR5cGU6ICdib29sZWFuJyxcblx0XHRcdG9wdGlvbmFsOiB0cnVlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0fSxcblx0XHRub3Rlc0NvdW50OiB7XG5cdFx0XHR0eXBlOiAnaW50ZWdlcicsXG5cdFx0XHRvcHRpb25hbDogdHJ1ZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdH0sXG5cdH0sXG59IGFzIGNvbnN0O1xuIl0sIm5hbWVzIjpbInBhY2tlZENsaXBTY2hlbWEiLCJ0eXBlIiwicHJvcGVydGllcyIsImlkIiwib3B0aW9uYWwiLCJudWxsYWJsZSIsImZvcm1hdCIsImV4YW1wbGUiLCJjcmVhdGVkQXQiLCJsYXN0Q2xpcHBlZEF0IiwidXNlcklkIiwidXNlciIsInJlZiIsIm5hbWUiLCJkZXNjcmlwdGlvbiIsImlzUHVibGljIiwiZmF2b3JpdGVkQ291bnQiLCJpc0Zhdm9yaXRlZCIsIm5vdGVzQ291bnQiXSwibWFwcGluZ3MiOiJBQUFBOzs7Q0FHQyxHQUVELE9BQU8sTUFBTUEsbUJBQW1CO0lBQy9CQyxNQUFNO0lBQ05DLFlBQVk7UUFDWEMsSUFBSTtZQUNIRixNQUFNO1lBQ05HLFVBQVU7WUFBT0MsVUFBVTtZQUMzQkMsUUFBUTtZQUNSQyxTQUFTO1FBQ1Y7UUFDQUMsV0FBVztZQUNWUCxNQUFNO1lBQ05HLFVBQVU7WUFBT0MsVUFBVTtZQUMzQkMsUUFBUTtRQUNUO1FBQ0FHLGVBQWU7WUFDZFIsTUFBTTtZQUNORyxVQUFVO1lBQU9DLFVBQVU7WUFDM0JDLFFBQVE7UUFDVDtRQUNBSSxRQUFRO1lBQ1BULE1BQU07WUFDTkcsVUFBVTtZQUFPQyxVQUFVO1lBQzNCQyxRQUFRO1FBQ1Q7UUFDQUssTUFBTTtZQUNMVixNQUFNO1lBQ05XLEtBQUs7WUFDTFIsVUFBVTtZQUFPQyxVQUFVO1FBQzVCO1FBQ0FRLE1BQU07WUFDTFosTUFBTTtZQUNORyxVQUFVO1lBQU9DLFVBQVU7UUFDNUI7UUFDQVMsYUFBYTtZQUNaYixNQUFNO1lBQ05HLFVBQVU7WUFBT0MsVUFBVTtRQUM1QjtRQUNBVSxVQUFVO1lBQ1RkLE1BQU07WUFDTkcsVUFBVTtZQUFPQyxVQUFVO1FBQzVCO1FBQ0FXLGdCQUFnQjtZQUNmZixNQUFNO1lBQ05HLFVBQVU7WUFBT0MsVUFBVTtRQUM1QjtRQUNBWSxhQUFhO1lBQ1poQixNQUFNO1lBQ05HLFVBQVU7WUFBTUMsVUFBVTtRQUMzQjtRQUNBYSxZQUFZO1lBQ1hqQixNQUFNO1lBQ05HLFVBQVU7WUFBTUMsVUFBVTtRQUMzQjtJQUNEO0FBQ0QsRUFBVyJ9