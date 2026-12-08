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
import { DriveFolderEntityService } from "../../../../core/entities/DriveFolderEntityService.js";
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
            ref: 'DriveFolder'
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
        folderId: {
            type: 'string',
            format: 'misskey:id',
            nullable: true,
            default: null
        }
    },
    required: []
};
export default class _class extends Endpoint {
    driveFoldersRepository;
    driveFolderEntityService;
    queryService;
    constructor(driveFoldersRepository, driveFolderEntityService, queryService){
        super(meta, paramDef, async (ps, me)=>{
            const query = this.queryService.makePaginationQuery(this.driveFoldersRepository.createQueryBuilder('folder'), ps.sinceId, ps.untilId, ps.sinceDate, ps.untilDate).andWhere('folder.userId = :userId', {
                userId: me.id
            });
            if (ps.folderId) {
                query.andWhere('folder.parentId = :parentId', {
                    parentId: ps.folderId
                });
            } else {
                query.andWhere('folder.parentId IS NULL');
            }
            const folders = await query.limit(ps.limit).getMany();
            return await Promise.all(folders.map((folder)=>this.driveFolderEntityService.pack(folder)));
        }), this.driveFoldersRepository = driveFoldersRepository, this.driveFolderEntityService = driveFolderEntityService, this.queryService = queryService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.driveFoldersRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof DriveFoldersRepository === "undefined" ? Object : DriveFoldersRepository,
        typeof DriveFolderEntityService === "undefined" ? Object : DriveFolderEntityService,
        typeof QueryService === "undefined" ? Object : QueryService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9kcml2ZS9mb2xkZXJzLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBFbmRwb2ludCB9IGZyb20gJ0Avc2VydmVyL2FwaS9lbmRwb2ludC1iYXNlLmpzJztcbmltcG9ydCB0eXBlIHsgRHJpdmVGb2xkZXJzUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHsgUXVlcnlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1F1ZXJ5U2VydmljZS5qcyc7XG5pbXBvcnQgeyBEcml2ZUZvbGRlckVudGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvZW50aXRpZXMvRHJpdmVGb2xkZXJFbnRpdHlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcblxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdHRhZ3M6IFsnZHJpdmUnXSxcblxuXHRyZXF1aXJlQ3JlZGVudGlhbDogdHJ1ZSxcblxuXHRraW5kOiAncmVhZDpkcml2ZScsXG5cblx0cmVzOiB7XG5cdFx0dHlwZTogJ2FycmF5Jyxcblx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRpdGVtczoge1xuXHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdHJlZjogJ0RyaXZlRm9sZGVyJyxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdGxpbWl0OiB7IHR5cGU6ICdpbnRlZ2VyJywgbWluaW11bTogMSwgbWF4aW11bTogMTAwLCBkZWZhdWx0OiAxMCB9LFxuXHRcdHNpbmNlSWQ6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnIH0sXG5cdFx0dW50aWxJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcgfSxcblx0XHRzaW5jZURhdGU6IHsgdHlwZTogJ2ludGVnZXInIH0sXG5cdFx0dW50aWxEYXRlOiB7IHR5cGU6ICdpbnRlZ2VyJyB9LFxuXHRcdGZvbGRlcklkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJywgbnVsbGFibGU6IHRydWUsIGRlZmF1bHQ6IG51bGwgfSxcblx0fSxcblx0cmVxdWlyZWQ6IFtdLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkuZHJpdmVGb2xkZXJzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIGRyaXZlRm9sZGVyc1JlcG9zaXRvcnk6IERyaXZlRm9sZGVyc1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIGRyaXZlRm9sZGVyRW50aXR5U2VydmljZTogRHJpdmVGb2xkZXJFbnRpdHlTZXJ2aWNlLFxuXHRcdHByaXZhdGUgcXVlcnlTZXJ2aWNlOiBRdWVyeVNlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHRjb25zdCBxdWVyeSA9IHRoaXMucXVlcnlTZXJ2aWNlLm1ha2VQYWdpbmF0aW9uUXVlcnkodGhpcy5kcml2ZUZvbGRlcnNSZXBvc2l0b3J5LmNyZWF0ZVF1ZXJ5QnVpbGRlcignZm9sZGVyJyksIHBzLnNpbmNlSWQsIHBzLnVudGlsSWQsIHBzLnNpbmNlRGF0ZSwgcHMudW50aWxEYXRlKVxuXHRcdFx0XHQuYW5kV2hlcmUoJ2ZvbGRlci51c2VySWQgPSA6dXNlcklkJywgeyB1c2VySWQ6IG1lLmlkIH0pO1xuXG5cdFx0XHRpZiAocHMuZm9sZGVySWQpIHtcblx0XHRcdFx0cXVlcnkuYW5kV2hlcmUoJ2ZvbGRlci5wYXJlbnRJZCA9IDpwYXJlbnRJZCcsIHsgcGFyZW50SWQ6IHBzLmZvbGRlcklkIH0pO1xuXHRcdFx0fSBlbHNlIHtcblx0XHRcdFx0cXVlcnkuYW5kV2hlcmUoJ2ZvbGRlci5wYXJlbnRJZCBJUyBOVUxMJyk7XG5cdFx0XHR9XG5cblx0XHRcdGNvbnN0IGZvbGRlcnMgPSBhd2FpdCBxdWVyeS5saW1pdChwcy5saW1pdCkuZ2V0TWFueSgpO1xuXG5cdFx0XHRyZXR1cm4gYXdhaXQgUHJvbWlzZS5hbGwoZm9sZGVycy5tYXAoZm9sZGVyID0+IHRoaXMuZHJpdmVGb2xkZXJFbnRpdHlTZXJ2aWNlLnBhY2soZm9sZGVyKSkpO1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIkVuZHBvaW50IiwiUXVlcnlTZXJ2aWNlIiwiRHJpdmVGb2xkZXJFbnRpdHlTZXJ2aWNlIiwiREkiLCJtZXRhIiwidGFncyIsInJlcXVpcmVDcmVkZW50aWFsIiwia2luZCIsInJlcyIsInR5cGUiLCJvcHRpb25hbCIsIm51bGxhYmxlIiwiaXRlbXMiLCJyZWYiLCJwYXJhbURlZiIsInByb3BlcnRpZXMiLCJsaW1pdCIsIm1pbmltdW0iLCJtYXhpbXVtIiwiZGVmYXVsdCIsInNpbmNlSWQiLCJmb3JtYXQiLCJ1bnRpbElkIiwic2luY2VEYXRlIiwidW50aWxEYXRlIiwiZm9sZGVySWQiLCJyZXF1aXJlZCIsImRyaXZlRm9sZGVyc1JlcG9zaXRvcnkiLCJkcml2ZUZvbGRlckVudGl0eVNlcnZpY2UiLCJxdWVyeVNlcnZpY2UiLCJwcyIsIm1lIiwicXVlcnkiLCJtYWtlUGFnaW5hdGlvblF1ZXJ5IiwiY3JlYXRlUXVlcnlCdWlsZGVyIiwiYW5kV2hlcmUiLCJ1c2VySWQiLCJpZCIsInBhcmVudElkIiwiZm9sZGVycyIsImdldE1hbnkiLCJQcm9taXNlIiwiYWxsIiwibWFwIiwiZm9sZGVyIiwicGFjayJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsU0FBU0MsUUFBUSxRQUFRLHlCQUFnQztBQUV6RCxTQUFTQyxZQUFZLFFBQVEsbUNBQXlCO0FBQ3RELFNBQVNDLHdCQUF3QixRQUFRLHdEQUE4QztBQUN2RixTQUFTQyxFQUFFLFFBQVEsNEJBQWtCO0FBRXJDLE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsTUFBTTtRQUFDO0tBQVE7SUFFZkMsbUJBQW1CO0lBRW5CQyxNQUFNO0lBRU5DLEtBQUs7UUFDSkMsTUFBTTtRQUNOQyxVQUFVO1FBQU9DLFVBQVU7UUFDM0JDLE9BQU87WUFDTkgsTUFBTTtZQUNOQyxVQUFVO1lBQU9DLFVBQVU7WUFDM0JFLEtBQUs7UUFDTjtJQUNEO0FBQ0QsRUFBVztBQUVYLE9BQU8sTUFBTUMsV0FBVztJQUN2QkwsTUFBTTtJQUNOTSxZQUFZO1FBQ1hDLE9BQU87WUFBRVAsTUFBTTtZQUFXUSxTQUFTO1lBQUdDLFNBQVM7WUFBS0MsU0FBUztRQUFHO1FBQ2hFQyxTQUFTO1lBQUVYLE1BQU07WUFBVVksUUFBUTtRQUFhO1FBQ2hEQyxTQUFTO1lBQUViLE1BQU07WUFBVVksUUFBUTtRQUFhO1FBQ2hERSxXQUFXO1lBQUVkLE1BQU07UUFBVTtRQUM3QmUsV0FBVztZQUFFZixNQUFNO1FBQVU7UUFDN0JnQixVQUFVO1lBQUVoQixNQUFNO1lBQVVZLFFBQVE7WUFBY1YsVUFBVTtZQUFNUSxTQUFTO1FBQUs7SUFDakY7SUFDQU8sVUFBVSxFQUFFO0FBQ2IsRUFBVztBQUdYLGVBQWUscUJBQWMxQjs7OztJQUM1QixZQUNDLEFBQ1EyQixzQkFBOEMsRUFFdEQsQUFBUUMsd0JBQWtELEVBQzFELEFBQVFDLFlBQTBCLENBQ2pDO1FBQ0QsS0FBSyxDQUFDekIsTUFBTVUsVUFBVSxPQUFPZ0IsSUFBSUM7WUFDaEMsTUFBTUMsUUFBUSxJQUFJLENBQUNILFlBQVksQ0FBQ0ksbUJBQW1CLENBQUMsSUFBSSxDQUFDTixzQkFBc0IsQ0FBQ08sa0JBQWtCLENBQUMsV0FBV0osR0FBR1YsT0FBTyxFQUFFVSxHQUFHUixPQUFPLEVBQUVRLEdBQUdQLFNBQVMsRUFBRU8sR0FBR04sU0FBUyxFQUM5SlcsUUFBUSxDQUFDLDJCQUEyQjtnQkFBRUMsUUFBUUwsR0FBR00sRUFBRTtZQUFDO1lBRXRELElBQUlQLEdBQUdMLFFBQVEsRUFBRTtnQkFDaEJPLE1BQU1HLFFBQVEsQ0FBQywrQkFBK0I7b0JBQUVHLFVBQVVSLEdBQUdMLFFBQVE7Z0JBQUM7WUFDdkUsT0FBTztnQkFDTk8sTUFBTUcsUUFBUSxDQUFDO1lBQ2hCO1lBRUEsTUFBTUksVUFBVSxNQUFNUCxNQUFNaEIsS0FBSyxDQUFDYyxHQUFHZCxLQUFLLEVBQUV3QixPQUFPO1lBRW5ELE9BQU8sTUFBTUMsUUFBUUMsR0FBRyxDQUFDSCxRQUFRSSxHQUFHLENBQUNDLENBQUFBLFNBQVUsSUFBSSxDQUFDaEIsd0JBQXdCLENBQUNpQixJQUFJLENBQUNEO1FBQ25GLFNBbEJRakIseUJBQUFBLDZCQUVBQywyQkFBQUEsK0JBQ0FDLGVBQUFBO0lBZ0JUO0FBQ0Q7OzsyQkFyQmFGIn0=