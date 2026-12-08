/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ export const packedEmojiSimpleSchema = {
    type: 'object',
    properties: {
        aliases: {
            type: 'array',
            optional: false,
            nullable: false,
            items: {
                type: 'string',
                optional: false,
                nullable: false,
                format: 'id'
            }
        },
        name: {
            type: 'string',
            optional: false,
            nullable: false
        },
        category: {
            type: 'string',
            optional: false,
            nullable: true
        },
        url: {
            type: 'string',
            optional: false,
            nullable: false
        },
        localOnly: {
            type: 'boolean',
            optional: true,
            nullable: false
        },
        isSensitive: {
            type: 'boolean',
            optional: true,
            nullable: false
        },
        roleIdsThatCanBeUsedThisEmojiAsReaction: {
            type: 'array',
            optional: true,
            nullable: false,
            items: {
                type: 'string',
                optional: false,
                nullable: false,
                format: 'id'
            }
        }
    }
};
export const packedEmojiDetailedSchema = {
    type: 'object',
    properties: {
        id: {
            type: 'string',
            optional: false,
            nullable: false,
            format: 'id'
        },
        aliases: {
            type: 'array',
            optional: false,
            nullable: false,
            items: {
                type: 'string',
                optional: false,
                nullable: false,
                format: 'id'
            }
        },
        name: {
            type: 'string',
            optional: false,
            nullable: false
        },
        category: {
            type: 'string',
            optional: false,
            nullable: true
        },
        host: {
            type: 'string',
            optional: false,
            nullable: true,
            description: 'The local host is represented with `null`.'
        },
        url: {
            type: 'string',
            optional: false,
            nullable: false
        },
        license: {
            type: 'string',
            optional: false,
            nullable: true
        },
        isSensitive: {
            type: 'boolean',
            optional: false,
            nullable: false
        },
        localOnly: {
            type: 'boolean',
            optional: false,
            nullable: false
        },
        roleIdsThatCanBeUsedThisEmojiAsReaction: {
            type: 'array',
            optional: false,
            nullable: false,
            items: {
                type: 'string',
                optional: false,
                nullable: false,
                format: 'id'
            }
        }
    }
};
export const packedEmojiDetailedAdminSchema = {
    type: 'object',
    properties: {
        id: {
            type: 'string',
            format: 'id',
            optional: false,
            nullable: false
        },
        updatedAt: {
            type: 'string',
            format: 'date-time',
            optional: false,
            nullable: true
        },
        name: {
            type: 'string',
            optional: false,
            nullable: false
        },
        host: {
            type: 'string',
            optional: false,
            nullable: true,
            description: 'The local host is represented with `null`.'
        },
        publicUrl: {
            type: 'string',
            optional: false,
            nullable: false
        },
        originalUrl: {
            type: 'string',
            optional: false,
            nullable: false
        },
        uri: {
            type: 'string',
            optional: false,
            nullable: true
        },
        type: {
            type: 'string',
            optional: false,
            nullable: true
        },
        aliases: {
            type: 'array',
            optional: false,
            nullable: false,
            items: {
                type: 'string',
                format: 'id',
                optional: false,
                nullable: false
            }
        },
        category: {
            type: 'string',
            optional: false,
            nullable: true
        },
        license: {
            type: 'string',
            optional: false,
            nullable: true
        },
        localOnly: {
            type: 'boolean',
            optional: false,
            nullable: false
        },
        isSensitive: {
            type: 'boolean',
            optional: false,
            nullable: false
        },
        roleIdsThatCanBeUsedThisEmojiAsReaction: {
            type: 'array',
            items: {
                type: 'object',
                properties: {
                    id: {
                        type: 'string',
                        format: 'misskey:id',
                        optional: false,
                        nullable: false
                    },
                    name: {
                        type: 'string',
                        optional: false,
                        nullable: false
                    }
                }
            }
        }
    }
};

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9tb2RlbHMvanNvbi1zY2hlbWEvZW1vamkudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmV4cG9ydCBjb25zdCBwYWNrZWRFbW9qaVNpbXBsZVNjaGVtYSA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHRhbGlhc2VzOiB7XG5cdFx0XHR0eXBlOiAnYXJyYXknLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRpdGVtczoge1xuXHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdGZvcm1hdDogJ2lkJyxcblx0XHRcdH0sXG5cdFx0fSxcblx0XHRuYW1lOiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdH0sXG5cdFx0Y2F0ZWdvcnk6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogdHJ1ZSxcblx0XHR9LFxuXHRcdHVybDoge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHR9LFxuXHRcdGxvY2FsT25seToge1xuXHRcdFx0dHlwZTogJ2Jvb2xlYW4nLFxuXHRcdFx0b3B0aW9uYWw6IHRydWUsIG51bGxhYmxlOiBmYWxzZSxcblx0XHR9LFxuXHRcdGlzU2Vuc2l0aXZlOiB7XG5cdFx0XHR0eXBlOiAnYm9vbGVhbicsXG5cdFx0XHRvcHRpb25hbDogdHJ1ZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdH0sXG5cdFx0cm9sZUlkc1RoYXRDYW5CZVVzZWRUaGlzRW1vamlBc1JlYWN0aW9uOiB7XG5cdFx0XHR0eXBlOiAnYXJyYXknLFxuXHRcdFx0b3B0aW9uYWw6IHRydWUsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdGl0ZW1zOiB7XG5cdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdFx0Zm9ybWF0OiAnaWQnLFxuXHRcdFx0fSxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhY2tlZEVtb2ppRGV0YWlsZWRTY2hlbWEgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0aWQ6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRmb3JtYXQ6ICdpZCcsXG5cdFx0fSxcblx0XHRhbGlhc2VzOiB7XG5cdFx0XHR0eXBlOiAnYXJyYXknLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRpdGVtczoge1xuXHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdGZvcm1hdDogJ2lkJyxcblx0XHRcdH0sXG5cdFx0fSxcblx0XHRuYW1lOiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdH0sXG5cdFx0Y2F0ZWdvcnk6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogdHJ1ZSxcblx0XHR9LFxuXHRcdGhvc3Q6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogdHJ1ZSxcblx0XHRcdGRlc2NyaXB0aW9uOiAnVGhlIGxvY2FsIGhvc3QgaXMgcmVwcmVzZW50ZWQgd2l0aCBgbnVsbGAuJyxcblx0XHR9LFxuXHRcdHVybDoge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHR9LFxuXHRcdGxpY2Vuc2U6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogdHJ1ZSxcblx0XHR9LFxuXHRcdGlzU2Vuc2l0aXZlOiB7XG5cdFx0XHR0eXBlOiAnYm9vbGVhbicsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHR9LFxuXHRcdGxvY2FsT25seToge1xuXHRcdFx0dHlwZTogJ2Jvb2xlYW4nLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0fSxcblx0XHRyb2xlSWRzVGhhdENhbkJlVXNlZFRoaXNFbW9qaUFzUmVhY3Rpb246IHtcblx0XHRcdHR5cGU6ICdhcnJheScsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdGl0ZW1zOiB7XG5cdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdFx0Zm9ybWF0OiAnaWQnLFxuXHRcdFx0fSxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhY2tlZEVtb2ppRGV0YWlsZWRBZG1pblNjaGVtYSA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHRpZDoge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRmb3JtYXQ6ICdpZCcsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHR9LFxuXHRcdHVwZGF0ZWRBdDoge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRmb3JtYXQ6ICdkYXRlLXRpbWUnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogdHJ1ZSxcblx0XHR9LFxuXHRcdG5hbWU6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0fSxcblx0XHRob3N0OiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IHRydWUsXG5cdFx0XHRkZXNjcmlwdGlvbjogJ1RoZSBsb2NhbCBob3N0IGlzIHJlcHJlc2VudGVkIHdpdGggYG51bGxgLicsXG5cdFx0fSxcblx0XHRwdWJsaWNVcmw6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0fSxcblx0XHRvcmlnaW5hbFVybDoge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHR9LFxuXHRcdHVyaToge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiB0cnVlLFxuXHRcdH0sXG5cdFx0dHlwZToge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiB0cnVlLFxuXHRcdH0sXG5cdFx0YWxpYXNlczoge1xuXHRcdFx0dHlwZTogJ2FycmF5Jyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0aXRlbXM6IHtcblx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdGZvcm1hdDogJ2lkJyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHR9LFxuXHRcdH0sXG5cdFx0Y2F0ZWdvcnk6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogdHJ1ZSxcblx0XHR9LFxuXHRcdGxpY2Vuc2U6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogdHJ1ZSxcblx0XHR9LFxuXHRcdGxvY2FsT25seToge1xuXHRcdFx0dHlwZTogJ2Jvb2xlYW4nLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0fSxcblx0XHRpc1NlbnNpdGl2ZToge1xuXHRcdFx0dHlwZTogJ2Jvb2xlYW4nLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0fSxcblx0XHRyb2xlSWRzVGhhdENhbkJlVXNlZFRoaXNFbW9qaUFzUmVhY3Rpb246IHtcblx0XHRcdHR5cGU6ICdhcnJheScsXG5cdFx0XHRpdGVtczoge1xuXHRcdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdFx0cHJvcGVydGllczoge1xuXHRcdFx0XHRcdGlkOiB7XG5cdFx0XHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0XHRcdGZvcm1hdDogJ21pc3NrZXk6aWQnLFxuXHRcdFx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdFx0fSxcblx0XHRcdFx0XHRuYW1lOiB7XG5cdFx0XHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0XHRcdH0sXG5cdFx0XHRcdH0sXG5cdFx0XHR9LFxuXHRcdH0sXG5cdH0sXG59IGFzIGNvbnN0O1xuIl0sIm5hbWVzIjpbInBhY2tlZEVtb2ppU2ltcGxlU2NoZW1hIiwidHlwZSIsInByb3BlcnRpZXMiLCJhbGlhc2VzIiwib3B0aW9uYWwiLCJudWxsYWJsZSIsIml0ZW1zIiwiZm9ybWF0IiwibmFtZSIsImNhdGVnb3J5IiwidXJsIiwibG9jYWxPbmx5IiwiaXNTZW5zaXRpdmUiLCJyb2xlSWRzVGhhdENhbkJlVXNlZFRoaXNFbW9qaUFzUmVhY3Rpb24iLCJwYWNrZWRFbW9qaURldGFpbGVkU2NoZW1hIiwiaWQiLCJob3N0IiwiZGVzY3JpcHRpb24iLCJsaWNlbnNlIiwicGFja2VkRW1vamlEZXRhaWxlZEFkbWluU2NoZW1hIiwidXBkYXRlZEF0IiwicHVibGljVXJsIiwib3JpZ2luYWxVcmwiLCJ1cmkiXSwibWFwcGluZ3MiOiJBQUFBOzs7Q0FHQyxHQUVELE9BQU8sTUFBTUEsMEJBQTBCO0lBQ3RDQyxNQUFNO0lBQ05DLFlBQVk7UUFDWEMsU0FBUztZQUNSRixNQUFNO1lBQ05HLFVBQVU7WUFBT0MsVUFBVTtZQUMzQkMsT0FBTztnQkFDTkwsTUFBTTtnQkFDTkcsVUFBVTtnQkFBT0MsVUFBVTtnQkFDM0JFLFFBQVE7WUFDVDtRQUNEO1FBQ0FDLE1BQU07WUFDTFAsTUFBTTtZQUNORyxVQUFVO1lBQU9DLFVBQVU7UUFDNUI7UUFDQUksVUFBVTtZQUNUUixNQUFNO1lBQ05HLFVBQVU7WUFBT0MsVUFBVTtRQUM1QjtRQUNBSyxLQUFLO1lBQ0pULE1BQU07WUFDTkcsVUFBVTtZQUFPQyxVQUFVO1FBQzVCO1FBQ0FNLFdBQVc7WUFDVlYsTUFBTTtZQUNORyxVQUFVO1lBQU1DLFVBQVU7UUFDM0I7UUFDQU8sYUFBYTtZQUNaWCxNQUFNO1lBQ05HLFVBQVU7WUFBTUMsVUFBVTtRQUMzQjtRQUNBUSx5Q0FBeUM7WUFDeENaLE1BQU07WUFDTkcsVUFBVTtZQUFNQyxVQUFVO1lBQzFCQyxPQUFPO2dCQUNOTCxNQUFNO2dCQUNORyxVQUFVO2dCQUFPQyxVQUFVO2dCQUMzQkUsUUFBUTtZQUNUO1FBQ0Q7SUFDRDtBQUNELEVBQVc7QUFFWCxPQUFPLE1BQU1PLDRCQUE0QjtJQUN4Q2IsTUFBTTtJQUNOQyxZQUFZO1FBQ1hhLElBQUk7WUFDSGQsTUFBTTtZQUNORyxVQUFVO1lBQU9DLFVBQVU7WUFDM0JFLFFBQVE7UUFDVDtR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