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
import { IsNull, Not } from "typeorm";
import { Endpoint } from "../../endpoint-base.js";
import { AppEntityService } from "../../../../core/entities/AppEntityService.js";
import { DI } from "../../../../di-symbols.js";
export const meta = {
    requireCredential: true,
    secure: true,
    res: {
        type: 'array',
        items: {
            type: 'object',
            properties: {
                id: {
                    type: 'string',
                    format: 'misskey:id',
                    optional: false
                },
                name: {
                    type: 'string',
                    optional: false
                },
                callbackUrl: {
                    type: 'string',
                    optional: false,
                    nullable: true
                },
                permission: {
                    type: 'array',
                    optional: false,
                    uniqueItems: true,
                    items: {
                        type: 'string'
                    }
                },
                isAuthorized: {
                    type: 'boolean',
                    optional: true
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
        offset: {
            type: 'integer',
            default: 0
        },
        sort: {
            type: 'string',
            enum: [
                'desc',
                'asc'
            ],
            default: 'desc'
        }
    },
    required: []
};
export default class _class extends Endpoint {
    accessTokensRepository;
    appEntityService;
    constructor(accessTokensRepository, appEntityService){
        super(meta, paramDef, async (ps, me)=>{
            // Get tokens
            const tokens = await this.accessTokensRepository.find({
                where: {
                    userId: me.id,
                    appId: Not(IsNull())
                },
                take: ps.limit,
                skip: ps.offset,
                order: {
                    id: ps.sort === 'asc' ? 1 : -1
                }
            });
            return await Promise.all(tokens.map((token)=>this.appEntityService.pack(token.appId, me, {
                    detail: true
                })));
        }), this.accessTokensRepository = accessTokensRepository, this.appEntityService = appEntityService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.accessTokensRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof AccessTokensRepository === "undefined" ? Object : AccessTokensRepository,
        typeof AppEntityService === "undefined" ? Object : AppEntityService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9pL2F1dGhvcml6ZWQtYXBwcy50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgSXNOdWxsLCBOb3QgfSBmcm9tICd0eXBlb3JtJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHR5cGUgeyBBY2Nlc3NUb2tlbnNSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgeyBBcHBFbnRpdHlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL2VudGl0aWVzL0FwcEVudGl0eVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0cmVxdWlyZUNyZWRlbnRpYWw6IHRydWUsXG5cblx0c2VjdXJlOiB0cnVlLFxuXG5cdHJlczoge1xuXHRcdHR5cGU6ICdhcnJheScsXG5cdFx0aXRlbXM6IHtcblx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0cHJvcGVydGllczoge1xuXHRcdFx0XHRpZDoge1xuXHRcdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRcdGZvcm1hdDogJ21pc3NrZXk6aWQnLFxuXHRcdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSxcblx0XHRcdFx0fSxcblx0XHRcdFx0bmFtZToge1xuXHRcdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSxcblx0XHRcdFx0fSxcblx0XHRcdFx0Y2FsbGJhY2tVcmw6IHtcblx0XHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiB0cnVlLFxuXHRcdFx0XHR9LFxuXHRcdFx0XHRwZXJtaXNzaW9uOiB7XG5cdFx0XHRcdFx0dHlwZTogJ2FycmF5Jyxcblx0XHRcdFx0XHRvcHRpb25hbDogZmFsc2UsXG5cdFx0XHRcdFx0dW5pcXVlSXRlbXM6IHRydWUsXG5cdFx0XHRcdFx0aXRlbXM6IHtcblx0XHRcdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRcdH0sXG5cdFx0XHRcdH0sXG5cdFx0XHRcdGlzQXV0aG9yaXplZDoge1xuXHRcdFx0XHRcdHR5cGU6ICdib29sZWFuJyxcblx0XHRcdFx0XHRvcHRpb25hbDogdHJ1ZSxcblx0XHRcdFx0fSxcblx0XHRcdH0sXG5cdFx0fSxcblx0fSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHRsaW1pdDogeyB0eXBlOiAnaW50ZWdlcicsIG1pbmltdW06IDEsIG1heGltdW06IDEwMCwgZGVmYXVsdDogMTAgfSxcblx0XHRvZmZzZXQ6IHsgdHlwZTogJ2ludGVnZXInLCBkZWZhdWx0OiAwIH0sXG5cdFx0c29ydDogeyB0eXBlOiAnc3RyaW5nJywgZW51bTogWydkZXNjJywgJ2FzYyddLCBkZWZhdWx0OiAnZGVzYycgfSxcblx0fSxcblx0cmVxdWlyZWQ6IFtdLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkuYWNjZXNzVG9rZW5zUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIGFjY2Vzc1Rva2Vuc1JlcG9zaXRvcnk6IEFjY2Vzc1Rva2Vuc1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIGFwcEVudGl0eVNlcnZpY2U6IEFwcEVudGl0eVNlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHQvLyBHZXQgdG9rZW5zXG5cdFx0XHRjb25zdCB0b2tlbnMgPSBhd2FpdCB0aGlzLmFjY2Vzc1Rva2Vuc1JlcG9zaXRvcnkuZmluZCh7XG5cdFx0XHRcdHdoZXJlOiB7XG5cdFx0XHRcdFx0dXNlcklkOiBtZS5pZCxcblx0XHRcdFx0XHRhcHBJZDogTm90KElzTnVsbCgpKSxcblx0XHRcdFx0fSxcblx0XHRcdFx0dGFrZTogcHMubGltaXQsXG5cdFx0XHRcdHNraXA6IHBzLm9mZnNldCxcblx0XHRcdFx0b3JkZXI6IHtcblx0XHRcdFx0XHRpZDogcHMuc29ydCA9PT0gJ2FzYycgPyAxIDogLTEsXG5cdFx0XHRcdH0sXG5cdFx0XHR9KTtcblxuXHRcdFx0cmV0dXJuIGF3YWl0IFByb21pc2UuYWxsKHRva2Vucy5tYXAodG9rZW4gPT4gdGhpcy5hcHBFbnRpdHlTZXJ2aWNlLnBhY2sodG9rZW4uYXBwSWQhLCBtZSwge1xuXHRcdFx0XHRkZXRhaWw6IHRydWUsXG5cdFx0XHR9KSkpO1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIklzTnVsbCIsIk5vdCIsIkVuZHBvaW50IiwiQXBwRW50aXR5U2VydmljZSIsIkRJIiwibWV0YSIsInJlcXVpcmVDcmVkZW50aWFsIiwic2VjdXJlIiwicmVzIiwidHlwZSIsIml0ZW1zIiwicHJvcGVydGllcyIsImlkIiwiZm9ybWF0Iiwib3B0aW9uYWwiLCJuYW1lIiwiY2FsbGJhY2tVcmwiLCJudWxsYWJsZSIsInBlcm1pc3Npb24iLCJ1bmlxdWVJdGVtcyIsImlzQXV0aG9yaXplZCIsInBhcmFtRGVmIiwibGltaXQiLCJtaW5pbXVtIiwibWF4aW11bSIsImRlZmF1bHQiLCJvZmZzZXQiLCJzb3J0IiwiZW51bSIsInJlcXVpcmVkIiwiYWNjZXNzVG9rZW5zUmVwb3NpdG9yeSIsImFwcEVudGl0eVNlcnZpY2UiLCJwcyIsIm1lIiwidG9rZW5zIiwiZmluZCIsIndoZXJlIiwidXNlcklkIiwiYXBwSWQiLCJ0YWtlIiwic2tpcCIsIm9yZGVyIiwiUHJvbWlzZSIsImFsbCIsIm1hcCIsInRva2VuIiwicGFjayIsImRldGFpbCJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsU0FBU0MsTUFBTSxFQUFFQyxHQUFHLFFBQVEsVUFBVTtBQUN0QyxTQUFTQyxRQUFRLFFBQVEseUJBQWdDO0FBRXpELFNBQVNDLGdCQUFnQixRQUFRLGdEQUFzQztBQUN2RSxTQUFTQyxFQUFFLFFBQVEsNEJBQWtCO0FBRXJDLE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsbUJBQW1CO0lBRW5CQyxRQUFRO0lBRVJDLEtBQUs7UUFDSkMsTUFBTTtRQUNOQyxPQUFPO1lBQ05ELE1BQU07WUFDTkUsWUFBWTtnQkFDWEMsSUFBSTtvQkFDSEgsTUFBTTtvQkFDTkksUUFBUTtvQkFDUkMsVUFBVTtnQkFDWDtnQkFDQUMsTUFBTTtvQkFDTE4sTUFBTTtvQkFDTkssVUFBVTtnQkFDWDtnQkFDQUUsYUFBYTtvQkFDWlAsTUFBTTtvQkFDTkssVUFBVTtvQkFBT0csVUFBVTtnQkFDNUI7Z0JBQ0FDLFlBQVk7b0JBQ1hULE1BQU07b0JBQ05LLFVBQVU7b0JBQ1ZLLGFBQWE7b0JBQ2JULE9BQU87d0JBQ05ELE1BQU07b0JBQ1A7Z0JBQ0Q7Z0JBQ0FXLGNBQWM7b0JBQ2JYLE1BQU07b0JBQ05LLFVBQVU7Z0JBQ1g7WUFDRDtRQUNEO0lBQ0Q7QUFDRCxFQUFXO0FBRVgsT0FBTyxNQUFNTyxXQUFXO0lBQ3ZCWixNQUFNO0lBQ05FLFlBQVk7UUFDWFcsT0FBTztZQUFFYixNQUFNO1lBQVdjLFNBQVM7WUFBR0MsU0FBUztZQUFLQyxTQUFTO1FBQUc7UUFDaEVDLFFBQVE7WUFBRWpCLE1BQU07WUFBV2dCLFNBQVM7UUFBRTtRQUN0Q0UsTUFBTTtZQUFFbEIsTUFBTTtZQUFVbUIsTUFBTTtnQkFBQztnQkFBUTthQUFNO1lBQUVILFNBQVM7UUFBTztJQUNoRTtJQUNBSSxVQUFVLEVBQUU7QUFDYixFQUFXO0FBR1gsZUFBZSxxQkFBYzNCOzs7SUFDNUIsWUFDQyxBQUNRNEIsc0JBQThDLEVBRXRELEFBQVFDLGdCQUFrQyxDQUN6QztRQUNELEtBQUssQ0FBQzFCLE1BQU1nQixVQUFVLE9BQU9XLElBQUlDO1lBQ2hDLGFBQWE7WUFDYixNQUFNQyxTQUFTLE1BQU0sSUFBSSxDQUFDSixzQkFBc0IsQ0FBQ0ssSUFBSSxDQUFDO2dCQUNyREMsT0FBTztvQkFDTkMsUUFBUUosR0FBR3JCLEVBQUU7b0JBQ2IwQixPQUFPckMsSUFBSUQ7Z0JBQ1o7Z0JBQ0F1QyxNQUFNUCxHQUFHVixLQUFLO2dCQUNka0IsTUFBTVIsR0FBR04sTUFBTTtnQkFDZmUsT0FBTztvQkFDTjdCLElBQUlvQixHQUFHTCxJQUFJLEtBQUssUUFBUSxJQUFJLENBQUM7Z0JBQzlCO1lBQ0Q7WUFFQSxPQUFPLE1BQU1lLFFBQVFDLEdBQUcsQ0FBQ1QsT0FBT1UsR0FBRyxDQUFDQyxDQUFBQSxRQUFTLElBQUksQ0FBQ2QsZ0JBQWdCLENBQUNlLElBQUksQ0FBQ0QsTUFBTVAsS0FBSyxFQUFHTCxJQUFJO29CQUN6RmMsUUFBUTtnQkFDVDtRQUNELFNBckJRakIseUJBQUFBLDZCQUVBQyxtQkFBQUE7SUFvQlQ7QUFDRDs7OzJCQXhCYUQifQ==