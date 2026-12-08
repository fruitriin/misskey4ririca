/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ export const packedQueueCountSchema = {
    type: 'object',
    properties: {
        waiting: {
            type: 'number',
            optional: false,
            nullable: false
        },
        active: {
            type: 'number',
            optional: false,
            nullable: false
        },
        completed: {
            type: 'number',
            optional: false,
            nullable: false
        },
        failed: {
            type: 'number',
            optional: false,
            nullable: false
        },
        delayed: {
            type: 'number',
            optional: false,
            nullable: false
        }
    }
};
// Bull.Metrics
export const packedQueueMetricsSchema = {
    type: 'object',
    properties: {
        meta: {
            type: 'object',
            optional: false,
            nullable: false,
            properties: {
                count: {
                    type: 'number',
                    optional: false,
                    nullable: false
                },
                prevTS: {
                    type: 'number',
                    optional: false,
                    nullable: false
                },
                prevCount: {
                    type: 'number',
                    optional: false,
                    nullable: false
                }
            }
        },
        data: {
            type: 'array',
            optional: false,
            nullable: false,
            items: {
                type: 'number',
                optional: false,
                nullable: false
            }
        },
        count: {
            type: 'number',
            optional: false,
            nullable: false
        }
    }
};
export const packedQueueJobSchema = {
    type: 'object',
    properties: {
        id: {
            type: 'string',
            optional: false,
            nullable: false
        },
        name: {
            type: 'string',
            optional: false,
            nullable: false
        },
        data: {
            type: 'object',
            optional: false,
            nullable: false
        },
        opts: {
            type: 'object',
            optional: false,
            nullable: false
        },
        timestamp: {
            type: 'number',
            optional: false,
            nullable: false
        },
        processedOn: {
            type: 'number',
            optional: true,
            nullable: false
        },
        processedBy: {
            type: 'string',
            optional: true,
            nullable: false
        },
        finishedOn: {
            type: 'number',
            optional: true,
            nullable: false
        },
        progress: {
            type: 'object',
            optional: false,
            nullable: false
        },
        attempts: {
            type: 'number',
            optional: false,
            nullable: false
        },
        delay: {
            type: 'number',
            optional: false,
            nullable: false
        },
        failedReason: {
            type: 'string',
            optional: false,
            nullable: false
        },
        stacktrace: {
            type: 'array',
            optional: false,
            nullable: false,
            items: {
                type: 'string',
                optional: false,
                nullable: false
            }
        },
        returnValue: {
            type: 'object',
            optional: false,
            nullable: false
        },
        isFailed: {
            type: 'boolean',
            optional: false,
            nullable: false
        }
    }
};

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9tb2RlbHMvanNvbi1zY2hlbWEvcXVldWUudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmV4cG9ydCBjb25zdCBwYWNrZWRRdWV1ZUNvdW50U2NoZW1hID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdHdhaXRpbmc6IHtcblx0XHRcdHR5cGU6ICdudW1iZXInLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0fSxcblx0XHRhY3RpdmU6IHtcblx0XHRcdHR5cGU6ICdudW1iZXInLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0fSxcblx0XHRjb21wbGV0ZWQ6IHtcblx0XHRcdHR5cGU6ICdudW1iZXInLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0fSxcblx0XHRmYWlsZWQ6IHtcblx0XHRcdHR5cGU6ICdudW1iZXInLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0fSxcblx0XHRkZWxheWVkOiB7XG5cdFx0XHR0eXBlOiAnbnVtYmVyJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdH0sXG5cdH0sXG59IGFzIGNvbnN0O1xuXG4vLyBCdWxsLk1ldHJpY3NcbmV4cG9ydCBjb25zdCBwYWNrZWRRdWV1ZU1ldHJpY3NTY2hlbWEgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0bWV0YToge1xuXHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdHByb3BlcnRpZXM6IHtcblx0XHRcdFx0Y291bnQ6IHtcblx0XHRcdFx0XHR0eXBlOiAnbnVtYmVyJyxcblx0XHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdFx0fSxcblx0XHRcdFx0cHJldlRTOiB7XG5cdFx0XHRcdFx0dHlwZTogJ251bWJlcicsXG5cdFx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdH0sXG5cdFx0XHRcdHByZXZDb3VudDoge1xuXHRcdFx0XHRcdHR5cGU6ICdudW1iZXInLFxuXHRcdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0XHR9LFxuXHRcdFx0fSxcblx0XHR9LFxuXHRcdGRhdGE6IHtcblx0XHRcdHR5cGU6ICdhcnJheScsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdGl0ZW1zOiB7XG5cdFx0XHRcdHR5cGU6ICdudW1iZXInLFxuXHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdH0sXG5cdFx0fSxcblx0XHRjb3VudDoge1xuXHRcdFx0dHlwZTogJ251bWJlcicsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhY2tlZFF1ZXVlSm9iU2NoZW1hID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdGlkOiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdH0sXG5cdFx0bmFtZToge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHR9LFxuXHRcdGRhdGE6IHtcblx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0fSxcblx0XHRvcHRzOiB7XG5cdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdH0sXG5cdFx0dGltZXN0YW1wOiB7XG5cdFx0XHR0eXBlOiAnbnVtYmVyJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdH0sXG5cdFx0cHJvY2Vzc2VkT246IHtcblx0XHRcdHR5cGU6ICdudW1iZXInLFxuXHRcdFx0b3B0aW9uYWw6IHRydWUsIG51bGxhYmxlOiBmYWxzZSxcblx0XHR9LFxuXHRcdHByb2Nlc3NlZEJ5OiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdG9wdGlvbmFsOiB0cnVlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0fSxcblx0XHRmaW5pc2hlZE9uOiB7XG5cdFx0XHR0eXBlOiAnbnVtYmVyJyxcblx0XHRcdG9wdGlvbmFsOiB0cnVlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0fSxcblx0XHRwcm9ncmVzczoge1xuXHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHR9LFxuXHRcdGF0dGVtcHRzOiB7XG5cdFx0XHR0eXBlOiAnbnVtYmVyJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdH0sXG5cdFx0ZGVsYXk6IHtcblx0XHRcdHR5cGU6ICdudW1iZXInLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0fSxcblx0XHRmYWlsZWRSZWFzb246IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0fSxcblx0XHRzdGFja3RyYWNlOiB7XG5cdFx0XHR0eXBlOiAnYXJyYXknLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRpdGVtczoge1xuXHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHR9LFxuXHRcdH0sXG5cdFx0cmV0dXJuVmFsdWU6IHtcblx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0fSxcblx0XHRpc0ZhaWxlZDoge1xuXHRcdFx0dHlwZTogJ2Jvb2xlYW4nLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0fSxcblx0fSxcbn0gYXMgY29uc3Q7XG4iXSwibmFtZXMiOlsicGFja2VkUXVldWVDb3VudFNjaGVtYSIsInR5cGUiLCJwcm9wZXJ0aWVzIiwid2FpdGluZyIsIm9wdGlvbmFsIiwibnVsbGFibGUiLCJhY3RpdmUiLCJjb21wbGV0ZWQiLCJmYWlsZWQiLCJkZWxheWVkIiwicGFja2VkUXVldWVNZXRyaWNzU2NoZW1hIiwibWV0YSIsImNvdW50IiwicHJldlRTIiwicHJldkNvdW50IiwiZGF0YSIsIml0ZW1zIiwicGFja2VkUXVldWVKb2JTY2hlbWEiLCJpZCIsIm5hbWUiLCJvcHRzIiwidGltZXN0YW1wIiwicHJvY2Vzc2VkT24iLCJwcm9jZXNzZWRCeSIsImZpbmlzaGVkT24iLCJwcm9ncmVzcyIsImF0dGVtcHRzIiwiZGVsYXkiLCJmYWlsZWRSZWFzb24iLCJzdGFja3RyYWNlIiwicmV0dXJuVmFsdWUiLCJpc0ZhaWxlZCJdLCJtYXBwaW5ncyI6IkFBQUE7OztDQUdDLEdBRUQsT0FBTyxNQUFNQSx5QkFBeUI7SUFDckNDLE1BQU07SUFDTkMsWUFBWTtRQUNYQyxTQUFTO1lBQ1JGLE1BQU07WUFDTkcsVUFBVTtZQUFPQyxVQUFVO1FBQzVCO1FBQ0FDLFFBQVE7WUFDUEwsTUFBTTtZQUNORyxVQUFVO1lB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