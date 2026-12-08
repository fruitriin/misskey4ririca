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
import { QueryService } from "../../../../../core/QueryService.js";
import { DI } from "../../../../../di-symbols.js";
import { DriveFileEntityService } from "../../../../../core/entities/DriveFileEntityService.js";
export const meta = {
    tags: [
        'admin'
    ],
    requireCredential: true,
    requireModerator: true,
    kind: 'read:admin:drive',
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
        userId: {
            type: 'string',
            format: 'misskey:id',
            nullable: true
        },
        type: {
            type: 'string',
            nullable: true,
            pattern: /^[a-zA-Z0-9\/\-*]+$/.toString().slice(1, -1)
        },
        origin: {
            type: 'string',
            enum: [
                'combined',
                'local',
                'remote'
            ],
            default: 'local'
        },
        hostname: {
            type: 'string',
            nullable: true,
            default: null,
            description: 'The local host is represented with `null`.'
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
            const query = this.queryService.makePaginationQuery(this.driveFilesRepository.createQueryBuilder('file'), ps.sinceId, ps.untilId, ps.sinceDate, ps.untilDate);
            if (ps.userId) {
                query.andWhere('file.userId = :userId', {
                    userId: ps.userId
                });
            } else {
                if (ps.origin === 'local') {
                    query.andWhere('file.userHost IS NULL');
                } else if (ps.origin === 'remote') {
                    query.andWhere('file.userHost IS NOT NULL');
                }
                if (ps.hostname) {
                    query.andWhere('file.userHost = :hostname', {
                        hostname: ps.hostname
                    });
                }
            }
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
                detail: true,
                withUser: true,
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

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9hZG1pbi9kcml2ZS9maWxlcy50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHR5cGUgeyBEcml2ZUZpbGVzUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgeyBRdWVyeVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvUXVlcnlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcbmltcG9ydCB7IERyaXZlRmlsZUVudGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvZW50aXRpZXMvRHJpdmVGaWxlRW50aXR5U2VydmljZS5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ2FkbWluJ10sXG5cblx0cmVxdWlyZUNyZWRlbnRpYWw6IHRydWUsXG5cdHJlcXVpcmVNb2RlcmF0b3I6IHRydWUsXG5cdGtpbmQ6ICdyZWFkOmFkbWluOmRyaXZlJyxcblxuXHRyZXM6IHtcblx0XHR0eXBlOiAnYXJyYXknLFxuXHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdGl0ZW1zOiB7XG5cdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0cmVmOiAnRHJpdmVGaWxlJyxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdGxpbWl0OiB7IHR5cGU6ICdpbnRlZ2VyJywgbWluaW11bTogMSwgbWF4aW11bTogMTAwLCBkZWZhdWx0OiAxMCB9LFxuXHRcdHNpbmNlSWQ6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnIH0sXG5cdFx0dW50aWxJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcgfSxcblx0XHRzaW5jZURhdGU6IHsgdHlwZTogJ2ludGVnZXInIH0sXG5cdFx0dW50aWxEYXRlOiB7IHR5cGU6ICdpbnRlZ2VyJyB9LFxuXHRcdHVzZXJJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcsIG51bGxhYmxlOiB0cnVlIH0sXG5cdFx0dHlwZTogeyB0eXBlOiAnc3RyaW5nJywgbnVsbGFibGU6IHRydWUsIHBhdHRlcm46IC9eW2EtekEtWjAtOVxcL1xcLSpdKyQvLnRvU3RyaW5nKCkuc2xpY2UoMSwgLTEpIH0sXG5cdFx0b3JpZ2luOiB7IHR5cGU6ICdzdHJpbmcnLCBlbnVtOiBbJ2NvbWJpbmVkJywgJ2xvY2FsJywgJ3JlbW90ZSddLCBkZWZhdWx0OiAnbG9jYWwnIH0sXG5cdFx0aG9zdG5hbWU6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0bnVsbGFibGU6IHRydWUsXG5cdFx0XHRkZWZhdWx0OiBudWxsLFxuXHRcdFx0ZGVzY3JpcHRpb246ICdUaGUgbG9jYWwgaG9zdCBpcyByZXByZXNlbnRlZCB3aXRoIGBudWxsYC4nLFxuXHRcdH0sXG5cdH0sXG5cdHJlcXVpcmVkOiBbXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLmRyaXZlRmlsZXNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgZHJpdmVGaWxlc1JlcG9zaXRvcnk6IERyaXZlRmlsZXNSZXBvc2l0b3J5LFxuXG5cdFx0cHJpdmF0ZSBkcml2ZUZpbGVFbnRpdHlTZXJ2aWNlOiBEcml2ZUZpbGVFbnRpdHlTZXJ2aWNlLFxuXHRcdHByaXZhdGUgcXVlcnlTZXJ2aWNlOiBRdWVyeVNlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHRjb25zdCBxdWVyeSA9IHRoaXMucXVlcnlTZXJ2aWNlLm1ha2VQYWdpbmF0aW9uUXVlcnkodGhpcy5kcml2ZUZpbGVzUmVwb3NpdG9yeS5jcmVhdGVRdWVyeUJ1aWxkZXIoJ2ZpbGUnKSwgcHMuc2luY2VJZCwgcHMudW50aWxJZCwgcHMuc2luY2VEYXRlLCBwcy51bnRpbERhdGUpO1xuXG5cdFx0XHRpZiAocHMudXNlcklkKSB7XG5cdFx0XHRcdHF1ZXJ5LmFuZFdoZXJlKCdmaWxlLnVzZXJJZCA9IDp1c2VySWQnLCB7IHVzZXJJZDogcHMudXNlcklkIH0pO1xuXHRcdFx0fSBlbHNlIHtcblx0XHRcdFx0aWYgKHBzLm9yaWdpbiA9PT0gJ2xvY2FsJykge1xuXHRcdFx0XHRcdHF1ZXJ5LmFuZFdoZXJlKCdmaWxlLnVzZXJIb3N0IElTIE5VTEwnKTtcblx0XHRcdFx0fSBlbHNlIGlmIChwcy5vcmlnaW4gPT09ICdyZW1vdGUnKSB7XG5cdFx0XHRcdFx0cXVlcnkuYW5kV2hlcmUoJ2ZpbGUudXNlckhvc3QgSVMgTk9UIE5VTEwnKTtcblx0XHRcdFx0fVxuXG5cdFx0XHRcdGlmIChwcy5ob3N0bmFtZSkge1xuXHRcdFx0XHRcdHF1ZXJ5LmFuZFdoZXJlKCdmaWxlLnVzZXJIb3N0ID0gOmhvc3RuYW1lJywgeyBob3N0bmFtZTogcHMuaG9zdG5hbWUgfSk7XG5cdFx0XHRcdH1cblx0XHRcdH1cblxuXHRcdFx0aWYgKHBzLnR5cGUpIHtcblx0XHRcdFx0aWYgKHBzLnR5cGUuZW5kc1dpdGgoJy8qJykpIHtcblx0XHRcdFx0XHRxdWVyeS5hbmRXaGVyZSgnZmlsZS50eXBlIGxpa2UgOnR5cGUnLCB7IHR5cGU6IHBzLnR5cGUucmVwbGFjZSgnLyonLCAnLycpICsgJyUnIH0pO1xuXHRcdFx0XHR9IGVsc2Uge1xuXHRcdFx0XHRcdHF1ZXJ5LmFuZFdoZXJlKCdmaWxlLnR5cGUgPSA6dHlwZScsIHsgdHlwZTogcHMudHlwZSB9KTtcblx0XHRcdFx0fVxuXHRcdFx0fVxuXG5cdFx0XHRjb25zdCBmaWxlcyA9IGF3YWl0IHF1ZXJ5LmxpbWl0KHBzLmxpbWl0KS5nZXRNYW55KCk7XG5cblx0XHRcdHJldHVybiBhd2FpdCB0aGlzLmRyaXZlRmlsZUVudGl0eVNlcnZpY2UucGFja01hbnkoZmlsZXMsIHsgZGV0YWlsOiB0cnVlLCB3aXRoVXNlcjogdHJ1ZSwgc2VsZjogdHJ1ZSB9KTtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdCIsIkluamVjdGFibGUiLCJFbmRwb2ludCIsIlF1ZXJ5U2VydmljZSIsIkRJIiwiRHJpdmVGaWxlRW50aXR5U2VydmljZSIsIm1ldGEiLCJ0YWdzIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJyZXF1aXJlTW9kZXJhdG9yIiwia2luZCIsInJlcyIsInR5cGUiLCJvcHRpb25hbCIsIm51bGxhYmxlIiwiaXRlbXMiLCJyZWYiLCJwYXJhbURlZiIsInByb3BlcnRpZXMiLCJsaW1pdCIsIm1pbmltdW0iLCJtYXhpbXVtIiwiZGVmYXVsdCIsInNpbmNlSWQiLCJmb3JtYXQiLCJ1bnRpbElkIiwic2luY2VEYXRlIiwidW50aWxEYXRlIiwidXNlcklkIiwicGF0dGVybiIsInRvU3RyaW5nIiwic2xpY2UiLCJvcmlnaW4iLCJlbnVtIiwiaG9zdG5hbWUiLCJkZXNjcmlwdGlvbiIsInJlcXVpcmVkIiwiZHJpdmVGaWxlc1JlcG9zaXRvcnkiLCJkcml2ZUZpbGVFbnRpdHlTZXJ2aWNlIiwicXVlcnlTZXJ2aWNlIiwicHMiLCJtZSIsInF1ZXJ5IiwibWFrZVBhZ2luYXRpb25RdWVyeSIsImNyZWF0ZVF1ZXJ5QnVpbGRlciIsImFuZFdoZXJlIiwiZW5kc1dpdGgiLCJyZXBsYWNlIiwiZmlsZXMiLCJnZXRNYW55IiwicGFja01hbnkiLCJkZXRhaWwiLCJ3aXRoVXNlciIsInNlbGYiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsTUFBTSxFQUFFQyxVQUFVLFFBQVEsaUJBQWlCO0FBRXBELFNBQVNDLFFBQVEsUUFBUSw0QkFBZ0M7QUFDekQsU0FBU0MsWUFBWSxRQUFRLHNDQUF5QjtBQUN0RCxTQUFTQyxFQUFFLFFBQVEsK0JBQWtCO0FBQ3JDLFNBQVNDLHNCQUFzQixRQUFRLHlEQUE0QztBQUVuRixPQUFPLE1BQU1DLE9BQU87SUFDbkJDLE1BQU07UUFBQztLQUFRO0lBRWZDLG1CQUFtQjtJQUNuQkMsa0JBQWtCO0lBQ2xCQyxNQUFNO0lBRU5DLEtBQUs7UUFDSkMsTUFBTTtRQUNOQyxVQUFVO1FBQU9DLFVBQVU7UUFDM0JDLE9BQU87WUFDTkgsTUFBTTtZQUNOQyxVQUFVO1lBQU9DLFVBQVU7WUFDM0JFLEtBQUs7UUFDTjtJQUNEO0FBQ0QsRUFBVztBQUVYLE9BQU8sTUFBTUMsV0FBVztJQUN2QkwsTUFBTTtJQUNOTSxZQUFZO1FBQ1hDLE9BQU87WUFBRVAsTUFBTTtZQUFXUSxTQUFTO1lBQUdDLFNBQVM7WUFBS0MsU0FBUztRQUFHO1FBQ2hFQyxTQUFTO1lBQUVYLE1BQU07WUFBVVksUUFBUTtRQUFhO1FBQ2hEQyxTQUFTO1lBQUViLE1BQU07WUFBVVksUUFBUTtRQUFhO1FBQ2hERSxXQUFXO1lBQUVkLE1BQU07UUFBVTtRQUM3QmUsV0FBVztZQUFFZixNQUFNO1FBQVU7UUFDN0JnQixRQUFRO1lBQUVoQixNQUFNO1lBQVVZLFFBQVE7WUFBY1YsVUFBVTtRQUFLO1FBQy9ERixNQUFNO1lBQUVBLE1BQU07WUFBVUUsVUFBVTtZQUFNZSxTQUFTLHNCQUFzQkMsUUFBUSxHQUFHQyxLQUFLLENBQUMsR0FBRyxDQUFDO1FBQUc7UUFDL0ZDLFFBQVE7WUFBRXBCLE1BQU07WUFBVXFCLE1BQU07Z0JBQUM7Z0JBQVk7Z0JBQVM7YUFBUztZQUFFWCxTQUFTO1FBQVE7UUFDbEZZLFVBQVU7WUFDVHRCLE1BQU07WUFDTkUsVUFBVTtZQUNWUSxTQUFTO1lBQ1RhLGFBQWE7UUFDZDtJQUNEO0lBQ0FDLFVBQVUsRUFBRTtBQUNiLEVBQVc7QUFHWCxlQUFlLHFCQUFjbEM7Ozs7SUFDNUIsWUFDQyxBQUNRbUMsb0JBQTBDLEVBRWxELEFBQVFDLHNCQUE4QyxFQUN0RCxBQUFRQyxZQUEwQixDQUNqQztRQUNELEtBQUssQ0FBQ2pDLE1BQU1XLFVBQVUsT0FBT3VCLElBQUlDO1lBQ2hDLE1BQU1DLFFBQVEsSUFBSSxDQUFDSCxZQUFZLENBQUNJLG1CQUFtQixDQUFDLElBQUksQ0FBQ04sb0JBQW9CLENBQUNPLGtCQUFrQixDQUFDLFNBQVNKLEdBQUdqQixPQUFPLEVBQUVpQixHQUFHZixPQUFPLEVBQUVlLEdBQUdkLFNBQVMsRUFBRWMsR0FBR2IsU0FBUztZQUU1SixJQUFJYSxHQUFHWixNQUFNLEVBQUU7Z0JBQ2RjLE1BQU1HLFFBQVEsQ0FBQyx5QkFBeUI7b0JBQUVqQixRQUFRWSxHQUFHWixNQUFNO2dCQUFDO1lBQzdELE9BQU87Z0JBQ04sSUFBSVksR0FBR1IsTUFBTSxLQUFLLFNBQVM7b0JBQzFCVSxNQUFNRyxRQUFRLENBQUM7Z0JBQ2hCLE9BQU8sSUFBSUwsR0FBR1IsTUFBTSxLQUFLLFVBQVU7b0JBQ2xDVSxNQUFNRyxRQUFRLENBQUM7Z0JBQ2hCO2dCQUVBLElBQUlMLEdBQUdOLFFBQVEsRUFBRTtvQkFDaEJRLE1BQU1HLFFBQVEsQ0FBQyw2QkFBNkI7d0JBQUVYLFVBQVVNLEdBQUdOLFFBQVE7b0JBQUM7Z0JBQ3JFO1lBQ0Q7WUFFQSxJQUFJTSxHQUFHNUIsSUFBSSxFQUFFO2dCQUNaLElBQUk0QixHQUFHNUIsSUFBSSxDQUFDa0MsUUFBUSxDQUFDLE9BQU87b0JBQzNCSixNQUFNRyxRQUFRLENBQUMsd0JBQXdCO3dCQUFFakMsTUFBTTRCLEdBQUc1QixJQUFJLENBQUNtQyxPQUFPLENBQUMsTUFBTSxPQUFPO29CQUFJO2dCQUNqRixPQUFPO29CQUNOTCxNQUFNRyxRQUFRLENBQUMscUJBQXFCO3dCQUFFakMsTUFBTTRCLEdBQUc1QixJQUFJO29CQUFDO2dCQUNyRDtZQUNEO1lBRUEsTUFBTW9DLFFBQVEsTUFBTU4sTUFBTXZCLEtBQUssQ0FBQ3FCLEdBQUdyQixLQUFLLEVBQUU4QixPQUFPO1lBRWpELE9BQU8sTUFBTSxJQUFJLENBQUNYLHNCQUFzQixDQUFDWSxRQUFRLENBQUNGLE9BQU87Z0JBQUVHLFFBQVE7Z0JBQU1DLFVBQVU7Z0JBQU1DLE1BQU07WUFBSztRQUNyRyxTQWpDUWhCLHVCQUFBQSwyQkFFQUMseUJBQUFBLDZCQUNBQyxlQUFBQTtJQStCVDtBQUNEOzs7MkJBcENhRiJ9