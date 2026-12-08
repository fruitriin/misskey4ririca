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
import { QueryService } from "../../../../core/QueryService.js";
import { DriveFileEntityService } from "../../../../core/entities/DriveFileEntityService.js";
import { DI } from "../../../../di-symbols.js";
export const meta = {
    tags: [
        'drive'
    ],
    requireCredential: true,
    kind: 'read:drive',
    res: {
        type: 'array',
        optional: false,
        nullable: false,
        items: {
            type: 'object',
            optional: false,
            nullable: false,
            ref: 'DriveFile'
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
        sinceId: {
            type: 'string',
            format: 'misskey:id'
        },
        untilId: {
            type: 'string',
            format: 'misskey:id'
        },
        sinceDate: {
            type: 'integer'
        },
        untilDate: {
            type: 'integer'
        },
        type: {
            type: 'string',
            pattern: /^[a-zA-Z\/\-*]+$/.toString().slice(1, -1)
        }
    },
    required: []
};
export default class _class extends Endpoint {
    driveFilesRepository;
    driveFileEntityService;
    queryService;
    constructor(driveFilesRepository, driveFileEntityService, queryService){
        super(meta, paramDef, async (ps, me)=>{
            const query = this.queryService.makePaginationQuery(this.driveFilesRepository.createQueryBuilder('file'), ps.sinceId, ps.untilId, ps.sinceDate, ps.untilDate).andWhere('file.userId = :userId', {
                userId: me.id
            });
            if (ps.type) {
                if (ps.type.endsWith('/*')) {
                    query.andWhere('file.type like :type', {
                        type: ps.type.replace('/*', '/') + '%'
                    });
                } else {
                    query.andWhere('file.type = :type', {
                        type: ps.type
                    });
                }
            }
            const files = await query.limit(ps.limit).getMany();
            return await this.driveFileEntityService.packMany(files, {
                detail: false,
                self: true
            });
        }), this.driveFilesRepository = driveFilesRepository, this.driveFileEntityService = driveFileEntityService, this.queryService = queryService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.driveFilesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof DriveFilesRepository === "undefined" ? Object : DriveFilesRepository,
        typeof DriveFileEntityService === "undefined" ? Object : DriveFileEntityService,
        typeof QueryService === "undefined" ? Object : QueryService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9kcml2ZS9zdHJlYW0udHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHR5cGUgeyBEcml2ZUZpbGVzUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHsgUXVlcnlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1F1ZXJ5U2VydmljZS5qcyc7XG5pbXBvcnQgeyBEcml2ZUZpbGVFbnRpdHlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL2VudGl0aWVzL0RyaXZlRmlsZUVudGl0eVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0dGFnczogWydkcml2ZSddLFxuXG5cdHJlcXVpcmVDcmVkZW50aWFsOiB0cnVlLFxuXG5cdGtpbmQ6ICdyZWFkOmRyaXZlJyxcblxuXHRyZXM6IHtcblx0XHR0eXBlOiAnYXJyYXknLFxuXHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdGl0ZW1zOiB7XG5cdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0cmVmOiAnRHJpdmVGaWxlJyxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdGxpbWl0OiB7IHR5cGU6ICdpbnRlZ2VyJywgbWluaW11bTogMSwgbWF4aW11bTogMTAwLCBkZWZhdWx0OiAxMCB9LFxuXHRcdHNpbmNlSWQ6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnIH0sXG5cdFx0dW50aWxJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcgfSxcblx0XHRzaW5jZURhdGU6IHsgdHlwZTogJ2ludGVnZXInIH0sXG5cdFx0dW50aWxEYXRlOiB7IHR5cGU6ICdpbnRlZ2VyJyB9LFxuXHRcdHR5cGU6IHsgdHlwZTogJ3N0cmluZycsIHBhdHRlcm46IC9eW2EtekEtWlxcL1xcLSpdKyQvLnRvU3RyaW5nKCkuc2xpY2UoMSwgLTEpIH0sXG5cdH0sXG5cdHJlcXVpcmVkOiBbXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLmRyaXZlRmlsZXNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgZHJpdmVGaWxlc1JlcG9zaXRvcnk6IERyaXZlRmlsZXNSZXBvc2l0b3J5LFxuXG5cdFx0cHJpdmF0ZSBkcml2ZUZpbGVFbnRpdHlTZXJ2aWNlOiBEcml2ZUZpbGVFbnRpdHlTZXJ2aWNlLFxuXHRcdHByaXZhdGUgcXVlcnlTZXJ2aWNlOiBRdWVyeVNlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHRjb25zdCBxdWVyeSA9IHRoaXMucXVlcnlTZXJ2aWNlLm1ha2VQYWdpbmF0aW9uUXVlcnkodGhpcy5kcml2ZUZpbGVzUmVwb3NpdG9yeS5jcmVhdGVRdWVyeUJ1aWxkZXIoJ2ZpbGUnKSwgcHMuc2luY2VJZCwgcHMudW50aWxJZCwgcHMuc2luY2VEYXRlLCBwcy51bnRpbERhdGUpXG5cdFx0XHRcdC5hbmRXaGVyZSgnZmlsZS51c2VySWQgPSA6dXNlcklkJywgeyB1c2VySWQ6IG1lLmlkIH0pO1xuXG5cdFx0XHRpZiAocHMudHlwZSkge1xuXHRcdFx0XHRpZiAocHMudHlwZS5lbmRzV2l0aCgnLyonKSkge1xuXHRcdFx0XHRcdHF1ZXJ5LmFuZFdoZXJlKCdmaWxlLnR5cGUgbGlrZSA6dHlwZScsIHsgdHlwZTogcHMudHlwZS5yZXBsYWNlKCcvKicsICcvJykgKyAnJScgfSk7XG5cdFx0XHRcdH0gZWxzZSB7XG5cdFx0XHRcdFx0cXVlcnkuYW5kV2hlcmUoJ2ZpbGUudHlwZSA9IDp0eXBlJywgeyB0eXBlOiBwcy50eXBlIH0pO1xuXHRcdFx0XHR9XG5cdFx0XHR9XG5cblx0XHRcdGNvbnN0IGZpbGVzID0gYXdhaXQgcXVlcnkubGltaXQocHMubGltaXQpLmdldE1hbnkoKTtcblxuXHRcdFx0cmV0dXJuIGF3YWl0IHRoaXMuZHJpdmVGaWxlRW50aXR5U2VydmljZS5wYWNrTWFueShmaWxlcywgeyBkZXRhaWw6IGZhbHNlLCBzZWxmOiB0cnVlIH0pO1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIkVuZHBvaW50IiwiUXVlcnlTZXJ2aWNlIiwiRHJpdmVGaWxlRW50aXR5U2VydmljZSIsIkRJIiwibWV0YSIsInRhZ3MiLCJyZXF1aXJlQ3JlZGVudGlhbCIsImtpbmQiLCJyZXMiLCJ0eXBlIiwib3B0aW9uYWwiLCJudWxsYWJsZSIsIml0ZW1zIiwicmVmIiwicGFyYW1EZWYiLCJwcm9wZXJ0aWVzIiwibGltaXQiLCJtaW5pbXVtIiwibWF4aW11bSIsImRlZmF1bHQiLCJzaW5jZUlkIiwiZm9ybWF0IiwidW50aWxJZCIsInNpbmNlRGF0ZSIsInVudGlsRGF0ZSIsInBhdHRlcm4iLCJ0b1N0cmluZyIsInNsaWNlIiwicmVxdWlyZWQiLCJkcml2ZUZpbGVzUmVwb3NpdG9yeSIsImRyaXZlRmlsZUVudGl0eVNlcnZpY2UiLCJxdWVyeVNlcnZpY2UiLCJwcyIsIm1lIiwicXVlcnkiLCJtYWtlUGFnaW5hdGlvblF1ZXJ5IiwiY3JlYXRlUXVlcnlCdWlsZGVyIiwiYW5kV2hlcmUiLCJ1c2VySWQiLCJpZCIsImVuZHNXaXRoIiwicmVwbGFjZSIsImZpbGVzIiwiZ2V0TWFueSIsInBhY2tNYW55IiwiZGV0YWlsIiwic2VsZiJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsU0FBU0MsUUFBUSxRQUFRLHlCQUFnQztBQUV6RCxTQUFTQyxZQUFZLFFBQVEsbUNBQXlCO0FBQ3RELFNBQVNDLHNCQUFzQixRQUFRLHNEQUE0QztBQUNuRixTQUFTQyxFQUFFLFFBQVEsNEJBQWtCO0FBRXJDLE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsTUFBTTtRQUFDO0tBQVE7SUFFZkMsbUJBQW1CO0lBRW5CQyxNQUFNO0lBRU5DLEtBQUs7UUFDSkMsTUFBTTtRQUNOQyxVQUFVO1FBQU9DLFVBQVU7UUFDM0JDLE9BQU87WUFDTkgsTUFBTTtZQUNOQyxVQUFVO1lBQU9DLFVBQVU7WUFDM0JFLEtBQUs7UUFDTjtJQUNEO0FBQ0QsRUFBVztBQUVYLE9BQU8sTUFBTUMsV0FBVztJQUN2QkwsTUFBTTtJQUNOTSxZQUFZO1FBQ1hDLE9BQU87WUFBRVAsTUFBTTtZQUFXUSxTQUFTO1lBQUdDLFNBQVM7WUFBS0MsU0FBUztRQUFHO1FBQ2hFQyxTQUFTO1lBQUVYLE1BQU07WUFBVVksUUFBUTtRQUFhO1FBQ2hEQyxTQUFTO1lBQUViLE1BQU07WUFBVVksUUFBUTtRQUFhO1FBQ2hERSxXQUFXO1lBQUVkLE1BQU07UUFBVTtRQUM3QmUsV0FBVztZQUFFZixNQUFNO1FBQVU7UUFDN0JBLE1BQU07WUFBRUEsTUFBTTtZQUFVZ0IsU0FBUyxtQkFBbUJDLFFBQVEsR0FBR0MsS0FBSyxDQUFDLEdBQUcsQ0FBQztRQUFHO0lBQzdFO0lBQ0FDLFVBQVUsRUFBRTtBQUNiLEVBQVc7QUFHWCxlQUFlLHFCQUFjNUI7Ozs7SUFDNUIsWUFDQyxBQUNRNkIsb0JBQTBDLEVBRWxELEFBQVFDLHNCQUE4QyxFQUN0RCxBQUFRQyxZQUEwQixDQUNqQztRQUNELEtBQUssQ0FBQzNCLE1BQU1VLFVBQVUsT0FBT2tCLElBQUlDO1lBQ2hDLE1BQU1DLFFBQVEsSUFBSSxDQUFDSCxZQUFZLENBQUNJLG1CQUFtQixDQUFDLElBQUksQ0FBQ04sb0JBQW9CLENBQUNPLGtCQUFrQixDQUFDLFNBQVNKLEdBQUdaLE9BQU8sRUFBRVksR0FBR1YsT0FBTyxFQUFFVSxHQUFHVCxTQUFTLEVBQUVTLEdBQUdSLFNBQVMsRUFDMUphLFFBQVEsQ0FBQyx5QkFBeUI7Z0JBQUVDLFFBQVFMLEdBQUdNLEVBQUU7WUFBQztZQUVwRCxJQUFJUCxHQUFHdkIsSUFBSSxFQUFFO2dCQUNaLElBQUl1QixHQUFHdkIsSUFBSSxDQUFDK0IsUUFBUSxDQUFDLE9BQU87b0JBQzNCTixNQUFNRyxRQUFRLENBQUMsd0JBQXdCO3dCQUFFNUIsTUFBTXVCLEdBQUd2QixJQUFJLENBQUNnQyxPQUFPLENBQUMsTUFBTSxPQUFPO29CQUFJO2dCQUNqRixPQUFPO29CQUNOUCxNQUFNRyxRQUFRLENBQUMscUJBQXFCO3dCQUFFNUIsTUFBTXVCLEdBQUd2QixJQUFJO29CQUFDO2dCQUNyRDtZQUNEO1lBRUEsTUFBTWlDLFFBQVEsTUFBTVIsTUFBTWxCLEtBQUssQ0FBQ2dCLEdBQUdoQixLQUFLLEVBQUUyQixPQUFPO1lBRWpELE9BQU8sTUFBTSxJQUFJLENBQUNiLHNCQUFzQixDQUFDYyxRQUFRLENBQUNGLE9BQU87Z0JBQUVHLFFBQVE7Z0JBQU9DLE1BQU07WUFBSztRQUN0RixTQXBCUWpCLHVCQUFBQSwyQkFFQUMseUJBQUFBLDZCQUNBQyxlQUFBQTtJQWtCVDtBQUNEOzs7MkJBdkJhRiJ9