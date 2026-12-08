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
        folderId: {
            type: 'string',
            format: 'misskey:id',
            nullable: true,
            default: null
        },
        type: {
            type: 'string',
            nullable: true,
            pattern: /^[a-zA-Z\/\-*]+$/.toString().slice(1, -1)
        },
        sort: {
            type: 'string',
            nullable: true,
            enum: [
                '+createdAt',
                '-createdAt',
                '+name',
                '-name',
                '+size',
                '-size',
                null
            ]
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
            if (ps.folderId) {
                query.andWhere('file.folderId = :folderId', {
                    folderId: ps.folderId
                });
            } else {
                query.andWhere('file.folderId IS NULL');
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
            switch(ps.sort){
                case '+createdAt':
                    query.orderBy('file.id', 'DESC');
                    break;
                case '-createdAt':
                    query.orderBy('file.id', 'ASC');
                    break;
                case '+name':
                    query.orderBy('file.name', 'DESC');
                    break;
                case '-name':
                    query.orderBy('file.name', 'ASC');
                    break;
                case '+size':
                    query.orderBy('file.size', 'DESC');
                    break;
                case '-size':
                    query.orderBy('file.size', 'ASC');
                    break;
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

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9kcml2ZS9maWxlcy50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgdHlwZSB7IERyaXZlRmlsZXNSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgeyBRdWVyeVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvUXVlcnlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IERyaXZlRmlsZUVudGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvZW50aXRpZXMvRHJpdmVGaWxlRW50aXR5U2VydmljZS5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ2RyaXZlJ10sXG5cblx0cmVxdWlyZUNyZWRlbnRpYWw6IHRydWUsXG5cblx0a2luZDogJ3JlYWQ6ZHJpdmUnLFxuXG5cdHJlczoge1xuXHRcdHR5cGU6ICdhcnJheScsXG5cdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0aXRlbXM6IHtcblx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRyZWY6ICdEcml2ZUZpbGUnLFxuXHRcdH0sXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0bGltaXQ6IHsgdHlwZTogJ2ludGVnZXInLCBtaW5pbXVtOiAxLCBtYXhpbXVtOiAxMDAsIGRlZmF1bHQ6IDEwIH0sXG5cdFx0c2luY2VJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcgfSxcblx0XHR1bnRpbElkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJyB9LFxuXHRcdHNpbmNlRGF0ZTogeyB0eXBlOiAnaW50ZWdlcicgfSxcblx0XHR1bnRpbERhdGU6IHsgdHlwZTogJ2ludGVnZXInIH0sXG5cdFx0Zm9sZGVySWQ6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnLCBudWxsYWJsZTogdHJ1ZSwgZGVmYXVsdDogbnVsbCB9LFxuXHRcdHR5cGU6IHsgdHlwZTogJ3N0cmluZycsIG51bGxhYmxlOiB0cnVlLCBwYXR0ZXJuOiAvXlthLXpBLVpcXC9cXC0qXSskLy50b1N0cmluZygpLnNsaWNlKDEsIC0xKSB9LFxuXHRcdHNvcnQ6IHsgdHlwZTogJ3N0cmluZycsIG51bGxhYmxlOiB0cnVlLCBlbnVtOiBbJytjcmVhdGVkQXQnLCAnLWNyZWF0ZWRBdCcsICcrbmFtZScsICctbmFtZScsICcrc2l6ZScsICctc2l6ZScsIG51bGxdIH0sXG5cdH0sXG5cdHJlcXVpcmVkOiBbXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLmRyaXZlRmlsZXNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgZHJpdmVGaWxlc1JlcG9zaXRvcnk6IERyaXZlRmlsZXNSZXBvc2l0b3J5LFxuXG5cdFx0cHJpdmF0ZSBkcml2ZUZpbGVFbnRpdHlTZXJ2aWNlOiBEcml2ZUZpbGVFbnRpdHlTZXJ2aWNlLFxuXHRcdHByaXZhdGUgcXVlcnlTZXJ2aWNlOiBRdWVyeVNlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHRjb25zdCBxdWVyeSA9IHRoaXMucXVlcnlTZXJ2aWNlLm1ha2VQYWdpbmF0aW9uUXVlcnkodGhpcy5kcml2ZUZpbGVzUmVwb3NpdG9yeS5jcmVhdGVRdWVyeUJ1aWxkZXIoJ2ZpbGUnKSwgcHMuc2luY2VJZCwgcHMudW50aWxJZCwgcHMuc2luY2VEYXRlLCBwcy51bnRpbERhdGUpXG5cdFx0XHRcdC5hbmRXaGVyZSgnZmlsZS51c2VySWQgPSA6dXNlcklkJywgeyB1c2VySWQ6IG1lLmlkIH0pO1xuXG5cdFx0XHRpZiAocHMuZm9sZGVySWQpIHtcblx0XHRcdFx0cXVlcnkuYW5kV2hlcmUoJ2ZpbGUuZm9sZGVySWQgPSA6Zm9sZGVySWQnLCB7IGZvbGRlcklkOiBwcy5mb2xkZXJJZCB9KTtcblx0XHRcdH0gZWxzZSB7XG5cdFx0XHRcdHF1ZXJ5LmFuZFdoZXJlKCdmaWxlLmZvbGRlcklkIElTIE5VTEwnKTtcblx0XHRcdH1cblxuXHRcdFx0aWYgKHBzLnR5cGUpIHtcblx0XHRcdFx0aWYgKHBzLnR5cGUuZW5kc1dpdGgoJy8qJykpIHtcblx0XHRcdFx0XHRxdWVyeS5hbmRXaGVyZSgnZmlsZS50eXBlIGxpa2UgOnR5cGUnLCB7IHR5cGU6IHBzLnR5cGUucmVwbGFjZSgnLyonLCAnLycpICsgJyUnIH0pO1xuXHRcdFx0XHR9IGVsc2Uge1xuXHRcdFx0XHRcdHF1ZXJ5LmFuZFdoZXJlKCdmaWxlLnR5cGUgPSA6dHlwZScsIHsgdHlwZTogcHMudHlwZSB9KTtcblx0XHRcdFx0fVxuXHRcdFx0fVxuXG5cdFx0XHRzd2l0Y2ggKHBzLnNvcnQpIHtcblx0XHRcdFx0Y2FzZSAnK2NyZWF0ZWRBdCc6IHF1ZXJ5Lm9yZGVyQnkoJ2ZpbGUuaWQnLCAnREVTQycpOyBicmVhaztcblx0XHRcdFx0Y2FzZSAnLWNyZWF0ZWRBdCc6IHF1ZXJ5Lm9yZGVyQnkoJ2ZpbGUuaWQnLCAnQVNDJyk7IGJyZWFrO1xuXHRcdFx0XHRjYXNlICcrbmFtZSc6IHF1ZXJ5Lm9yZGVyQnkoJ2ZpbGUubmFtZScsICdERVNDJyk7IGJyZWFrO1xuXHRcdFx0XHRjYXNlICctbmFtZSc6IHF1ZXJ5Lm9yZGVyQnkoJ2ZpbGUubmFtZScsICdBU0MnKTsgYnJlYWs7XG5cdFx0XHRcdGNhc2UgJytzaXplJzogcXVlcnkub3JkZXJCeSgnZmlsZS5zaXplJywgJ0RFU0MnKTsgYnJlYWs7XG5cdFx0XHRcdGNhc2UgJy1zaXplJzogcXVlcnkub3JkZXJCeSgnZmlsZS5zaXplJywgJ0FTQycpOyBicmVhaztcblx0XHRcdH1cblxuXHRcdFx0Y29uc3QgZmlsZXMgPSBhd2FpdCBxdWVyeS5saW1pdChwcy5saW1pdCkuZ2V0TWFueSgpO1xuXG5cdFx0XHRyZXR1cm4gYXdhaXQgdGhpcy5kcml2ZUZpbGVFbnRpdHlTZXJ2aWNlLnBhY2tNYW55KGZpbGVzLCB7IGRldGFpbDogZmFsc2UsIHNlbGY6IHRydWUgfSk7XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwiRW5kcG9pbnQiLCJRdWVyeVNlcnZpY2UiLCJEcml2ZUZpbGVFbnRpdHlTZXJ2aWNlIiwiREkiLCJtZXRhIiwidGFncyIsInJlcXVpcmVDcmVkZW50aWFsIiwia2luZCIsInJlcyIsInR5cGUiLCJvcHRpb25hbCIsIm51bGxhYmxlIiwiaXRlbXMiLCJyZWYiLCJwYXJhbURlZiIsInByb3BlcnRpZXMiLCJsaW1pdCIsIm1pbmltdW0iLCJtYXhpbXVtIiwiZGVmYXVsdCIsInNpbmNlSWQiLCJmb3JtYXQiLCJ1bnRpbElkIiwic2luY2VEYXRlIiwidW50aWxEYXRlIiwiZm9sZGVySWQiLCJwYXR0ZXJuIiwidG9TdHJpbmciLCJzbGljZSIsInNvcnQiLCJlbnVtIiwicmVxdWlyZWQiLCJkcml2ZUZpbGVzUmVwb3NpdG9yeSIsImRyaXZlRmlsZUVudGl0eVNlcnZpY2UiLCJxdWVyeVNlcnZpY2UiLCJwcyIsIm1lIiwicXVlcnkiLCJtYWtlUGFnaW5hdGlvblF1ZXJ5IiwiY3JlYXRlUXVlcnlCdWlsZGVyIiwiYW5kV2hlcmUiLCJ1c2VySWQiLCJpZCIsImVuZHNXaXRoIiwicmVwbGFjZSIsIm9yZGVyQnkiLCJmaWxlcyIsImdldE1hbnkiLCJwYWNrTWFueSIsImRldGFpbCIsInNlbGYiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsTUFBTSxFQUFFQyxVQUFVLFFBQVEsaUJBQWlCO0FBQ3BELFNBQVNDLFFBQVEsUUFBUSx5QkFBZ0M7QUFFekQsU0FBU0MsWUFBWSxRQUFRLG1DQUF5QjtBQUN0RCxTQUFTQyxzQkFBc0IsUUFBUSxzREFBNEM7QUFDbkYsU0FBU0MsRUFBRSxRQUFRLDRCQUFrQjtBQUVyQyxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLE1BQU07UUFBQztLQUFRO0lBRWZDLG1CQUFtQjtJQUVuQkMsTUFBTTtJQUVOQyxLQUFLO1FBQ0pDLE1BQU07UUFDTkMsVUFBVTtRQUFPQyxVQUFVO1FBQzNCQyxPQUFPO1lBQ05ILE1BQU07WUFDTkMsVUFBVTtZQUFPQyxVQUFVO1lBQzNCRSxLQUFLO1FBQ047SUFDRDtBQUNELEVBQVc7QUFFWCxPQUFPLE1BQU1DLFdBQVc7SUFDdkJMLE1BQU07SUFDTk0sWUFBWTtRQUNYQyxPQUFPO1lBQUVQLE1BQU07WUFBV1EsU0FBUztZQUFHQyxTQUFTO1lBQUtDLFNBQVM7UUFBRztRQUNoRUMsU0FBUztZQUFFWCxNQUFNO1lBQVVZLFFBQVE7UUFBYTtRQUNoREMsU0FBUztZQUFFYixNQUFNO1lBQVVZLFFBQVE7UUFBYTtRQUNoREUsV0FBVztZQUFFZCxNQUFNO1FBQVU7UUFDN0JlLFdBQVc7WUFBRWYsTUFBTTtRQUFVO1FBQzdCZ0IsVUFBVTtZQUFFaEIsTUFBTTtZQUFVWSxRQUFRO1lBQWNWLFVBQVU7WUFBTVEsU0FBUztRQUFLO1FBQ2hGVixNQUFNO1lBQUVBLE1BQU07WUFBVUUsVUFBVTtZQUFNZSxTQUFTLG1CQUFtQkMsUUFBUSxHQUFHQyxLQUFLLENBQUMsR0FBRyxDQUFDO1FBQUc7UUFDNUZDLE1BQU07WUFBRXBCLE1BQU07WUFBVUUsVUFBVTtZQUFNbUIsTUFBTTtnQkFBQztnQkFBYztnQkFBYztnQkFBUztnQkFBUztnQkFBUztnQkFBUzthQUFLO1FBQUM7SUFDdEg7SUFDQUMsVUFBVSxFQUFFO0FBQ2IsRUFBVztBQUdYLGVBQWUscUJBQWMvQjs7OztJQUM1QixZQUNDLEFBQ1FnQyxvQkFBMEMsRUFFbEQsQUFBUUMsc0JBQThDLEVBQ3RELEFBQVFDLFlBQTBCLENBQ2pDO1FBQ0QsS0FBSyxDQUFDOUIsTUFBTVUsVUFBVSxPQUFPcUIsSUFBSUM7WUFDaEMsTUFBTUMsUUFBUSxJQUFJLENBQUNILFlBQVksQ0FBQ0ksbUJBQW1CLENBQUMsSUFBSSxDQUFDTixvQkFBb0IsQ0FBQ08sa0JBQWtCLENBQUMsU0FBU0osR0FBR2YsT0FBTyxFQUFFZSxHQUFHYixPQUFPLEVBQUVhLEdBQUdaLFNBQVMsRUFBRVksR0FBR1gsU0FBUyxFQUMxSmdCLFFBQVEsQ0FBQyx5QkFBeUI7Z0JBQUVDLFFBQVFMLEdBQUdNLEVBQUU7WUFBQztZQUVwRCxJQUFJUCxHQUFHVixRQUFRLEVBQUU7Z0JBQ2hCWSxNQUFNRyxRQUFRLENBQUMsNkJBQTZCO29CQUFFZixVQUFVVSxHQUFHVixRQUFRO2dCQUFDO1lBQ3JFLE9BQU87Z0JBQ05ZLE1BQU1HLFFBQVEsQ0FBQztZQUNoQjtZQUVBLElBQUlMLEdBQUcxQixJQUFJLEVBQUU7Z0JBQ1osSUFBSTBCLEdBQUcxQixJQUFJLENBQUNrQyxRQUFRLENBQUMsT0FBTztvQkFDM0JOLE1BQU1HLFFBQVEsQ0FBQyx3QkFBd0I7d0JBQUUvQixNQUFNMEIsR0FBRzFCLElBQUksQ0FBQ21DLE9BQU8sQ0FBQyxNQUFNLE9BQU87b0JBQUk7Z0JBQ2pGLE9BQU87b0JBQ05QLE1BQU1HLFFBQVEsQ0FBQyxxQkFBcUI7d0JBQUUvQixNQUFNMEIsR0FBRzFCLElBQUk7b0JBQUM7Z0JBQ3JEO1lBQ0Q7WUFFQSxPQUFRMEIsR0FBR04sSUFBSTtnQkFDZCxLQUFLO29CQUFjUSxNQUFNUSxPQUFPLENBQUMsV0FBVztvQkFBUztnQkFDckQsS0FBSztvQkFBY1IsTUFBTVEsT0FBTyxDQUFDLFdBQVc7b0JBQVE7Z0JBQ3BELEtBQUs7b0JBQVNSLE1BQU1RLE9BQU8sQ0FBQyxhQUFhO29CQUFTO2dCQUNsRCxLQUFLO29CQUFTUixNQUFNUSxPQUFPLENBQUMsYUFBYTtvQkFBUTtnQkFDakQsS0FBSztvQkFBU1IsTUFBTVEsT0FBTyxDQUFDLGFBQWE7b0JBQVM7Z0JBQ2xELEtBQUs7b0JBQVNSLE1BQU1RLE9BQU8sQ0FBQyxhQUFhO29CQUFRO1lBQ2xEO1lBRUEsTUFBTUMsUUFBUSxNQUFNVCxNQUFNckIsS0FBSyxDQUFDbUIsR0FBR25CLEtBQUssRUFBRStCLE9BQU87WUFFakQsT0FBTyxNQUFNLElBQUksQ0FBQ2Qsc0JBQXNCLENBQUNlLFFBQVEsQ0FBQ0YsT0FBTztnQkFBRUcsUUFBUTtnQkFBT0MsTUFBTTtZQUFLO1FBQ3RGLFNBbkNRbEIsdUJBQUFBLDJCQUVBQyx5QkFBQUEsNkJBQ0FDLGVBQUFBO0lBaUNUO0FBQ0Q7OzsyQkF0Q2FGIn0=