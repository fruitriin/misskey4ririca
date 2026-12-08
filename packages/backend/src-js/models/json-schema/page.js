/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ const blockBaseSchema = {
    type: 'object',
    properties: {
        id: {
            type: 'string',
            optional: false,
            nullable: false
        },
        type: {
            type: 'string',
            optional: false,
            nullable: false
        }
    }
};
const textBlockSchema = {
    type: 'object',
    properties: {
        ...blockBaseSchema.properties,
        type: {
            type: 'string',
            optional: false,
            nullable: false,
            enum: [
                'text'
            ]
        },
        text: {
            type: 'string',
            optional: false,
            nullable: false
        }
    }
};
const sectionBlockSchema = {
    type: 'object',
    properties: {
        ...blockBaseSchema.properties,
        type: {
            type: 'string',
            optional: false,
            nullable: false,
            enum: [
                'section'
            ]
        },
        title: {
            type: 'string',
            optional: false,
            nullable: false
        },
        children: {
            type: 'array',
            optional: false,
            nullable: false,
            items: {
                type: 'object',
                optional: false,
                nullable: false,
                ref: 'PageBlock',
                selfRef: true
            }
        }
    }
};
const imageBlockSchema = {
    type: 'object',
    properties: {
        ...blockBaseSchema.properties,
        type: {
            type: 'string',
            optional: false,
            nullable: false,
            enum: [
                'image'
            ]
        },
        fileId: {
            type: 'string',
            optional: false,
            nullable: true
        }
    }
};
const noteBlockSchema = {
    type: 'object',
    properties: {
        ...blockBaseSchema.properties,
        type: {
            type: 'string',
            optional: false,
            nullable: false,
            enum: [
                'note'
            ]
        },
        detailed: {
            type: 'boolean',
            optional: false,
            nullable: false
        },
        note: {
            type: 'string',
            optional: false,
            nullable: true
        }
    }
};
export const packedPageBlockSchema = {
    type: 'object',
    oneOf: [
        textBlockSchema,
        sectionBlockSchema,
        imageBlockSchema,
        noteBlockSchema
    ]
};
export const packedPageSchema = {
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
        updatedAt: {
            type: 'string',
            optional: false,
            nullable: false,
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
        content: {
            type: 'array',
            optional: false,
            nullable: false,
            items: {
                type: 'object',
                optional: false,
                nullable: false,
                ref: 'PageBlock'
            }
        },
        variables: {
            type: 'array',
            optional: false,
            nullable: false,
            items: {
                type: 'object',
                optional: false,
                nullable: false
            }
        },
        title: {
            type: 'string',
            optional: false,
            nullable: false
        },
        name: {
            type: 'string',
            optional: false,
            nullable: false
        },
        summary: {
            type: 'string',
            optional: false,
            nullable: true
        },
        hideTitleWhenPinned: {
            type: 'boolean',
            optional: false,
            nullable: false
        },
        alignCenter: {
            type: 'boolean',
            optional: false,
            nullable: false
        },
        font: {
            type: 'string',
            optional: false,
            nullable: false,
            enum: [
                'serif',
                'sans-serif'
            ]
        },
        script: {
            type: 'string',
            optional: false,
            nullable: false
        },
        eyeCatchingImageId: {
            type: 'string',
            optional: false,
            nullable: true
        },
        eyeCatchingImage: {
            type: 'object',
            optional: false,
            nullable: true,
            ref: 'DriveFile'
        },
        attachedFiles: {
            type: 'array',
            optional: false,
            nullable: false,
            items: {
                type: 'object',
                optional: false,
                nullable: false,
                ref: 'DriveFile'
            }
        },
        likedCount: {
            type: 'number',
            optional: false,
            nullable: false
        },
        isLiked: {
            type: 'boolean',
            optional: true,
            nullable: false
        }
    }
};

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9tb2RlbHMvanNvbi1zY2hlbWEvcGFnZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuY29uc3QgYmxvY2tCYXNlU2NoZW1hID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdGlkOiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdH0sXG5cdFx0dHlwZToge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuY29uc3QgdGV4dEJsb2NrU2NoZW1hID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdC4uLmJsb2NrQmFzZVNjaGVtYS5wcm9wZXJ0aWVzLFxuXHRcdHR5cGU6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRlbnVtOiBbJ3RleHQnXSxcblx0XHR9LFxuXHRcdHRleHQ6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0fSxcblx0fSxcbn0gYXMgY29uc3Q7XG5cbmNvbnN0IHNlY3Rpb25CbG9ja1NjaGVtYSA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHQuLi5ibG9ja0Jhc2VTY2hlbWEucHJvcGVydGllcyxcblx0XHR0eXBlOiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0ZW51bTogWydzZWN0aW9uJ10sXG5cdFx0fSxcblx0XHR0aXRsZToge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHR9LFxuXHRcdGNoaWxkcmVuOiB7XG5cdFx0XHR0eXBlOiAnYXJyYXknLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRpdGVtczoge1xuXHRcdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdHJlZjogJ1BhZ2VCbG9jaycsXG5cdFx0XHRcdHNlbGZSZWY6IHRydWUsXG5cdFx0XHR9LFxuXHRcdH0sXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5jb25zdCBpbWFnZUJsb2NrU2NoZW1hID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdC4uLmJsb2NrQmFzZVNjaGVtYS5wcm9wZXJ0aWVzLFxuXHRcdHR5cGU6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRlbnVtOiBbJ2ltYWdlJ10sXG5cdFx0fSxcblx0XHRmaWxlSWQ6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogdHJ1ZSxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuY29uc3Qgbm90ZUJsb2NrU2NoZW1hID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdC4uLmJsb2NrQmFzZVNjaGVtYS5wcm9wZXJ0aWVzLFxuXHRcdHR5cGU6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRlbnVtOiBbJ25vdGUnXSxcblx0XHR9LFxuXHRcdGRldGFpbGVkOiB7XG5cdFx0XHR0eXBlOiAnYm9vbGVhbicsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHR9LFxuXHRcdG5vdGU6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogdHJ1ZSxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhY2tlZFBhZ2VCbG9ja1NjaGVtYSA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdG9uZU9mOiBbXG5cdFx0dGV4dEJsb2NrU2NoZW1hLFxuXHRcdHNlY3Rpb25CbG9ja1NjaGVtYSxcblx0XHRpbWFnZUJsb2NrU2NoZW1hLFxuXHRcdG5vdGVCbG9ja1NjaGVtYSxcblx0XSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYWNrZWRQYWdlU2NoZW1hID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdGlkOiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0Zm9ybWF0OiAnaWQnLFxuXHRcdFx0ZXhhbXBsZTogJ3h4eHh4eHh4eHgnLFxuXHRcdH0sXG5cdFx0Y3JlYXRlZEF0OiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0Zm9ybWF0OiAnZGF0ZS10aW1lJyxcblx0XHR9LFxuXHRcdHVwZGF0ZWRBdDoge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdGZvcm1hdDogJ2RhdGUtdGltZScsXG5cdFx0fSxcblx0XHR1c2VySWQ6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRmb3JtYXQ6ICdpZCcsXG5cdFx0fSxcblx0XHR1c2VyOiB7XG5cdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdHJlZjogJ1VzZXJMaXRlJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdH0sXG5cdFx0Y29udGVudDoge1xuXHRcdFx0dHlwZTogJ2FycmF5Jyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0aXRlbXM6IHtcblx0XHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0XHRyZWY6ICdQYWdlQmxvY2snLFxuXHRcdFx0fSxcblx0XHR9LFxuXHRcdHZhcmlhYmxlczoge1xuXHRcdFx0dHlwZTogJ2FycmF5Jyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0aXRlbXM6IHtcblx0XHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0fSxcblx0XHR9LFxuXHRcdHRpdGxlOiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdH0sXG5cdFx0bmFtZToge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHR9LFxuXHRcdHN1bW1hcnk6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogdHJ1ZSxcblx0XHR9LFxuXHRcdGhpZGVUaXRsZVdoZW5QaW5uZWQ6IHtcblx0XHRcdHR5cGU6ICdib29sZWFuJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdH0sXG5cdFx0YWxpZ25DZW50ZXI6IHtcblx0XHRcdHR5cGU6ICdib29sZWFuJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdH0sXG5cdFx0Zm9udDoge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdGVudW06IFsnc2VyaWYnLCAnc2Fucy1zZXJpZiddLFxuXHRcdH0sXG5cdFx0c2NyaXB0OiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdH0sXG5cdFx0ZXllQ2F0Y2hpbmdJbWFnZUlkOiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IHRydWUsXG5cdFx0fSxcblx0XHRleWVDYXRjaGluZ0ltYWdlOiB7XG5cdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IHRydWUsXG5cdFx0XHRyZWY6ICdEcml2ZUZpbGUnLFxuXHRcdH0sXG5cdFx0YXR0YWNoZWRGaWxlczoge1xuXHRcdFx0dHlwZTogJ2FycmF5Jyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0aXRlbXM6IHtcblx0XHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0XHRyZWY6ICdEcml2ZUZpbGUnLFxuXHRcdFx0fSxcblx0XHR9LFxuXHRcdGxpa2VkQ291bnQ6IHtcblx0XHRcdHR5cGU6ICdudW1iZXInLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0fSxcblx0XHRpc0xpa2VkOiB7XG5cdFx0XHR0eXBlOiAnYm9vbGVhbicsXG5cdFx0XHRvcHRpb25hbDogdHJ1ZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdH0sXG5cdH0sXG59IGFzIGNvbnN0O1xuIl0sIm5hbWVzIjpbImJsb2NrQmFzZVNjaGVtYSIsInR5cGUiLCJwcm9wZXJ0aWVzIiwiaWQiLCJvcHRpb25hbCIsIm51bGxhYmxlIiwidGV4dEJsb2NrU2NoZW1hIiwiZW51bSIsInRleHQiLCJzZWN0aW9uQmxvY2tTY2hlbWEiLCJ0aXRsZSIsImNoaWxkcmVuIiwiaXRlbXMiLCJyZWYiLCJzZWxmUmVmIiwiaW1hZ2VCbG9ja1NjaGVtYSIsImZpbGVJZCIsIm5vdGVCbG9ja1NjaGVtYSIsImRldGFpbGVkIiwibm90ZSIsInBhY2tlZFBhZ2VCbG9ja1NjaGVtYSIsIm9uZU9mIiwicGFja2VkUGFnZVNjaGVtYSIsImZvcm1hdCIsImV4YW1wbGUiLCJjcmVhdGVkQXQiLCJ1cGRhdGVkQXQiLCJ1c2VySWQiLCJ1c2VyIiwiY29udGVudCIsInZhcmlhYmxlcyIsIm5hbWUiLCJzdW1tYXJ5IiwiaGlkZVRpdGxlV2hlblBpbm5lZCIsImFsaWduQ2VudGVyIiwiZm9udCIsInNjcmlwdCIsImV5ZUNhdGNoaW5nSW1hZ2VJZCIsImV5ZUNhdGNoaW5nSW1hZ2UiLCJhdHRhY2hlZEZpbGVzIiwibGlrZWRDb3VudCIsImlzTGlrZWQiXSwibWFwcGluZ3MiOiJBQUFBOzs7Q0FHQyxHQUVELE1BQU1BLGtCQUFrQjtJQUN2QkMsTUFBTTtJQUNOQyxZQUFZO1FBQ1hDLElBQUk7WUFDSEYsTUFBTTtZQUNORyxVQUFVO1lBQU9DLFVBQVU7UUFDNUI7UUFDQUosTUFBTTtZQUNMQSxNQUFNO1lBQ05HLFVBQVU7WUFBT0MsVUFBVTtRQUM1QjtJQUNEO0FBQ0Q7QUFFQSxNQUFNQyxrQkFBa0I7SUFDdkJMLE1BQU07SUFDTkMsWUFBWTtRQUNYLEdBQUdGLGdCQUFnQkUsVUFBVTtRQUM3QkQsTUFBTTtZQUNMQSxNQUFNO1lBQ05HLFVBQVU7WUFBT0MsVUFBVTtZQUMzQkUsTUFBTTtnQkFBQzthQUFPO1FBQ2Y7UUFDQUMsTUFBTTtZQUNMUCxNQUFNO1lBQ05HLFVBQVU7WUFBT0MsVUFBVTtRQUM1QjtJQUNEO0FBQ0Q7QUFFQSxNQUFNSSxxQkFBcUI7SUFDMUJSLE1BQU07SUFDTkMsWUFBWTtRQUNYLEdBQUdGLGdCQUFnQkUsVUFBVTtRQUM3QkQsTUFBTTtZQUNMQSxNQUFNO1lBQ05HLFVBQVU7WUFBT0MsVUFBVTtZQUMzQkUsTUFBTTtnQkFBQzthQUFVO1FBQ2xCO1FBQ0FHLE9BQU87WUFDTlQsTUFBTTtZQUNORyxVQUFVO1lBQU9DLFVBQVU7UUFDNUI7UUFDQU0sVUFBVTtZQUNUVixNQUFNO1lBQ05HLFVBQVU7WUFBT0MsVUFBVTtZQUMzQk8sT0FBTztnQkFDTlgsTUFBTTtnQkFDTkcsVUFBVTtnQkFBT0MsVUFBVTtnQkFDM0JRLEtBQUs7Z0JBQ0xDLFNBQVM7WUFDVjtRQUNEO0lBQ0Q7QUFDRDtBQUVBLE1BQU1DLG1CQUFtQjtJQUN4QmQsTUFBTTtJQUNOQyxZQUFZO1FBQ1gsR0FBR0YsZ0JBQWdCRSxVQUFVO1FBQzdCRCxNQUFNO1lBQ0xBLE1BQU07WUFDTkcsVUFBVTtZQUFPQyxVQUFVO1lBQzNCRSxNQUFNO2dCQUFDO2FBQVE7UUFDaEI7UUFDQVMsUUFBUTtZQUNQZixNQUFNO1lBQ05HLFVBQVU7WUFBT0MsVUFBVTtRQUM1QjtJQUNEO0FBQ0Q7QUFFQSxNQUFNWSxrQkFBa0I7SUFDdkJoQixNQUFNO0lBQ05DLFlBQVk7UUFDWCxHQUFHRixnQkFBZ0JFLFVBQVU7UUFDN0JELE1BQU07WUFDTEEsTUFBTTtZQUNORyxVQUFVO1lBQU9DLFVBQVU7WUFDM0JFLE1BQU07Z0JBQUM7YUFBTztRQUNmO1FBQ0FXLFVBQVU7WUFDVGpCLE1BQU07WUFDTkcsVUFBVTtZQUFPQyxVQUFVO1FBQzVCO1FBQ0FjLE1BQU07WUFDTGxCLE1BQU07WUFDTkcsVUFBVTtZQUFPQyxVQUFVO1FBQzVCO0lBQ0Q7QUFDRDtBQUVBLE9BQU8sTUFBTWUsd0JBQXdCO0lBQ3BDbkIsTUFBTTtJQUNOb0IsT0FBTztRQUNOZjtRQUNBRztRQUNBTTtRQUNBRTtLQUNBO0FBQ0YsRUFBVztBQUVYLE9BQU8sTUFBTUssbUJBQW1CO0lBQy9CckIsTUFBTTtJQUNOQyxZQUFZO1FBQ1hDLElBQUk7WUFDSEYsTUFBTTtZQUNORyxVQUFVO1lBQU9DLFVBQVU7WUFDM0JrQixRQUFRO1lBQ1JDLFNBQVM7UUFDVjtRQUNBQyxXQUFXO1lBQ1Z4QixNQUFNO1lBQ05HLFVBQVU7WUFBT0MsVUFBVTtZQUMzQmtCLFFBQVE7UUFDVDtRQUNBRyxXQUFXO1lBQ1Z6QixNQUFNO1lBQ05HLFVBQVU7WUFBT0MsVUFBVTtZQUMzQmtCLFFBQVE7UUFDVDtRQUNBSSxRQUFRO1lBQ1AxQixNQUFNO1lBQ05HLFVBQVU7WUFBT0MsVUFBVTtZQUMzQmtCLFFBQVE7UUFDVDtRQUNBSyxNQUFNO1lBQ0wzQixNQUFNO1lBQ05ZLEtBQUs7WUFDTFQsVUFBVTtZQUFPQyxVQUFVO1FBQzVCO1FBQ0F3QixTQUFTO1lBQ1I1QixNQUFNO1lBQ05HLFVBQVU7WUFBT0MsVUFBVTtZQUMzQk8sT0FBTztnQkFDTlgsTUFBTTtnQkFDTkcsVUFBVTtnQkFBT0MsVUFBVTtnQkFDM0JRLEtBQUs7WUFDTjtRQUNEO1FBQ0FpQixXQUFXO1lBQ1Y3QixNQUFNO1lBQ05HLFVBQVU7WUFBT0MsVUFBVTtZQUMzQk8sT0FBTztnQkFDTlgsTUFBTTtnQkFDTkcsVUFBVTtnQkFBT0MsVUFBVTtZQUM1QjtRQUNEO1FBQ0FLLE9BQU87WUFDTlQsTUFBTTtZQUNORyxVQUFVO1lBQU9DLFVBQVU7UUFDNUI7UUFDQTBCLE1BQU07WUFDTDlCLE1BQU07WUFDTkcsVUFBVTtZQUFPQyxVQUFVO1FBQzVCO1FBQ0EyQixTQUFTO1lBQ1IvQixNQUFNO1lBQ05HLFVBQVU7WUFBT0MsVUFBVTtRQUM1QjtRQUNBNEIscUJBQXFCO1lBQ3BCaEMsTUFBTTtZQUNORyxVQUFVO1lBQU9DLFVBQVU7UUFDNUI7UUFDQTZCLGFBQWE7WUFDWmpDLE1BQU07WUFDTkcsVUFBVTtZQUFPQyxVQUFVO1FBQzVCO1FBQ0E4QixNQUFNO1lBQ0xsQyxNQUFNO1lBQ05HLFVBQVU7WUFBT0MsVUFBVTtZQUMzQkUsTUFBTTtnQkFBQztnQkFBUzthQUFhO1FBQzlCO1FBQ0E2QixRQUFRO1lBQ1BuQyxNQUFNO1lBQ05HLFVBQVU7WUFBT0MsVUFBVTtRQUM1QjtRQUNBZ0Msb0JBQW9CO1lBQ25CcEMsTUFBTTtZQUNORyxVQUFVO1lBQU9DLFVBQVU7UUFDNUI7UUFDQWlDLGtCQUFrQjtZQUNqQnJDLE1BQU07WUFDTkcsVUFBVTtZQUFPQyxVQUFVO1lBQzNCUSxLQUFLO1FBQ047UUFDQTBCLGVBQWU7WUFDZHRDLE1BQU07WUFDTkcsVUFBVTtZQUFPQyxVQUFVO1lBQzNCTyxPQUFPO2dCQUNOWCxNQUFNO2dCQUNORyxVQUFVO2dCQUFPQyxVQUFVO2dCQUMzQlEsS0FBSztZQUNOO1FBQ0Q7UUFDQTJCLFlBQVk7WUFDWHZDLE1BQU07WUFDTkcsVUFBVTtZQUFPQyxVQUFVO1FBQzVCO1FBQ0FvQyxTQUFTO1lBQ1J4QyxNQUFNO1lBQ05HLFVBQVU7WUFBTUMsVUFBVTtRQUMzQjtJQUNEO0FBQ0QsRUFBVyJ9