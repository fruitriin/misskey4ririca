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
import { ApPersonService } from "../../../../core/activitypub/models/ApPersonService.js";
import { GetterService } from "../../GetterService.js";
export const meta = {
    tags: [
        'federation'
    ],
    requireCredential: false
};
export const paramDef = {
    type: 'object',
    properties: {
        userId: {
            type: 'string',
            format: 'misskey:id'
        }
    },
    required: [
        'userId'
    ]
};
export default class _class extends Endpoint {
    getterService;
    apPersonService;
    constructor(getterService, apPersonService){
        super(meta, paramDef, async (ps)=>{
            const user = await this.getterService.getRemoteUser(ps.userId);
            await this.apPersonService.updatePerson(user.uri);
        }), this.getterService = getterService, this.apPersonService = apPersonService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof GetterService === "undefined" ? Object : GetterService,
        typeof ApPersonService === "undefined" ? Object : ApPersonService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9mZWRlcmF0aW9uL3VwZGF0ZS1yZW1vdGUtdXNlci50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHsgQXBQZXJzb25TZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL2FjdGl2aXR5cHViL21vZGVscy9BcFBlcnNvblNlcnZpY2UuanMnO1xuaW1wb3J0IHsgR2V0dGVyU2VydmljZSB9IGZyb20gJ0Avc2VydmVyL2FwaS9HZXR0ZXJTZXJ2aWNlLmpzJztcblxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdHRhZ3M6IFsnZmVkZXJhdGlvbiddLFxuXG5cdHJlcXVpcmVDcmVkZW50aWFsOiBmYWxzZSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHR1c2VySWQ6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnIH0sXG5cdH0sXG5cdHJlcXVpcmVkOiBbJ3VzZXJJZCddLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdHByaXZhdGUgZ2V0dGVyU2VydmljZTogR2V0dGVyU2VydmljZSxcblx0XHRwcml2YXRlIGFwUGVyc29uU2VydmljZTogQXBQZXJzb25TZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzKSA9PiB7XG5cdFx0XHRjb25zdCB1c2VyID0gYXdhaXQgdGhpcy5nZXR0ZXJTZXJ2aWNlLmdldFJlbW90ZVVzZXIocHMudXNlcklkKTtcblx0XHRcdGF3YWl0IHRoaXMuYXBQZXJzb25TZXJ2aWNlLnVwZGF0ZVBlcnNvbih1c2VyLnVyaSEpO1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0YWJsZSIsIkVuZHBvaW50IiwiQXBQZXJzb25TZXJ2aWNlIiwiR2V0dGVyU2VydmljZSIsIm1ldGEiLCJ0YWdzIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJwYXJhbURlZiIsInR5cGUiLCJwcm9wZXJ0aWVzIiwidXNlcklkIiwiZm9ybWF0IiwicmVxdWlyZWQiLCJnZXR0ZXJTZXJ2aWNlIiwiYXBQZXJzb25TZXJ2aWNlIiwicHMiLCJ1c2VyIiwiZ2V0UmVtb3RlVXNlciIsInVwZGF0ZVBlcnNvbiIsInVyaSJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsVUFBVSxRQUFRLGlCQUFpQjtBQUM1QyxTQUFTQyxRQUFRLFFBQVEseUJBQWdDO0FBQ3pELFNBQVNDLGVBQWUsUUFBUSx5REFBK0M7QUFDL0UsU0FBU0MsYUFBYSxRQUFRLHlCQUFnQztBQUU5RCxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLE1BQU07UUFBQztLQUFhO0lBRXBCQyxtQkFBbUI7QUFDcEIsRUFBVztBQUVYLE9BQU8sTUFBTUMsV0FBVztJQUN2QkMsTUFBTTtJQUNOQyxZQUFZO1FBQ1hDLFFBQVE7WUFBRUYsTUFBTTtZQUFVRyxRQUFRO1FBQWE7SUFDaEQ7SUFDQUMsVUFBVTtRQUFDO0tBQVM7QUFDckIsRUFBVztBQUdYLGVBQWUscUJBQWNYOzs7SUFDNUIsWUFDQyxBQUFRWSxhQUE0QixFQUNwQyxBQUFRQyxlQUFnQyxDQUN2QztRQUNELEtBQUssQ0FBQ1YsTUFBTUcsVUFBVSxPQUFPUTtZQUM1QixNQUFNQyxPQUFPLE1BQU0sSUFBSSxDQUFDSCxhQUFhLENBQUNJLGFBQWEsQ0FBQ0YsR0FBR0wsTUFBTTtZQUM3RCxNQUFNLElBQUksQ0FBQ0ksZUFBZSxDQUFDSSxZQUFZLENBQUNGLEtBQUtHLEdBQUc7UUFDakQsU0FOUU4sZ0JBQUFBLG9CQUNBQyxrQkFBQUE7SUFNVDtBQUNEIn0=