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
import { RegistryApiService } from "../../../../../core/RegistryApiService.js";
export const meta = {
    requireCredential: true,
    secure: true,
    res: {
        type: 'array',
        items: {
            type: 'object',
            properties: {
                scopes: {
                    type: 'array',
                    items: {
                        type: 'array',
                        items: {
                            type: 'string'
                        }
                    }
                },
                domain: {
                    type: 'string',
                    nullable: true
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
    registryApiService;
    constructor(registryApiService){
        super(meta, paramDef, async (ps, me)=>{
            return await this.registryApiService.getAllScopeAndDomains(me.id);
        }), this.registryApiService = registryApiService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof RegistryApiService === "undefined" ? Object : RegistryApiService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9pL3JlZ2lzdHJ5L3Njb3Blcy13aXRoLWRvbWFpbi50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgeyBSZWdpc3RyeUFwaVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvUmVnaXN0cnlBcGlTZXJ2aWNlLmpzJztcblxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdHJlcXVpcmVDcmVkZW50aWFsOiB0cnVlLFxuXHRzZWN1cmU6IHRydWUsXG5cblx0cmVzOiB7XG5cdFx0dHlwZTogJ2FycmF5Jyxcblx0XHRpdGVtczoge1xuXHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRwcm9wZXJ0aWVzOiB7XG5cdFx0XHRcdHNjb3Blczoge1xuXHRcdFx0XHRcdHR5cGU6ICdhcnJheScsXG5cdFx0XHRcdFx0aXRlbXM6IHtcblx0XHRcdFx0XHRcdHR5cGU6ICdhcnJheScsXG5cdFx0XHRcdFx0XHRpdGVtczoge1xuXHRcdFx0XHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0XHRcdH1cblx0XHRcdFx0XHR9XG5cdFx0XHRcdH0sXG5cdFx0XHRcdGRvbWFpbjoge1xuXHRcdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRcdG51bGxhYmxlOiB0cnVlLFxuXHRcdFx0XHR9LFxuXHRcdFx0fSxcblx0XHR9LFxuXHR9XG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7fSxcblx0cmVxdWlyZWQ6IFtdLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdHByaXZhdGUgcmVnaXN0cnlBcGlTZXJ2aWNlOiBSZWdpc3RyeUFwaVNlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHRyZXR1cm4gYXdhaXQgdGhpcy5yZWdpc3RyeUFwaVNlcnZpY2UuZ2V0QWxsU2NvcGVBbmREb21haW5zKG1lLmlkKTtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdGFibGUiLCJFbmRwb2ludCIsIlJlZ2lzdHJ5QXBpU2VydmljZSIsIm1ldGEiLCJyZXF1aXJlQ3JlZGVudGlhbCIsInNlY3VyZSIsInJlcyIsInR5cGUiLCJpdGVtcyIsInByb3BlcnRpZXMiLCJzY29wZXMiLCJkb21haW4iLCJudWxsYWJsZSIsInBhcmFtRGVmIiwicmVxdWlyZWQiLCJyZWdpc3RyeUFwaVNlcnZpY2UiLCJwcyIsIm1lIiwiZ2V0QWxsU2NvcGVBbmREb21haW5zIiwiaWQiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQWlCQSxVQUFVLFFBQVEsaUJBQWlCO0FBQ3BELFNBQVNDLFFBQVEsUUFBUSw0QkFBZ0M7QUFDekQsU0FBU0Msa0JBQWtCLFFBQVEsNENBQStCO0FBRWxFLE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsbUJBQW1CO0lBQ25CQyxRQUFRO0lBRVJDLEtBQUs7UUFDSkMsTUFBTTtRQUNOQyxPQUFPO1lBQ05ELE1BQU07WUFDTkUsWUFBWTtnQkFDWEMsUUFBUTtvQkFDUEgsTUFBTTtvQkFDTkMsT0FBTzt3QkFDTkQsTUFBTTt3QkFDTkMsT0FBTzs0QkFDTkQsTUFBTTt3QkFDUDtvQkFDRDtnQkFDRDtnQkFDQUksUUFBUTtvQkFDUEosTUFBTTtvQkFDTkssVUFBVTtnQkFDWDtZQUNEO1FBQ0Q7SUFDRDtBQUNELEVBQVc7QUFFWCxPQUFPLE1BQU1DLFdBQVc7SUFDdkJOLE1BQU07SUFDTkUsWUFBWSxDQUFDO0lBQ2JLLFVBQVUsRUFBRTtBQUNiLEVBQVc7QUFHWCxlQUFlLHFCQUFjYjs7SUFDNUIsWUFDQyxBQUFRYyxrQkFBc0MsQ0FDN0M7UUFDRCxLQUFLLENBQUNaLE1BQU1VLFVBQVUsT0FBT0csSUFBSUM7WUFDaEMsT0FBTyxNQUFNLElBQUksQ0FBQ0Ysa0JBQWtCLENBQUNHLHFCQUFxQixDQUFDRCxHQUFHRSxFQUFFO1FBQ2pFLFNBSlFKLHFCQUFBQTtJQUtUO0FBQ0QifQ==