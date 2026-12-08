/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ export const packedReversiGameLiteSchema = {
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
        startedAt: {
            type: 'string',
            optional: false,
            nullable: true,
            format: 'date-time'
        },
        endedAt: {
            type: 'string',
            optional: false,
            nullable: true,
            format: 'date-time'
        },
        isStarted: {
            type: 'boolean',
            optional: false,
            nullable: false
        },
        isEnded: {
            type: 'boolean',
            optional: false,
            nullable: false
        },
        user1Id: {
            type: 'string',
            optional: false,
            nullable: false,
            format: 'id'
        },
        user2Id: {
            type: 'string',
            optional: false,
            nullable: false,
            format: 'id'
        },
        user1: {
            type: 'object',
            optional: false,
            nullable: false,
            ref: 'UserLite'
        },
        user2: {
            type: 'object',
            optional: false,
            nullable: false,
            ref: 'UserLite'
        },
        winnerId: {
            type: 'string',
            optional: false,
            nullable: true,
            format: 'id'
        },
        winner: {
            type: 'object',
            optional: false,
            nullable: true,
            ref: 'UserLite'
        },
        surrenderedUserId: {
            type: 'string',
            optional: false,
            nullable: true,
            format: 'id'
        },
        timeoutUserId: {
            type: 'string',
            optional: false,
            nullable: true,
            format: 'id'
        },
        black: {
            type: 'number',
            optional: false,
            nullable: true
        },
        bw: {
            type: 'string',
            optional: false,
            nullable: false,
            enum: [
                'random',
                '1',
                '2'
            ]
        },
        noIrregularRules: {
            type: 'boolean',
            optional: false,
            nullable: false
        },
        isLlotheo: {
            type: 'boolean',
            optional: false,
            nullable: false
        },
        canPutEverywhere: {
            type: 'boolean',
            optional: false,
            nullable: false
        },
        loopedBoard: {
            type: 'boolean',
            optional: false,
            nullable: false
        },
        timeLimitForEachTurn: {
            type: 'number',
            optional: false,
            nullable: false
        }
    }
};
export const packedReversiGameDetailedSchema = {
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
        startedAt: {
            type: 'string',
            optional: false,
            nullable: true,
            format: 'date-time'
        },
        endedAt: {
            type: 'string',
            optional: false,
            nullable: true,
            format: 'date-time'
        },
        isStarted: {
            type: 'boolean',
            optional: false,
            nullable: false
        },
        isEnded: {
            type: 'boolean',
            optional: false,
            nullable: false
        },
        form1: {
            type: 'object',
            optional: false,
            nullable: true
        },
        form2: {
            type: 'object',
            optional: false,
            nullable: true
        },
        user1Ready: {
            type: 'boolean',
            optional: false,
            nullable: false
        },
        user2Ready: {
            type: 'boolean',
            optional: false,
            nullable: false
        },
        user1Id: {
            type: 'string',
            optional: false,
            nullable: false,
            format: 'id'
        },
        user2Id: {
            type: 'string',
            optional: false,
            nullable: false,
            format: 'id'
        },
        user1: {
            type: 'object',
            optional: false,
            nullable: false,
            ref: 'UserLite'
        },
        user2: {
            type: 'object',
            optional: false,
            nullable: false,
            ref: 'UserLite'
        },
        winnerId: {
            type: 'string',
            optional: false,
            nullable: true,
            format: 'id'
        },
        winner: {
            type: 'object',
            optional: false,
            nullable: true,
            ref: 'UserLite'
        },
        surrenderedUserId: {
            type: 'string',
            optional: false,
            nullable: true,
            format: 'id'
        },
        timeoutUserId: {
            type: 'string',
            optional: false,
            nullable: true,
            format: 'id'
        },
        black: {
            type: 'number',
            optional: false,
            nullable: true
        },
        bw: {
            type: 'string',
            optional: false,
            nullable: false,
            enum: [
                'random',
                '1',
                '2'
            ]
        },
        noIrregularRules: {
            type: 'boolean',
            optional: false,
            nullable: false
        },
        isLlotheo: {
            type: 'boolean',
            optional: false,
            nullable: false
        },
        canPutEverywhere: {
            type: 'boolean',
            optional: false,
            nullable: false
        },
        loopedBoard: {
            type: 'boolean',
            optional: false,
            nullable: false
        },
        timeLimitForEachTurn: {
            type: 'number',
            optional: false,
            nullable: false
        },
        logs: {
            type: 'array',
            optional: false,
            nullable: false,
            items: {
                type: 'array',
                optional: false,
                nullable: false,
                items: {
                    type: 'number'
                }
            }
        },
        map: {
            type: 'array',
            optional: false,
            nullable: false,
            items: {
                type: 'string',
                optional: false,
                nullable: false
            }
        }
    }
};

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9tb2RlbHMvanNvbi1zY2hlbWEvcmV2ZXJzaS1nYW1lLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5leHBvcnQgY29uc3QgcGFja2VkUmV2ZXJzaUdhbWVMaXRlU2NoZW1hID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdGlkOiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0Zm9ybWF0OiAnaWQnLFxuXHRcdH0sXG5cdFx0Y3JlYXRlZEF0OiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0Zm9ybWF0OiAnZGF0ZS10aW1lJyxcblx0XHR9LFxuXHRcdHN0YXJ0ZWRBdDoge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiB0cnVlLFxuXHRcdFx0Zm9ybWF0OiAnZGF0ZS10aW1lJyxcblx0XHR9LFxuXHRcdGVuZGVkQXQ6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogdHJ1ZSxcblx0XHRcdGZvcm1hdDogJ2RhdGUtdGltZScsXG5cdFx0fSxcblx0XHRpc1N0YXJ0ZWQ6IHtcblx0XHRcdHR5cGU6ICdib29sZWFuJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdH0sXG5cdFx0aXNFbmRlZDoge1xuXHRcdFx0dHlwZTogJ2Jvb2xlYW4nLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0fSxcblx0XHR1c2VyMUlkOiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0Zm9ybWF0OiAnaWQnLFxuXHRcdH0sXG5cdFx0dXNlcjJJZDoge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdGZvcm1hdDogJ2lkJyxcblx0XHR9LFxuXHRcdHVzZXIxOiB7XG5cdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0cmVmOiAnVXNlckxpdGUnLFxuXHRcdH0sXG5cdFx0dXNlcjI6IHtcblx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRyZWY6ICdVc2VyTGl0ZScsXG5cdFx0fSxcblx0XHR3aW5uZXJJZDoge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiB0cnVlLFxuXHRcdFx0Zm9ybWF0OiAnaWQnLFxuXHRcdH0sXG5cdFx0d2lubmVyOiB7XG5cdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IHRydWUsXG5cdFx0XHRyZWY6ICdVc2VyTGl0ZScsXG5cdFx0fSxcblx0XHRzdXJyZW5kZXJlZFVzZXJJZDoge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiB0cnVlLFxuXHRcdFx0Zm9ybWF0OiAnaWQnLFxuXHRcdH0sXG5cdFx0dGltZW91dFVzZXJJZDoge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiB0cnVlLFxuXHRcdFx0Zm9ybWF0OiAnaWQnLFxuXHRcdH0sXG5cdFx0YmxhY2s6IHtcblx0XHRcdHR5cGU6ICdudW1iZXInLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogdHJ1ZSxcblx0XHR9LFxuXHRcdGJ3OiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0ZW51bTogWydyYW5kb20nLCAnMScsICcyJ10sXG5cdFx0fSxcblx0XHRub0lycmVndWxhclJ1bGVzOiB7XG5cdFx0XHR0eXBlOiAnYm9vbGVhbicsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHR9LFxuXHRcdGlzTGxvdGhlbzoge1xuXHRcdFx0dHlwZTogJ2Jvb2xlYW4nLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0fSxcblx0XHRjYW5QdXRFdmVyeXdoZXJlOiB7XG5cdFx0XHR0eXBlOiAnYm9vbGVhbicsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHR9LFxuXHRcdGxvb3BlZEJvYXJkOiB7XG5cdFx0XHR0eXBlOiAnYm9vbGVhbicsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHR9LFxuXHRcdHRpbWVMaW1pdEZvckVhY2hUdXJuOiB7XG5cdFx0XHR0eXBlOiAnbnVtYmVyJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdH0sXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFja2VkUmV2ZXJzaUdhbWVEZXRhaWxlZFNjaGVtYSA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHRpZDoge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdGZvcm1hdDogJ2lkJyxcblx0XHR9LFxuXHRcdGNyZWF0ZWRBdDoge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdGZvcm1hdDogJ2RhdGUtdGltZScsXG5cdFx0fSxcblx0XHRzdGFydGVkQXQ6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogdHJ1ZSxcblx0XHRcdGZvcm1hdDogJ2RhdGUtdGltZScsXG5cdFx0fSxcblx0XHRlbmRlZEF0OiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IHRydWUsXG5cdFx0XHRmb3JtYXQ6ICdkYXRlLXRpbWUnLFxuXHRcdH0sXG5cdFx0aXNTdGFydGVkOiB7XG5cdFx0XHR0eXBlOiAnYm9vbGVhbicsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHR9LFxuXHRcdGlzRW5kZWQ6IHtcblx0XHRcdHR5cGU6ICdib29sZWFuJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdH0sXG5cdFx0Zm9ybTE6IHtcblx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogdHJ1ZSxcblx0XHR9LFxuXHRcdGZvcm0yOiB7XG5cdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IHRydWUsXG5cdFx0fSxcblx0XHR1c2VyMVJlYWR5OiB7XG5cdFx0XHR0eXBlOiAnYm9vbGVhbicsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHR9LFxuXHRcdHVzZXIyUmVhZHk6IHtcblx0XHRcdHR5cGU6ICdib29sZWFuJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdH0sXG5cdFx0dXNlcjFJZDoge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdGZvcm1hdDogJ2lkJyxcblx0XHR9LFxuXHRcdHVzZXIySWQ6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRmb3JtYXQ6ICdpZCcsXG5cdFx0fSxcblx0XHR1c2VyMToge1xuXHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdHJlZjogJ1VzZXJMaXRlJyxcblx0XHR9LFxuXHRcdHVzZXIyOiB7XG5cdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0cmVmOiAnVXNlckxpdGUnLFxuXHRcdH0sXG5cdFx0d2lubmVySWQ6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogdHJ1ZSxcblx0XHRcdGZvcm1hdDogJ2lkJyxcblx0XHR9LFxuXHRcdHdpbm5lcjoge1xuXHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiB0cnVlLFxuXHRcdFx0cmVmOiAnVXNlckxpdGUnLFxuXHRcdH0sXG5cdFx0c3VycmVuZGVyZWRVc2VySWQ6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogdHJ1ZSxcblx0XHRcdGZvcm1hdDogJ2lkJyxcblx0XHR9LFxuXHRcdHRpbWVvdXRVc2VySWQ6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogdHJ1ZSxcblx0XHRcdGZvcm1hdDogJ2lkJyxcblx0XHR9LFxuXHRcdGJsYWNrOiB7XG5cdFx0XHR0eXBlOiAnbnVtYmVyJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IHRydWUsXG5cdFx0fSxcblx0XHRidzoge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdGVudW06IFsncmFuZG9tJywgJzEnLCAnMiddLFxuXHRcdH0sXG5cdFx0bm9JcnJlZ3VsYXJSdWxlczoge1xuXHRcdFx0dHlwZTogJ2Jvb2xlYW4nLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0fSxcblx0XHRpc0xsb3RoZW86IHtcblx0XHRcdHR5cGU6ICdib29sZWFuJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdH0sXG5cdFx0Y2FuUHV0RXZlcnl3aGVyZToge1xuXHRcdFx0dHlwZTogJ2Jvb2xlYW4nLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0fSxcblx0XHRsb29wZWRCb2FyZDoge1xuXHRcdFx0dHlwZTogJ2Jvb2xlYW4nLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0fSxcblx0XHR0aW1lTGltaXRGb3JFYWNoVHVybjoge1xuXHRcdFx0dHlwZTogJ251bWJlcicsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHR9LFxuXHRcdGxvZ3M6IHtcblx0XHRcdHR5cGU6ICdhcnJheScsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdGl0ZW1zOiB7XG5cdFx0XHRcdHR5cGU6ICdhcnJheScsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0XHRpdGVtczoge1xuXHRcdFx0XHRcdHR5cGU6ICdudW1iZXInLFxuXHRcdFx0XHR9LFxuXHRcdFx0fSxcblx0XHR9LFxuXHRcdG1hcDoge1xuXHRcdFx0dHlwZTogJ2FycmF5Jyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0aXRlbXM6IHtcblx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0fSxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcbiJdLCJuYW1lcyI6WyJwYWNrZWRSZXZlcnNpR2FtZUxpdGVTY2hlbWEiLCJ0eXBlIiwicHJvcGVydGllcyIsImlkIiwib3B0aW9uYWwiLCJudWxsYWJsZSIsImZvcm1hdCIsImNyZWF0ZWRBdCIsInN0YXJ0ZWRBdCIsImVuZGVkQXQiLCJpc1N0YXJ0ZWQiLCJpc0VuZGVkIiwidXNlcjFJZCIsInVzZXIySWQiLCJ1c2VyMSIsInJlZiIsInVzZXIyIiwid2lubmVySWQiLCJ3aW5uZXIiLCJzdXJyZW5kZXJlZFVzZXJJZCIsInRpbWVvdXRVc2VySWQiLCJibGFjayIsImJ3IiwiZW51bSIsIm5vSXJyZWd1bGFyUnVsZXMiLCJpc0xsb3RoZW8iLCJjYW5QdXRFdmVyeXdoZXJlIiwibG9vcGVkQm9hcmQiLCJ0aW1lTGltaXRGb3JFYWNoVHVybiIsInBhY2tlZFJldmVyc2lHYW1lRGV0YWlsZWRTY2hlbWEiLCJmb3JtMSIsImZvcm0yIiwidXNlcjFSZWFkeSIsInVzZXIyUmVhZHkiLCJsb2dzIiwiaXRlbXMiLCJtYXAiXSwibWFwcGluZ3MiOiJBQUFBOzs7Q0FHQyxHQUVELE9BQU8sTUFBTUEsOEJBQThCO0lBQzFDQyxNQUFNO0lBQ05DLFlBQVk7UUFDWEMsSUFBSTtZQUNIRixNQUFNO1lBQ05HLFVBQVU7WUFBT0MsVUFBVTtZQUMzQkMsUUFBUTtRQUNUO1FBQ0FDLFdBQVc7WUFDVk4sTUFBTTtZQUNORyxVQUFVO1lBQU9DLFVBQVU7WUFDM0JDLFFBQVE7UUFDVDtRQUNBRSxXQUFXO1lBQ1ZQLE1BQU07WUFDTkcsVUFBVTtZQUFPQyxVQUFVO1lBQzNCQyxRQUFRO1FBQ1Q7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