/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ import { webhookEventTypes } from "../Webhook.js";
export const packedUserWebhookSchema = {
    type: 'object',
    properties: {
        id: {
            type: 'string',
            format: 'id',
            optional: false,
            nullable: false
        },
        userId: {
            type: 'string',
            format: 'id',
            optional: false,
            nullable: false
        },
        name: {
            type: 'string',
            optional: false,
            nullable: false
        },
        on: {
            type: 'array',
            items: {
                type: 'string',
                optional: false,
                nullable: false,
                enum: webhookEventTypes
            }
        },
        url: {
            type: 'string',
            optional: false,
            nullable: false
        },
        secret: {
            type: 'string',
            optional: false,
            nullable: false
        },
        active: {
            type: 'boolean',
            optional: false,
            nullable: false
        },
        latestSentAt: {
            type: 'string',
            format: 'date-time',
            optional: false,
            nullable: true
        },
        latestStatus: {
            type: 'integer',
            optional: false,
            nullable: true
        }
    }
};

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9tb2RlbHMvanNvbi1zY2hlbWEvdXNlci13ZWJob29rLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyB3ZWJob29rRXZlbnRUeXBlcyB9IGZyb20gJ0AvbW9kZWxzL1dlYmhvb2suanMnO1xuXG5leHBvcnQgY29uc3QgcGFja2VkVXNlcldlYmhvb2tTY2hlbWEgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0aWQ6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0Zm9ybWF0OiAnaWQnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0fSxcblx0XHR1c2VySWQ6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0Zm9ybWF0OiAnaWQnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0fSxcblx0XHRuYW1lOiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdH0sXG5cdFx0b246IHtcblx0XHRcdHR5cGU6ICdhcnJheScsXG5cdFx0XHRpdGVtczoge1xuXHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdGVudW06IHdlYmhvb2tFdmVudFR5cGVzLFxuXHRcdFx0fSxcblx0XHR9LFxuXHRcdHVybDoge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHR9LFxuXHRcdHNlY3JldDoge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHR9LFxuXHRcdGFjdGl2ZToge1xuXHRcdFx0dHlwZTogJ2Jvb2xlYW4nLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0fSxcblx0XHRsYXRlc3RTZW50QXQ6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0Zm9ybWF0OiAnZGF0ZS10aW1lJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IHRydWUsXG5cdFx0fSxcblx0XHRsYXRlc3RTdGF0dXM6IHtcblx0XHRcdHR5cGU6ICdpbnRlZ2VyJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IHRydWUsXG5cdFx0fSxcblx0fSxcbn0gYXMgY29uc3Q7XG4iXSwibmFtZXMiOlsid2ViaG9va0V2ZW50VHlwZXMiLCJwYWNrZWRVc2VyV2ViaG9va1NjaGVtYSIsInR5cGUiLCJwcm9wZXJ0aWVzIiwiaWQiLCJmb3JtYXQiLCJvcHRpb25hbCIsIm51bGxhYmxlIiwidXNlcklkIiwibmFtZSIsIm9uIiwiaXRlbXMiLCJlbnVtIiwidXJsIiwic2VjcmV0IiwiYWN0aXZlIiwibGF0ZXN0U2VudEF0IiwibGF0ZXN0U3RhdHVzIl0sIm1hcHBpbmdzIjoiQUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxpQkFBaUIsUUFBUSxnQkFBc0I7QUFFeEQsT0FBTyxNQUFNQywwQkFBMEI7SUFDdENDLE1BQU07SUFDTkMsWUFBWTtRQUNYQyxJQUFJO1lBQ0hGLE1BQU07WUFDTkcsUUFBUTtZQUNSQyxVQUFVO1lBQU9DLFVBQVU7UUFDNUI7UUFDQUMsUUFBUTtZQUNQTixNQUFNO1lBQ05HLFFBQVE7WUFDUkMsVUFBVTtZQUFPQyxVQUFVO1FBQzVCO1FBQ0FFLE1BQU07WUFDTFAsTUFBTTtZQUNOSSxVQUFVO1lBQU9DLFVBQVU7UUFDNUI7UUFDQUcsSUFBSTtZQUNIUixNQUFNO1lBQ05TLE9BQU87Z0JBQ05ULE1BQU07Z0JBQ05JLFVBQVU7Z0JBQU9DLFVBQVU7Z0JBQzNCSyxNQUFNWjtZQUNQO1FBQ0Q7UUFDQWEsS0FBSztZQUNKWCxNQUFNO1lBQ05JLFVBQVU7WUFBT0MsVUFBVTtRQUM1QjtRQUNBTyxRQUFRO1lBQ1BaLE1BQU07WUFDTkksVUFBVTtZQUFPQyxVQUFVO1FBQzVCO1FBQ0FRLFFBQVE7WUFDUGIsTUFBTTtZQUNOSSxVQUFVO1lBQU9DLFVBQVU7UUFDNUI7UUFDQVMsY0FBYztZQUNiZCxNQUFNO1lBQ05HLFFBQVE7WUFDUkMsVUFBVTtZQUFPQyxVQUFVO1FBQzVCO1FBQ0FVLGNBQWM7WUFDYmYsTUFBTTtZQUNOSSxVQUFVO1lBQU9DLFVBQVU7UUFDNUI7SUFDRDtBQUNELEVBQVcifQ==