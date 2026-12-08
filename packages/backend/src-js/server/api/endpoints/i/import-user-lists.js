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
import ms from "ms";
import { Endpoint } from "../../endpoint-base.js";
import { QueueService } from "../../../../core/QueueService.js";
import { AccountMoveService } from "../../../../core/AccountMoveService.js";
import { DI } from "../../../../di-symbols.js";
import { ApiError } from "../../error.js";
export const meta = {
    secure: true,
    requireCredential: true,
    requiredRolePolicy: 'canImportUserLists',
    prohibitMoved: true,
    limit: {
        duration: ms('1hour'),
        max: 1
    },
    errors: {
        noSuchFile: {
            message: 'No such file.',
            code: 'NO_SUCH_FILE',
            id: 'ea9cc34f-c415-4bc6-a6fe-28ac40357049'
        },
        unexpectedFileType: {
            message: 'We need csv file.',
            code: 'UNEXPECTED_FILE_TYPE',
            id: 'a3c9edda-dd9b-4596-be6a-150ef813745c'
        },
        tooBigFile: {
            message: 'That file is too big.',
            code: 'TOO_BIG_FILE',
            id: 'ae6e7a22-971b-4b52-b2be-fc0b9b121fe9'
        },
        emptyFile: {
            message: 'That file is empty.',
            code: 'EMPTY_FILE',
            id: '99efe367-ce6e-4d44-93f8-5fae7b040356'
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        fileId: {
            type: 'string',
            format: 'misskey:id'
        }
    },
    required: [
        'fileId'
    ]
};
export default class _class extends Endpoint {
    driveFilesRepository;
    queueService;
    accountMoveService;
    constructor(driveFilesRepository, queueService, accountMoveService){
        super(meta, paramDef, async (ps, me)=>{
            const file = await this.driveFilesRepository.findOneBy({
                id: ps.fileId,
                userId: me.id
            });
            if (file == null) throw new ApiError(meta.errors.noSuchFile);
            //if (!file.type.endsWith('/csv')) throw new ApiError(meta.errors.unexpectedFileType);
            if (file.size === 0) throw new ApiError(meta.errors.emptyFile);
            const checkMoving = await this.accountMoveService.validateAlsoKnownAs(me, (old, src)=>!!src.movedAt && src.movedAt.getTime() + 1000 * 60 * 60 * 2 > Date.now(), true);
            if (checkMoving ? file.size > 32 * 1024 * 1024 : file.size > 64 * 1024) throw new ApiError(meta.errors.tooBigFile);
            this.queueService.createImportUserListsJob(me, file.id);
        }), this.driveFilesRepository = driveFilesRepository, this.queueService = queueService, this.accountMoveService = accountMoveService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.driveFilesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof DriveFilesRepository === "undefined" ? Object : DriveFilesRepository,
        typeof QueueService === "undefined" ? Object : QueueService,
        typeof AccountMoveService === "undefined" ? Object : AccountMoveService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9pL2ltcG9ydC11c2VyLWxpc3RzLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgbXMgZnJvbSAnbXMnO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgeyBRdWV1ZVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvUXVldWVTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEFjY291bnRNb3ZlU2VydmljZSB9IGZyb20gJ0AvY29yZS9BY2NvdW50TW92ZVNlcnZpY2UuanMnO1xuaW1wb3J0IHR5cGUgeyBEcml2ZUZpbGVzUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHsgQXBpRXJyb3IgfSBmcm9tICcuLi8uLi9lcnJvci5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHRzZWN1cmU6IHRydWUsXG5cdHJlcXVpcmVDcmVkZW50aWFsOiB0cnVlLFxuXHRyZXF1aXJlZFJvbGVQb2xpY3k6ICdjYW5JbXBvcnRVc2VyTGlzdHMnLFxuXHRwcm9oaWJpdE1vdmVkOiB0cnVlLFxuXHRsaW1pdDoge1xuXHRcdGR1cmF0aW9uOiBtcygnMWhvdXInKSxcblx0XHRtYXg6IDEsXG5cdH0sXG5cblx0ZXJyb3JzOiB7XG5cdFx0bm9TdWNoRmlsZToge1xuXHRcdFx0bWVzc2FnZTogJ05vIHN1Y2ggZmlsZS4nLFxuXHRcdFx0Y29kZTogJ05PX1NVQ0hfRklMRScsXG5cdFx0XHRpZDogJ2VhOWNjMzRmLWM0MTUtNGJjNi1hNmZlLTI4YWM0MDM1NzA0OScsXG5cdFx0fSxcblxuXHRcdHVuZXhwZWN0ZWRGaWxlVHlwZToge1xuXHRcdFx0bWVzc2FnZTogJ1dlIG5lZWQgY3N2IGZpbGUuJyxcblx0XHRcdGNvZGU6ICdVTkVYUEVDVEVEX0ZJTEVfVFlQRScsXG5cdFx0XHRpZDogJ2EzYzllZGRhLWRkOWItNDU5Ni1iZTZhLTE1MGVmODEzNzQ1YycsXG5cdFx0fSxcblxuXHRcdHRvb0JpZ0ZpbGU6IHtcblx0XHRcdG1lc3NhZ2U6ICdUaGF0IGZpbGUgaXMgdG9vIGJpZy4nLFxuXHRcdFx0Y29kZTogJ1RPT19CSUdfRklMRScsXG5cdFx0XHRpZDogJ2FlNmU3YTIyLTk3MWItNGI1Mi1iMmJlLWZjMGI5YjEyMWZlOScsXG5cdFx0fSxcblxuXHRcdGVtcHR5RmlsZToge1xuXHRcdFx0bWVzc2FnZTogJ1RoYXQgZmlsZSBpcyBlbXB0eS4nLFxuXHRcdFx0Y29kZTogJ0VNUFRZX0ZJTEUnLFxuXHRcdFx0aWQ6ICc5OWVmZTM2Ny1jZTZlLTRkNDQtOTNmOC01ZmFlN2IwNDAzNTYnLFxuXHRcdH0sXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0ZmlsZUlkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJyB9LFxuXHR9LFxuXHRyZXF1aXJlZDogWydmaWxlSWQnXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLmRyaXZlRmlsZXNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgZHJpdmVGaWxlc1JlcG9zaXRvcnk6IERyaXZlRmlsZXNSZXBvc2l0b3J5LFxuXG5cdFx0cHJpdmF0ZSBxdWV1ZVNlcnZpY2U6IFF1ZXVlU2VydmljZSxcblx0XHRwcml2YXRlIGFjY291bnRNb3ZlU2VydmljZTogQWNjb3VudE1vdmVTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzLCBtZSkgPT4ge1xuXHRcdFx0Y29uc3QgZmlsZSA9IGF3YWl0IHRoaXMuZHJpdmVGaWxlc1JlcG9zaXRvcnkuZmluZE9uZUJ5KHsgaWQ6IHBzLmZpbGVJZCwgdXNlcklkOiBtZS5pZCB9KTtcblxuXHRcdFx0aWYgKGZpbGUgPT0gbnVsbCkgdGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLm5vU3VjaEZpbGUpO1xuXHRcdFx0Ly9pZiAoIWZpbGUudHlwZS5lbmRzV2l0aCgnL2NzdicpKSB0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMudW5leHBlY3RlZEZpbGVUeXBlKTtcblx0XHRcdGlmIChmaWxlLnNpemUgPT09IDApIHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5lbXB0eUZpbGUpO1xuXG5cdFx0XHRjb25zdCBjaGVja01vdmluZyA9IGF3YWl0IHRoaXMuYWNjb3VudE1vdmVTZXJ2aWNlLnZhbGlkYXRlQWxzb0tub3duQXMoXG5cdFx0XHRcdG1lLFxuXHRcdFx0XHQob2xkLCBzcmMpID0+ICEhc3JjLm1vdmVkQXQgJiYgc3JjLm1vdmVkQXQuZ2V0VGltZSgpICsgMTAwMCAqIDYwICogNjAgKiAyID4gRGF0ZS5ub3coKSxcblx0XHRcdFx0dHJ1ZSxcblx0XHRcdCk7XG5cdFx0XHRpZiAoY2hlY2tNb3ZpbmcgPyBmaWxlLnNpemUgPiAzMiAqIDEwMjQgKiAxMDI0IDogZmlsZS5zaXplID4gNjQgKiAxMDI0KSB0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMudG9vQmlnRmlsZSk7XG5cblx0XHRcdHRoaXMucXVldWVTZXJ2aWNlLmNyZWF0ZUltcG9ydFVzZXJMaXN0c0pvYihtZSwgZmlsZS5pZCk7XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwibXMiLCJFbmRwb2ludCIsIlF1ZXVlU2VydmljZSIsIkFjY291bnRNb3ZlU2VydmljZSIsIkRJIiwiQXBpRXJyb3IiLCJtZXRhIiwic2VjdXJlIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJyZXF1aXJlZFJvbGVQb2xpY3kiLCJwcm9oaWJpdE1vdmVkIiwibGltaXQiLCJkdXJhdGlvbiIsIm1heCIsImVycm9ycyIsIm5vU3VjaEZpbGUiLCJtZXNzYWdlIiwiY29kZSIsImlkIiwidW5leHBlY3RlZEZpbGVUeXBlIiwidG9vQmlnRmlsZSIsImVtcHR5RmlsZSIsInBhcmFtRGVmIiwidHlwZSIsInByb3BlcnRpZXMiLCJmaWxlSWQiLCJmb3JtYXQiLCJyZXF1aXJlZCIsImRyaXZlRmlsZXNSZXBvc2l0b3J5IiwicXVldWVTZXJ2aWNlIiwiYWNjb3VudE1vdmVTZXJ2aWNlIiwicHMiLCJtZSIsImZpbGUiLCJmaW5kT25lQnkiLCJ1c2VySWQiLCJzaXplIiwiY2hlY2tNb3ZpbmciLCJ2YWxpZGF0ZUFsc29Lbm93bkFzIiwib2xkIiwic3JjIiwibW92ZWRBdCIsImdldFRpbWUiLCJEYXRlIiwibm93IiwiY3JlYXRlSW1wb3J0VXNlckxpc3RzSm9iIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUNwRCxPQUFPQyxRQUFRLEtBQUs7QUFDcEIsU0FBU0MsUUFBUSxRQUFRLHlCQUFnQztBQUN6RCxTQUFTQyxZQUFZLFFBQVEsbUNBQXlCO0FBQ3RELFNBQVNDLGtCQUFrQixRQUFRLHlDQUErQjtBQUVsRSxTQUFTQyxFQUFFLFFBQVEsNEJBQWtCO0FBQ3JDLFNBQVNDLFFBQVEsUUFBUSxpQkFBaUI7QUFFMUMsT0FBTyxNQUFNQyxPQUFPO0lBQ25CQyxRQUFRO0lBQ1JDLG1CQUFtQjtJQUNuQkMsb0JBQW9CO0lBQ3BCQyxlQUFlO0lBQ2ZDLE9BQU87UUFDTkMsVUFBVVosR0FBRztRQUNiYSxLQUFLO0lBQ047SUFFQUMsUUFBUTtRQUNQQyxZQUFZO1lBQ1hDLFNBQVM7WUFDVEMsTUFBTTtZQUNOQyxJQUFJO1FBQ0w7UUFFQUMsb0JBQW9CO1lBQ25CSCxTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtRQUNMO1FBRUFFLFlBQVk7WUFDWEosU0FBUztZQUNUQyxNQUFNO1lBQ05DLElBQUk7UUFDTDtRQUVBRyxXQUFXO1lBQ1ZMLFNBQVM7WUFDVEMsTUFBTTtZQUNOQyxJQUFJO1FBQ0w7SUFDRDtBQUNELEVBQVc7QUFFWCxPQUFPLE1BQU1JLFdBQVc7SUFDdkJDLE1BQU07SUFDTkMsWUFBWTtRQUNYQyxRQUFRO1lBQUVGLE1BQU07WUFBVUcsUUFBUTtRQUFhO0lBQ2hEO0lBQ0FDLFVBQVU7UUFBQztLQUFTO0FBQ3JCLEVBQVc7QUFHWCxlQUFlLHFCQUFjMUI7Ozs7SUFDNUIsWUFDQyxBQUNRMkIsb0JBQTBDLEVBRWxELEFBQVFDLFlBQTBCLEVBQ2xDLEFBQVFDLGtCQUFzQyxDQUM3QztRQUNELEtBQUssQ0FBQ3hCLE1BQU1nQixVQUFVLE9BQU9TLElBQUlDO1lBQ2hDLE1BQU1DLE9BQU8sTUFBTSxJQUFJLENBQUNMLG9CQUFvQixDQUFDTSxTQUFTLENBQUM7Z0JBQUVoQixJQUFJYSxHQUFHTixNQUFNO2dCQUFFVSxRQUFRSCxHQUFHZCxFQUFFO1lBQUM7WUFFdEYsSUFBSWUsUUFBUSxNQUFNLE1BQU0sSUFBSTVCLFNBQVNDLEtBQUtRLE1BQU0sQ0FBQ0MsVUFBVTtZQUMzRCxzRkFBc0Y7WUFDdEYsSUFBSWtCLEtBQUtHLElBQUksS0FBSyxHQUFHLE1BQU0sSUFBSS9CLFNBQVNDLEtBQUtRLE1BQU0sQ0FBQ08sU0FBUztZQUU3RCxNQUFNZ0IsY0FBYyxNQUFNLElBQUksQ0FBQ1Asa0JBQWtCLENBQUNRLG1CQUFtQixDQUNwRU4sSUFDQSxDQUFDTyxLQUFLQyxNQUFRLENBQUMsQ0FBQ0EsSUFBSUMsT0FBTyxJQUFJRCxJQUFJQyxPQUFPLENBQUNDLE9BQU8sS0FBSyxPQUFPLEtBQUssS0FBSyxJQUFJQyxLQUFLQyxHQUFHLElBQ3BGO1lBRUQsSUFBSVAsY0FBY0osS0FBS0csSUFBSSxHQUFHLEtBQUssT0FBTyxPQUFPSCxLQUFLRyxJQUFJLEdBQUcsS0FBSyxNQUFNLE1BQU0sSUFBSS9CLFNBQVNDLEtBQUtRLE1BQU0sQ0FBQ00sVUFBVTtZQUVqSCxJQUFJLENBQUNTLFlBQVksQ0FBQ2dCLHdCQUF3QixDQUFDYixJQUFJQyxLQUFLZixFQUFFO1FBQ3ZELFNBcEJRVSx1QkFBQUEsMkJBRUFDLGVBQUFBLG1CQUNBQyxxQkFBQUE7SUFrQlQ7QUFDRDs7OzJCQXZCYUYifQ==