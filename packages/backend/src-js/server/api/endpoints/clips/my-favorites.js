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
import { Endpoint } from "../../endpoint-base.js";
import { DI } from "../../../../di-symbols.js";
import { ClipEntityService } from "../../../../core/entities/ClipEntityService.js";
export const meta = {
    tags: [
        'account',
        'clip'
    ],
    requireCredential: true,
    kind: 'read:clip-favorite',
    res: {
        type: 'array',
        optional: false,
        nullable: false,
        items: {
            type: 'object',
            optional: false,
            nullable: false,
            ref: 'Clip'
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {},
    required: []
};
export default class _class extends Endpoint {
    clipFavoritesRepository;
    clipEntityService;
    constructor(clipFavoritesRepository, clipEntityService){
        super(meta, paramDef, async (ps, me)=>{
            const query = this.clipFavoritesRepository.createQueryBuilder('favorite').andWhere('favorite.userId = :meId', {
                meId: me.id
            }).leftJoinAndSelect('favorite.clip', 'clip');
            const favorites = await query.getMany();
            return this.clipEntityService.packMany(favorites.map((x)=>x.clip), me);
        }), this.clipFavoritesRepository = clipFavoritesRepository, this.clipEntityService = clipEntityService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.clipFavoritesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof ClipFavoritesRepository === "undefined" ? Object : ClipFavoritesRepository,
        typeof ClipEntityService === "undefined" ? Object : ClipEntityService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9jbGlwcy9teS1mYXZvcml0ZXMudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHR5cGUgeyBDbGlwRmF2b3JpdGVzUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHsgQ2xpcEVudGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvZW50aXRpZXMvQ2xpcEVudGl0eVNlcnZpY2UuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0dGFnczogWydhY2NvdW50JywgJ2NsaXAnXSxcblxuXHRyZXF1aXJlQ3JlZGVudGlhbDogdHJ1ZSxcblxuXHRraW5kOiAncmVhZDpjbGlwLWZhdm9yaXRlJyxcblxuXHRyZXM6IHtcblx0XHR0eXBlOiAnYXJyYXknLFxuXHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdGl0ZW1zOiB7XG5cdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0cmVmOiAnQ2xpcCcsXG5cdFx0fSxcblx0fSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0fSxcblx0cmVxdWlyZWQ6IFtdLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkuY2xpcEZhdm9yaXRlc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBjbGlwRmF2b3JpdGVzUmVwb3NpdG9yeTogQ2xpcEZhdm9yaXRlc1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIGNsaXBFbnRpdHlTZXJ2aWNlOiBDbGlwRW50aXR5U2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdGNvbnN0IHF1ZXJ5ID0gdGhpcy5jbGlwRmF2b3JpdGVzUmVwb3NpdG9yeS5jcmVhdGVRdWVyeUJ1aWxkZXIoJ2Zhdm9yaXRlJylcblx0XHRcdFx0LmFuZFdoZXJlKCdmYXZvcml0ZS51c2VySWQgPSA6bWVJZCcsIHsgbWVJZDogbWUuaWQgfSlcblx0XHRcdFx0LmxlZnRKb2luQW5kU2VsZWN0KCdmYXZvcml0ZS5jbGlwJywgJ2NsaXAnKTtcblxuXHRcdFx0Y29uc3QgZmF2b3JpdGVzID0gYXdhaXQgcXVlcnlcblx0XHRcdFx0LmdldE1hbnkoKTtcblxuXHRcdFx0cmV0dXJuIHRoaXMuY2xpcEVudGl0eVNlcnZpY2UucGFja01hbnkoZmF2b3JpdGVzLm1hcCh4ID0+IHguY2xpcCEpLCBtZSk7XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwiRW5kcG9pbnQiLCJESSIsIkNsaXBFbnRpdHlTZXJ2aWNlIiwibWV0YSIsInRhZ3MiLCJyZXF1aXJlQ3JlZGVudGlhbCIsImtpbmQiLCJyZXMiLCJ0eXBlIiwib3B0aW9uYWwiLCJudWxsYWJsZSIsIml0ZW1zIiwicmVmIiwicGFyYW1EZWYiLCJwcm9wZXJ0aWVzIiwicmVxdWlyZWQiLCJjbGlwRmF2b3JpdGVzUmVwb3NpdG9yeSIsImNsaXBFbnRpdHlTZXJ2aWNlIiwicHMiLCJtZSIsInF1ZXJ5IiwiY3JlYXRlUXVlcnlCdWlsZGVyIiwiYW5kV2hlcmUiLCJtZUlkIiwiaWQiLCJsZWZ0Sm9pbkFuZFNlbGVjdCIsImZhdm9yaXRlcyIsImdldE1hbnkiLCJwYWNrTWFueSIsIm1hcCIsIngiLCJjbGlwIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUNwRCxTQUFTQyxRQUFRLFFBQVEseUJBQWdDO0FBRXpELFNBQVNDLEVBQUUsUUFBUSw0QkFBa0I7QUFDckMsU0FBU0MsaUJBQWlCLFFBQVEsaURBQXVDO0FBRXpFLE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsTUFBTTtRQUFDO1FBQVc7S0FBTztJQUV6QkMsbUJBQW1CO0lBRW5CQyxNQUFNO0lBRU5DLEtBQUs7UUFDSkMsTUFBTTtRQUNOQyxVQUFVO1FBQU9DLFVBQVU7UUFDM0JDLE9BQU87WUFDTkgsTUFBTTtZQUNOQyxVQUFVO1lBQU9DLFVBQVU7WUFDM0JFLEtBQUs7UUFDTjtJQUNEO0FBQ0QsRUFBVztBQUVYLE9BQU8sTUFBTUMsV0FBVztJQUN2QkwsTUFBTTtJQUNOTSxZQUFZLENBQ1o7SUFDQUMsVUFBVSxFQUFFO0FBQ2IsRUFBVztBQUdYLGVBQWUscUJBQWNmOzs7SUFDNUIsWUFDQyxBQUNRZ0IsdUJBQWdELEVBRXhELEFBQVFDLGlCQUFvQyxDQUMzQztRQUNELEtBQUssQ0FBQ2QsTUFBTVUsVUFBVSxPQUFPSyxJQUFJQztZQUNoQyxNQUFNQyxRQUFRLElBQUksQ0FBQ0osdUJBQXVCLENBQUNLLGtCQUFrQixDQUFDLFlBQzVEQyxRQUFRLENBQUMsMkJBQTJCO2dCQUFFQyxNQUFNSixHQUFHSyxFQUFFO1lBQUMsR0FDbERDLGlCQUFpQixDQUFDLGlCQUFpQjtZQUVyQyxNQUFNQyxZQUFZLE1BQU1OLE1BQ3RCTyxPQUFPO1lBRVQsT0FBTyxJQUFJLENBQUNWLGlCQUFpQixDQUFDVyxRQUFRLENBQUNGLFVBQVVHLEdBQUcsQ0FBQ0MsQ0FBQUEsSUFBS0EsRUFBRUMsSUFBSSxHQUFJWjtRQUNyRSxTQWJRSCwwQkFBQUEsOEJBRUFDLG9CQUFBQTtJQVlUO0FBQ0Q7OzsyQkFoQmFEIn0=