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
import { UserEntityService } from "../../../../core/entities/UserEntityService.js";
import { UserSearchService } from "../../../../core/UserSearchService.js";
export const meta = {
    tags: [
        'users'
    ],
    requireCredential: false,
    requiredRolePolicy: 'canSearchUsers',
    description: 'Search for users.',
    res: {
        type: 'array',
        optional: false,
        nullable: false,
        items: {
            type: 'object',
            optional: false,
            nullable: false,
            ref: 'User'
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        query: {
            type: 'string'
        },
        offset: {
            type: 'integer',
            default: 0
        },
        limit: {
            type: 'integer',
            minimum: 1,
            maximum: 100,
            default: 10
        },
        origin: {
            type: 'string',
            enum: [
                'local',
                'remote',
                'combined'
            ],
            default: 'combined'
        },
        detail: {
            type: 'boolean',
            default: true
        }
    },
    required: [
        'query'
    ]
};
export default class _class extends Endpoint {
    userEntityService;
    userSearchService;
    constructor(userEntityService, userSearchService){
        super(meta, paramDef, async (ps, me)=>{
            const users = await this.userSearchService.search(ps.query.trim(), me?.id ?? null, {
                offset: ps.offset,
                limit: ps.limit,
                origin: ps.origin
            });
            return await this.userEntityService.packMany(users, me, {
                schema: ps.detail ? 'UserDetailed' : 'UserLite'
            });
        }), this.userEntityService = userEntityService, this.userSearchService = userSearchService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof UserEntityService === "undefined" ? Object : UserEntityService,
        typeof UserSearchService === "undefined" ? Object : UserSearchService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy91c2Vycy9zZWFyY2gudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHsgVXNlckVudGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvZW50aXRpZXMvVXNlckVudGl0eVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHsgVXNlclNlYXJjaFNlcnZpY2UgfSBmcm9tICdAL2NvcmUvVXNlclNlYXJjaFNlcnZpY2UuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0dGFnczogWyd1c2VycyddLFxuXG5cdHJlcXVpcmVDcmVkZW50aWFsOiBmYWxzZSxcblx0cmVxdWlyZWRSb2xlUG9saWN5OiAnY2FuU2VhcmNoVXNlcnMnLFxuXG5cdGRlc2NyaXB0aW9uOiAnU2VhcmNoIGZvciB1c2Vycy4nLFxuXG5cdHJlczoge1xuXHRcdHR5cGU6ICdhcnJheScsXG5cdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0aXRlbXM6IHtcblx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRyZWY6ICdVc2VyJyxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdHF1ZXJ5OiB7IHR5cGU6ICdzdHJpbmcnIH0sXG5cdFx0b2Zmc2V0OiB7IHR5cGU6ICdpbnRlZ2VyJywgZGVmYXVsdDogMCB9LFxuXHRcdGxpbWl0OiB7IHR5cGU6ICdpbnRlZ2VyJywgbWluaW11bTogMSwgbWF4aW11bTogMTAwLCBkZWZhdWx0OiAxMCB9LFxuXHRcdG9yaWdpbjogeyB0eXBlOiAnc3RyaW5nJywgZW51bTogWydsb2NhbCcsICdyZW1vdGUnLCAnY29tYmluZWQnXSwgZGVmYXVsdDogJ2NvbWJpbmVkJyB9LFxuXHRcdGRldGFpbDogeyB0eXBlOiAnYm9vbGVhbicsIGRlZmF1bHQ6IHRydWUgfSxcblx0fSxcblx0cmVxdWlyZWQ6IFsncXVlcnknXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRwcml2YXRlIHVzZXJFbnRpdHlTZXJ2aWNlOiBVc2VyRW50aXR5U2VydmljZSxcblx0XHRwcml2YXRlIHVzZXJTZWFyY2hTZXJ2aWNlOiBVc2VyU2VhcmNoU2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdGNvbnN0IHVzZXJzID0gYXdhaXQgdGhpcy51c2VyU2VhcmNoU2VydmljZS5zZWFyY2gocHMucXVlcnkudHJpbSgpLCBtZT8uaWQgPz8gbnVsbCwge1xuXHRcdFx0XHRvZmZzZXQ6IHBzLm9mZnNldCxcblx0XHRcdFx0bGltaXQ6IHBzLmxpbWl0LFxuXHRcdFx0XHRvcmlnaW46IHBzLm9yaWdpbixcblx0XHRcdH0pO1xuXG5cdFx0XHRyZXR1cm4gYXdhaXQgdGhpcy51c2VyRW50aXR5U2VydmljZS5wYWNrTWFueSh1c2VycywgbWUsIHsgc2NoZW1hOiBwcy5kZXRhaWwgPyAnVXNlckRldGFpbGVkJyA6ICdVc2VyTGl0ZScgfSk7XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3RhYmxlIiwiRW5kcG9pbnQiLCJVc2VyRW50aXR5U2VydmljZSIsIlVzZXJTZWFyY2hTZXJ2aWNlIiwibWV0YSIsInRhZ3MiLCJyZXF1aXJlQ3JlZGVudGlhbCIsInJlcXVpcmVkUm9sZVBvbGljeSIsImRlc2NyaXB0aW9uIiwicmVzIiwidHlwZSIsIm9wdGlvbmFsIiwibnVsbGFibGUiLCJpdGVtcyIsInJlZiIsInBhcmFtRGVmIiwicHJvcGVydGllcyIsInF1ZXJ5Iiwib2Zmc2V0IiwiZGVmYXVsdCIsImxpbWl0IiwibWluaW11bSIsIm1heGltdW0iLCJvcmlnaW4iLCJlbnVtIiwiZGV0YWlsIiwicmVxdWlyZWQiLCJ1c2VyRW50aXR5U2VydmljZSIsInVzZXJTZWFyY2hTZXJ2aWNlIiwicHMiLCJtZSIsInVzZXJzIiwic2VhcmNoIiwidHJpbSIsImlkIiwicGFja01hbnkiLCJzY2hlbWEiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQWlCQSxVQUFVLFFBQVEsaUJBQWlCO0FBQ3BELFNBQVNDLFFBQVEsUUFBUSx5QkFBZ0M7QUFDekQsU0FBU0MsaUJBQWlCLFFBQVEsaURBQXVDO0FBRXpFLFNBQVNDLGlCQUFpQixRQUFRLHdDQUE4QjtBQUVoRSxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLE1BQU07UUFBQztLQUFRO0lBRWZDLG1CQUFtQjtJQUNuQkMsb0JBQW9CO0lBRXBCQyxhQUFhO0lBRWJDLEtBQUs7UUFDSkMsTUFBTTtRQUNOQyxVQUFVO1FBQU9DLFVBQVU7UUFDM0JDLE9BQU87WUFDTkgsTUFBTTtZQUNOQyxVQUFVO1lBQU9DLFVBQVU7WUFDM0JFLEtBQUs7UUFDTjtJQUNEO0FBQ0QsRUFBVztBQUVYLE9BQU8sTUFBTUMsV0FBVztJQUN2QkwsTUFBTTtJQUNOTSxZQUFZO1FBQ1hDLE9BQU87WUFBRVAsTUFBTTtRQUFTO1FBQ3hCUSxRQUFRO1lBQUVSLE1BQU07WUFBV1MsU0FBUztRQUFFO1FBQ3RDQyxPQUFPO1lBQUVWLE1BQU07WUFBV1csU0FBUztZQUFHQyxTQUFTO1lBQUtILFNBQVM7UUFBRztRQUNoRUksUUFBUTtZQUFFYixNQUFNO1lBQVVjLE1BQU07Z0JBQUM7Z0JBQVM7Z0JBQVU7YUFBVztZQUFFTCxTQUFTO1FBQVc7UUFDckZNLFFBQVE7WUFBRWYsTUFBTTtZQUFXUyxTQUFTO1FBQUs7SUFDMUM7SUFDQU8sVUFBVTtRQUFDO0tBQVE7QUFDcEIsRUFBVztBQUdYLGVBQWUscUJBQWN6Qjs7O0lBQzVCLFlBQ0MsQUFBUTBCLGlCQUFvQyxFQUM1QyxBQUFRQyxpQkFBb0MsQ0FDM0M7UUFDRCxLQUFLLENBQUN4QixNQUFNVyxVQUFVLE9BQU9jLElBQUlDO1lBQ2hDLE1BQU1DLFFBQVEsTUFBTSxJQUFJLENBQUNILGlCQUFpQixDQUFDSSxNQUFNLENBQUNILEdBQUdaLEtBQUssQ0FBQ2dCLElBQUksSUFBSUgsSUFBSUksTUFBTSxNQUFNO2dCQUNsRmhCLFFBQVFXLEdBQUdYLE1BQU07Z0JBQ2pCRSxPQUFPUyxHQUFHVCxLQUFLO2dCQUNmRyxRQUFRTSxHQUFHTixNQUFNO1lBQ2xCO1lBRUEsT0FBTyxNQUFNLElBQUksQ0FBQ0ksaUJBQWlCLENBQUNRLFFBQVEsQ0FBQ0osT0FBT0QsSUFBSTtnQkFBRU0sUUFBUVAsR0FBR0osTUFBTSxHQUFHLGlCQUFpQjtZQUFXO1FBQzNHLFNBWFFFLG9CQUFBQSx3QkFDQUMsb0JBQUFBO0lBV1Q7QUFDRCJ9