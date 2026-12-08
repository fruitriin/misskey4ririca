/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ import { systemWebhookEventTypes } from "../SystemWebhook.js";
export const packedSystemWebhookSchema = {
    type: 'object',
    properties: {
        id: {
            type: 'string',
            optional: false,
            nullable: false
        },
        isActive: {
            type: 'boolean',
            optional: false,
            nullable: false
        },
        updatedAt: {
            type: 'string',
            format: 'date-time',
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
            type: 'number',
            optional: false,
            nullable: true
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
                enum: systemWebhookEventTypes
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
        }
    }
};

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9tb2RlbHMvanNvbi1zY2hlbWEvc3lzdGVtLXdlYmhvb2sudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IHN5c3RlbVdlYmhvb2tFdmVudFR5cGVzIH0gZnJvbSAnQC9tb2RlbHMvU3lzdGVtV2ViaG9vay5qcyc7XG5cbmV4cG9ydCBjb25zdCBwYWNrZWRTeXN0ZW1XZWJob29rU2NoZW1hID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdGlkOiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdH0sXG5cdFx0aXNBY3RpdmU6IHtcblx0XHRcdHR5cGU6ICdib29sZWFuJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdH0sXG5cdFx0dXBkYXRlZEF0OiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdGZvcm1hdDogJ2RhdGUtdGltZScsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHR9LFxuXHRcdGxhdGVzdFNlbnRBdDoge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRmb3JtYXQ6ICdkYXRlLXRpbWUnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogdHJ1ZSxcblx0XHR9LFxuXHRcdGxhdGVzdFN0YXR1czoge1xuXHRcdFx0dHlwZTogJ251bWJlcicsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiB0cnVlLFxuXHRcdH0sXG5cdFx0bmFtZToge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHR9LFxuXHRcdG9uOiB7XG5cdFx0XHR0eXBlOiAnYXJyYXknLFxuXHRcdFx0aXRlbXM6IHtcblx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0XHRlbnVtOiBzeXN0ZW1XZWJob29rRXZlbnRUeXBlcyxcblx0XHRcdH0sXG5cdFx0fSxcblx0XHR1cmw6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0fSxcblx0XHRzZWNyZXQ6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0fSxcblx0fSxcbn0gYXMgY29uc3Q7XG4iXSwibmFtZXMiOlsic3lzdGVtV2ViaG9va0V2ZW50VHlwZXMiLCJwYWNrZWRTeXN0ZW1XZWJob29rU2NoZW1hIiwidHlwZSIsInByb3BlcnRpZXMiLCJpZCIsIm9wdGlvbmFsIiwibnVsbGFibGUiLCJpc0FjdGl2ZSIsInVwZGF0ZWRBdCIsImZvcm1hdCIsImxhdGVzdFNlbnRBdCIsImxhdGVzdFN0YXR1cyIsIm5hbWUiLCJvbiIsIml0ZW1zIiwiZW51bSIsInVybCIsInNlY3JldCJdLCJtYXBwaW5ncyI6IkFBQUE7OztDQUdDLEdBRUQsU0FBU0EsdUJBQXVCLFFBQVEsc0JBQTRCO0FBRXBFLE9BQU8sTUFBTUMsNEJBQTRCO0lBQ3hDQyxNQUFNO0lBQ05DLFlBQVk7UUFDWEMsSUFBSTtZQUNIRixNQUFNO1lBQ05HLFVBQVU7WUFBT0MsVUFBVTtRQUM1QjtRQUNBQyxVQUFVO1lBQ1RMLE1BQU07WUFDTkcsVUFBVTtZQUFPQyxVQUFVO1FBQzVCO1FBQ0FFLFdBQVc7WUFDVk4sTUFBTTtZQUNOTyxRQUFRO1lBQ1JKLFVBQVU7WUFBT0MsVUFBVTtRQUM1QjtRQUNBSSxjQUFjO1lBQ2JSLE1BQU07WUFDTk8sUUFBUTtZQUNSSixVQUFVO1lBQU9DLFVBQVU7UUFDNUI7UUFDQUssY0FBYztZQUNiVCxNQUFNO1lBQ05HLFVBQVU7WUFBT0MsVUFBVTtRQUM1QjtRQUNBTSxNQUFNO1lBQ0xWLE1BQU07WUFDTkcsVUFBVTtZQUFPQyxVQUFVO1FBQzVCO1FBQ0FPLElBQUk7WUFDSFgsTUFBTTtZQUNOWSxPQUFPO2dCQUNOWixNQUFNO2dCQUNORyxVQUFVO2dCQUFPQyxVQUFVO2dCQUMzQlMsTUFBTWY7WUFDUDtRQUNEO1FBQ0FnQixLQUFLO1lBQ0pkLE1BQU07WUFDTkcsVUFBVTtZQUFPQyxVQUFVO1FBQzVCO1FBQ0FXLFFBQVE7WUFDUGYsTUFBTTtZQUNORyxVQUFVO1lBQU9DLFVBQVU7UUFDNUI7SUFDRDtBQUNELEVBQVcifQ==