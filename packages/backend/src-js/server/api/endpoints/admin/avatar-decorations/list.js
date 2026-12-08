function _ts_decorate(decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for(var i = decorators.length - 1; i >= 0; i--)if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
}
function _ts_metadata(k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
}
/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ import { Injectable } from "@nestjs/common";
import { Endpoint } from "../../../endpoint-base.js";
import { IdService } from "../../../../../core/IdService.js";
import { AvatarDecorationService } from "../../../../../core/AvatarDecorationService.js";
export const meta = {
    tags: [
        'admin'
    ],
    requireCredential: true,
    requiredRolePolicy: 'canManageAvatarDecorations',
    kind: 'read:admin:avatar-decorations',
    res: {
        type: 'array',
        optional: false,
        nullable: false,
        items: {
            type: 'object',
            optional: false,
            nullable: false,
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
                    nullable: true,
                    format: 'date-time'
                },
                name: {
                    type: 'string',
                    optional: false,
                    nullable: false
                },
                description: {
                    type: 'string',
                    optional: false,
                    nullable: false
                },
                url: {
                    type: 'string',
                    optional: false,
                    nullable: false
                },
                roleIdsThatCanBeUsedThisDecoration: {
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
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        limit: {
            type: 'integer',
            minimum: 1,
            maximum: 100,
            default: 10
        },
        sinceId: {
            type: 'string',
            format: 'misskey:id'
        },
        untilId: {
            type: 'string',
            format: 'misskey:id'
        },
        sinceDate: {
            type: 'integer'
        },
        untilDate: {
            type: 'integer'
        },
        userId: {
            type: 'string',
            format: 'misskey:id',
            nullable: true
        }
    },
    required: []
};
export default class _class extends Endpoint {
    avatarDecorationService;
    idService;
    constructor(avatarDecorationService, idService){
        super(meta, paramDef, async (ps, me)=>{
            const avatarDecorations = await this.avatarDecorationService.getAll(true);
            return avatarDecorations.map((avatarDecoration)=>({
                    id: avatarDecoration.id,
                    createdAt: this.idService.parse(avatarDecoration.id).date.toISOString(),
                    updatedAt: avatarDecoration.updatedAt?.toISOString() ?? null,
                    name: avatarDecoration.name,
                    description: avatarDecoration.description,
                    url: avatarDecoration.url,
                    roleIdsThatCanBeUsedThisDecoration: avatarDecoration.roleIdsThatCanBeUsedThisDecoration
                }));
        }), this.avatarDecorationService = avatarDecorationService, this.idService = idService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof AvatarDecorationService === "undefined" ? Object : AvatarDecorationService,
        typeof IdService === "undefined" ? Object : IdService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9hZG1pbi9hdmF0YXItZGVjb3JhdGlvbnMvbGlzdC50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgeyBJZFNlcnZpY2UgfSBmcm9tICdAL2NvcmUvSWRTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEF2YXRhckRlY29yYXRpb25TZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0F2YXRhckRlY29yYXRpb25TZXJ2aWNlLmpzJztcblxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdHRhZ3M6IFsnYWRtaW4nXSxcblxuXHRyZXF1aXJlQ3JlZGVudGlhbDogdHJ1ZSxcblx0cmVxdWlyZWRSb2xlUG9saWN5OiAnY2FuTWFuYWdlQXZhdGFyRGVjb3JhdGlvbnMnLFxuXHRraW5kOiAncmVhZDphZG1pbjphdmF0YXItZGVjb3JhdGlvbnMnLFxuXG5cdHJlczoge1xuXHRcdHR5cGU6ICdhcnJheScsXG5cdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0aXRlbXM6IHtcblx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRwcm9wZXJ0aWVzOiB7XG5cdFx0XHRcdGlkOiB7XG5cdFx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdFx0Zm9ybWF0OiAnaWQnLFxuXHRcdFx0XHRcdGV4YW1wbGU6ICd4eHh4eHh4eHh4Jyxcblx0XHRcdFx0fSxcblx0XHRcdFx0Y3JlYXRlZEF0OiB7XG5cdFx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdFx0Zm9ybWF0OiAnZGF0ZS10aW1lJyxcblx0XHRcdFx0fSxcblx0XHRcdFx0dXBkYXRlZEF0OiB7XG5cdFx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogdHJ1ZSxcblx0XHRcdFx0XHRmb3JtYXQ6ICdkYXRlLXRpbWUnLFxuXHRcdFx0XHR9LFxuXHRcdFx0XHRuYW1lOiB7XG5cdFx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdH0sXG5cdFx0XHRcdGRlc2NyaXB0aW9uOiB7XG5cdFx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdH0sXG5cdFx0XHRcdHVybDoge1xuXHRcdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0XHR9LFxuXHRcdFx0XHRyb2xlSWRzVGhhdENhbkJlVXNlZFRoaXNEZWNvcmF0aW9uOiB7XG5cdFx0XHRcdFx0dHlwZTogJ2FycmF5Jyxcblx0XHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdFx0XHRpdGVtczoge1xuXHRcdFx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdFx0XHRcdGZvcm1hdDogJ2lkJyxcblx0XHRcdFx0XHR9LFxuXHRcdFx0XHR9LFxuXHRcdFx0fSxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdGxpbWl0OiB7IHR5cGU6ICdpbnRlZ2VyJywgbWluaW11bTogMSwgbWF4aW11bTogMTAwLCBkZWZhdWx0OiAxMCB9LFxuXHRcdHNpbmNlSWQ6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnIH0sXG5cdFx0dW50aWxJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcgfSxcblx0XHRzaW5jZURhdGU6IHsgdHlwZTogJ2ludGVnZXInIH0sXG5cdFx0dW50aWxEYXRlOiB7IHR5cGU6ICdpbnRlZ2VyJyB9LFxuXHRcdHVzZXJJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcsIG51bGxhYmxlOiB0cnVlIH0sXG5cdH0sXG5cdHJlcXVpcmVkOiBbXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRwcml2YXRlIGF2YXRhckRlY29yYXRpb25TZXJ2aWNlOiBBdmF0YXJEZWNvcmF0aW9uU2VydmljZSxcblx0XHRwcml2YXRlIGlkU2VydmljZTogSWRTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzLCBtZSkgPT4ge1xuXHRcdFx0Y29uc3QgYXZhdGFyRGVjb3JhdGlvbnMgPSBhd2FpdCB0aGlzLmF2YXRhckRlY29yYXRpb25TZXJ2aWNlLmdldEFsbCh0cnVlKTtcblxuXHRcdFx0cmV0dXJuIGF2YXRhckRlY29yYXRpb25zLm1hcChhdmF0YXJEZWNvcmF0aW9uID0+ICh7XG5cdFx0XHRcdGlkOiBhdmF0YXJEZWNvcmF0aW9uLmlkLFxuXHRcdFx0XHRjcmVhdGVkQXQ6IHRoaXMuaWRTZXJ2aWNlLnBhcnNlKGF2YXRhckRlY29yYXRpb24uaWQpLmRhdGUudG9JU09TdHJpbmcoKSxcblx0XHRcdFx0dXBkYXRlZEF0OiBhdmF0YXJEZWNvcmF0aW9uLnVwZGF0ZWRBdD8udG9JU09TdHJpbmcoKSA/PyBudWxsLFxuXHRcdFx0XHRuYW1lOiBhdmF0YXJEZWNvcmF0aW9uLm5hbWUsXG5cdFx0XHRcdGRlc2NyaXB0aW9uOiBhdmF0YXJEZWNvcmF0aW9uLmRlc2NyaXB0aW9uLFxuXHRcdFx0XHR1cmw6IGF2YXRhckRlY29yYXRpb24udXJsLFxuXHRcdFx0XHRyb2xlSWRzVGhhdENhbkJlVXNlZFRoaXNEZWNvcmF0aW9uOiBhdmF0YXJEZWNvcmF0aW9uLnJvbGVJZHNUaGF0Q2FuQmVVc2VkVGhpc0RlY29yYXRpb24sXG5cdFx0XHR9KSk7XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3RhYmxlIiwiRW5kcG9pbnQiLCJJZFNlcnZpY2UiLCJBdmF0YXJEZWNvcmF0aW9uU2VydmljZSIsIm1ldGEiLCJ0YWdzIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJyZXF1aXJlZFJvbGVQb2xpY3kiLCJraW5kIiwicmVzIiwidHlwZSIsIm9wdGlvbmFsIiwibnVsbGFibGUiLCJpdGVtcyIsInByb3BlcnRpZXMiLCJpZCIsImZvcm1hdCIsImV4YW1wbGUiLCJjcmVhdGVkQXQiLCJ1cGRhdGVkQXQiLCJuYW1lIiwiZGVzY3JpcHRpb24iLCJ1cmwiLCJyb2xlSWRzVGhhdENhbkJlVXNlZFRoaXNEZWNvcmF0aW9uIiwicGFyYW1EZWYiLCJsaW1pdCIsIm1pbmltdW0iLCJtYXhpbXVtIiwiZGVmYXVsdCIsInNpbmNlSWQiLCJ1bnRpbElkIiwic2luY2VEYXRlIiwidW50aWxEYXRlIiwidXNlcklkIiwicmVxdWlyZWQiLCJhdmF0YXJEZWNvcmF0aW9uU2VydmljZSIsImlkU2VydmljZSIsInBzIiwibWUiLCJhdmF0YXJEZWNvcmF0aW9ucyIsImdldEFsbCIsIm1hcCIsImF2YXRhckRlY29yYXRpb24iLCJwYXJzZSIsImRhdGUiLCJ0b0lTT1N0cmluZyJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBaUJBLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsU0FBU0MsUUFBUSxRQUFRLDRCQUFnQztBQUV6RCxTQUFTQyxTQUFTLFFBQVEsbUNBQXNCO0FBQ2hELFNBQVNDLHVCQUF1QixRQUFRLGlEQUFvQztBQUU1RSxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLE1BQU07UUFBQztLQUFRO0lBRWZDLG1CQUFtQjtJQUNuQkMsb0JBQW9CO0lBQ3BCQyxNQUFNO0lBRU5DLEtBQUs7UUFDSkMsTUFBTTtRQUNOQyxVQUFVO1FBQU9DLFVBQVU7UUFDM0JDLE9BQU87WUFDTkgsTUFBTTtZQUNOQyxVQUFVO1lBQU9DLFVBQVU7WUFDM0JFLFlBQVk7Z0JBQ1hDLElBQUk7b0JBQ0hMLE1BQU07b0JBQ05DLFVBQVU7b0JBQU9DLFVBQVU7b0JBQzNCSSxRQUFRO29CQUNSQyxTQUFTO2dCQUNWO2dCQUNBQyxXQUFXO29CQUNWUixNQUFNO29CQUNOQyxVQUFVO29CQUFPQyxVQUFVO29CQUMzQkksUUFBUTtnQkFDVDtnQkFDQUcsV0FBVztvQkFDVlQsTUFBTTtvQkFDTkMsVUFBVTtvQkFBT0MsVUFBVTtvQkFDM0JJLFFBQVE7Z0JBQ1Q7Z0JBQ0FJLE1BQU07b0JBQ0xWLE1BQU07b0JBQ05DLFVBQVU7b0JBQU9DLFVBQVU7Z0JBQzVCO2dCQUNBUyxhQUFhO29CQUNaWCxNQUFNO29CQUNOQyxVQUFVO29CQUFPQyxVQUFVO2dCQUM1QjtnQkFDQVUsS0FBSztvQkFDSlosTUFBTTtvQkFDTkMsVUFBVTtvQkFBT0MsVUFBVTtnQkFDNUI7Z0JBQ0FXLG9DQUFvQztvQkFDbkNiLE1BQU07b0JBQ05DLFVBQVU7b0JBQU9DLFVBQVU7b0JBQzNCQyxPQUFPO3dCQUNOSCxNQUFNO3dCQUNOQyxVQUFVO3dCQUFPQyxVQUFVO3dCQUMzQkksUUFBUTtvQkFDVDtnQkFDRDtZQUNEO1FBQ0Q7SUFDRDtBQUNELEVBQVc7QUFFWCxPQUFPLE1BQU1RLFdBQVc7SUFDdkJkLE1BQU07SUFDTkksWUFBWTtRQUNYVyxPQUFPO1lBQUVmLE1BQU07WUFBV2dCLFNBQVM7WUFBR0MsU0FBUztZQUFLQyxTQUFTO1FBQUc7UUFDaEVDLFNBQVM7WUFBRW5CLE1BQU07WUFBVU0sUUFBUTtRQUFhO1FBQ2hEYyxTQUFTO1lBQUVwQixNQUFNO1lBQVVNLFFBQVE7UUFBYTtRQUNoRGUsV0FBVztZQUFFckIsTUFBTTtRQUFVO1FBQzdCc0IsV0FBVztZQUFFdEIsTUFBTTtRQUFVO1FBQzdCdUIsUUFBUTtZQUFFdkIsTUFBTTtZQUFVTSxRQUFRO1lBQWNKLFVBQVU7UUFBSztJQUNoRTtJQUNBc0IsVUFBVSxFQUFFO0FBQ2IsRUFBVztBQUdYLGVBQWUscUJBQWNqQzs7O0lBQzVCLFlBQ0MsQUFBUWtDLHVCQUFnRCxFQUN4RCxBQUFRQyxTQUFvQixDQUMzQjtRQUNELEtBQUssQ0FBQ2hDLE1BQU1vQixVQUFVLE9BQU9hLElBQUlDO1lBQ2hDLE1BQU1DLG9CQUFvQixNQUFNLElBQUksQ0FBQ0osdUJBQXVCLENBQUNLLE1BQU0sQ0FBQztZQUVwRSxPQUFPRCxrQkFBa0JFLEdBQUcsQ0FBQ0MsQ0FBQUEsbUJBQXFCLENBQUE7b0JBQ2pEM0IsSUFBSTJCLGlCQUFpQjNCLEVBQUU7b0JBQ3ZCRyxXQUFXLElBQUksQ0FBQ2tCLFNBQVMsQ0FBQ08sS0FBSyxDQUFDRCxpQkFBaUIzQixFQUFFLEVBQUU2QixJQUFJLENBQUNDLFdBQVc7b0JBQ3JFMUIsV0FBV3VCLGlCQUFpQnZCLFNBQVMsRUFBRTBCLGlCQUFpQjtvQkFDeER6QixNQUFNc0IsaUJBQWlCdEIsSUFBSTtvQkFDM0JDLGFBQWFxQixpQkFBaUJyQixXQUFXO29CQUN6Q0MsS0FBS29CLGlCQUFpQnBCLEdBQUc7b0JBQ3pCQyxvQ0FBb0NtQixpQkFBaUJuQixrQ0FBa0M7Z0JBQ3hGLENBQUE7UUFDRCxTQWZRWSwwQkFBQUEsOEJBQ0FDLFlBQUFBO0lBZVQ7QUFDRCJ9