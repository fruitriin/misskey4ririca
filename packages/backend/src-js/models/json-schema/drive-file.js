/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ export const packedDriveFileSchema = {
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
        name: {
            type: 'string',
            optional: false,
            nullable: false,
            example: '192.jpg'
        },
        type: {
            type: 'string',
            optional: false,
            nullable: false,
            example: 'image/jpeg'
        },
        md5: {
            type: 'string',
            optional: false,
            nullable: false,
            format: 'md5',
            example: '15eca7fba0480996e2245f5185bf39f2'
        },
        size: {
            type: 'number',
            optional: false,
            nullable: false,
            example: 51469
        },
        isSensitive: {
            type: 'boolean',
            optional: false,
            nullable: false
        },
        blurhash: {
            type: 'string',
            optional: false,
            nullable: true
        },
        properties: {
            type: 'object',
            optional: false,
            nullable: false,
            properties: {
                width: {
                    type: 'number',
                    optional: true,
                    nullable: false,
                    example: 1280
                },
                height: {
                    type: 'number',
                    optional: true,
                    nullable: false,
                    example: 720
                },
                orientation: {
                    type: 'number',
                    optional: true,
                    nullable: false,
                    example: 8
                },
                avgColor: {
                    type: 'string',
                    optional: true,
                    nullable: false,
                    example: 'rgb(40,65,87)'
                }
            }
        },
        url: {
            type: 'string',
            optional: false,
            nullable: false,
            format: 'url'
        },
        thumbnailUrl: {
            type: 'string',
            optional: false,
            nullable: true,
            format: 'url'
        },
        comment: {
            type: 'string',
            optional: false,
            nullable: true
        },
        folderId: {
            type: 'string',
            optional: false,
            nullable: true,
            format: 'id',
            example: 'xxxxxxxxxx'
        },
        folder: {
            type: 'object',
            optional: true,
            nullable: true,
            ref: 'DriveFolder'
        },
        userId: {
            type: 'string',
            optional: false,
            nullable: true,
            format: 'id',
            example: 'xxxxxxxxxx'
        },
        user: {
            type: 'object',
            optional: true,
            nullable: true,
            ref: 'UserLite'
        }
    }
};

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9tb2RlbHMvanNvbi1zY2hlbWEvZHJpdmUtZmlsZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuZXhwb3J0IGNvbnN0IHBhY2tlZERyaXZlRmlsZVNjaGVtYSA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHRpZDoge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdGZvcm1hdDogJ2lkJyxcblx0XHRcdGV4YW1wbGU6ICd4eHh4eHh4eHh4Jyxcblx0XHR9LFxuXHRcdGNyZWF0ZWRBdDoge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdGZvcm1hdDogJ2RhdGUtdGltZScsXG5cdFx0fSxcblx0XHRuYW1lOiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0ZXhhbXBsZTogJzE5Mi5qcGcnLFxuXHRcdH0sXG5cdFx0dHlwZToge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdGV4YW1wbGU6ICdpbWFnZS9qcGVnJyxcblx0XHR9LFxuXHRcdG1kNToge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdGZvcm1hdDogJ21kNScsXG5cdFx0XHRleGFtcGxlOiAnMTVlY2E3ZmJhMDQ4MDk5NmUyMjQ1ZjUxODViZjM5ZjInLFxuXHRcdH0sXG5cdFx0c2l6ZToge1xuXHRcdFx0dHlwZTogJ251bWJlcicsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdGV4YW1wbGU6IDUxNDY5LFxuXHRcdH0sXG5cdFx0aXNTZW5zaXRpdmU6IHtcblx0XHRcdHR5cGU6ICdib29sZWFuJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdH0sXG5cdFx0Ymx1cmhhc2g6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogdHJ1ZSxcblx0XHR9LFxuXHRcdHByb3BlcnRpZXM6IHtcblx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRwcm9wZXJ0aWVzOiB7XG5cdFx0XHRcdHdpZHRoOiB7XG5cdFx0XHRcdFx0dHlwZTogJ251bWJlcicsXG5cdFx0XHRcdFx0b3B0aW9uYWw6IHRydWUsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdFx0XHRleGFtcGxlOiAxMjgwLFxuXHRcdFx0XHR9LFxuXHRcdFx0XHRoZWlnaHQ6IHtcblx0XHRcdFx0XHR0eXBlOiAnbnVtYmVyJyxcblx0XHRcdFx0XHRvcHRpb25hbDogdHJ1ZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0XHRcdGV4YW1wbGU6IDcyMCxcblx0XHRcdFx0fSxcblx0XHRcdFx0b3JpZW50YXRpb246IHtcblx0XHRcdFx0XHR0eXBlOiAnbnVtYmVyJyxcblx0XHRcdFx0XHRvcHRpb25hbDogdHJ1ZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0XHRcdGV4YW1wbGU6IDgsXG5cdFx0XHRcdH0sXG5cdFx0XHRcdGF2Z0NvbG9yOiB7XG5cdFx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdFx0b3B0aW9uYWw6IHRydWUsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdFx0XHRleGFtcGxlOiAncmdiKDQwLDY1LDg3KScsXG5cdFx0XHRcdH0sXG5cdFx0XHR9LFxuXHRcdH0sXG5cdFx0dXJsOiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0Zm9ybWF0OiAndXJsJyxcblx0XHR9LFxuXHRcdHRodW1ibmFpbFVybDoge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiB0cnVlLFxuXHRcdFx0Zm9ybWF0OiAndXJsJyxcblx0XHR9LFxuXHRcdGNvbW1lbnQ6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogdHJ1ZSxcblx0XHR9LFxuXHRcdGZvbGRlcklkOiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IHRydWUsXG5cdFx0XHRmb3JtYXQ6ICdpZCcsXG5cdFx0XHRleGFtcGxlOiAneHh4eHh4eHh4eCcsXG5cdFx0fSxcblx0XHRmb2xkZXI6IHtcblx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0b3B0aW9uYWw6IHRydWUsIG51bGxhYmxlOiB0cnVlLFxuXHRcdFx0cmVmOiAnRHJpdmVGb2xkZXInLFxuXHRcdH0sXG5cdFx0dXNlcklkOiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IHRydWUsXG5cdFx0XHRmb3JtYXQ6ICdpZCcsXG5cdFx0XHRleGFtcGxlOiAneHh4eHh4eHh4eCcsXG5cdFx0fSxcblx0XHR1c2VyOiB7XG5cdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdG9wdGlvbmFsOiB0cnVlLCBudWxsYWJsZTogdHJ1ZSxcblx0XHRcdHJlZjogJ1VzZXJMaXRlJyxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcbiJdLCJuYW1lcyI6WyJwYWNrZWREcml2ZUZpbGVTY2hlbWEiLCJ0eXBlIiwicHJvcGVydGllcyIsImlkIiwib3B0aW9uYWwiLCJudWxsYWJsZSIsImZvcm1hdCIsImV4YW1wbGUiLCJjcmVhdGVkQXQiLCJuYW1lIiwibWQ1Iiwic2l6ZSIsImlzU2Vuc2l0aXZlIiwiYmx1cmhhc2giLCJ3aWR0aCIsImhlaWdodCIsIm9yaWVudGF0aW9uIiwiYXZnQ29sb3IiLCJ1cmwiLCJ0aHVtYm5haWxVcmwiLCJjb21tZW50IiwiZm9sZGVySWQiLCJmb2xkZXIiLCJyZWYiLCJ1c2VySWQiLCJ1c2VyIl0sIm1hcHBpbmdzIjoiQUFBQTs7O0NBR0MsR0FFRCxPQUFPLE1BQU1BLHdCQUF3QjtJQUNwQ0MsTUFBTTtJQUNOQyxZQUFZO1FBQ1hDLElBQUk7WUFDSEYsTUFBTTtZQUNORyxVQUFVO1lBQU9DLFVBQVU7WUFDM0JDLFFBQVE7WUFDUkMsU0FBUztRQUNWO1FBQ0FDLFdBQVc7WUFDVlAsTUFBTTtZQUNORyxVQUFVO1lBQU9DLFVBQVU7WUFDM0JDLFFBQVE7UUFDVDtRQUNBRyxNQUFNO1lBQ0xSLE1BQU07WUFDTkcsVUFBVTtZQUFPQyxVQUFVO1lBQzNCRSxTQUFTO1FBQ1Y7UUFDQU4sTUFBTTtZQUNMQSxNQUFNO1lBQ05HLFVBQVU7WUFBT0MsVUFBVTtZQUMzQkUsU0FBUztRQUNWO1FBQ0FHLEtBQUs7WUFDSlQsTUFBTTtZQUNORyxVQUFVO1lBQU9DLFVBQVU7WUFDM0JDLFFBQVE7WUFDUkMsU0FBUztRQUNWO1FBQ0FJLE1BQU07WUFDTFYsTUFBTTtZQUNORyxVQUFVO1lBQU9DLFVBQVU7WUFDM0JFLFNBQVM7UUFDVjtRQUNBSyxhQUFhO1lBQ1pYLE1BQU07WUFDTkcsVUFBVTtZQUFPQyxVQUFVO1FBQzVCO1FBQ0FRLFVBQVU7WUFDVFosTUFBTTtZQUNORyxVQUFVO1lBQU9DLFVBQVU7UUFDNUI7UUFDQUgsWUFBWTtZQUNYRCxNQUFNO1lBQ05HLFVBQVU7WUFBT0MsVUFBVTtZQUMzQkgsWUFBWTtnQkFDWFksT0FBTztvQkFDTmIsTUFBTTtvQkFDTkcsVUFBVTtvQkFBTUMsVUFBVTtvQkFDMUJFLFNBQVM7Z0JBQ1Y7Z0JBQ0FRLFFBQVE7b0JBQ1BkLE1BQU07b0JBQ05HLFVBQVU7b0JBQU1DLFVBQVU7b0JBQzFCRSxTQUFTO2dCQUNWO2dCQUNBUyxhQUFhO29CQUNaZixNQUFNO29CQUNORyxVQUFVO29CQUFNQyxVQUFVO29CQUMxQkUsU0FBUztnQkFDVjtnQkFDQVUsVUFBVTtvQkFDVGhCLE1BQU07b0JBQ05HLFVBQVU7b0JBQU1DLFVBQVU7b0JBQzFCRSxTQUFTO2dCQUNWO1lBQ0Q7UUFDRDtRQUNBVyxLQUFLO1lBQ0pqQixNQUFNO1lBQ05HLFVBQVU7WUFBT0MsVUFBVTtZQUMzQkMsUUFBUTtRQUNUO1FBQ0FhLGNBQWM7WUFDYmxCLE1BQU07WUFDTkcsVUFBVTtZQUFPQyxVQUFVO1lBQzNCQyxRQUFRO1FBQ1Q7UUFDQWMsU0FBUztZQUNSbkIsTUFBTTtZQUNORyxVQUFVO1lBQU9DLFVBQVU7UUFDNUI7UUFDQWdCLFVBQVU7WUFDVHBCLE1BQU07WUFDTkcsVUFBVTtZQUFPQyxVQUFVO1lBQzNCQyxRQUFRO1lBQ1JDLFNBQVM7UUFDVjtRQUNBZSxRQUFRO1lBQ1ByQixNQUFNO1lBQ05HLFVBQVU7WUFBTUMsVUFBVTtZQUMxQmtCLEtBQUs7UUFDTjtRQUNBQyxRQUFRO1lBQ1B2QixNQUFNO1lBQ05HLFVBQVU7WUFBT0MsVUFBVTtZQUMzQkMsUUFBUTtZQUNSQyxTQUFTO1FBQ1Y7UUFDQWtCLE1BQU07WUFDTHhCLE1BQU07WUFDTkcsVUFBVTtZQUFNQyxVQUFVO1lBQzFCa0IsS0FBSztRQUNOO0lBQ0Q7QUFDRCxFQUFXIn0=