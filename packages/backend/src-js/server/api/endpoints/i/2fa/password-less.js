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
 */ import { Inject, Injectable } from "@nestjs/common";
import { Endpoint } from "../../../endpoint-base.js";
import { UserEntityService } from "../../../../../core/entities/UserEntityService.js";
import { GlobalEventService } from "../../../../../core/GlobalEventService.js";
import { DI } from "../../../../../di-symbols.js";
import { ApiError } from "../../../error.js";
export const meta = {
    requireCredential: true,
    secure: true,
    errors: {
        noKey: {
            message: 'No security key.',
            code: 'NO_SECURITY_KEY',
            id: 'f9c54d7f-d4c2-4d3c-9a8g-a70daac86512'
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        value: {
            type: 'boolean'
        }
    },
    required: [
        'value'
    ]
};
export default class _class extends Endpoint {
    userProfilesRepository;
    userSecurityKeysRepository;
    userEntityService;
    globalEventService;
    constructor(userProfilesRepository, userSecurityKeysRepository, userEntityService, globalEventService){
        super(meta, paramDef, async (ps, me)=>{
            if (ps.value === true) {
                // セキュリティキーがなければパスワードレスを有効にはできない
                const keyCount = await this.userSecurityKeysRepository.count({
                    where: {
                        userId: me.id
                    },
                    select: {
                        id: true,
                        name: true,
                        lastUsed: true
                    }
                });
                if (keyCount === 0) {
                    await this.userProfilesRepository.update(me.id, {
                        usePasswordLessLogin: false
                    });
                    throw new ApiError(meta.errors.noKey);
                }
            }
            await this.userProfilesRepository.update(me.id, {
                usePasswordLessLogin: ps.value
            });
            // Publish meUpdated event
            this.globalEventService.publishMainStream(me.id, 'meUpdated', await this.userEntityService.pack(me.id, me, {
                schema: 'MeDetailed',
                includeSecrets: true
            }));
        }), this.userProfilesRepository = userProfilesRepository, this.userSecurityKeysRepository = userSecurityKeysRepository, this.userEntityService = userEntityService, this.globalEventService = globalEventService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.userProfilesRepository)),
    _ts_param(1, Inject(DI.userSecurityKeysRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof UserProfilesRepository === "undefined" ? Object : UserProfilesRepository,
        typeof UserSecurityKeysRepository === "undefined" ? Object : UserSecurityKeysRepository,
        typeof UserEntityService === "undefined" ? Object : UserEntityService,
        typeof GlobalEventService === "undefined" ? Object : GlobalEventService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9pLzJmYS9wYXNzd29yZC1sZXNzLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBFbmRwb2ludCB9IGZyb20gJ0Avc2VydmVyL2FwaS9lbmRwb2ludC1iYXNlLmpzJztcbmltcG9ydCB7IFVzZXJFbnRpdHlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL2VudGl0aWVzL1VzZXJFbnRpdHlTZXJ2aWNlLmpzJztcbmltcG9ydCB0eXBlIHsgVXNlclByb2ZpbGVzUmVwb3NpdG9yeSwgVXNlclNlY3VyaXR5S2V5c1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB7IEdsb2JhbEV2ZW50U2VydmljZSB9IGZyb20gJ0AvY29yZS9HbG9iYWxFdmVudFNlcnZpY2UuanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHsgQXBpRXJyb3IgfSBmcm9tICcuLi8uLi8uLi9lcnJvci5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHRyZXF1aXJlQ3JlZGVudGlhbDogdHJ1ZSxcblxuXHRzZWN1cmU6IHRydWUsXG5cblx0ZXJyb3JzOiB7XG5cdFx0bm9LZXk6IHtcblx0XHRcdG1lc3NhZ2U6ICdObyBzZWN1cml0eSBrZXkuJyxcblx0XHRcdGNvZGU6ICdOT19TRUNVUklUWV9LRVknLFxuXHRcdFx0aWQ6ICdmOWM1NGQ3Zi1kNGMyLTRkM2MtOWE4Zy1hNzBkYWFjODY1MTInLFxuXHRcdH0sXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0dmFsdWU6IHsgdHlwZTogJ2Jvb2xlYW4nIH0sXG5cdH0sXG5cdHJlcXVpcmVkOiBbJ3ZhbHVlJ10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS51c2VyUHJvZmlsZXNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgdXNlclByb2ZpbGVzUmVwb3NpdG9yeTogVXNlclByb2ZpbGVzUmVwb3NpdG9yeSxcblxuXHRcdEBJbmplY3QoREkudXNlclNlY3VyaXR5S2V5c1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSB1c2VyU2VjdXJpdHlLZXlzUmVwb3NpdG9yeTogVXNlclNlY3VyaXR5S2V5c1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIHVzZXJFbnRpdHlTZXJ2aWNlOiBVc2VyRW50aXR5U2VydmljZSxcblx0XHRwcml2YXRlIGdsb2JhbEV2ZW50U2VydmljZTogR2xvYmFsRXZlbnRTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzLCBtZSkgPT4ge1xuXHRcdFx0aWYgKHBzLnZhbHVlID09PSB0cnVlKSB7XG5cdFx0XHRcdC8vIOOCu+OCreODpeODquODhuOCo+OCreODvOOBjOOBquOBkeOCjOOBsOODkeOCueODr+ODvOODieODrOOCueOCkuacieWKueOBq+OBr+OBp+OBjeOBquOBhFxuXHRcdFx0XHRjb25zdCBrZXlDb3VudCA9IGF3YWl0IHRoaXMudXNlclNlY3VyaXR5S2V5c1JlcG9zaXRvcnkuY291bnQoe1xuXHRcdFx0XHRcdHdoZXJlOiB7XG5cdFx0XHRcdFx0XHR1c2VySWQ6IG1lLmlkLFxuXHRcdFx0XHRcdH0sXG5cdFx0XHRcdFx0c2VsZWN0OiB7XG5cdFx0XHRcdFx0XHRpZDogdHJ1ZSxcblx0XHRcdFx0XHRcdG5hbWU6IHRydWUsXG5cdFx0XHRcdFx0XHRsYXN0VXNlZDogdHJ1ZSxcblx0XHRcdFx0XHR9LFxuXHRcdFx0XHR9KTtcblxuXHRcdFx0XHRpZiAoa2V5Q291bnQgPT09IDApIHtcblx0XHRcdFx0XHRhd2FpdCB0aGlzLnVzZXJQcm9maWxlc1JlcG9zaXRvcnkudXBkYXRlKG1lLmlkLCB7XG5cdFx0XHRcdFx0XHR1c2VQYXNzd29yZExlc3NMb2dpbjogZmFsc2UsXG5cdFx0XHRcdFx0fSk7XG5cblx0XHRcdFx0XHR0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMubm9LZXkpO1xuXHRcdFx0XHR9XG5cdFx0XHR9XG5cblx0XHRcdGF3YWl0IHRoaXMudXNlclByb2ZpbGVzUmVwb3NpdG9yeS51cGRhdGUobWUuaWQsIHtcblx0XHRcdFx0dXNlUGFzc3dvcmRMZXNzTG9naW46IHBzLnZhbHVlLFxuXHRcdFx0fSk7XG5cblx0XHRcdC8vIFB1Ymxpc2ggbWVVcGRhdGVkIGV2ZW50XG5cdFx0XHR0aGlzLmdsb2JhbEV2ZW50U2VydmljZS5wdWJsaXNoTWFpblN0cmVhbShtZS5pZCwgJ21lVXBkYXRlZCcsIGF3YWl0IHRoaXMudXNlckVudGl0eVNlcnZpY2UucGFjayhtZS5pZCwgbWUsIHtcblx0XHRcdFx0c2NoZW1hOiAnTWVEZXRhaWxlZCcsXG5cdFx0XHRcdGluY2x1ZGVTZWNyZXRzOiB0cnVlLFxuXHRcdFx0fSkpO1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIkVuZHBvaW50IiwiVXNlckVudGl0eVNlcnZpY2UiLCJHbG9iYWxFdmVudFNlcnZpY2UiLCJESSIsIkFwaUVycm9yIiwibWV0YSIsInJlcXVpcmVDcmVkZW50aWFsIiwic2VjdXJlIiwiZXJyb3JzIiwibm9LZXkiLCJtZXNzYWdlIiwiY29kZSIsImlkIiwicGFyYW1EZWYiLCJ0eXBlIiwicHJvcGVydGllcyIsInZhbHVlIiwicmVxdWlyZWQiLCJ1c2VyUHJvZmlsZXNSZXBvc2l0b3J5IiwidXNlclNlY3VyaXR5S2V5c1JlcG9zaXRvcnkiLCJ1c2VyRW50aXR5U2VydmljZSIsImdsb2JhbEV2ZW50U2VydmljZSIsInBzIiwibWUiLCJrZXlDb3VudCIsImNvdW50Iiwid2hlcmUiLCJ1c2VySWQiLCJzZWxlY3QiLCJuYW1lIiwibGFzdFVzZWQiLCJ1cGRhdGUiLCJ1c2VQYXNzd29yZExlc3NMb2dpbiIsInB1Ymxpc2hNYWluU3RyZWFtIiwicGFjayIsInNjaGVtYSIsImluY2x1ZGVTZWNyZXRzIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUNwRCxTQUFTQyxRQUFRLFFBQVEsNEJBQWdDO0FBQ3pELFNBQVNDLGlCQUFpQixRQUFRLG9EQUF1QztBQUV6RSxTQUFTQyxrQkFBa0IsUUFBUSw0Q0FBK0I7QUFDbEUsU0FBU0MsRUFBRSxRQUFRLCtCQUFrQjtBQUNyQyxTQUFTQyxRQUFRLFFBQVEsb0JBQW9CO0FBRTdDLE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsbUJBQW1CO0lBRW5CQyxRQUFRO0lBRVJDLFFBQVE7UUFDUEMsT0FBTztZQUNOQyxTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtRQUNMO0lBQ0Q7QUFDRCxFQUFXO0FBRVgsT0FBTyxNQUFNQyxXQUFXO0lBQ3ZCQyxNQUFNO0lBQ05DLFlBQVk7UUFDWEMsT0FBTztZQUFFRixNQUFNO1FBQVU7SUFDMUI7SUFDQUcsVUFBVTtRQUFDO0tBQVE7QUFDcEIsRUFBVztBQUdYLGVBQWUscUJBQWNqQjs7Ozs7SUFDNUIsWUFDQyxBQUNRa0Isc0JBQThDLEVBRXRELEFBQ1FDLDBCQUFzRCxFQUU5RCxBQUFRQyxpQkFBb0MsRUFDNUMsQUFBUUMsa0JBQXNDLENBQzdDO1FBQ0QsS0FBSyxDQUFDaEIsTUFBTVEsVUFBVSxPQUFPUyxJQUFJQztZQUNoQyxJQUFJRCxHQUFHTixLQUFLLEtBQUssTUFBTTtnQkFDdEIsZ0NBQWdDO2dCQUNoQyxNQUFNUSxXQUFXLE1BQU0sSUFBSSxDQUFDTCwwQkFBMEIsQ0FBQ00sS0FBSyxDQUFDO29CQUM1REMsT0FBTzt3QkFDTkMsUUFBUUosR0FBR1gsRUFBRTtvQkFDZDtvQkFDQWdCLFFBQVE7d0JBQ1BoQixJQUFJO3dCQUNKaUIsTUFBTTt3QkFDTkMsVUFBVTtvQkFDWDtnQkFDRDtnQkFFQSxJQUFJTixhQUFhLEdBQUc7b0JBQ25CLE1BQU0sSUFBSSxDQUFDTixzQkFBc0IsQ0FBQ2EsTUFBTSxDQUFDUixHQUFHWCxFQUFFLEVBQUU7d0JBQy9Db0Isc0JBQXNCO29CQUN2QjtvQkFFQSxNQUFNLElBQUk1QixTQUFTQyxLQUFLRyxNQUFNLENBQUNDLEtBQUs7Z0JBQ3JDO1lBQ0Q7WUFFQSxNQUFNLElBQUksQ0FBQ1Msc0JBQXNCLENBQUNhLE1BQU0sQ0FBQ1IsR0FBR1gsRUFBRSxFQUFFO2dCQUMvQ29CLHNCQUFzQlYsR0FBR04sS0FBSztZQUMvQjtZQUVBLDBCQUEwQjtZQUMxQixJQUFJLENBQUNLLGtCQUFrQixDQUFDWSxpQkFBaUIsQ0FBQ1YsR0FBR1gsRUFBRSxFQUFFLGFBQWEsTUFBTSxJQUFJLENBQUNRLGlCQUFpQixDQUFDYyxJQUFJLENBQUNYLEdBQUdYLEVBQUUsRUFBRVcsSUFBSTtnQkFDMUdZLFFBQVE7Z0JBQ1JDLGdCQUFnQjtZQUNqQjtRQUNELFNBeENRbEIseUJBQUFBLDZCQUdBQyw2QkFBQUEsaUNBRUFDLG9CQUFBQSx3QkFDQUMscUJBQUFBO0lBbUNUO0FBQ0Q7OzsyQkEzQ2FIOzJCQUdBQyJ9