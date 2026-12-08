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
import { AuthSessionEntityService } from "../../../../../core/entities/AuthSessionEntityService.js";
import { DI } from "../../../../../di-symbols.js";
import { ApiError } from "../../../error.js";
export const meta = {
    tags: [
        'auth'
    ],
    requireCredential: false,
    errors: {
        noSuchSession: {
            message: 'No such session.',
            code: 'NO_SUCH_SESSION',
            id: 'bd72c97d-eba7-4adb-a467-f171b8847250'
        }
    },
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
            app: {
                type: 'object',
                optional: false,
                nullable: false,
                ref: 'App'
            },
            token: {
                type: 'string',
                optional: false,
                nullable: false
            }
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        token: {
            type: 'string'
        }
    },
    required: [
        'token'
    ]
};
export default class _class extends Endpoint {
    authSessionsRepository;
    authSessionEntityService;
    constructor(authSessionsRepository, authSessionEntityService){
        super(meta, paramDef, async (ps, me)=>{
            // Lookup session
            const session = await this.authSessionsRepository.findOneBy({
                token: ps.token
            });
            if (session == null) {
                throw new ApiError(meta.errors.noSuchSession);
            }
            return await this.authSessionEntityService.pack(session, me);
        }), this.authSessionsRepository = authSessionsRepository, this.authSessionEntityService = authSessionEntityService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.authSessionsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof AuthSessionsRepository === "undefined" ? Object : AuthSessionsRepository,
        typeof AuthSessionEntityService === "undefined" ? Object : AuthSessionEntityService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9hdXRoL3Nlc3Npb24vc2hvdy50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgdHlwZSB7IEF1dGhTZXNzaW9uc1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB7IEF1dGhTZXNzaW9uRW50aXR5U2VydmljZSB9IGZyb20gJ0AvY29yZS9lbnRpdGllcy9BdXRoU2Vzc2lvbkVudGl0eVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHsgQXBpRXJyb3IgfSBmcm9tICcuLi8uLi8uLi9lcnJvci5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ2F1dGgnXSxcblxuXHRyZXF1aXJlQ3JlZGVudGlhbDogZmFsc2UsXG5cblx0ZXJyb3JzOiB7XG5cdFx0bm9TdWNoU2Vzc2lvbjoge1xuXHRcdFx0bWVzc2FnZTogJ05vIHN1Y2ggc2Vzc2lvbi4nLFxuXHRcdFx0Y29kZTogJ05PX1NVQ0hfU0VTU0lPTicsXG5cdFx0XHRpZDogJ2JkNzJjOTdkLWViYTctNGFkYi1hNDY3LWYxNzFiODg0NzI1MCcsXG5cdFx0fSxcblx0fSxcblxuXHRyZXM6IHtcblx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRwcm9wZXJ0aWVzOiB7XG5cdFx0XHRpZDoge1xuXHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdGZvcm1hdDogJ2lkJyxcblx0XHRcdH0sXG5cdFx0XHRhcHA6IHtcblx0XHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0XHRyZWY6ICdBcHAnLFxuXHRcdFx0fSxcblx0XHRcdHRva2VuOiB7XG5cdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdH0sXG5cdFx0fSxcblx0fSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHR0b2tlbjogeyB0eXBlOiAnc3RyaW5nJyB9LFxuXHR9LFxuXHRyZXF1aXJlZDogWyd0b2tlbiddLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkuYXV0aFNlc3Npb25zUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIGF1dGhTZXNzaW9uc1JlcG9zaXRvcnk6IEF1dGhTZXNzaW9uc1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIGF1dGhTZXNzaW9uRW50aXR5U2VydmljZTogQXV0aFNlc3Npb25FbnRpdHlTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzLCBtZSkgPT4ge1xuXHRcdFx0Ly8gTG9va3VwIHNlc3Npb25cblx0XHRcdGNvbnN0IHNlc3Npb24gPSBhd2FpdCB0aGlzLmF1dGhTZXNzaW9uc1JlcG9zaXRvcnkuZmluZE9uZUJ5KHtcblx0XHRcdFx0dG9rZW46IHBzLnRva2VuLFxuXHRcdFx0fSk7XG5cblx0XHRcdGlmIChzZXNzaW9uID09IG51bGwpIHtcblx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLm5vU3VjaFNlc3Npb24pO1xuXHRcdFx0fVxuXG5cdFx0XHRyZXR1cm4gYXdhaXQgdGhpcy5hdXRoU2Vzc2lvbkVudGl0eVNlcnZpY2UucGFjayhzZXNzaW9uLCBtZSk7XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwiRW5kcG9pbnQiLCJBdXRoU2Vzc2lvbkVudGl0eVNlcnZpY2UiLCJESSIsIkFwaUVycm9yIiwibWV0YSIsInRhZ3MiLCJyZXF1aXJlQ3JlZGVudGlhbCIsImVycm9ycyIsIm5vU3VjaFNlc3Npb24iLCJtZXNzYWdlIiwiY29kZSIsImlkIiwicmVzIiwidHlwZSIsIm9wdGlvbmFsIiwibnVsbGFibGUiLCJwcm9wZXJ0aWVzIiwiZm9ybWF0IiwiYXBwIiwicmVmIiwidG9rZW4iLCJwYXJhbURlZiIsInJlcXVpcmVkIiwiYXV0aFNlc3Npb25zUmVwb3NpdG9yeSIsImF1dGhTZXNzaW9uRW50aXR5U2VydmljZSIsInBzIiwibWUiLCJzZXNzaW9uIiwiZmluZE9uZUJ5IiwicGFjayJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsU0FBU0MsUUFBUSxRQUFRLDRCQUFnQztBQUV6RCxTQUFTQyx3QkFBd0IsUUFBUSwyREFBOEM7QUFDdkYsU0FBU0MsRUFBRSxRQUFRLCtCQUFrQjtBQUNyQyxTQUFTQyxRQUFRLFFBQVEsb0JBQW9CO0FBRTdDLE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsTUFBTTtRQUFDO0tBQU87SUFFZEMsbUJBQW1CO0lBRW5CQyxRQUFRO1FBQ1BDLGVBQWU7WUFDZEMsU0FBUztZQUNUQyxNQUFNO1lBQ05DLElBQUk7UUFDTDtJQUNEO0lBRUFDLEtBQUs7UUFDSkMsTUFBTTtRQUNOQyxVQUFVO1FBQU9DLFVBQVU7UUFDM0JDLFlBQVk7WUFDWEwsSUFBSTtnQkFDSEUsTUFBTTtnQkFDTkMsVUFBVTtnQkFBT0MsVUFBVTtnQkFDM0JFLFFBQVE7WUFDVDtZQUNBQyxLQUFLO2dCQUNKTCxNQUFNO2dCQUNOQyxVQUFVO2dCQUFPQyxVQUFVO2dCQUMzQkksS0FBSztZQUNOO1lBQ0FDLE9BQU87Z0JBQ05QLE1BQU07Z0JBQ05DLFVBQVU7Z0JBQU9DLFVBQVU7WUFDNUI7UUFDRDtJQUNEO0FBQ0QsRUFBVztBQUVYLE9BQU8sTUFBTU0sV0FBVztJQUN2QlIsTUFBTTtJQUNORyxZQUFZO1FBQ1hJLE9BQU87WUFBRVAsTUFBTTtRQUFTO0lBQ3pCO0lBQ0FTLFVBQVU7UUFBQztLQUFRO0FBQ3BCLEVBQVc7QUFHWCxlQUFlLHFCQUFjdEI7OztJQUM1QixZQUNDLEFBQ1F1QixzQkFBOEMsRUFFdEQsQUFBUUMsd0JBQWtELENBQ3pEO1FBQ0QsS0FBSyxDQUFDcEIsTUFBTWlCLFVBQVUsT0FBT0ksSUFBSUM7WUFDaEMsaUJBQWlCO1lBQ2pCLE1BQU1DLFVBQVUsTUFBTSxJQUFJLENBQUNKLHNCQUFzQixDQUFDSyxTQUFTLENBQUM7Z0JBQzNEUixPQUFPSyxHQUFHTCxLQUFLO1lBQ2hCO1lBRUEsSUFBSU8sV0FBVyxNQUFNO2dCQUNwQixNQUFNLElBQUl4QixTQUFTQyxLQUFLRyxNQUFNLENBQUNDLGFBQWE7WUFDN0M7WUFFQSxPQUFPLE1BQU0sSUFBSSxDQUFDZ0Isd0JBQXdCLENBQUNLLElBQUksQ0FBQ0YsU0FBU0Q7UUFDMUQsU0FmUUgseUJBQUFBLDZCQUVBQywyQkFBQUE7SUFjVDtBQUNEOzs7MkJBbEJhRCJ9