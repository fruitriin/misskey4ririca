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
import { FlashEntityService } from "../../../../core/entities/FlashEntityService.js";
import { FlashService } from "../../../../core/FlashService.js";
export const meta = {
    tags: [
        'flash'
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
            ref: 'Flash'
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        offset: {
            type: 'integer',
            minimum: 0,
            default: 0
        },
        limit: {
            type: 'integer',
            minimum: 1,
            maximum: 100,
            default: 10
        }
    },
    required: []
};
export default class _class extends Endpoint {
    flashService;
    flashEntityService;
    constructor(flashService, flashEntityService){
        super(meta, paramDef, async (ps, me)=>{
            const result = await this.flashService.featured({
                offset: ps.offset,
                limit: ps.limit
            });
            return await this.flashEntityService.packMany(result, me);
        }), this.flashService = flashService, this.flashEntityService = flashEntityService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof FlashService === "undefined" ? Object : FlashService,
        typeof FlashEntityService === "undefined" ? Object : FlashEntityService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9mbGFzaC9mZWF0dXJlZC50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHR5cGUgeyBGbGFzaHNSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgeyBFbmRwb2ludCB9IGZyb20gJ0Avc2VydmVyL2FwaS9lbmRwb2ludC1iYXNlLmpzJztcbmltcG9ydCB7IEZsYXNoRW50aXR5U2VydmljZSB9IGZyb20gJ0AvY29yZS9lbnRpdGllcy9GbGFzaEVudGl0eVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHsgRmxhc2hTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0ZsYXNoU2VydmljZS5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ2ZsYXNoJ10sXG5cblx0cmVxdWlyZUNyZWRlbnRpYWw6IGZhbHNlLFxuXG5cdHJlczoge1xuXHRcdHR5cGU6ICdhcnJheScsXG5cdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0aXRlbXM6IHtcblx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRyZWY6ICdGbGFzaCcsXG5cdFx0fSxcblx0fSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHRvZmZzZXQ6IHsgdHlwZTogJ2ludGVnZXInLCBtaW5pbXVtOiAwLCBkZWZhdWx0OiAwIH0sXG5cdFx0bGltaXQ6IHsgdHlwZTogJ2ludGVnZXInLCBtaW5pbXVtOiAxLCBtYXhpbXVtOiAxMDAsIGRlZmF1bHQ6IDEwIH0sXG5cdH0sXG5cdHJlcXVpcmVkOiBbXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRwcml2YXRlIGZsYXNoU2VydmljZTogRmxhc2hTZXJ2aWNlLFxuXHRcdHByaXZhdGUgZmxhc2hFbnRpdHlTZXJ2aWNlOiBGbGFzaEVudGl0eVNlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHRjb25zdCByZXN1bHQgPSBhd2FpdCB0aGlzLmZsYXNoU2VydmljZS5mZWF0dXJlZCh7XG5cdFx0XHRcdG9mZnNldDogcHMub2Zmc2V0LFxuXHRcdFx0XHRsaW1pdDogcHMubGltaXQsXG5cdFx0XHR9KTtcblx0XHRcdHJldHVybiBhd2FpdCB0aGlzLmZsYXNoRW50aXR5U2VydmljZS5wYWNrTWFueShyZXN1bHQsIG1lKTtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdGFibGUiLCJFbmRwb2ludCIsIkZsYXNoRW50aXR5U2VydmljZSIsIkZsYXNoU2VydmljZSIsIm1ldGEiLCJ0YWdzIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJyZXMiLCJ0eXBlIiwib3B0aW9uYWwiLCJudWxsYWJsZSIsIml0ZW1zIiwicmVmIiwicGFyYW1EZWYiLCJwcm9wZXJ0aWVzIiwib2Zmc2V0IiwibWluaW11bSIsImRlZmF1bHQiLCJsaW1pdCIsIm1heGltdW0iLCJyZXF1aXJlZCIsImZsYXNoU2VydmljZSIsImZsYXNoRW50aXR5U2VydmljZSIsInBzIiwibWUiLCJyZXN1bHQiLCJmZWF0dXJlZCIsInBhY2tNYW55Il0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFpQkEsVUFBVSxRQUFRLGlCQUFpQjtBQUVwRCxTQUFTQyxRQUFRLFFBQVEseUJBQWdDO0FBQ3pELFNBQVNDLGtCQUFrQixRQUFRLGtEQUF3QztBQUUzRSxTQUFTQyxZQUFZLFFBQVEsbUNBQXlCO0FBRXRELE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsTUFBTTtRQUFDO0tBQVE7SUFFZkMsbUJBQW1CO0lBRW5CQyxLQUFLO1FBQ0pDLE1BQU07UUFDTkMsVUFBVTtRQUFPQyxVQUFVO1FBQzNCQyxPQUFPO1lBQ05ILE1BQU07WUFDTkMsVUFBVTtZQUFPQyxVQUFVO1lBQzNCRSxLQUFLO1FBQ047SUFDRDtBQUNELEVBQVc7QUFFWCxPQUFPLE1BQU1DLFdBQVc7SUFDdkJMLE1BQU07SUFDTk0sWUFBWTtRQUNYQyxRQUFRO1lBQUVQLE1BQU07WUFBV1EsU0FBUztZQUFHQyxTQUFTO1FBQUU7UUFDbERDLE9BQU87WUFBRVYsTUFBTTtZQUFXUSxTQUFTO1lBQUdHLFNBQVM7WUFBS0YsU0FBUztRQUFHO0lBQ2pFO0lBQ0FHLFVBQVUsRUFBRTtBQUNiLEVBQVc7QUFHWCxlQUFlLHFCQUFjbkI7OztJQUM1QixZQUNDLEFBQVFvQixZQUEwQixFQUNsQyxBQUFRQyxrQkFBc0MsQ0FDN0M7UUFDRCxLQUFLLENBQUNsQixNQUFNUyxVQUFVLE9BQU9VLElBQUlDO1lBQ2hDLE1BQU1DLFNBQVMsTUFBTSxJQUFJLENBQUNKLFlBQVksQ0FBQ0ssUUFBUSxDQUFDO2dCQUMvQ1gsUUFBUVEsR0FBR1IsTUFBTTtnQkFDakJHLE9BQU9LLEdBQUdMLEtBQUs7WUFDaEI7WUFDQSxPQUFPLE1BQU0sSUFBSSxDQUFDSSxrQkFBa0IsQ0FBQ0ssUUFBUSxDQUFDRixRQUFRRDtRQUN2RCxTQVRRSCxlQUFBQSxtQkFDQUMscUJBQUFBO0lBU1Q7QUFDRCJ9