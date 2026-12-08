/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ export const packedHashtagSchema = {
    type: 'object',
    properties: {
        tag: {
            type: 'string',
            optional: false,
            nullable: false,
            example: 'misskey'
        },
        mentionedUsersCount: {
            type: 'number',
            optional: false,
            nullable: false
        },
        mentionedLocalUsersCount: {
            type: 'number',
            optional: false,
            nullable: false
        },
        mentionedRemoteUsersCount: {
            type: 'number',
            optional: false,
            nullable: false
        },
        attachedUsersCount: {
            type: 'number',
            optional: false,
            nullable: false
        },
        attachedLocalUsersCount: {
            type: 'number',
            optional: false,
            nullable: false
        },
        attachedRemoteUsersCount: {
            type: 'number',
            optional: false,
            nullable: false
        }
    }
};

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9tb2RlbHMvanNvbi1zY2hlbWEvaGFzaHRhZy50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuZXhwb3J0IGNvbnN0IHBhY2tlZEhhc2h0YWdTY2hlbWEgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0dGFnOiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0ZXhhbXBsZTogJ21pc3NrZXknLFxuXHRcdH0sXG5cdFx0bWVudGlvbmVkVXNlcnNDb3VudDoge1xuXHRcdFx0dHlwZTogJ251bWJlcicsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHR9LFxuXHRcdG1lbnRpb25lZExvY2FsVXNlcnNDb3VudDoge1xuXHRcdFx0dHlwZTogJ251bWJlcicsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHR9LFxuXHRcdG1lbnRpb25lZFJlbW90ZVVzZXJzQ291bnQ6IHtcblx0XHRcdHR5cGU6ICdudW1iZXInLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0fSxcblx0XHRhdHRhY2hlZFVzZXJzQ291bnQ6IHtcblx0XHRcdHR5cGU6ICdudW1iZXInLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0fSxcblx0XHRhdHRhY2hlZExvY2FsVXNlcnNDb3VudDoge1xuXHRcdFx0dHlwZTogJ251bWJlcicsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHR9LFxuXHRcdGF0dGFjaGVkUmVtb3RlVXNlcnNDb3VudDoge1xuXHRcdFx0dHlwZTogJ251bWJlcicsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcbiJdLCJuYW1lcyI6WyJwYWNrZWRIYXNodGFnU2NoZW1hIiwidHlwZSIsInByb3BlcnRpZXMiLCJ0YWciLCJvcHRpb25hbCIsIm51bGxhYmxlIiwiZXhhbXBsZSIsIm1lbnRpb25lZFVzZXJzQ291bnQiLCJtZW50aW9uZWRMb2NhbFVzZXJzQ291bnQiLCJtZW50aW9uZWRSZW1vdGVVc2Vyc0NvdW50IiwiYXR0YWNoZWRVc2Vyc0NvdW50IiwiYXR0YWNoZWRMb2NhbFVzZXJzQ291bnQiLCJhdHRhY2hlZFJlbW90ZVVzZXJzQ291bnQiXSwibWFwcGluZ3MiOiJBQUFBOzs7Q0FHQyxHQUVELE9BQU8sTUFBTUEsc0JBQXNCO0lBQ2xDQyxNQUFNO0lBQ05DLFlBQVk7UUFDWEMsS0FBSztZQUNKRixNQUFNO1lBQ05HLFVBQVU7WUFBT0MsVUFBVTtZQUMzQkMsU0FBUztRQUNWO1FBQ0FDLHFCQUFxQjtZQUNwQk4sTUFBTTtZQUNORyxVQUFVO1lBQU9DLFVBQVU7UUFDNUI7UUFDQUcsMEJBQTBCO1lBQ3pCUCxNQUFNO1lBQ05HLFVBQVU7WUFBT0MsVUFBVTtRQUM1QjtRQUNBSSwyQkFBMkI7WUFDMUJSLE1BQU07WUFDTkcsVUFBVTtZQUFPQyxVQUFVO1FBQzVCO1FBQ0FLLG9CQUFvQjtZQUNuQlQsTUFBTTtZQUNORyxVQUFVO1lBQU9DLFVBQVU7UUFDNUI7UUFDQU0seUJBQXlCO1lBQ3hCVixNQUFNO1lBQ05HLFVBQVU7WUFBT0MsVUFBVTtRQUM1QjtRQUNBTywwQkFBMEI7WUFDekJYLE1BQU07WUFDTkcsVUFBVTtZQUFPQyxVQUFVO1FBQzVCO0lBQ0Q7QUFDRCxFQUFXIn0=