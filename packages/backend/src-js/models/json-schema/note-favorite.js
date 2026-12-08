/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ export const packedNoteFavoriteSchema = {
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
        note: {
            type: 'object',
            optional: false,
            nullable: false,
            ref: 'Note'
        },
        noteId: {
            type: 'string',
            optional: false,
            nullable: false,
            format: 'id'
        }
    }
};

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9tb2RlbHMvanNvbi1zY2hlbWEvbm90ZS1mYXZvcml0ZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuZXhwb3J0IGNvbnN0IHBhY2tlZE5vdGVGYXZvcml0ZVNjaGVtYSA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHRpZDoge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdGZvcm1hdDogJ2lkJyxcblx0XHRcdGV4YW1wbGU6ICd4eHh4eHh4eHh4Jyxcblx0XHR9LFxuXHRcdGNyZWF0ZWRBdDoge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdGZvcm1hdDogJ2RhdGUtdGltZScsXG5cdFx0fSxcblx0XHRub3RlOiB7XG5cdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0cmVmOiAnTm90ZScsXG5cdFx0fSxcblx0XHRub3RlSWQ6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRmb3JtYXQ6ICdpZCcsXG5cdFx0fSxcblx0fSxcbn0gYXMgY29uc3Q7XG4iXSwibmFtZXMiOlsicGFja2VkTm90ZUZhdm9yaXRlU2NoZW1hIiwidHlwZSIsInByb3BlcnRpZXMiLCJpZCIsIm9wdGlvbmFsIiwibnVsbGFibGUiLCJmb3JtYXQiLCJleGFtcGxlIiwiY3JlYXRlZEF0Iiwibm90ZSIsInJlZiIsIm5vdGVJZCJdLCJtYXBwaW5ncyI6IkFBQUE7OztDQUdDLEdBRUQsT0FBTyxNQUFNQSwyQkFBMkI7SUFDdkNDLE1BQU07SUFDTkMsWUFBWTtRQUNYQyxJQUFJO1lBQ0hGLE1BQU07WUFDTkcsVUFBVTtZQUFPQyxVQUFVO1lBQzNCQyxRQUFRO1lBQ1JDLFNBQVM7UUFDVjtRQUNBQyxXQUFXO1lBQ1ZQLE1BQU07WUFDTkcsVUFBVTtZQUFPQyxVQUFVO1lBQzNCQyxRQUFRO1FBQ1Q7UUFDQUcsTUFBTTtZQUNMUixNQUFNO1lBQ05HLFVBQVU7WUFBT0MsVUFBVTtZQUMzQkssS0FBSztRQUNOO1FBQ0FDLFFBQVE7WUFDUFYsTUFBTTtZQUNORyxVQUFVO1lBQU9DLFVBQVU7WUFDM0JDLFFBQVE7UUFDVDtJQUNEO0FBQ0QsRUFBVyJ9