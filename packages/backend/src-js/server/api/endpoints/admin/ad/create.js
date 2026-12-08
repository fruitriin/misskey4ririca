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
import { IdService } from "../../../../../core/IdService.js";
import { DI } from "../../../../../di-symbols.js";
import { ModerationLogService } from "../../../../../core/ModerationLogService.js";
export const meta = {
    tags: [
        'admin'
    ],
    requireCredential: true,
    requireModerator: true,
    kind: 'write:admin:ad',
    res: {
        type: 'object',
        optional: false,
        nullable: false,
        ref: 'Ad'
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        url: {
            type: 'string',
            minLength: 1
        },
        memo: {
            type: 'string'
        },
        place: {
            type: 'string'
        },
        priority: {
            type: 'string'
        },
        ratio: {
            type: 'integer'
        },
        expiresAt: {
            type: 'integer'
        },
        startsAt: {
            type: 'integer'
        },
        imageUrl: {
            type: 'string',
            minLength: 1
        },
        dayOfWeek: {
            type: 'integer'
        },
        isSensitive: {
            type: 'boolean'
        }
    },
    required: [
        'url',
        'memo',
        'place',
        'priority',
        'ratio',
        'expiresAt',
        'startsAt',
        'imageUrl',
        'dayOfWeek'
    ]
};
export default class _class extends Endpoint {
    adsRepository;
    idService;
    moderationLogService;
    constructor(adsRepository, idService, moderationLogService){
        super(meta, paramDef, async (ps, me)=>{
            const ad = await this.adsRepository.insertOne({
                id: this.idService.gen(),
                expiresAt: new Date(ps.expiresAt),
                startsAt: new Date(ps.startsAt),
                dayOfWeek: ps.dayOfWeek,
                isSensitive: ps.isSensitive,
                url: ps.url,
                imageUrl: ps.imageUrl,
                priority: ps.priority,
                ratio: ps.ratio,
                place: ps.place,
                memo: ps.memo
            });
            this.moderationLogService.log(me, 'createAd', {
                adId: ad.id,
                ad: ad
            });
            return {
                id: ad.id,
                expiresAt: ad.expiresAt.toISOString(),
                startsAt: ad.startsAt.toISOString(),
                dayOfWeek: ad.dayOfWeek,
                isSensitive: ad.isSensitive,
                url: ad.url,
                imageUrl: ad.imageUrl,
                priority: ad.priority,
                ratio: ad.ratio,
                place: ad.place,
                memo: ad.memo
            };
        }), this.adsRepository = adsRepository, this.idService = idService, this.moderationLogService = moderationLogService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.adsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof AdsRepository === "undefined" ? Object : AdsRepository,
        typeof IdService === "undefined" ? Object : IdService,
        typeof ModerationLogService === "undefined" ? Object : ModerationLogService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9hZG1pbi9hZC9jcmVhdGUudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHR5cGUgeyBBZHNSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgeyBJZFNlcnZpY2UgfSBmcm9tICdAL2NvcmUvSWRTZXJ2aWNlLmpzJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcbmltcG9ydCB7IE1vZGVyYXRpb25Mb2dTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL01vZGVyYXRpb25Mb2dTZXJ2aWNlLmpzJztcblxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdHRhZ3M6IFsnYWRtaW4nXSxcblxuXHRyZXF1aXJlQ3JlZGVudGlhbDogdHJ1ZSxcblx0cmVxdWlyZU1vZGVyYXRvcjogdHJ1ZSxcblx0a2luZDogJ3dyaXRlOmFkbWluOmFkJyxcblx0cmVzOiB7XG5cdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0b3B0aW9uYWw6IGZhbHNlLFxuXHRcdG51bGxhYmxlOiBmYWxzZSxcblx0XHRyZWY6ICdBZCcsXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0dXJsOiB7IHR5cGU6ICdzdHJpbmcnLCBtaW5MZW5ndGg6IDEgfSxcblx0XHRtZW1vOiB7IHR5cGU6ICdzdHJpbmcnIH0sXG5cdFx0cGxhY2U6IHsgdHlwZTogJ3N0cmluZycgfSxcblx0XHRwcmlvcml0eTogeyB0eXBlOiAnc3RyaW5nJyB9LFxuXHRcdHJhdGlvOiB7IHR5cGU6ICdpbnRlZ2VyJyB9LFxuXHRcdGV4cGlyZXNBdDogeyB0eXBlOiAnaW50ZWdlcicgfSxcblx0XHRzdGFydHNBdDogeyB0eXBlOiAnaW50ZWdlcicgfSxcblx0XHRpbWFnZVVybDogeyB0eXBlOiAnc3RyaW5nJywgbWluTGVuZ3RoOiAxIH0sXG5cdFx0ZGF5T2ZXZWVrOiB7IHR5cGU6ICdpbnRlZ2VyJyB9LFxuXHRcdGlzU2Vuc2l0aXZlOiB7IHR5cGU6ICdib29sZWFuJyB9LFxuXHR9LFxuXHRyZXF1aXJlZDogWyd1cmwnLCAnbWVtbycsICdwbGFjZScsICdwcmlvcml0eScsICdyYXRpbycsICdleHBpcmVzQXQnLCAnc3RhcnRzQXQnLCAnaW1hZ2VVcmwnLCAnZGF5T2ZXZWVrJ10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5hZHNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgYWRzUmVwb3NpdG9yeTogQWRzUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgaWRTZXJ2aWNlOiBJZFNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBtb2RlcmF0aW9uTG9nU2VydmljZTogTW9kZXJhdGlvbkxvZ1NlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHRjb25zdCBhZCA9IGF3YWl0IHRoaXMuYWRzUmVwb3NpdG9yeS5pbnNlcnRPbmUoe1xuXHRcdFx0XHRpZDogdGhpcy5pZFNlcnZpY2UuZ2VuKCksXG5cdFx0XHRcdGV4cGlyZXNBdDogbmV3IERhdGUocHMuZXhwaXJlc0F0KSxcblx0XHRcdFx0c3RhcnRzQXQ6IG5ldyBEYXRlKHBzLnN0YXJ0c0F0KSxcblx0XHRcdFx0ZGF5T2ZXZWVrOiBwcy5kYXlPZldlZWssXG5cdFx0XHRcdGlzU2Vuc2l0aXZlOiBwcy5pc1NlbnNpdGl2ZSxcblx0XHRcdFx0dXJsOiBwcy51cmwsXG5cdFx0XHRcdGltYWdlVXJsOiBwcy5pbWFnZVVybCxcblx0XHRcdFx0cHJpb3JpdHk6IHBzLnByaW9yaXR5LFxuXHRcdFx0XHRyYXRpbzogcHMucmF0aW8sXG5cdFx0XHRcdHBsYWNlOiBwcy5wbGFjZSxcblx0XHRcdFx0bWVtbzogcHMubWVtbyxcblx0XHRcdH0pO1xuXG5cdFx0XHR0aGlzLm1vZGVyYXRpb25Mb2dTZXJ2aWNlLmxvZyhtZSwgJ2NyZWF0ZUFkJywge1xuXHRcdFx0XHRhZElkOiBhZC5pZCxcblx0XHRcdFx0YWQ6IGFkLFxuXHRcdFx0fSk7XG5cblx0XHRcdHJldHVybiB7XG5cdFx0XHRcdGlkOiBhZC5pZCxcblx0XHRcdFx0ZXhwaXJlc0F0OiBhZC5leHBpcmVzQXQudG9JU09TdHJpbmcoKSxcblx0XHRcdFx0c3RhcnRzQXQ6IGFkLnN0YXJ0c0F0LnRvSVNPU3RyaW5nKCksXG5cdFx0XHRcdGRheU9mV2VlazogYWQuZGF5T2ZXZWVrLFxuXHRcdFx0XHRpc1NlbnNpdGl2ZTogYWQuaXNTZW5zaXRpdmUsXG5cdFx0XHRcdHVybDogYWQudXJsLFxuXHRcdFx0XHRpbWFnZVVybDogYWQuaW1hZ2VVcmwsXG5cdFx0XHRcdHByaW9yaXR5OiBhZC5wcmlvcml0eSxcblx0XHRcdFx0cmF0aW86IGFkLnJhdGlvLFxuXHRcdFx0XHRwbGFjZTogYWQucGxhY2UsXG5cdFx0XHRcdG1lbW86IGFkLm1lbW8sXG5cdFx0XHR9O1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIkVuZHBvaW50IiwiSWRTZXJ2aWNlIiwiREkiLCJNb2RlcmF0aW9uTG9nU2VydmljZSIsIm1ldGEiLCJ0YWdzIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJyZXF1aXJlTW9kZXJhdG9yIiwia2luZCIsInJlcyIsInR5cGUiLCJvcHRpb25hbCIsIm51bGxhYmxlIiwicmVmIiwicGFyYW1EZWYiLCJwcm9wZXJ0aWVzIiwidXJsIiwibWluTGVuZ3RoIiwibWVtbyIsInBsYWNlIiwicHJpb3JpdHkiLCJyYXRpbyIsImV4cGlyZXNBdCIsInN0YXJ0c0F0IiwiaW1hZ2VVcmwiLCJkYXlPZldlZWsiLCJpc1NlbnNpdGl2ZSIsInJlcXVpcmVkIiwiYWRzUmVwb3NpdG9yeSIsImlkU2VydmljZSIsIm1vZGVyYXRpb25Mb2dTZXJ2aWNlIiwicHMiLCJtZSIsImFkIiwiaW5zZXJ0T25lIiwiaWQiLCJnZW4iLCJEYXRlIiwibG9nIiwiYWRJZCIsInRvSVNPU3RyaW5nIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUNwRCxTQUFTQyxRQUFRLFFBQVEsNEJBQWdDO0FBRXpELFNBQVNDLFNBQVMsUUFBUSxtQ0FBc0I7QUFDaEQsU0FBU0MsRUFBRSxRQUFRLCtCQUFrQjtBQUNyQyxTQUFTQyxvQkFBb0IsUUFBUSw4Q0FBaUM7QUFFdEUsT0FBTyxNQUFNQyxPQUFPO0lBQ25CQyxNQUFNO1FBQUM7S0FBUTtJQUVmQyxtQkFBbUI7SUFDbkJDLGtCQUFrQjtJQUNsQkMsTUFBTTtJQUNOQyxLQUFLO1FBQ0pDLE1BQU07UUFDTkMsVUFBVTtRQUNWQyxVQUFVO1FBQ1ZDLEtBQUs7SUFDTjtBQUNELEVBQVc7QUFFWCxPQUFPLE1BQU1DLFdBQVc7SUFDdkJKLE1BQU07SUFDTkssWUFBWTtRQUNYQyxLQUFLO1lBQUVOLE1BQU07WUFBVU8sV0FBVztRQUFFO1FBQ3BDQyxNQUFNO1lBQUVSLE1BQU07UUFBUztRQUN2QlMsT0FBTztZQUFFVCxNQUFNO1FBQVM7UUFDeEJVLFVBQVU7WUFBRVYsTUFBTTtRQUFTO1FBQzNCVyxPQUFPO1lBQUVYLE1BQU07UUFBVTtRQUN6QlksV0FBVztZQUFFWixNQUFNO1FBQVU7UUFDN0JhLFVBQVU7WUFBRWIsTUFBTTtRQUFVO1FBQzVCYyxVQUFVO1lBQUVkLE1BQU07WUFBVU8sV0FBVztRQUFFO1FBQ3pDUSxXQUFXO1lBQUVmLE1BQU07UUFBVTtRQUM3QmdCLGFBQWE7WUFBRWhCLE1BQU07UUFBVTtJQUNoQztJQUNBaUIsVUFBVTtRQUFDO1FBQU87UUFBUTtRQUFTO1FBQVk7UUFBUztRQUFhO1FBQVk7UUFBWTtLQUFZO0FBQzFHLEVBQVc7QUFHWCxlQUFlLHFCQUFjM0I7Ozs7SUFDNUIsWUFDQyxBQUNRNEIsYUFBNEIsRUFFcEMsQUFBUUMsU0FBb0IsRUFDNUIsQUFBUUMsb0JBQTBDLENBQ2pEO1FBQ0QsS0FBSyxDQUFDMUIsTUFBTVUsVUFBVSxPQUFPaUIsSUFBSUM7WUFDaEMsTUFBTUMsS0FBSyxNQUFNLElBQUksQ0FBQ0wsYUFBYSxDQUFDTSxTQUFTLENBQUM7Z0JBQzdDQyxJQUFJLElBQUksQ0FBQ04sU0FBUyxDQUFDTyxHQUFHO2dCQUN0QmQsV0FBVyxJQUFJZSxLQUFLTixHQUFHVCxTQUFTO2dCQUNoQ0MsVUFBVSxJQUFJYyxLQUFLTixHQUFHUixRQUFRO2dCQUM5QkUsV0FBV00sR0FBR04sU0FBUztnQkFDdkJDLGFBQWFLLEdBQUdMLFdBQVc7Z0JBQzNCVixLQUFLZSxHQUFHZixHQUFHO2dCQUNYUSxVQUFVTyxHQUFHUCxRQUFRO2dCQUNyQkosVUFBVVcsR0FBR1gsUUFBUTtnQkFDckJDLE9BQU9VLEdBQUdWLEtBQUs7Z0JBQ2ZGLE9BQU9ZLEdBQUdaLEtBQUs7Z0JBQ2ZELE1BQU1hLEdBQUdiLElBQUk7WUFDZDtZQUVBLElBQUksQ0FBQ1ksb0JBQW9CLENBQUNRLEdBQUcsQ0FBQ04sSUFBSSxZQUFZO2dCQUM3Q08sTUFBTU4sR0FBR0UsRUFBRTtnQkFDWEYsSUFBSUE7WUFDTDtZQUVBLE9BQU87Z0JBQ05FLElBQUlGLEdBQUdFLEVBQUU7Z0JBQ1RiLFdBQVdXLEdBQUdYLFNBQVMsQ0FBQ2tCLFdBQVc7Z0JBQ25DakIsVUFBVVUsR0FBR1YsUUFBUSxDQUFDaUIsV0FBVztnQkFDakNmLFdBQVdRLEdBQUdSLFNBQVM7Z0JBQ3ZCQyxhQUFhTyxHQUFHUCxXQUFXO2dCQUMzQlYsS0FBS2lCLEdBQUdqQixHQUFHO2dCQUNYUSxVQUFVUyxHQUFHVCxRQUFRO2dCQUNyQkosVUFBVWEsR0FBR2IsUUFBUTtnQkFDckJDLE9BQU9ZLEdBQUdaLEtBQUs7Z0JBQ2ZGLE9BQU9jLEdBQUdkLEtBQUs7Z0JBQ2ZELE1BQU1lLEdBQUdmLElBQUk7WUFDZDtRQUNELFNBdENRVSxnQkFBQUEsb0JBRUFDLFlBQUFBLGdCQUNBQyx1QkFBQUE7SUFvQ1Q7QUFDRDs7OzJCQXpDYUYifQ==