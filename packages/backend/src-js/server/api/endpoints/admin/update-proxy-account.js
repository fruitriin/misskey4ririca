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
import { Endpoint } from "../../endpoint-base.js";
import { descriptionSchema } from "../../../../models/User.js";
import { UserEntityService } from "../../../../core/entities/UserEntityService.js";
import { ModerationLogService } from "../../../../core/ModerationLogService.js";
import { SystemAccountService } from "../../../../core/SystemAccountService.js";
export const meta = {
    tags: [
        'admin'
    ],
    requireCredential: true,
    requireModerator: true,
    kind: 'write:admin:account',
    res: {
        type: 'object',
        nullable: false,
        optional: false,
        ref: 'UserDetailed'
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        description: {
            ...descriptionSchema,
            nullable: true
        }
    }
};
export default class _class extends Endpoint {
    userEntityService;
    moderationLogService;
    systemAccountService;
    constructor(userEntityService, moderationLogService, systemAccountService){
        super(meta, paramDef, async (ps, me)=>{
            const proxy = await this.systemAccountService.updateCorrespondingUserProfile('proxy', {
                description: ps.description
            });
            const updated = await this.userEntityService.pack(proxy.id, proxy, {
                schema: 'MeDetailed'
            });
            if (ps.description !== undefined) {
                this.moderationLogService.log(me, 'updateProxyAccountDescription', {
                    before: null,
                    after: ps.description
                });
            }
            return updated;
        }), this.userEntityService = userEntityService, this.moderationLogService = moderationLogService, this.systemAccountService = systemAccountService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof UserEntityService === "undefined" ? Object : UserEntityService,
        typeof ModerationLogService === "undefined" ? Object : ModerationLogService,
        typeof SystemAccountService === "undefined" ? Object : SystemAccountService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9hZG1pbi91cGRhdGUtcHJveHktYWNjb3VudC50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHtcblx0ZGVzY3JpcHRpb25TY2hlbWEsXG59IGZyb20gJ0AvbW9kZWxzL1VzZXIuanMnO1xuaW1wb3J0IHsgVXNlckVudGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvZW50aXRpZXMvVXNlckVudGl0eVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgTW9kZXJhdGlvbkxvZ1NlcnZpY2UgfSBmcm9tICdAL2NvcmUvTW9kZXJhdGlvbkxvZ1NlcnZpY2UuanMnO1xuaW1wb3J0IHsgU3lzdGVtQWNjb3VudFNlcnZpY2UgfSBmcm9tICdAL2NvcmUvU3lzdGVtQWNjb3VudFNlcnZpY2UuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0dGFnczogWydhZG1pbiddLFxuXG5cdHJlcXVpcmVDcmVkZW50aWFsOiB0cnVlLFxuXHRyZXF1aXJlTW9kZXJhdG9yOiB0cnVlLFxuXHRraW5kOiAnd3JpdGU6YWRtaW46YWNjb3VudCcsXG5cblx0cmVzOiB7XG5cdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0bnVsbGFibGU6IGZhbHNlLCBvcHRpb25hbDogZmFsc2UsXG5cdFx0cmVmOiAnVXNlckRldGFpbGVkJyxcblx0fSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHRkZXNjcmlwdGlvbjogeyAuLi5kZXNjcmlwdGlvblNjaGVtYSwgbnVsbGFibGU6IHRydWUgfSxcblx0fSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRwcml2YXRlIHVzZXJFbnRpdHlTZXJ2aWNlOiBVc2VyRW50aXR5U2VydmljZSxcblx0XHRwcml2YXRlIG1vZGVyYXRpb25Mb2dTZXJ2aWNlOiBNb2RlcmF0aW9uTG9nU2VydmljZSxcblx0XHRwcml2YXRlIHN5c3RlbUFjY291bnRTZXJ2aWNlOiBTeXN0ZW1BY2NvdW50U2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdGNvbnN0IHByb3h5ID0gYXdhaXQgdGhpcy5zeXN0ZW1BY2NvdW50U2VydmljZS51cGRhdGVDb3JyZXNwb25kaW5nVXNlclByb2ZpbGUoJ3Byb3h5Jywge1xuXHRcdFx0XHRkZXNjcmlwdGlvbjogcHMuZGVzY3JpcHRpb24sXG5cdFx0XHR9KTtcblxuXHRcdFx0Y29uc3QgdXBkYXRlZCA9IGF3YWl0IHRoaXMudXNlckVudGl0eVNlcnZpY2UucGFjayhwcm94eS5pZCwgcHJveHksIHtcblx0XHRcdFx0c2NoZW1hOiAnTWVEZXRhaWxlZCcsXG5cdFx0XHR9KTtcblxuXHRcdFx0aWYgKHBzLmRlc2NyaXB0aW9uICE9PSB1bmRlZmluZWQpIHtcblx0XHRcdFx0dGhpcy5tb2RlcmF0aW9uTG9nU2VydmljZS5sb2cobWUsICd1cGRhdGVQcm94eUFjY291bnREZXNjcmlwdGlvbicsIHtcblx0XHRcdFx0XHRiZWZvcmU6IG51bGwsIC8vVE9ET1xuXHRcdFx0XHRcdGFmdGVyOiBwcy5kZXNjcmlwdGlvbixcblx0XHRcdFx0fSk7XG5cdFx0XHR9XG5cblx0XHRcdHJldHVybiB1cGRhdGVkO1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0YWJsZSIsIkVuZHBvaW50IiwiZGVzY3JpcHRpb25TY2hlbWEiLCJVc2VyRW50aXR5U2VydmljZSIsIk1vZGVyYXRpb25Mb2dTZXJ2aWNlIiwiU3lzdGVtQWNjb3VudFNlcnZpY2UiLCJtZXRhIiwidGFncyIsInJlcXVpcmVDcmVkZW50aWFsIiwicmVxdWlyZU1vZGVyYXRvciIsImtpbmQiLCJyZXMiLCJ0eXBlIiwibnVsbGFibGUiLCJvcHRpb25hbCIsInJlZiIsInBhcmFtRGVmIiwicHJvcGVydGllcyIsImRlc2NyaXB0aW9uIiwidXNlckVudGl0eVNlcnZpY2UiLCJtb2RlcmF0aW9uTG9nU2VydmljZSIsInN5c3RlbUFjY291bnRTZXJ2aWNlIiwicHMiLCJtZSIsInByb3h5IiwidXBkYXRlQ29ycmVzcG9uZGluZ1VzZXJQcm9maWxlIiwidXBkYXRlZCIsInBhY2siLCJpZCIsInNjaGVtYSIsInVuZGVmaW5lZCIsImxvZyIsImJlZm9yZSIsImFmdGVyIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxVQUFVLFFBQVEsaUJBQWlCO0FBQzVDLFNBQVNDLFFBQVEsUUFBUSx5QkFBZ0M7QUFDekQsU0FDQ0MsaUJBQWlCLFFBQ1gsNkJBQW1CO0FBQzFCLFNBQVNDLGlCQUFpQixRQUFRLGlEQUF1QztBQUN6RSxTQUFTQyxvQkFBb0IsUUFBUSwyQ0FBaUM7QUFDdEUsU0FBU0Msb0JBQW9CLFFBQVEsMkNBQWlDO0FBRXRFLE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsTUFBTTtRQUFDO0tBQVE7SUFFZkMsbUJBQW1CO0lBQ25CQyxrQkFBa0I7SUFDbEJDLE1BQU07SUFFTkMsS0FBSztRQUNKQyxNQUFNO1FBQ05DLFVBQVU7UUFBT0MsVUFBVTtRQUMzQkMsS0FBSztJQUNOO0FBQ0QsRUFBVztBQUVYLE9BQU8sTUFBTUMsV0FBVztJQUN2QkosTUFBTTtJQUNOSyxZQUFZO1FBQ1hDLGFBQWE7WUFBRSxHQUFHaEIsaUJBQWlCO1lBQUVXLFVBQVU7UUFBSztJQUNyRDtBQUNELEVBQVc7QUFHWCxlQUFlLHFCQUFjWjs7OztJQUM1QixZQUNDLEFBQVFrQixpQkFBb0MsRUFDNUMsQUFBUUMsb0JBQTBDLEVBQ2xELEFBQVFDLG9CQUEwQyxDQUNqRDtRQUNELEtBQUssQ0FBQ2YsTUFBTVUsVUFBVSxPQUFPTSxJQUFJQztZQUNoQyxNQUFNQyxRQUFRLE1BQU0sSUFBSSxDQUFDSCxvQkFBb0IsQ0FBQ0ksOEJBQThCLENBQUMsU0FBUztnQkFDckZQLGFBQWFJLEdBQUdKLFdBQVc7WUFDNUI7WUFFQSxNQUFNUSxVQUFVLE1BQU0sSUFBSSxDQUFDUCxpQkFBaUIsQ0FBQ1EsSUFBSSxDQUFDSCxNQUFNSSxFQUFFLEVBQUVKLE9BQU87Z0JBQ2xFSyxRQUFRO1lBQ1Q7WUFFQSxJQUFJUCxHQUFHSixXQUFXLEtBQUtZLFdBQVc7Z0JBQ2pDLElBQUksQ0FBQ1Ysb0JBQW9CLENBQUNXLEdBQUcsQ0FBQ1IsSUFBSSxpQ0FBaUM7b0JBQ2xFUyxRQUFRO29CQUNSQyxPQUFPWCxHQUFHSixXQUFXO2dCQUN0QjtZQUNEO1lBRUEsT0FBT1E7UUFDUixTQXJCUVAsb0JBQUFBLHdCQUNBQyx1QkFBQUEsMkJBQ0FDLHVCQUFBQTtJQW9CVDtBQUNEIn0=