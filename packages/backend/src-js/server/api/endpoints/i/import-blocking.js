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
    requiredRolePolicy: 'canImportBlocking',
    prohibitMoved: true,
    limit: {
        duration: ms('1hour'),
        max: 1
    },
    errors: {
        noSuchFile: {
            message: 'No such file.',
            code: 'NO_SUCH_FILE',
            id: 'ebb53e5f-6574-9c0c-0b92-7ca6def56d7e'
        },
        unexpectedFileType: {
            message: 'We need csv file.',
            code: 'UNEXPECTED_FILE_TYPE',
            id: 'b6fab7d6-d945-d67c-dfdb-32da1cd12cfe'
        },
        tooBigFile: {
            message: 'That file is too big.',
            code: 'TOO_BIG_FILE',
            id: 'b7fbf0b1-aeef-3b21-29ef-fadd4cb72ccf'
        },
        emptyFile: {
            message: 'That file is empty.',
            code: 'EMPTY_FILE',
            id: '6f3a4dcc-f060-a707-4950-806fbdbe60d6'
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
            this.queueService.createImportBlockingJob(me, file.id);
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

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9pL2ltcG9ydC1ibG9ja2luZy50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IG1zIGZyb20gJ21zJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHsgUXVldWVTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1F1ZXVlU2VydmljZS5qcyc7XG5pbXBvcnQgeyBBY2NvdW50TW92ZVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvQWNjb3VudE1vdmVTZXJ2aWNlLmpzJztcbmltcG9ydCB0eXBlIHsgRHJpdmVGaWxlc1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcbmltcG9ydCB7IEFwaUVycm9yIH0gZnJvbSAnLi4vLi4vZXJyb3IuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0c2VjdXJlOiB0cnVlLFxuXHRyZXF1aXJlQ3JlZGVudGlhbDogdHJ1ZSxcblx0cmVxdWlyZWRSb2xlUG9saWN5OiAnY2FuSW1wb3J0QmxvY2tpbmcnLFxuXHRwcm9oaWJpdE1vdmVkOiB0cnVlLFxuXG5cdGxpbWl0OiB7XG5cdFx0ZHVyYXRpb246IG1zKCcxaG91cicpLFxuXHRcdG1heDogMSxcblx0fSxcblxuXHRlcnJvcnM6IHtcblx0XHRub1N1Y2hGaWxlOiB7XG5cdFx0XHRtZXNzYWdlOiAnTm8gc3VjaCBmaWxlLicsXG5cdFx0XHRjb2RlOiAnTk9fU1VDSF9GSUxFJyxcblx0XHRcdGlkOiAnZWJiNTNlNWYtNjU3NC05YzBjLTBiOTItN2NhNmRlZjU2ZDdlJyxcblx0XHR9LFxuXG5cdFx0dW5leHBlY3RlZEZpbGVUeXBlOiB7XG5cdFx0XHRtZXNzYWdlOiAnV2UgbmVlZCBjc3YgZmlsZS4nLFxuXHRcdFx0Y29kZTogJ1VORVhQRUNURURfRklMRV9UWVBFJyxcblx0XHRcdGlkOiAnYjZmYWI3ZDYtZDk0NS1kNjdjLWRmZGItMzJkYTFjZDEyY2ZlJyxcblx0XHR9LFxuXG5cdFx0dG9vQmlnRmlsZToge1xuXHRcdFx0bWVzc2FnZTogJ1RoYXQgZmlsZSBpcyB0b28gYmlnLicsXG5cdFx0XHRjb2RlOiAnVE9PX0JJR19GSUxFJyxcblx0XHRcdGlkOiAnYjdmYmYwYjEtYWVlZi0zYjIxLTI5ZWYtZmFkZDRjYjcyY2NmJyxcblx0XHR9LFxuXG5cdFx0ZW1wdHlGaWxlOiB7XG5cdFx0XHRtZXNzYWdlOiAnVGhhdCBmaWxlIGlzIGVtcHR5LicsXG5cdFx0XHRjb2RlOiAnRU1QVFlfRklMRScsXG5cdFx0XHRpZDogJzZmM2E0ZGNjLWYwNjAtYTcwNy00OTUwLTgwNmZiZGJlNjBkNicsXG5cdFx0fSxcblx0fSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHRmaWxlSWQ6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnIH0sXG5cdH0sXG5cdHJlcXVpcmVkOiBbJ2ZpbGVJZCddLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkuZHJpdmVGaWxlc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBkcml2ZUZpbGVzUmVwb3NpdG9yeTogRHJpdmVGaWxlc1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIHF1ZXVlU2VydmljZTogUXVldWVTZXJ2aWNlLFxuXHRcdHByaXZhdGUgYWNjb3VudE1vdmVTZXJ2aWNlOiBBY2NvdW50TW92ZVNlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHRjb25zdCBmaWxlID0gYXdhaXQgdGhpcy5kcml2ZUZpbGVzUmVwb3NpdG9yeS5maW5kT25lQnkoeyBpZDogcHMuZmlsZUlkLCB1c2VySWQ6IG1lLmlkIH0pO1xuXG5cdFx0XHRpZiAoZmlsZSA9PSBudWxsKSB0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMubm9TdWNoRmlsZSk7XG5cdFx0XHQvL2lmICghZmlsZS50eXBlLmVuZHNXaXRoKCcvY3N2JykpIHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy51bmV4cGVjdGVkRmlsZVR5cGUpO1xuXHRcdFx0aWYgKGZpbGUuc2l6ZSA9PT0gMCkgdGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLmVtcHR5RmlsZSk7XG5cblx0XHRcdGNvbnN0IGNoZWNrTW92aW5nID0gYXdhaXQgdGhpcy5hY2NvdW50TW92ZVNlcnZpY2UudmFsaWRhdGVBbHNvS25vd25Bcyhcblx0XHRcdFx0bWUsXG5cdFx0XHRcdChvbGQsIHNyYykgPT4gISFzcmMubW92ZWRBdCAmJiBzcmMubW92ZWRBdC5nZXRUaW1lKCkgKyAxMDAwICogNjAgKiA2MCAqIDIgPiBEYXRlLm5vdygpLFxuXHRcdFx0XHR0cnVlLFxuXHRcdFx0KTtcblx0XHRcdGlmIChjaGVja01vdmluZyA/IGZpbGUuc2l6ZSA+IDMyICogMTAyNCAqIDEwMjQgOiBmaWxlLnNpemUgPiA2NCAqIDEwMjQpIHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy50b29CaWdGaWxlKTtcblxuXHRcdFx0dGhpcy5xdWV1ZVNlcnZpY2UuY3JlYXRlSW1wb3J0QmxvY2tpbmdKb2IobWUsIGZpbGUuaWQpO1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIm1zIiwiRW5kcG9pbnQiLCJRdWV1ZVNlcnZpY2UiLCJBY2NvdW50TW92ZVNlcnZpY2UiLCJESSIsIkFwaUVycm9yIiwibWV0YSIsInNlY3VyZSIsInJlcXVpcmVDcmVkZW50aWFsIiwicmVxdWlyZWRSb2xlUG9saWN5IiwicHJvaGliaXRNb3ZlZCIsImxpbWl0IiwiZHVyYXRpb24iLCJtYXgiLCJlcnJvcnMiLCJub1N1Y2hGaWxlIiwibWVzc2FnZSIsImNvZGUiLCJpZCIsInVuZXhwZWN0ZWRGaWxlVHlwZSIsInRvb0JpZ0ZpbGUiLCJlbXB0eUZpbGUiLCJwYXJhbURlZiIsInR5cGUiLCJwcm9wZXJ0aWVzIiwiZmlsZUlkIiwiZm9ybWF0IiwicmVxdWlyZWQiLCJkcml2ZUZpbGVzUmVwb3NpdG9yeSIsInF1ZXVlU2VydmljZSIsImFjY291bnRNb3ZlU2VydmljZSIsInBzIiwibWUiLCJmaWxlIiwiZmluZE9uZUJ5IiwidXNlcklkIiwic2l6ZSIsImNoZWNrTW92aW5nIiwidmFsaWRhdGVBbHNvS25vd25BcyIsIm9sZCIsInNyYyIsIm1vdmVkQXQiLCJnZXRUaW1lIiwiRGF0ZSIsIm5vdyIsImNyZWF0ZUltcG9ydEJsb2NraW5nSm9iIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUNwRCxPQUFPQyxRQUFRLEtBQUs7QUFDcEIsU0FBU0MsUUFBUSxRQUFRLHlCQUFnQztBQUN6RCxTQUFTQyxZQUFZLFFBQVEsbUNBQXlCO0FBQ3RELFNBQVNDLGtCQUFrQixRQUFRLHlDQUErQjtBQUVsRSxTQUFTQyxFQUFFLFFBQVEsNEJBQWtCO0FBQ3JDLFNBQVNDLFFBQVEsUUFBUSxpQkFBaUI7QUFFMUMsT0FBTyxNQUFNQyxPQUFPO0lBQ25CQyxRQUFRO0lBQ1JDLG1CQUFtQjtJQUNuQkMsb0JBQW9CO0lBQ3BCQyxlQUFlO0lBRWZDLE9BQU87UUFDTkMsVUFBVVosR0FBRztRQUNiYSxLQUFLO0lBQ047SUFFQUMsUUFBUTtRQUNQQyxZQUFZO1lBQ1hDLFNBQVM7WUFDVEMsTUFBTTtZQUNOQyxJQUFJO1FBQ0w7UUFFQUMsb0JBQW9CO1lBQ25CSCxTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtRQUNMO1FBRUFFLFlBQVk7WUFDWEosU0FBUztZQUNUQyxNQUFNO1lBQ05DLElBQUk7UUFDTDtRQUVBRyxXQUFXO1lBQ1ZMLFNBQVM7WUFDVEMsTUFBTTtZQUNOQyxJQUFJO1FBQ0w7SUFDRDtBQUNELEVBQVc7QUFFWCxPQUFPLE1BQU1JLFdBQVc7SUFDdkJDLE1BQU07SUFDTkMsWUFBWTtRQUNYQyxRQUFRO1lBQUVGLE1BQU07WUFBVUcsUUFBUTtRQUFhO0lBQ2hEO0lBQ0FDLFVBQVU7UUFBQztLQUFTO0FBQ3JCLEVBQVc7QUFHWCxlQUFlLHFCQUFjMUI7Ozs7SUFDNUIsWUFDQyxBQUNRMkIsb0JBQTBDLEVBRWxELEFBQVFDLFlBQTBCLEVBQ2xDLEFBQVFDLGtCQUFzQyxDQUM3QztRQUNELEtBQUssQ0FBQ3hCLE1BQU1nQixVQUFVLE9BQU9TLElBQUlDO1lBQ2hDLE1BQU1DLE9BQU8sTUFBTSxJQUFJLENBQUNMLG9CQUFvQixDQUFDTSxTQUFTLENBQUM7Z0JBQUVoQixJQUFJYSxHQUFHTixNQUFNO2dCQUFFVSxRQUFRSCxHQUFHZCxFQUFFO1lBQUM7WUFFdEYsSUFBSWUsUUFBUSxNQUFNLE1BQU0sSUFBSTVCLFNBQVNDLEtBQUtRLE1BQU0sQ0FBQ0MsVUFBVTtZQUMzRCxzRkFBc0Y7WUFDdEYsSUFBSWtCLEtBQUtHLElBQUksS0FBSyxHQUFHLE1BQU0sSUFBSS9CLFNBQVNDLEtBQUtRLE1BQU0sQ0FBQ08sU0FBUztZQUU3RCxNQUFNZ0IsY0FBYyxNQUFNLElBQUksQ0FBQ1Asa0JBQWtCLENBQUNRLG1CQUFtQixDQUNwRU4sSUFDQSxDQUFDTyxLQUFLQyxNQUFRLENBQUMsQ0FBQ0EsSUFBSUMsT0FBTyxJQUFJRCxJQUFJQyxPQUFPLENBQUNDLE9BQU8sS0FBSyxPQUFPLEtBQUssS0FBSyxJQUFJQyxLQUFLQyxHQUFHLElBQ3BGO1lBRUQsSUFBSVAsY0FBY0osS0FBS0csSUFBSSxHQUFHLEtBQUssT0FBTyxPQUFPSCxLQUFLRyxJQUFJLEdBQUcsS0FBSyxNQUFNLE1BQU0sSUFBSS9CLFNBQVNDLEtBQUtRLE1BQU0sQ0FBQ00sVUFBVTtZQUVqSCxJQUFJLENBQUNTLFlBQVksQ0FBQ2dCLHVCQUF1QixDQUFDYixJQUFJQyxLQUFLZixFQUFFO1FBQ3RELFNBcEJRVSx1QkFBQUEsMkJBRUFDLGVBQUFBLG1CQUNBQyxxQkFBQUE7SUFrQlQ7QUFDRDs7OzJCQXZCYUYifQ==