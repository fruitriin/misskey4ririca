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
    requiredRolePolicy: 'canImportFollowing',
    prohibitMoved: true,
    limit: {
        duration: ms('1hour'),
        max: 1
    },
    errors: {
        noSuchFile: {
            message: 'No such file.',
            code: 'NO_SUCH_FILE',
            id: 'b98644cf-a5ac-4277-a502-0b8054a709a3'
        },
        unexpectedFileType: {
            message: 'We need csv file.',
            code: 'UNEXPECTED_FILE_TYPE',
            id: '660f3599-bce0-4f95-9dde-311fd841c183'
        },
        tooBigFile: {
            message: 'That file is too big.',
            code: 'TOO_BIG_FILE',
            id: 'dee9d4ed-ad07-43ed-8b34-b2856398bc60'
        },
        emptyFile: {
            message: 'That file is empty.',
            code: 'EMPTY_FILE',
            id: '31a1b42c-06f7-42ae-8a38-a661c5c9f691'
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        fileId: {
            type: 'string',
            format: 'misskey:id'
        },
        withReplies: {
            type: 'boolean'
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
            this.queueService.createImportFollowingJob(me, file.id, ps.withReplies);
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

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9pL2ltcG9ydC1mb2xsb3dpbmcudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCBtcyBmcm9tICdtcyc7XG5pbXBvcnQgeyBFbmRwb2ludCB9IGZyb20gJ0Avc2VydmVyL2FwaS9lbmRwb2ludC1iYXNlLmpzJztcbmltcG9ydCB7IFF1ZXVlU2VydmljZSB9IGZyb20gJ0AvY29yZS9RdWV1ZVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgQWNjb3VudE1vdmVTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0FjY291bnRNb3ZlU2VydmljZS5qcyc7XG5pbXBvcnQgdHlwZSB7IERyaXZlRmlsZXNSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgeyBBcGlFcnJvciB9IGZyb20gJy4uLy4uL2Vycm9yLmpzJztcblxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdHNlY3VyZTogdHJ1ZSxcblx0cmVxdWlyZUNyZWRlbnRpYWw6IHRydWUsXG5cdHJlcXVpcmVkUm9sZVBvbGljeTogJ2NhbkltcG9ydEZvbGxvd2luZycsXG5cdHByb2hpYml0TW92ZWQ6IHRydWUsXG5cdGxpbWl0OiB7XG5cdFx0ZHVyYXRpb246IG1zKCcxaG91cicpLFxuXHRcdG1heDogMSxcblx0fSxcblxuXHRlcnJvcnM6IHtcblx0XHRub1N1Y2hGaWxlOiB7XG5cdFx0XHRtZXNzYWdlOiAnTm8gc3VjaCBmaWxlLicsXG5cdFx0XHRjb2RlOiAnTk9fU1VDSF9GSUxFJyxcblx0XHRcdGlkOiAnYjk4NjQ0Y2YtYTVhYy00Mjc3LWE1MDItMGI4MDU0YTcwOWEzJyxcblx0XHR9LFxuXG5cdFx0dW5leHBlY3RlZEZpbGVUeXBlOiB7XG5cdFx0XHRtZXNzYWdlOiAnV2UgbmVlZCBjc3YgZmlsZS4nLFxuXHRcdFx0Y29kZTogJ1VORVhQRUNURURfRklMRV9UWVBFJyxcblx0XHRcdGlkOiAnNjYwZjM1OTktYmNlMC00Zjk1LTlkZGUtMzExZmQ4NDFjMTgzJyxcblx0XHR9LFxuXG5cdFx0dG9vQmlnRmlsZToge1xuXHRcdFx0bWVzc2FnZTogJ1RoYXQgZmlsZSBpcyB0b28gYmlnLicsXG5cdFx0XHRjb2RlOiAnVE9PX0JJR19GSUxFJyxcblx0XHRcdGlkOiAnZGVlOWQ0ZWQtYWQwNy00M2VkLThiMzQtYjI4NTYzOThiYzYwJyxcblx0XHR9LFxuXG5cdFx0ZW1wdHlGaWxlOiB7XG5cdFx0XHRtZXNzYWdlOiAnVGhhdCBmaWxlIGlzIGVtcHR5LicsXG5cdFx0XHRjb2RlOiAnRU1QVFlfRklMRScsXG5cdFx0XHRpZDogJzMxYTFiNDJjLTA2ZjctNDJhZS04YTM4LWE2NjFjNWM5ZjY5MScsXG5cdFx0fSxcblx0fSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHRmaWxlSWQ6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnIH0sXG5cdFx0d2l0aFJlcGxpZXM6IHsgdHlwZTogJ2Jvb2xlYW4nIH0sXG5cdH0sXG5cdHJlcXVpcmVkOiBbJ2ZpbGVJZCddLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkuZHJpdmVGaWxlc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBkcml2ZUZpbGVzUmVwb3NpdG9yeTogRHJpdmVGaWxlc1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIHF1ZXVlU2VydmljZTogUXVldWVTZXJ2aWNlLFxuXHRcdHByaXZhdGUgYWNjb3VudE1vdmVTZXJ2aWNlOiBBY2NvdW50TW92ZVNlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHRjb25zdCBmaWxlID0gYXdhaXQgdGhpcy5kcml2ZUZpbGVzUmVwb3NpdG9yeS5maW5kT25lQnkoeyBpZDogcHMuZmlsZUlkLCB1c2VySWQ6IG1lLmlkIH0pO1xuXG5cdFx0XHRpZiAoZmlsZSA9PSBudWxsKSB0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMubm9TdWNoRmlsZSk7XG5cdFx0XHQvL2lmICghZmlsZS50eXBlLmVuZHNXaXRoKCcvY3N2JykpIHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy51bmV4cGVjdGVkRmlsZVR5cGUpO1xuXHRcdFx0aWYgKGZpbGUuc2l6ZSA9PT0gMCkgdGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLmVtcHR5RmlsZSk7XG5cblx0XHRcdGNvbnN0IGNoZWNrTW92aW5nID0gYXdhaXQgdGhpcy5hY2NvdW50TW92ZVNlcnZpY2UudmFsaWRhdGVBbHNvS25vd25Bcyhcblx0XHRcdFx0bWUsXG5cdFx0XHRcdChvbGQsIHNyYykgPT4gISFzcmMubW92ZWRBdCAmJiBzcmMubW92ZWRBdC5nZXRUaW1lKCkgKyAxMDAwICogNjAgKiA2MCAqIDIgPiBEYXRlLm5vdygpLFxuXHRcdFx0XHR0cnVlLFxuXHRcdFx0KTtcblx0XHRcdGlmIChjaGVja01vdmluZyA/IGZpbGUuc2l6ZSA+IDMyICogMTAyNCAqIDEwMjQgOiBmaWxlLnNpemUgPiA2NCAqIDEwMjQpIHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy50b29CaWdGaWxlKTtcblxuXHRcdFx0dGhpcy5xdWV1ZVNlcnZpY2UuY3JlYXRlSW1wb3J0Rm9sbG93aW5nSm9iKG1lLCBmaWxlLmlkLCBwcy53aXRoUmVwbGllcyk7XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwibXMiLCJFbmRwb2ludCIsIlF1ZXVlU2VydmljZSIsIkFjY291bnRNb3ZlU2VydmljZSIsIkRJIiwiQXBpRXJyb3IiLCJtZXRhIiwic2VjdXJlIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJyZXF1aXJlZFJvbGVQb2xpY3kiLCJwcm9oaWJpdE1vdmVkIiwibGltaXQiLCJkdXJhdGlvbiIsIm1heCIsImVycm9ycyIsIm5vU3VjaEZpbGUiLCJtZXNzYWdlIiwiY29kZSIsImlkIiwidW5leHBlY3RlZEZpbGVUeXBlIiwidG9vQmlnRmlsZSIsImVtcHR5RmlsZSIsInBhcmFtRGVmIiwidHlwZSIsInByb3BlcnRpZXMiLCJmaWxlSWQiLCJmb3JtYXQiLCJ3aXRoUmVwbGllcyIsInJlcXVpcmVkIiwiZHJpdmVGaWxlc1JlcG9zaXRvcnkiLCJxdWV1ZVNlcnZpY2UiLCJhY2NvdW50TW92ZVNlcnZpY2UiLCJwcyIsIm1lIiwiZmlsZSIsImZpbmRPbmVCeSIsInVzZXJJZCIsInNpemUiLCJjaGVja01vdmluZyIsInZhbGlkYXRlQWxzb0tub3duQXMiLCJvbGQiLCJzcmMiLCJtb3ZlZEF0IiwiZ2V0VGltZSIsIkRhdGUiLCJub3ciLCJjcmVhdGVJbXBvcnRGb2xsb3dpbmdKb2IiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsTUFBTSxFQUFFQyxVQUFVLFFBQVEsaUJBQWlCO0FBQ3BELE9BQU9DLFFBQVEsS0FBSztBQUNwQixTQUFTQyxRQUFRLFFBQVEseUJBQWdDO0FBQ3pELFNBQVNDLFlBQVksUUFBUSxtQ0FBeUI7QUFDdEQsU0FBU0Msa0JBQWtCLFFBQVEseUNBQStCO0FBRWxFLFNBQVNDLEVBQUUsUUFBUSw0QkFBa0I7QUFDckMsU0FBU0MsUUFBUSxRQUFRLGlCQUFpQjtBQUUxQyxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLFFBQVE7SUFDUkMsbUJBQW1CO0lBQ25CQyxvQkFBb0I7SUFDcEJDLGVBQWU7SUFDZkMsT0FBTztRQUNOQyxVQUFVWixHQUFHO1FBQ2JhLEtBQUs7SUFDTjtJQUVBQyxRQUFRO1FBQ1BDLFlBQVk7WUFDWEMsU0FBUztZQUNUQyxNQUFNO1lBQ05DLElBQUk7UUFDTDtRQUVBQyxvQkFBb0I7WUFDbkJILFNBQVM7WUFDVEMsTUFBTTtZQUNOQyxJQUFJO1FBQ0w7UUFFQUUsWUFBWTtZQUNYSixTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtRQUNMO1FBRUFHLFdBQVc7WUFDVkwsU0FBUztZQUNUQyxNQUFNO1lBQ05DLElBQUk7UUFDTDtJQUNEO0FBQ0QsRUFBVztBQUVYLE9BQU8sTUFBTUksV0FBVztJQUN2QkMsTUFBTTtJQUNOQyxZQUFZO1FBQ1hDLFFBQVE7WUFBRUYsTUFBTTtZQUFVRyxRQUFRO1FBQWE7UUFDL0NDLGFBQWE7WUFBRUosTUFBTTtRQUFVO0lBQ2hDO0lBQ0FLLFVBQVU7UUFBQztLQUFTO0FBQ3JCLEVBQVc7QUFHWCxlQUFlLHFCQUFjM0I7Ozs7SUFDNUIsWUFDQyxBQUNRNEIsb0JBQTBDLEVBRWxELEFBQVFDLFlBQTBCLEVBQ2xDLEFBQVFDLGtCQUFzQyxDQUM3QztRQUNELEtBQUssQ0FBQ3pCLE1BQU1nQixVQUFVLE9BQU9VLElBQUlDO1lBQ2hDLE1BQU1DLE9BQU8sTUFBTSxJQUFJLENBQUNMLG9CQUFvQixDQUFDTSxTQUFTLENBQUM7Z0JBQUVqQixJQUFJYyxHQUFHUCxNQUFNO2dCQUFFVyxRQUFRSCxHQUFHZixFQUFFO1lBQUM7WUFFdEYsSUFBSWdCLFFBQVEsTUFBTSxNQUFNLElBQUk3QixTQUFTQyxLQUFLUSxNQUFNLENBQUNDLFVBQVU7WUFDM0Qsc0ZBQXNGO1lBQ3RGLElBQUltQixLQUFLRyxJQUFJLEtBQUssR0FBRyxNQUFNLElBQUloQyxTQUFTQyxLQUFLUSxNQUFNLENBQUNPLFNBQVM7WUFFN0QsTUFBTWlCLGNBQWMsTUFBTSxJQUFJLENBQUNQLGtCQUFrQixDQUFDUSxtQkFBbUIsQ0FDcEVOLElBQ0EsQ0FBQ08sS0FBS0MsTUFBUSxDQUFDLENBQUNBLElBQUlDLE9BQU8sSUFBSUQsSUFBSUMsT0FBTyxDQUFDQyxPQUFPLEtBQUssT0FBTyxLQUFLLEtBQUssSUFBSUMsS0FBS0MsR0FBRyxJQUNwRjtZQUVELElBQUlQLGNBQWNKLEtBQUtHLElBQUksR0FBRyxLQUFLLE9BQU8sT0FBT0gsS0FBS0csSUFBSSxHQUFHLEtBQUssTUFBTSxNQUFNLElBQUloQyxTQUFTQyxLQUFLUSxNQUFNLENBQUNNLFVBQVU7WUFFakgsSUFBSSxDQUFDVSxZQUFZLENBQUNnQix3QkFBd0IsQ0FBQ2IsSUFBSUMsS0FBS2hCLEVBQUUsRUFBRWMsR0FBR0wsV0FBVztRQUN2RSxTQXBCUUUsdUJBQUFBLDJCQUVBQyxlQUFBQSxtQkFDQUMscUJBQUFBO0lBa0JUO0FBQ0Q7OzsyQkF2QmFGIn0=