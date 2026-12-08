/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ function _ts_decorate(decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for(var i = decorators.length - 1; i >= 0; i--)if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
}
function _ts_metadata(k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
}
import { Injectable } from "@nestjs/common";
import { Endpoint } from "../endpoint-base.js";
import { AvatarDecorationService } from "../../../core/AvatarDecorationService.js";
import { RoleService } from "../../../core/RoleService.js";
export const meta = {
    tags: [
        'users'
    ],
    requireCredential: false,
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
    properties: {},
    required: []
};
export default class _class extends Endpoint {
    avatarDecorationService;
    roleService;
    constructor(avatarDecorationService, roleService){
        super(meta, paramDef, async (ps, me)=>{
            const decorations = await this.avatarDecorationService.getAll(true);
            const allRoles = await this.roleService.getRoles();
            return decorations.map((decoration)=>({
                    id: decoration.id,
                    name: decoration.name,
                    description: decoration.description,
                    url: decoration.url,
                    roleIdsThatCanBeUsedThisDecoration: decoration.roleIdsThatCanBeUsedThisDecoration.filter((roleId)=>allRoles.some((role)=>role.id === roleId))
                }));
        }), this.avatarDecorationService = avatarDecorationService, this.roleService = roleService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof AvatarDecorationService === "undefined" ? Object : AvatarDecorationService,
        typeof RoleService === "undefined" ? Object : RoleService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9nZXQtYXZhdGFyLWRlY29yYXRpb25zLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJc051bGwgfSBmcm9tICd0eXBlb3JtJztcbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHsgQXZhdGFyRGVjb3JhdGlvblNlcnZpY2UgfSBmcm9tICdAL2NvcmUvQXZhdGFyRGVjb3JhdGlvblNlcnZpY2UuanMnO1xuaW1wb3J0IHsgUm9sZVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvUm9sZVNlcnZpY2UuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0dGFnczogWyd1c2VycyddLFxuXG5cdHJlcXVpcmVDcmVkZW50aWFsOiBmYWxzZSxcblxuXHRyZXM6IHtcblx0XHR0eXBlOiAnYXJyYXknLFxuXHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdGl0ZW1zOiB7XG5cdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0cHJvcGVydGllczoge1xuXHRcdFx0XHRpZDoge1xuXHRcdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0XHRcdGZvcm1hdDogJ2lkJyxcblx0XHRcdFx0XHRleGFtcGxlOiAneHh4eHh4eHh4eCcsXG5cdFx0XHRcdH0sXG5cdFx0XHRcdG5hbWU6IHtcblx0XHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdFx0fSxcblx0XHRcdFx0ZGVzY3JpcHRpb246IHtcblx0XHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdFx0fSxcblx0XHRcdFx0dXJsOiB7XG5cdFx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdH0sXG5cdFx0XHRcdHJvbGVJZHNUaGF0Q2FuQmVVc2VkVGhpc0RlY29yYXRpb246IHtcblx0XHRcdFx0XHR0eXBlOiAnYXJyYXknLFxuXHRcdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0XHRcdGl0ZW1zOiB7XG5cdFx0XHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0XHRcdFx0Zm9ybWF0OiAnaWQnLFxuXHRcdFx0XHRcdH0sXG5cdFx0XHRcdH0sXG5cdFx0XHR9LFxuXHRcdH0sXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7fSxcblx0cmVxdWlyZWQ6IFtdLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdHByaXZhdGUgYXZhdGFyRGVjb3JhdGlvblNlcnZpY2U6IEF2YXRhckRlY29yYXRpb25TZXJ2aWNlLFxuXHRcdHByaXZhdGUgcm9sZVNlcnZpY2U6IFJvbGVTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzLCBtZSkgPT4ge1xuXHRcdFx0Y29uc3QgZGVjb3JhdGlvbnMgPSBhd2FpdCB0aGlzLmF2YXRhckRlY29yYXRpb25TZXJ2aWNlLmdldEFsbCh0cnVlKTtcblx0XHRcdGNvbnN0IGFsbFJvbGVzID0gYXdhaXQgdGhpcy5yb2xlU2VydmljZS5nZXRSb2xlcygpO1xuXG5cdFx0XHRyZXR1cm4gZGVjb3JhdGlvbnMubWFwKGRlY29yYXRpb24gPT4gKHtcblx0XHRcdFx0aWQ6IGRlY29yYXRpb24uaWQsXG5cdFx0XHRcdG5hbWU6IGRlY29yYXRpb24ubmFtZSxcblx0XHRcdFx0ZGVzY3JpcHRpb246IGRlY29yYXRpb24uZGVzY3JpcHRpb24sXG5cdFx0XHRcdHVybDogZGVjb3JhdGlvbi51cmwsXG5cdFx0XHRcdHJvbGVJZHNUaGF0Q2FuQmVVc2VkVGhpc0RlY29yYXRpb246IGRlY29yYXRpb24ucm9sZUlkc1RoYXRDYW5CZVVzZWRUaGlzRGVjb3JhdGlvbi5maWx0ZXIocm9sZUlkID0+IGFsbFJvbGVzLnNvbWUocm9sZSA9PiByb2xlLmlkID09PSByb2xlSWQpKSxcblx0XHRcdH0pKTtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdGFibGUiLCJFbmRwb2ludCIsIkF2YXRhckRlY29yYXRpb25TZXJ2aWNlIiwiUm9sZVNlcnZpY2UiLCJtZXRhIiwidGFncyIsInJlcXVpcmVDcmVkZW50aWFsIiwicmVzIiwidHlwZSIsIm9wdGlvbmFsIiwibnVsbGFibGUiLCJpdGVtcyIsInByb3BlcnRpZXMiLCJpZCIsImZvcm1hdCIsImV4YW1wbGUiLCJuYW1lIiwiZGVzY3JpcHRpb24iLCJ1cmwiLCJyb2xlSWRzVGhhdENhbkJlVXNlZFRoaXNEZWNvcmF0aW9uIiwicGFyYW1EZWYiLCJyZXF1aXJlZCIsImF2YXRhckRlY29yYXRpb25TZXJ2aWNlIiwicm9sZVNlcnZpY2UiLCJwcyIsIm1lIiwiZGVjb3JhdGlvbnMiLCJnZXRBbGwiLCJhbGxSb2xlcyIsImdldFJvbGVzIiwibWFwIiwiZGVjb3JhdGlvbiIsImZpbHRlciIsInJvbGVJZCIsInNvbWUiLCJyb2xlIl0sIm1hcHBpbmdzIjoiQUFBQTs7O0NBR0M7Ozs7Ozs7OztBQUdELFNBQWlCQSxVQUFVLFFBQVEsaUJBQWlCO0FBQ3BELFNBQVNDLFFBQVEsUUFBUSxzQkFBZ0M7QUFFekQsU0FBU0MsdUJBQXVCLFFBQVEsMkNBQW9DO0FBQzVFLFNBQVNDLFdBQVcsUUFBUSwrQkFBd0I7QUFFcEQsT0FBTyxNQUFNQyxPQUFPO0lBQ25CQyxNQUFNO1FBQUM7S0FBUTtJQUVmQyxtQkFBbUI7SUFFbkJDLEtBQUs7UUFDSkMsTUFBTTtRQUNOQyxVQUFVO1FBQU9DLFVBQVU7UUFDM0JDLE9BQU87WUFDTkgsTUFBTTtZQUNOQyxVQUFVO1lBQU9DLFVBQVU7WUFDM0JFLFlBQVk7Z0JBQ1hDLElBQUk7b0JBQ0hMLE1BQU07b0JBQ05DLFVBQVU7b0JBQU9DLFVBQVU7b0JBQzNCSSxRQUFRO29CQUNSQyxTQUFTO2dCQUNWO2dCQUNBQyxNQUFNO29CQUNMUixNQUFNO29CQUNOQyxVQUFVO29CQUFPQyxVQUFVO2dCQUM1QjtnQkFDQU8sYUFBYTtvQkFDWlQsTUFBTTtvQkFDTkMsVUFBVTtvQkFBT0MsVUFBVTtnQkFDNUI7Z0JBQ0FRLEtBQUs7b0JBQ0pWLE1BQU07b0JBQ05DLFVBQVU7b0JBQU9DLFVBQVU7Z0JBQzVCO2dCQUNBUyxvQ0FBb0M7b0JBQ25DWCxNQUFNO29CQUNOQyxVQUFVO29CQUFPQyxVQUFVO29CQUMzQkMsT0FBTzt3QkFDTkgsTUFBTTt3QkFDTkMsVUFBVTt3QkFBT0MsVUFBVTt3QkFDM0JJLFFBQVE7b0JBQ1Q7Z0JBQ0Q7WUFDRDtRQUNEO0lBQ0Q7QUFDRCxFQUFXO0FBRVgsT0FBTyxNQUFNTSxXQUFXO0lBQ3ZCWixNQUFNO0lBQ05JLFlBQVksQ0FBQztJQUNiUyxVQUFVLEVBQUU7QUFDYixFQUFXO0FBR1gsZUFBZSxxQkFBY3BCOzs7SUFDNUIsWUFDQyxBQUFRcUIsdUJBQWdELEVBQ3hELEFBQVFDLFdBQXdCLENBQy9CO1FBQ0QsS0FBSyxDQUFDbkIsTUFBTWdCLFVBQVUsT0FBT0ksSUFBSUM7WUFDaEMsTUFBTUMsY0FBYyxNQUFNLElBQUksQ0FBQ0osdUJBQXVCLENBQUNLLE1BQU0sQ0FBQztZQUM5RCxNQUFNQyxXQUFXLE1BQU0sSUFBSSxDQUFDTCxXQUFXLENBQUNNLFFBQVE7WUFFaEQsT0FBT0gsWUFBWUksR0FBRyxDQUFDQyxDQUFBQSxhQUFlLENBQUE7b0JBQ3JDbEIsSUFBSWtCLFdBQVdsQixFQUFFO29CQUNqQkcsTUFBTWUsV0FBV2YsSUFBSTtvQkFDckJDLGFBQWFjLFdBQVdkLFdBQVc7b0JBQ25DQyxLQUFLYSxXQUFXYixHQUFHO29CQUNuQkMsb0NBQW9DWSxXQUFXWixrQ0FBa0MsQ0FBQ2EsTUFBTSxDQUFDQyxDQUFBQSxTQUFVTCxTQUFTTSxJQUFJLENBQUNDLENBQUFBLE9BQVFBLEtBQUt0QixFQUFFLEtBQUtvQjtnQkFDdEksQ0FBQTtRQUNELFNBZFFYLDBCQUFBQSw4QkFDQUMsY0FBQUE7SUFjVDtBQUNEIn0=