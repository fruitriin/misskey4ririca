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
import { GlobalEventService } from "../../../../core/GlobalEventService.js";
import { DI } from "../../../../di-symbols.js";
import { ApiError } from "../../error.js";
export const meta = {
    tags: [
        'antennas'
    ],
    requireCredential: true,
    kind: 'write:account',
    errors: {
        noSuchAntenna: {
            message: 'No such antenna.',
            code: 'NO_SUCH_ANTENNA',
            id: 'b34dcf9d-348f-44bb-99d0-6c9314cfe2df'
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        antennaId: {
            type: 'string',
            format: 'misskey:id'
        }
    },
    required: [
        'antennaId'
    ]
};
export default class _class extends Endpoint {
    antennasRepository;
    globalEventService;
    constructor(antennasRepository, globalEventService){
        super(meta, paramDef, async (ps, me)=>{
            const antenna = await this.antennasRepository.findOneBy({
                id: ps.antennaId,
                userId: me.id
            });
            if (antenna == null) {
                throw new ApiError(meta.errors.noSuchAntenna);
            }
            await this.antennasRepository.delete(antenna.id);
            this.globalEventService.publishInternalEvent('antennaDeleted', antenna);
        }), this.antennasRepository = antennasRepository, this.globalEventService = globalEventService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.antennasRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof AntennasRepository === "undefined" ? Object : AntennasRepository,
        typeof GlobalEventService === "undefined" ? Object : GlobalEventService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9hbnRlbm5hcy9kZWxldGUudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHR5cGUgeyBBbnRlbm5hc1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB7IEdsb2JhbEV2ZW50U2VydmljZSB9IGZyb20gJ0AvY29yZS9HbG9iYWxFdmVudFNlcnZpY2UuanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHsgQXBpRXJyb3IgfSBmcm9tICcuLi8uLi9lcnJvci5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ2FudGVubmFzJ10sXG5cblx0cmVxdWlyZUNyZWRlbnRpYWw6IHRydWUsXG5cblx0a2luZDogJ3dyaXRlOmFjY291bnQnLFxuXG5cdGVycm9yczoge1xuXHRcdG5vU3VjaEFudGVubmE6IHtcblx0XHRcdG1lc3NhZ2U6ICdObyBzdWNoIGFudGVubmEuJyxcblx0XHRcdGNvZGU6ICdOT19TVUNIX0FOVEVOTkEnLFxuXHRcdFx0aWQ6ICdiMzRkY2Y5ZC0zNDhmLTQ0YmItOTlkMC02YzkzMTRjZmUyZGYnLFxuXHRcdH0sXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0YW50ZW5uYUlkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJyB9LFxuXHR9LFxuXHRyZXF1aXJlZDogWydhbnRlbm5hSWQnXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLmFudGVubmFzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIGFudGVubmFzUmVwb3NpdG9yeTogQW50ZW5uYXNSZXBvc2l0b3J5LFxuXG5cdFx0cHJpdmF0ZSBnbG9iYWxFdmVudFNlcnZpY2U6IEdsb2JhbEV2ZW50U2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdGNvbnN0IGFudGVubmEgPSBhd2FpdCB0aGlzLmFudGVubmFzUmVwb3NpdG9yeS5maW5kT25lQnkoe1xuXHRcdFx0XHRpZDogcHMuYW50ZW5uYUlkLFxuXHRcdFx0XHR1c2VySWQ6IG1lLmlkLFxuXHRcdFx0fSk7XG5cblx0XHRcdGlmIChhbnRlbm5hID09IG51bGwpIHtcblx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLm5vU3VjaEFudGVubmEpO1xuXHRcdFx0fVxuXG5cdFx0XHRhd2FpdCB0aGlzLmFudGVubmFzUmVwb3NpdG9yeS5kZWxldGUoYW50ZW5uYS5pZCk7XG5cblx0XHRcdHRoaXMuZ2xvYmFsRXZlbnRTZXJ2aWNlLnB1Ymxpc2hJbnRlcm5hbEV2ZW50KCdhbnRlbm5hRGVsZXRlZCcsIGFudGVubmEpO1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIkVuZHBvaW50IiwiR2xvYmFsRXZlbnRTZXJ2aWNlIiwiREkiLCJBcGlFcnJvciIsIm1ldGEiLCJ0YWdzIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJraW5kIiwiZXJyb3JzIiwibm9TdWNoQW50ZW5uYSIsIm1lc3NhZ2UiLCJjb2RlIiwiaWQiLCJwYXJhbURlZiIsInR5cGUiLCJwcm9wZXJ0aWVzIiwiYW50ZW5uYUlkIiwiZm9ybWF0IiwicmVxdWlyZWQiLCJhbnRlbm5hc1JlcG9zaXRvcnkiLCJnbG9iYWxFdmVudFNlcnZpY2UiLCJwcyIsIm1lIiwiYW50ZW5uYSIsImZpbmRPbmVCeSIsInVzZXJJZCIsImRlbGV0ZSIsInB1Ymxpc2hJbnRlcm5hbEV2ZW50Il0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUNwRCxTQUFTQyxRQUFRLFFBQVEseUJBQWdDO0FBRXpELFNBQVNDLGtCQUFrQixRQUFRLHlDQUErQjtBQUNsRSxTQUFTQyxFQUFFLFFBQVEsNEJBQWtCO0FBQ3JDLFNBQVNDLFFBQVEsUUFBUSxpQkFBaUI7QUFFMUMsT0FBTyxNQUFNQyxPQUFPO0lBQ25CQyxNQUFNO1FBQUM7S0FBVztJQUVsQkMsbUJBQW1CO0lBRW5CQyxNQUFNO0lBRU5DLFFBQVE7UUFDUEMsZUFBZTtZQUNkQyxTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtRQUNMO0lBQ0Q7QUFDRCxFQUFXO0FBRVgsT0FBTyxNQUFNQyxXQUFXO0lBQ3ZCQyxNQUFNO0lBQ05DLFlBQVk7UUFDWEMsV0FBVztZQUFFRixNQUFNO1lBQVVHLFFBQVE7UUFBYTtJQUNuRDtJQUNBQyxVQUFVO1FBQUM7S0FBWTtBQUN4QixFQUFXO0FBR1gsZUFBZSxxQkFBY2xCOzs7SUFDNUIsWUFDQyxBQUNRbUIsa0JBQXNDLEVBRTlDLEFBQVFDLGtCQUFzQyxDQUM3QztRQUNELEtBQUssQ0FBQ2hCLE1BQU1TLFVBQVUsT0FBT1EsSUFBSUM7WUFDaEMsTUFBTUMsVUFBVSxNQUFNLElBQUksQ0FBQ0osa0JBQWtCLENBQUNLLFNBQVMsQ0FBQztnQkFDdkRaLElBQUlTLEdBQUdMLFNBQVM7Z0JBQ2hCUyxRQUFRSCxHQUFHVixFQUFFO1lBQ2Q7WUFFQSxJQUFJVyxXQUFXLE1BQU07Z0JBQ3BCLE1BQU0sSUFBSXBCLFNBQVNDLEtBQUtJLE1BQU0sQ0FBQ0MsYUFBYTtZQUM3QztZQUVBLE1BQU0sSUFBSSxDQUFDVSxrQkFBa0IsQ0FBQ08sTUFBTSxDQUFDSCxRQUFRWCxFQUFFO1lBRS9DLElBQUksQ0FBQ1Esa0JBQWtCLENBQUNPLG9CQUFvQixDQUFDLGtCQUFrQko7UUFDaEUsU0FqQlFKLHFCQUFBQSx5QkFFQUMscUJBQUFBO0lBZ0JUO0FBQ0Q7OzsyQkFwQmFEIn0=