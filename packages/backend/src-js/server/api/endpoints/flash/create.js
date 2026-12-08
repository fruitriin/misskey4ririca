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
 */ import ms from "ms";
import { Inject, Injectable } from "@nestjs/common";
import { IdService } from "../../../../core/IdService.js";
import { Endpoint } from "../../endpoint-base.js";
import { DI } from "../../../../di-symbols.js";
import { FlashEntityService } from "../../../../core/entities/FlashEntityService.js";
export const meta = {
    tags: [
        'flash'
    ],
    requireCredential: true,
    prohibitMoved: true,
    kind: 'write:flash',
    limit: {
        duration: ms('1hour'),
        max: 10
    },
    errors: {},
    res: {
        type: 'object',
        optional: false,
        nullable: false,
        ref: 'Flash'
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        title: {
            type: 'string'
        },
        summary: {
            type: 'string'
        },
        script: {
            type: 'string'
        },
        permissions: {
            type: 'array',
            items: {
                type: 'string'
            }
        },
        visibility: {
            type: 'string',
            enum: [
                'public',
                'private'
            ],
            default: 'public'
        }
    },
    required: [
        'title',
        'summary',
        'script',
        'permissions'
    ]
};
export default class _class extends Endpoint {
    flashsRepository;
    flashEntityService;
    idService;
    constructor(flashsRepository, flashEntityService, idService){
        super(meta, paramDef, async (ps, me)=>{
            const flash = await this.flashsRepository.insertOne({
                id: this.idService.gen(),
                userId: me.id,
                updatedAt: new Date(),
                title: ps.title,
                summary: ps.summary,
                script: ps.script,
                permissions: ps.permissions,
                visibility: ps.visibility
            });
            return await this.flashEntityService.pack(flash);
        }), this.flashsRepository = flashsRepository, this.flashEntityService = flashEntityService, this.idService = idService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.flashsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof FlashsRepository === "undefined" ? Object : FlashsRepository,
        typeof FlashEntityService === "undefined" ? Object : FlashEntityService,
        typeof IdService === "undefined" ? Object : IdService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9mbGFzaC9jcmVhdGUudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCBtcyBmcm9tICdtcyc7XG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgdHlwZSB7IEZsYXNoc1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB7IElkU2VydmljZSB9IGZyb20gJ0AvY29yZS9JZFNlcnZpY2UuanMnO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgeyBGbGFzaEVudGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvZW50aXRpZXMvRmxhc2hFbnRpdHlTZXJ2aWNlLmpzJztcblxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdHRhZ3M6IFsnZmxhc2gnXSxcblxuXHRyZXF1aXJlQ3JlZGVudGlhbDogdHJ1ZSxcblxuXHRwcm9oaWJpdE1vdmVkOiB0cnVlLFxuXG5cdGtpbmQ6ICd3cml0ZTpmbGFzaCcsXG5cblx0bGltaXQ6IHtcblx0XHRkdXJhdGlvbjogbXMoJzFob3VyJyksXG5cdFx0bWF4OiAxMCxcblx0fSxcblxuXHRlcnJvcnM6IHtcblx0fSxcblxuXHRyZXM6IHtcblx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRyZWY6ICdGbGFzaCcsXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0dGl0bGU6IHsgdHlwZTogJ3N0cmluZycgfSxcblx0XHRzdW1tYXJ5OiB7IHR5cGU6ICdzdHJpbmcnIH0sXG5cdFx0c2NyaXB0OiB7IHR5cGU6ICdzdHJpbmcnIH0sXG5cdFx0cGVybWlzc2lvbnM6IHsgdHlwZTogJ2FycmF5JywgaXRlbXM6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdH0gfSxcblx0XHR2aXNpYmlsaXR5OiB7IHR5cGU6ICdzdHJpbmcnLCBlbnVtOiBbJ3B1YmxpYycsICdwcml2YXRlJ10sIGRlZmF1bHQ6ICdwdWJsaWMnIH0sXG5cdH0sXG5cdHJlcXVpcmVkOiBbJ3RpdGxlJywgJ3N1bW1hcnknLCAnc2NyaXB0JywgJ3Blcm1pc3Npb25zJ10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5mbGFzaHNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgZmxhc2hzUmVwb3NpdG9yeTogRmxhc2hzUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgZmxhc2hFbnRpdHlTZXJ2aWNlOiBGbGFzaEVudGl0eVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBpZFNlcnZpY2U6IElkU2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdGNvbnN0IGZsYXNoID0gYXdhaXQgdGhpcy5mbGFzaHNSZXBvc2l0b3J5Lmluc2VydE9uZSh7XG5cdFx0XHRcdGlkOiB0aGlzLmlkU2VydmljZS5nZW4oKSxcblx0XHRcdFx0dXNlcklkOiBtZS5pZCxcblx0XHRcdFx0dXBkYXRlZEF0OiBuZXcgRGF0ZSgpLFxuXHRcdFx0XHR0aXRsZTogcHMudGl0bGUsXG5cdFx0XHRcdHN1bW1hcnk6IHBzLnN1bW1hcnksXG5cdFx0XHRcdHNjcmlwdDogcHMuc2NyaXB0LFxuXHRcdFx0XHRwZXJtaXNzaW9uczogcHMucGVybWlzc2lvbnMsXG5cdFx0XHRcdHZpc2liaWxpdHk6IHBzLnZpc2liaWxpdHksXG5cdFx0XHR9KTtcblxuXHRcdFx0cmV0dXJuIGF3YWl0IHRoaXMuZmxhc2hFbnRpdHlTZXJ2aWNlLnBhY2soZmxhc2gpO1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsibXMiLCJJbmplY3QiLCJJbmplY3RhYmxlIiwiSWRTZXJ2aWNlIiwiRW5kcG9pbnQiLCJESSIsIkZsYXNoRW50aXR5U2VydmljZSIsIm1ldGEiLCJ0YWdzIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJwcm9oaWJpdE1vdmVkIiwia2luZCIsImxpbWl0IiwiZHVyYXRpb24iLCJtYXgiLCJlcnJvcnMiLCJyZXMiLCJ0eXBlIiwib3B0aW9uYWwiLCJudWxsYWJsZSIsInJlZiIsInBhcmFtRGVmIiwicHJvcGVydGllcyIsInRpdGxlIiwic3VtbWFyeSIsInNjcmlwdCIsInBlcm1pc3Npb25zIiwiaXRlbXMiLCJ2aXNpYmlsaXR5IiwiZW51bSIsImRlZmF1bHQiLCJyZXF1aXJlZCIsImZsYXNoc1JlcG9zaXRvcnkiLCJmbGFzaEVudGl0eVNlcnZpY2UiLCJpZFNlcnZpY2UiLCJwcyIsIm1lIiwiZmxhc2giLCJpbnNlcnRPbmUiLCJpZCIsImdlbiIsInVzZXJJZCIsInVwZGF0ZWRBdCIsIkRhdGUiLCJwYWNrIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELE9BQU9BLFFBQVEsS0FBSztBQUNwQixTQUFTQyxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFFcEQsU0FBU0MsU0FBUyxRQUFRLGdDQUFzQjtBQUNoRCxTQUFTQyxRQUFRLFFBQVEseUJBQWdDO0FBQ3pELFNBQVNDLEVBQUUsUUFBUSw0QkFBa0I7QUFDckMsU0FBU0Msa0JBQWtCLFFBQVEsa0RBQXdDO0FBRTNFLE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsTUFBTTtRQUFDO0tBQVE7SUFFZkMsbUJBQW1CO0lBRW5CQyxlQUFlO0lBRWZDLE1BQU07SUFFTkMsT0FBTztRQUNOQyxVQUFVYixHQUFHO1FBQ2JjLEtBQUs7SUFDTjtJQUVBQyxRQUFRLENBQ1I7SUFFQUMsS0FBSztRQUNKQyxNQUFNO1FBQ05DLFVBQVU7UUFBT0MsVUFBVTtRQUMzQkMsS0FBSztJQUNOO0FBQ0QsRUFBVztBQUVYLE9BQU8sTUFBTUMsV0FBVztJQUN2QkosTUFBTTtJQUNOSyxZQUFZO1FBQ1hDLE9BQU87WUFBRU4sTUFBTTtRQUFTO1FBQ3hCTyxTQUFTO1lBQUVQLE1BQU07UUFBUztRQUMxQlEsUUFBUTtZQUFFUixNQUFNO1FBQVM7UUFDekJTLGFBQWE7WUFBRVQsTUFBTTtZQUFTVSxPQUFPO2dCQUNwQ1YsTUFBTTtZQUNQO1FBQUU7UUFDRlcsWUFBWTtZQUFFWCxNQUFNO1lBQVVZLE1BQU07Z0JBQUM7Z0JBQVU7YUFBVTtZQUFFQyxTQUFTO1FBQVM7SUFDOUU7SUFDQUMsVUFBVTtRQUFDO1FBQVM7UUFBVztRQUFVO0tBQWM7QUFDeEQsRUFBVztBQUdYLGVBQWUscUJBQWMzQjs7OztJQUM1QixZQUNDLEFBQ1E0QixnQkFBa0MsRUFFMUMsQUFBUUMsa0JBQXNDLEVBQzlDLEFBQVFDLFNBQW9CLENBQzNCO1FBQ0QsS0FBSyxDQUFDM0IsTUFBTWMsVUFBVSxPQUFPYyxJQUFJQztZQUNoQyxNQUFNQyxRQUFRLE1BQU0sSUFBSSxDQUFDTCxnQkFBZ0IsQ0FBQ00sU0FBUyxDQUFDO2dCQUNuREMsSUFBSSxJQUFJLENBQUNMLFNBQVMsQ0FBQ00sR0FBRztnQkFDdEJDLFFBQVFMLEdBQUdHLEVBQUU7Z0JBQ2JHLFdBQVcsSUFBSUM7Z0JBQ2ZwQixPQUFPWSxHQUFHWixLQUFLO2dCQUNmQyxTQUFTVyxHQUFHWCxPQUFPO2dCQUNuQkMsUUFBUVUsR0FBR1YsTUFBTTtnQkFDakJDLGFBQWFTLEdBQUdULFdBQVc7Z0JBQzNCRSxZQUFZTyxHQUFHUCxVQUFVO1lBQzFCO1lBRUEsT0FBTyxNQUFNLElBQUksQ0FBQ0ssa0JBQWtCLENBQUNXLElBQUksQ0FBQ1A7UUFDM0MsU0FsQlFMLG1CQUFBQSx1QkFFQUMscUJBQUFBLHlCQUNBQyxZQUFBQTtJQWdCVDtBQUNEOzs7MkJBckJhRiJ9