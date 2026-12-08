function _ts_decorate(decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for(var i = decorators.length - 1; i >= 0; i--)if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
}
function _ts_metadata(k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
}
function _ts_param(paramIndex, decorator) {
    return function(target, key) {
        decorator(target, key, paramIndex);
    };
}
/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ import { IsNull } from "typeorm";
import { Inject, Injectable } from "@nestjs/common";
import { Endpoint } from "../../endpoint-base.js";
import { localUsernameSchema } from "../../../../models/User.js";
import { DI } from "../../../../di-symbols.js";
export const meta = {
    tags: [
        'users'
    ],
    requireCredential: false,
    res: {
        type: 'object',
        optional: false,
        nullable: false,
        properties: {
            available: {
                type: 'boolean',
                optional: false,
                nullable: false
            }
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        username: localUsernameSchema
    },
    required: [
        'username'
    ]
};
export default class _class extends Endpoint {
    serverSettings;
    usersRepository;
    usedUsernamesRepository;
    constructor(serverSettings, usersRepository, usedUsernamesRepository){
        super(meta, paramDef, async (ps, me)=>{
            const exist = await this.usersRepository.countBy({
                host: IsNull(),
                usernameLower: ps.username.toLowerCase()
            });
            const exist2 = await this.usedUsernamesRepository.countBy({
                username: ps.username.toLowerCase()
            });
            const isPreserved = this.serverSettings.preservedUsernames.map((x)=>x.toLowerCase()).includes(ps.username.toLowerCase());
            return {
                available: exist === 0 && exist2 === 0 && !isPreserved
            };
        }), this.serverSettings = serverSettings, this.usersRepository = usersRepository, this.usedUsernamesRepository = usedUsernamesRepository;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.meta)),
    _ts_param(1, Inject(DI.usersRepository)),
    _ts_param(2, Inject(DI.usedUsernamesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiMeta === "undefined" ? Object : MiMeta,
        typeof UsersRepository === "undefined" ? Object : UsersRepository,
        typeof UsedUsernamesRepository === "undefined" ? Object : UsedUsernamesRepository
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy91c2VybmFtZS9hdmFpbGFibGUudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IElzTnVsbCB9IGZyb20gJ3R5cGVvcm0nO1xuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHR5cGUgeyBNaU1ldGEsIFVzZWRVc2VybmFtZXNSZXBvc2l0b3J5LCBVc2Vyc1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHsgbG9jYWxVc2VybmFtZVNjaGVtYSB9IGZyb20gJ0AvbW9kZWxzL1VzZXIuanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0dGFnczogWyd1c2VycyddLFxuXG5cdHJlcXVpcmVDcmVkZW50aWFsOiBmYWxzZSxcblxuXHRyZXM6IHtcblx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRwcm9wZXJ0aWVzOiB7XG5cdFx0XHRhdmFpbGFibGU6IHtcblx0XHRcdFx0dHlwZTogJ2Jvb2xlYW4nLFxuXHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdH0sXG5cdFx0fSxcblx0fSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHR1c2VybmFtZTogbG9jYWxVc2VybmFtZVNjaGVtYSxcblx0fSxcblx0cmVxdWlyZWQ6IFsndXNlcm5hbWUnXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLm1ldGEpXG5cdFx0cHJpdmF0ZSBzZXJ2ZXJTZXR0aW5nczogTWlNZXRhLFxuXG5cdFx0QEluamVjdChESS51c2Vyc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSB1c2Vyc1JlcG9zaXRvcnk6IFVzZXJzUmVwb3NpdG9yeSxcblxuXHRcdEBJbmplY3QoREkudXNlZFVzZXJuYW1lc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSB1c2VkVXNlcm5hbWVzUmVwb3NpdG9yeTogVXNlZFVzZXJuYW1lc1JlcG9zaXRvcnksXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHRjb25zdCBleGlzdCA9IGF3YWl0IHRoaXMudXNlcnNSZXBvc2l0b3J5LmNvdW50Qnkoe1xuXHRcdFx0XHRob3N0OiBJc051bGwoKSxcblx0XHRcdFx0dXNlcm5hbWVMb3dlcjogcHMudXNlcm5hbWUudG9Mb3dlckNhc2UoKSxcblx0XHRcdH0pO1xuXG5cdFx0XHRjb25zdCBleGlzdDIgPSBhd2FpdCB0aGlzLnVzZWRVc2VybmFtZXNSZXBvc2l0b3J5LmNvdW50QnkoeyB1c2VybmFtZTogcHMudXNlcm5hbWUudG9Mb3dlckNhc2UoKSB9KTtcblxuXHRcdFx0Y29uc3QgaXNQcmVzZXJ2ZWQgPSB0aGlzLnNlcnZlclNldHRpbmdzLnByZXNlcnZlZFVzZXJuYW1lcy5tYXAoeCA9PiB4LnRvTG93ZXJDYXNlKCkpLmluY2x1ZGVzKHBzLnVzZXJuYW1lLnRvTG93ZXJDYXNlKCkpO1xuXG5cdFx0XHRyZXR1cm4ge1xuXHRcdFx0XHRhdmFpbGFibGU6IGV4aXN0ID09PSAwICYmIGV4aXN0MiA9PT0gMCAmJiAhaXNQcmVzZXJ2ZWQsXG5cdFx0XHR9O1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSXNOdWxsIiwiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIkVuZHBvaW50IiwibG9jYWxVc2VybmFtZVNjaGVtYSIsIkRJIiwibWV0YSIsInRhZ3MiLCJyZXF1aXJlQ3JlZGVudGlhbCIsInJlcyIsInR5cGUiLCJvcHRpb25hbCIsIm51bGxhYmxlIiwicHJvcGVydGllcyIsImF2YWlsYWJsZSIsInBhcmFtRGVmIiwidXNlcm5hbWUiLCJyZXF1aXJlZCIsInNlcnZlclNldHRpbmdzIiwidXNlcnNSZXBvc2l0b3J5IiwidXNlZFVzZXJuYW1lc1JlcG9zaXRvcnkiLCJwcyIsIm1lIiwiZXhpc3QiLCJjb3VudEJ5IiwiaG9zdCIsInVzZXJuYW1lTG93ZXIiLCJ0b0xvd2VyQ2FzZSIsImV4aXN0MiIsImlzUHJlc2VydmVkIiwicHJlc2VydmVkVXNlcm5hbWVzIiwibWFwIiwieCIsImluY2x1ZGVzIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sUUFBUSxVQUFVO0FBQ2pDLFNBQVNDLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUVwRCxTQUFTQyxRQUFRLFFBQVEseUJBQWdDO0FBQ3pELFNBQVNDLG1CQUFtQixRQUFRLDZCQUFtQjtBQUN2RCxTQUFTQyxFQUFFLFFBQVEsNEJBQWtCO0FBRXJDLE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsTUFBTTtRQUFDO0tBQVE7SUFFZkMsbUJBQW1CO0lBRW5CQyxLQUFLO1FBQ0pDLE1BQU07UUFDTkMsVUFBVTtRQUFPQyxVQUFVO1FBQzNCQyxZQUFZO1lBQ1hDLFdBQVc7Z0JBQ1ZKLE1BQU07Z0JBQ05DLFVBQVU7Z0JBQU9DLFVBQVU7WUFDNUI7UUFDRDtJQUNEO0FBQ0QsRUFBVztBQUVYLE9BQU8sTUFBTUcsV0FBVztJQUN2QkwsTUFBTTtJQUNORyxZQUFZO1FBQ1hHLFVBQVVaO0lBQ1g7SUFDQWEsVUFBVTtRQUFDO0tBQVc7QUFDdkIsRUFBVztBQUdYLGVBQWUscUJBQWNkOzs7O0lBQzVCLFlBQ0MsQUFDUWUsY0FBc0IsRUFFOUIsQUFDUUMsZUFBZ0MsRUFFeEMsQUFDUUMsdUJBQWdELENBQ3ZEO1FBQ0QsS0FBSyxDQUFDZCxNQUFNUyxVQUFVLE9BQU9NLElBQUlDO1lBQ2hDLE1BQU1DLFFBQVEsTUFBTSxJQUFJLENBQUNKLGVBQWUsQ0FBQ0ssT0FBTyxDQUFDO2dCQUNoREMsTUFBTXpCO2dCQUNOMEIsZUFBZUwsR0FBR0wsUUFBUSxDQUFDVyxXQUFXO1lBQ3ZDO1lBRUEsTUFBTUMsU0FBUyxNQUFNLElBQUksQ0FBQ1IsdUJBQXVCLENBQUNJLE9BQU8sQ0FBQztnQkFBRVIsVUFBVUssR0FBR0wsUUFBUSxDQUFDVyxXQUFXO1lBQUc7WUFFaEcsTUFBTUUsY0FBYyxJQUFJLENBQUNYLGNBQWMsQ0FBQ1ksa0JBQWtCLENBQUNDLEdBQUcsQ0FBQ0MsQ0FBQUEsSUFBS0EsRUFBRUwsV0FBVyxJQUFJTSxRQUFRLENBQUNaLEdBQUdMLFFBQVEsQ0FBQ1csV0FBVztZQUVySCxPQUFPO2dCQUNOYixXQUFXUyxVQUFVLEtBQUtLLFdBQVcsS0FBSyxDQUFDQztZQUM1QztRQUNELFNBckJRWCxpQkFBQUEscUJBR0FDLGtCQUFBQSxzQkFHQUMsMEJBQUFBO0lBZ0JUO0FBQ0Q7OzsyQkF4QmFkOzJCQUdBYTsyQkFHQUMifQ==