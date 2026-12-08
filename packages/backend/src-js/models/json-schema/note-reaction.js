/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ export const packedNoteReactionSchema = {
    type: 'object',
    properties: {
        id: {
            type: 'string',
            optional: false,
            nullable: false,
            format: 'id'
        },
        createdAt: {
            type: 'string',
            optional: false,
            nullable: false,
            format: 'date-time'
        },
        user: {
            type: 'object',
            optional: false,
            nullable: false,
            ref: 'UserLite'
        },
        type: {
            type: 'string',
            optional: false,
            nullable: false
        }
    }
};
export const packedNoteReactionWithNoteSchema = {
    type: 'object',
    properties: {
        id: {
            type: 'string',
            optional: false,
            nullable: false,
            format: 'id'
        },
        createdAt: {
            type: 'string',
            optional: false,
            nullable: false,
            format: 'date-time'
        },
        user: {
            type: 'object',
            optional: false,
            nullable: false,
            ref: 'UserLite'
        },
        type: {
            type: 'string',
            optional: false,
            nullable: false
        },
        note: {
            type: 'object',
            optional: false,
            nullable: false,
            ref: 'Note'
        }
    }
};

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9tb2RlbHMvanNvbi1zY2hlbWEvbm90ZS1yZWFjdGlvbi50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuZXhwb3J0IGNvbnN0IHBhY2tlZE5vdGVSZWFjdGlvblNjaGVtYSA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHRpZDoge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdGZvcm1hdDogJ2lkJyxcblx0XHR9LFxuXHRcdGNyZWF0ZWRBdDoge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdGZvcm1hdDogJ2RhdGUtdGltZScsXG5cdFx0fSxcblx0XHR1c2VyOiB7XG5cdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0cmVmOiAnVXNlckxpdGUnLFxuXHRcdH0sXG5cdFx0dHlwZToge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhY2tlZE5vdGVSZWFjdGlvbldpdGhOb3RlU2NoZW1hID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdGlkOiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0Zm9ybWF0OiAnaWQnLFxuXHRcdH0sXG5cdFx0Y3JlYXRlZEF0OiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0Zm9ybWF0OiAnZGF0ZS10aW1lJyxcblx0XHR9LFxuXHRcdHVzZXI6IHtcblx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRyZWY6ICdVc2VyTGl0ZScsXG5cdFx0fSxcblx0XHR0eXBlOiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdH0sXG5cdFx0bm90ZToge1xuXHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdHJlZjogJ05vdGUnLFxuXHRcdH0sXG5cdH0sXG59IGFzIGNvbnN0O1xuIl0sIm5hbWVzIjpbInBhY2tlZE5vdGVSZWFjdGlvblNjaGVtYSIsInR5cGUiLCJwcm9wZXJ0aWVzIiwiaWQiLCJvcHRpb25hbCIsIm51bGxhYmxlIiwiZm9ybWF0IiwiY3JlYXRlZEF0IiwidXNlciIsInJlZiIsInBhY2tlZE5vdGVSZWFjdGlvbldpdGhOb3RlU2NoZW1hIiwibm90ZSJdLCJtYXBwaW5ncyI6IkFBQUE7OztDQUdDLEdBRUQsT0FBTyxNQUFNQSwyQkFBMkI7SUFDdkNDLE1BQU07SUFDTkMsWUFBWTtRQUNYQyxJQUFJO1lBQ0hGLE1BQU07WUFDTkcsVUFBVTtZQUFPQyxVQUFVO1lBQzNCQyxRQUFRO1FBQ1Q7UUFDQUMsV0FBVztZQUNWTixNQUFNO1lBQ05HLFVBQVU7WUFBT0MsVUFBVTtZQUMzQkMsUUFBUTtRQUNUO1FBQ0FFLE1BQU07WUFDTFAsTUFBTTtZQUNORyxVQUFVO1lBQU9DLFVBQVU7WUFDM0JJLEtBQUs7UUFDTjtRQUNBUixNQUFNO1lBQ0xBLE1BQU07WUFDTkcsVUFBVTtZQUFPQyxVQUFVO1FBQzVCO0lBQ0Q7QUFDRCxFQUFXO0FBRVgsT0FBTyxNQUFNSyxtQ0FBbUM7SUFDL0NULE1BQU07SUFDTkMsWUFBWTtRQUNYQyxJQUFJO1lBQ0hGLE1BQU07WUFDTkcsVUFBVTtZQUFPQyxVQUFVO1lBQzNCQyxRQUFRO1FBQ1Q7UUFDQUMsV0FBVztZQUNWTixNQUFNO1lBQ05HLFVBQVU7WUFBT0MsVUFBVTtZQUMzQkMsUUFBUTtRQUNUO1FBQ0FFLE1BQU07WUFDTFAsTUFBTTtZQUNORyxVQUFVO1lBQU9DLFVBQVU7WUFDM0JJLEtBQUs7UUFDTjtRQUNBUixNQUFNO1lBQ0xBLE1BQU07WUFDTkcsVUFBVTtZQUFPQyxVQUFVO1FBQzVCO1FBQ0FNLE1BQU07WUFDTFYsTUFBTTtZQUNORyxVQUFVO1lBQU9DLFVBQVU7WUFDM0JJLEtBQUs7UUFDTjtJQUNEO0FBQ0QsRUFBVyJ9