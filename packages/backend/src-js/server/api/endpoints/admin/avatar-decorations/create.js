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
import { AvatarDecorationService } from "../../../../../core/AvatarDecorationService.js";
import { IdService } from "../../../../../core/IdService.js";
export const meta = {
    tags: [
        'admin'
    ],
    requireCredential: true,
    requiredRolePolicy: 'canManageAvatarDecorations',
    kind: 'write:admin:avatar-decorations',
    res: {
        type: 'object',
        optional: false,
        nullable: false,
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
};
export const paramDef = {
    type: 'object',
    properties: {
        name: {
            type: 'string',
            minLength: 1
        },
        description: {
            type: 'string'
        },
        url: {
            type: 'string',
            minLength: 1
        },
        roleIdsThatCanBeUsedThisDecoration: {
            type: 'array',
            items: {
                type: 'string'
            }
        }
    },
    required: [
        'name',
        'description',
        'url'
    ]
};
export default class _class extends Endpoint {
    avatarDecorationService;
    idService;
    constructor(avatarDecorationService, idService){
        super(meta, paramDef, async (ps, me)=>{
            const created = await this.avatarDecorationService.create({
                name: ps.name,
                description: ps.description,
                url: ps.url,
                roleIdsThatCanBeUsedThisDecoration: ps.roleIdsThatCanBeUsedThisDecoration
            }, me);
            return {
                id: created.id,
                createdAt: this.idService.parse(created.id).date.toISOString(),
                updatedAt: null,
                name: created.name,
                description: created.description,
                url: created.url,
                roleIdsThatCanBeUsedThisDecoration: created.roleIdsThatCanBeUsedThisDecoration
            };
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

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9hZG1pbi9hdmF0YXItZGVjb3JhdGlvbnMvY3JlYXRlLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgeyBBdmF0YXJEZWNvcmF0aW9uU2VydmljZSB9IGZyb20gJ0AvY29yZS9BdmF0YXJEZWNvcmF0aW9uU2VydmljZS5qcyc7XG5pbXBvcnQgeyBJZFNlcnZpY2UgfSBmcm9tICdAL2NvcmUvSWRTZXJ2aWNlLmpzJztcblxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdHRhZ3M6IFsnYWRtaW4nXSxcblxuXHRyZXF1aXJlQ3JlZGVudGlhbDogdHJ1ZSxcblx0cmVxdWlyZWRSb2xlUG9saWN5OiAnY2FuTWFuYWdlQXZhdGFyRGVjb3JhdGlvbnMnLFxuXHRraW5kOiAnd3JpdGU6YWRtaW46YXZhdGFyLWRlY29yYXRpb25zJyxcblxuXHRyZXM6IHtcblx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRwcm9wZXJ0aWVzOiB7XG5cdFx0XHRpZDoge1xuXHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdGZvcm1hdDogJ2lkJyxcblx0XHRcdH0sXG5cdFx0XHRjcmVhdGVkQXQ6IHtcblx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0XHRmb3JtYXQ6ICdkYXRlLXRpbWUnLFxuXHRcdFx0fSxcblx0XHRcdHVwZGF0ZWRBdDoge1xuXHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogdHJ1ZSxcblx0XHRcdFx0Zm9ybWF0OiAnZGF0ZS10aW1lJyxcblx0XHRcdH0sXG5cdFx0XHRuYW1lOiB7XG5cdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdH0sXG5cdFx0XHRkZXNjcmlwdGlvbjoge1xuXHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHR9LFxuXHRcdFx0dXJsOiB7XG5cdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdH0sXG5cdFx0XHRyb2xlSWRzVGhhdENhbkJlVXNlZFRoaXNEZWNvcmF0aW9uOiB7XG5cdFx0XHRcdHR5cGU6ICdhcnJheScsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0XHRpdGVtczoge1xuXHRcdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0XHRcdGZvcm1hdDogJ2lkJyxcblx0XHRcdFx0fSxcblx0XHRcdH0sXG5cdFx0fSxcblx0fSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHRuYW1lOiB7IHR5cGU6ICdzdHJpbmcnLCBtaW5MZW5ndGg6IDEgfSxcblx0XHRkZXNjcmlwdGlvbjogeyB0eXBlOiAnc3RyaW5nJyB9LFxuXHRcdHVybDogeyB0eXBlOiAnc3RyaW5nJywgbWluTGVuZ3RoOiAxIH0sXG5cdFx0cm9sZUlkc1RoYXRDYW5CZVVzZWRUaGlzRGVjb3JhdGlvbjogeyB0eXBlOiAnYXJyYXknLCBpdGVtczoge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0fSB9LFxuXHR9LFxuXHRyZXF1aXJlZDogWyduYW1lJywgJ2Rlc2NyaXB0aW9uJywgJ3VybCddLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdHByaXZhdGUgYXZhdGFyRGVjb3JhdGlvblNlcnZpY2U6IEF2YXRhckRlY29yYXRpb25TZXJ2aWNlLFxuXHRcdHByaXZhdGUgaWRTZXJ2aWNlOiBJZFNlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHRjb25zdCBjcmVhdGVkID0gYXdhaXQgdGhpcy5hdmF0YXJEZWNvcmF0aW9uU2VydmljZS5jcmVhdGUoe1xuXHRcdFx0XHRuYW1lOiBwcy5uYW1lLFxuXHRcdFx0XHRkZXNjcmlwdGlvbjogcHMuZGVzY3JpcHRpb24sXG5cdFx0XHRcdHVybDogcHMudXJsLFxuXHRcdFx0XHRyb2xlSWRzVGhhdENhbkJlVXNlZFRoaXNEZWNvcmF0aW9uOiBwcy5yb2xlSWRzVGhhdENhbkJlVXNlZFRoaXNEZWNvcmF0aW9uLFxuXHRcdFx0fSwgbWUpO1xuXG5cdFx0XHRyZXR1cm4ge1xuXHRcdFx0XHRpZDogY3JlYXRlZC5pZCxcblx0XHRcdFx0Y3JlYXRlZEF0OiB0aGlzLmlkU2VydmljZS5wYXJzZShjcmVhdGVkLmlkKS5kYXRlLnRvSVNPU3RyaW5nKCksXG5cdFx0XHRcdHVwZGF0ZWRBdDogbnVsbCxcblx0XHRcdFx0bmFtZTogY3JlYXRlZC5uYW1lLFxuXHRcdFx0XHRkZXNjcmlwdGlvbjogY3JlYXRlZC5kZXNjcmlwdGlvbixcblx0XHRcdFx0dXJsOiBjcmVhdGVkLnVybCxcblx0XHRcdFx0cm9sZUlkc1RoYXRDYW5CZVVzZWRUaGlzRGVjb3JhdGlvbjogY3JlYXRlZC5yb2xlSWRzVGhhdENhbkJlVXNlZFRoaXNEZWNvcmF0aW9uLFxuXHRcdFx0fTtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdGFibGUiLCJFbmRwb2ludCIsIkF2YXRhckRlY29yYXRpb25TZXJ2aWNlIiwiSWRTZXJ2aWNlIiwibWV0YSIsInRhZ3MiLCJyZXF1aXJlQ3JlZGVudGlhbCIsInJlcXVpcmVkUm9sZVBvbGljeSIsImtpbmQiLCJyZXMiLCJ0eXBlIiwib3B0aW9uYWwiLCJudWxsYWJsZSIsInByb3BlcnRpZXMiLCJpZCIsImZvcm1hdCIsImNyZWF0ZWRBdCIsInVwZGF0ZWRBdCIsIm5hbWUiLCJkZXNjcmlwdGlvbiIsInVybCIsInJvbGVJZHNUaGF0Q2FuQmVVc2VkVGhpc0RlY29yYXRpb24iLCJpdGVtcyIsInBhcmFtRGVmIiwibWluTGVuZ3RoIiwicmVxdWlyZWQiLCJhdmF0YXJEZWNvcmF0aW9uU2VydmljZSIsImlkU2VydmljZSIsInBzIiwibWUiLCJjcmVhdGVkIiwiY3JlYXRlIiwicGFyc2UiLCJkYXRlIiwidG9JU09TdHJpbmciXSwibWFwcGluZ3MiOiI7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLFVBQVUsUUFBUSxpQkFBaUI7QUFDNUMsU0FBU0MsUUFBUSxRQUFRLDRCQUFnQztBQUN6RCxTQUFTQyx1QkFBdUIsUUFBUSxpREFBb0M7QUFDNUUsU0FBU0MsU0FBUyxRQUFRLG1DQUFzQjtBQUVoRCxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLE1BQU07UUFBQztLQUFRO0lBRWZDLG1CQUFtQjtJQUNuQkMsb0JBQW9CO0lBQ3BCQyxNQUFNO0lBRU5DLEtBQUs7UUFDSkMsTUFBTTtRQUNOQyxVQUFVO1FBQU9DLFVBQVU7UUFDM0JDLFlBQVk7WUFDWEMsSUFBSTtnQkFDSEosTUFBTTtnQkFDTkMsVUFBVTtnQkFBT0MsVUFBVTtnQkFDM0JHLFFBQVE7WUFDVDtZQUNBQyxXQUFXO2dCQUNWTixNQUFNO2dCQUNOQyxVQUFVO2dCQUFPQyxVQUFVO2dCQUMzQkcsUUFBUTtZQUNUO1lBQ0FFLFdBQVc7Z0JBQ1ZQLE1BQU07Z0JBQ05DLFVBQVU7Z0JBQU9DLFVBQVU7Z0JBQzNCRyxRQUFRO1lBQ1Q7WUFDQUcsTUFBTTtnQkFDTFIsTUFBTTtnQkFDTkMsVUFBVTtnQkFBT0MsVUFBVTtZQUM1QjtZQUNBTyxhQUFhO2dCQUNaVCxNQUFNO2dCQUNOQyxVQUFVO2dCQUFPQyxVQUFVO1lBQzVCO1lBQ0FRLEtBQUs7Z0JBQ0pWLE1BQU07Z0JBQ05DLFVBQVU7Z0JBQU9DLFVBQVU7WUFDNUI7WUFDQVMsb0NBQW9DO2dCQUNuQ1gsTUFBTTtnQkFDTkMsVUFBVTtnQkFBT0MsVUFBVTtnQkFDM0JVLE9BQU87b0JBQ05aLE1BQU07b0JBQ05DLFVBQVU7b0JBQU9DLFVBQVU7b0JBQzNCRyxRQUFRO2dCQUNUO1lBQ0Q7UUFDRDtJQUNEO0FBQ0QsRUFBVztBQUVYLE9BQU8sTUFBTVEsV0FBVztJQUN2QmIsTUFBTTtJQUNORyxZQUFZO1FBQ1hLLE1BQU07WUFBRVIsTUFBTTtZQUFVYyxXQUFXO1FBQUU7UUFDckNMLGFBQWE7WUFBRVQsTUFBTTtRQUFTO1FBQzlCVSxLQUFLO1lBQUVWLE1BQU07WUFBVWMsV0FBVztRQUFFO1FBQ3BDSCxvQ0FBb0M7WUFBRVgsTUFBTTtZQUFTWSxPQUFPO2dCQUMzRFosTUFBTTtZQUNQO1FBQUU7SUFDSDtJQUNBZSxVQUFVO1FBQUM7UUFBUTtRQUFlO0tBQU07QUFDekMsRUFBVztBQUdYLGVBQWUscUJBQWN4Qjs7O0lBQzVCLFlBQ0MsQUFBUXlCLHVCQUFnRCxFQUN4RCxBQUFRQyxTQUFvQixDQUMzQjtRQUNELEtBQUssQ0FBQ3ZCLE1BQU1tQixVQUFVLE9BQU9LLElBQUlDO1lBQ2hDLE1BQU1DLFVBQVUsTUFBTSxJQUFJLENBQUNKLHVCQUF1QixDQUFDSyxNQUFNLENBQUM7Z0JBQ3pEYixNQUFNVSxHQUFHVixJQUFJO2dCQUNiQyxhQUFhUyxHQUFHVCxXQUFXO2dCQUMzQkMsS0FBS1EsR0FBR1IsR0FBRztnQkFDWEMsb0NBQW9DTyxHQUFHUCxrQ0FBa0M7WUFDMUUsR0FBR1E7WUFFSCxPQUFPO2dCQUNOZixJQUFJZ0IsUUFBUWhCLEVBQUU7Z0JBQ2RFLFdBQVcsSUFBSSxDQUFDVyxTQUFTLENBQUNLLEtBQUssQ0FBQ0YsUUFBUWhCLEVBQUUsRUFBRW1CLElBQUksQ0FBQ0MsV0FBVztnQkFDNURqQixXQUFXO2dCQUNYQyxNQUFNWSxRQUFRWixJQUFJO2dCQUNsQkMsYUFBYVcsUUFBUVgsV0FBVztnQkFDaENDLEtBQUtVLFFBQVFWLEdBQUc7Z0JBQ2hCQyxvQ0FBb0NTLFFBQVFULGtDQUFrQztZQUMvRTtRQUNELFNBcEJRSywwQkFBQUEsOEJBQ0FDLFlBQUFBO0lBb0JUO0FBQ0QifQ==