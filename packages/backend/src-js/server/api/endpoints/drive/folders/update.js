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
import { DriveFolderEntityService } from "../../../../../core/entities/DriveFolderEntityService.js";
import { GlobalEventService } from "../../../../../core/GlobalEventService.js";
import { DI } from "../../../../../di-symbols.js";
import { ApiError } from "../../../error.js";
export const meta = {
    tags: [
        'drive'
    ],
    requireCredential: true,
    kind: 'write:drive',
    errors: {
        noSuchFolder: {
            message: 'No such folder.',
            code: 'NO_SUCH_FOLDER',
            id: 'f7974dac-2c0d-4a27-926e-23583b28e98e'
        },
        noSuchParentFolder: {
            message: 'No such parent folder.',
            code: 'NO_SUCH_PARENT_FOLDER',
            id: 'ce104e3a-faaf-49d5-b459-10ff0cbbcaa1'
        },
        recursiveNesting: {
            message: 'It can not be structured like nesting folders recursively.',
            code: 'RECURSIVE_NESTING',
            id: 'dbeb024837894013aed44279f9199740'
        }
    },
    res: {
        type: 'object',
        optional: false,
        nullable: false,
        ref: 'DriveFolder'
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        folderId: {
            type: 'string',
            format: 'misskey:id'
        },
        name: {
            type: 'string',
            maxLength: 200
        },
        parentId: {
            type: 'string',
            format: 'misskey:id',
            nullable: true
        }
    },
    required: [
        'folderId'
    ]
};
export default class _class extends Endpoint {
    driveFoldersRepository;
    driveFolderEntityService;
    globalEventService;
    constructor(driveFoldersRepository, driveFolderEntityService, globalEventService){
        super(meta, paramDef, async (ps, me)=>{
            // Fetch folder
            const folder = await this.driveFoldersRepository.findOneBy({
                id: ps.folderId,
                userId: me.id
            });
            if (folder == null) {
                throw new ApiError(meta.errors.noSuchFolder);
            }
            if (ps.name) folder.name = ps.name;
            if (ps.parentId !== undefined) {
                if (ps.parentId === folder.id) {
                    throw new ApiError(meta.errors.recursiveNesting);
                } else if (ps.parentId === null) {
                    folder.parentId = null;
                } else {
                    // Get parent folder
                    const parent = await this.driveFoldersRepository.findOneBy({
                        id: ps.parentId,
                        userId: me.id
                    });
                    if (parent == null) {
                        throw new ApiError(meta.errors.noSuchParentFolder);
                    }
                    // Check if the circular reference will occur
                    const checkCircle = async (folderId)=>{
                        const folder2 = await this.driveFoldersRepository.findOneByOrFail({
                            id: folderId
                        });
                        if (folder2.id === folder.id) {
                            return true;
                        } else if (folder2.parentId) {
                            return await checkCircle(folder2.parentId);
                        } else {
                            return false;
                        }
                    };
                    if (parent.parentId !== null) {
                        if (await checkCircle(parent.parentId)) {
                            throw new ApiError(meta.errors.recursiveNesting);
                        }
                    }
                    folder.parentId = parent.id;
                }
            }
            // Update
            this.driveFoldersRepository.update(folder.id, {
                name: folder.name,
                parentId: folder.parentId
            });
            const folderObj = await this.driveFolderEntityService.pack(folder);
            // Publish folderUpdated event
            this.globalEventService.publishDriveStream(me.id, 'folderUpdated', folderObj);
            return folderObj;
        }), this.driveFoldersRepository = driveFoldersRepository, this.driveFolderEntityService = driveFolderEntityService, this.globalEventService = globalEventService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.driveFoldersRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof DriveFoldersRepository === "undefined" ? Object : DriveFoldersRepository,
        typeof DriveFolderEntityService === "undefined" ? Object : DriveFolderEntityService,
        typeof GlobalEventService === "undefined" ? Object : GlobalEventService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9kcml2ZS9mb2xkZXJzL3VwZGF0ZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgdHlwZSB7IERyaXZlRm9sZGVyc1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB7IERyaXZlRm9sZGVyRW50aXR5U2VydmljZSB9IGZyb20gJ0AvY29yZS9lbnRpdGllcy9Ecml2ZUZvbGRlckVudGl0eVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgR2xvYmFsRXZlbnRTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0dsb2JhbEV2ZW50U2VydmljZS5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgeyBBcGlFcnJvciB9IGZyb20gJy4uLy4uLy4uL2Vycm9yLmpzJztcblxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdHRhZ3M6IFsnZHJpdmUnXSxcblxuXHRyZXF1aXJlQ3JlZGVudGlhbDogdHJ1ZSxcblxuXHRraW5kOiAnd3JpdGU6ZHJpdmUnLFxuXG5cdGVycm9yczoge1xuXHRcdG5vU3VjaEZvbGRlcjoge1xuXHRcdFx0bWVzc2FnZTogJ05vIHN1Y2ggZm9sZGVyLicsXG5cdFx0XHRjb2RlOiAnTk9fU1VDSF9GT0xERVInLFxuXHRcdFx0aWQ6ICdmNzk3NGRhYy0yYzBkLTRhMjctOTI2ZS0yMzU4M2IyOGU5OGUnLFxuXHRcdH0sXG5cblx0XHRub1N1Y2hQYXJlbnRGb2xkZXI6IHtcblx0XHRcdG1lc3NhZ2U6ICdObyBzdWNoIHBhcmVudCBmb2xkZXIuJyxcblx0XHRcdGNvZGU6ICdOT19TVUNIX1BBUkVOVF9GT0xERVInLFxuXHRcdFx0aWQ6ICdjZTEwNGUzYS1mYWFmLTQ5ZDUtYjQ1OS0xMGZmMGNiYmNhYTEnLFxuXHRcdH0sXG5cblx0XHRyZWN1cnNpdmVOZXN0aW5nOiB7XG5cdFx0XHRtZXNzYWdlOiAnSXQgY2FuIG5vdCBiZSBzdHJ1Y3R1cmVkIGxpa2UgbmVzdGluZyBmb2xkZXJzIHJlY3Vyc2l2ZWx5LicsXG5cdFx0XHRjb2RlOiAnUkVDVVJTSVZFX05FU1RJTkcnLFxuXHRcdFx0aWQ6ICdkYmViMDI0ODM3ODk0MDEzYWVkNDQyNzlmOTE5OTc0MCcsXG5cdFx0fSxcblx0fSxcblxuXHRyZXM6IHtcblx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRyZWY6ICdEcml2ZUZvbGRlcicsXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0Zm9sZGVySWQ6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnIH0sXG5cdFx0bmFtZTogeyB0eXBlOiAnc3RyaW5nJywgbWF4TGVuZ3RoOiAyMDAgfSxcblx0XHRwYXJlbnRJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcsIG51bGxhYmxlOiB0cnVlIH0sXG5cdH0sXG5cdHJlcXVpcmVkOiBbJ2ZvbGRlcklkJ10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5kcml2ZUZvbGRlcnNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgZHJpdmVGb2xkZXJzUmVwb3NpdG9yeTogRHJpdmVGb2xkZXJzUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgZHJpdmVGb2xkZXJFbnRpdHlTZXJ2aWNlOiBEcml2ZUZvbGRlckVudGl0eVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBnbG9iYWxFdmVudFNlcnZpY2U6IEdsb2JhbEV2ZW50U2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdC8vIEZldGNoIGZvbGRlclxuXHRcdFx0Y29uc3QgZm9sZGVyID0gYXdhaXQgdGhpcy5kcml2ZUZvbGRlcnNSZXBvc2l0b3J5LmZpbmRPbmVCeSh7XG5cdFx0XHRcdGlkOiBwcy5mb2xkZXJJZCxcblx0XHRcdFx0dXNlcklkOiBtZS5pZCxcblx0XHRcdH0pO1xuXG5cdFx0XHRpZiAoZm9sZGVyID09IG51bGwpIHtcblx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLm5vU3VjaEZvbGRlcik7XG5cdFx0XHR9XG5cblx0XHRcdGlmIChwcy5uYW1lKSBmb2xkZXIubmFtZSA9IHBzLm5hbWU7XG5cblx0XHRcdGlmIChwcy5wYXJlbnRJZCAhPT0gdW5kZWZpbmVkKSB7XG5cdFx0XHRcdGlmIChwcy5wYXJlbnRJZCA9PT0gZm9sZGVyLmlkKSB7XG5cdFx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLnJlY3Vyc2l2ZU5lc3RpbmcpO1xuXHRcdFx0XHR9IGVsc2UgaWYgKHBzLnBhcmVudElkID09PSBudWxsKSB7XG5cdFx0XHRcdFx0Zm9sZGVyLnBhcmVudElkID0gbnVsbDtcblx0XHRcdFx0fSBlbHNlIHtcblx0XHRcdFx0XHQvLyBHZXQgcGFyZW50IGZvbGRlclxuXHRcdFx0XHRcdGNvbnN0IHBhcmVudCA9IGF3YWl0IHRoaXMuZHJpdmVGb2xkZXJzUmVwb3NpdG9yeS5maW5kT25lQnkoe1xuXHRcdFx0XHRcdFx0aWQ6IHBzLnBhcmVudElkLFxuXHRcdFx0XHRcdFx0dXNlcklkOiBtZS5pZCxcblx0XHRcdFx0XHR9KTtcblxuXHRcdFx0XHRcdGlmIChwYXJlbnQgPT0gbnVsbCkge1xuXHRcdFx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLm5vU3VjaFBhcmVudEZvbGRlcik7XG5cdFx0XHRcdFx0fVxuXG5cdFx0XHRcdFx0Ly8gQ2hlY2sgaWYgdGhlIGNpcmN1bGFyIHJlZmVyZW5jZSB3aWxsIG9jY3VyXG5cdFx0XHRcdFx0Y29uc3QgY2hlY2tDaXJjbGUgPSBhc3luYyAoZm9sZGVySWQ6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbj4gPT4ge1xuXHRcdFx0XHRcdFx0Y29uc3QgZm9sZGVyMiA9IGF3YWl0IHRoaXMuZHJpdmVGb2xkZXJzUmVwb3NpdG9yeS5maW5kT25lQnlPckZhaWwoe1xuXHRcdFx0XHRcdFx0XHRpZDogZm9sZGVySWQsXG5cdFx0XHRcdFx0XHR9KTtcblxuXHRcdFx0XHRcdFx0aWYgKGZvbGRlcjIuaWQgPT09IGZvbGRlci5pZCkge1xuXHRcdFx0XHRcdFx0XHRyZXR1cm4gdHJ1ZTtcblx0XHRcdFx0XHRcdH0gZWxzZSBpZiAoZm9sZGVyMi5wYXJlbnRJZCkge1xuXHRcdFx0XHRcdFx0XHRyZXR1cm4gYXdhaXQgY2hlY2tDaXJjbGUoZm9sZGVyMi5wYXJlbnRJZCk7XG5cdFx0XHRcdFx0XHR9IGVsc2Uge1xuXHRcdFx0XHRcdFx0XHRyZXR1cm4gZmFsc2U7XG5cdFx0XHRcdFx0XHR9XG5cdFx0XHRcdFx0fTtcblxuXHRcdFx0XHRcdGlmIChwYXJlbnQucGFyZW50SWQgIT09IG51bGwpIHtcblx0XHRcdFx0XHRcdGlmIChhd2FpdCBjaGVja0NpcmNsZShwYXJlbnQucGFyZW50SWQpKSB7XG5cdFx0XHRcdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5yZWN1cnNpdmVOZXN0aW5nKTtcblx0XHRcdFx0XHRcdH1cblx0XHRcdFx0XHR9XG5cblx0XHRcdFx0XHRmb2xkZXIucGFyZW50SWQgPSBwYXJlbnQuaWQ7XG5cdFx0XHRcdH1cblx0XHRcdH1cblxuXHRcdFx0Ly8gVXBkYXRlXG5cdFx0XHR0aGlzLmRyaXZlRm9sZGVyc1JlcG9zaXRvcnkudXBkYXRlKGZvbGRlci5pZCwge1xuXHRcdFx0XHRuYW1lOiBmb2xkZXIubmFtZSxcblx0XHRcdFx0cGFyZW50SWQ6IGZvbGRlci5wYXJlbnRJZCxcblx0XHRcdH0pO1xuXG5cdFx0XHRjb25zdCBmb2xkZXJPYmogPSBhd2FpdCB0aGlzLmRyaXZlRm9sZGVyRW50aXR5U2VydmljZS5wYWNrKGZvbGRlcik7XG5cblx0XHRcdC8vIFB1Ymxpc2ggZm9sZGVyVXBkYXRlZCBldmVudFxuXHRcdFx0dGhpcy5nbG9iYWxFdmVudFNlcnZpY2UucHVibGlzaERyaXZlU3RyZWFtKG1lLmlkLCAnZm9sZGVyVXBkYXRlZCcsIGZvbGRlck9iaik7XG5cblx0XHRcdHJldHVybiBmb2xkZXJPYmo7XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwiRW5kcG9pbnQiLCJEcml2ZUZvbGRlckVudGl0eVNlcnZpY2UiLCJHbG9iYWxFdmVudFNlcnZpY2UiLCJESSIsIkFwaUVycm9yIiwibWV0YSIsInRhZ3MiLCJyZXF1aXJlQ3JlZGVudGlhbCIsImtpbmQiLCJlcnJvcnMiLCJub1N1Y2hGb2xkZXIiLCJtZXNzYWdlIiwiY29kZSIsImlkIiwibm9TdWNoUGFyZW50Rm9sZGVyIiwicmVjdXJzaXZlTmVzdGluZyIsInJlcyIsInR5cGUiLCJvcHRpb25hbCIsIm51bGxhYmxlIiwicmVmIiwicGFyYW1EZWYiLCJwcm9wZXJ0aWVzIiwiZm9sZGVySWQiLCJmb3JtYXQiLCJuYW1lIiwibWF4TGVuZ3RoIiwicGFyZW50SWQiLCJyZXF1aXJlZCIsImRyaXZlRm9sZGVyc1JlcG9zaXRvcnkiLCJkcml2ZUZvbGRlckVudGl0eVNlcnZpY2UiLCJnbG9iYWxFdmVudFNlcnZpY2UiLCJwcyIsIm1lIiwiZm9sZGVyIiwiZmluZE9uZUJ5IiwidXNlcklkIiwidW5kZWZpbmVkIiwicGFyZW50IiwiY2hlY2tDaXJjbGUiLCJmb2xkZXIyIiwiZmluZE9uZUJ5T3JGYWlsIiwidXBkYXRlIiwiZm9sZGVyT2JqIiwicGFjayIsInB1Ymxpc2hEcml2ZVN0cmVhbSJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsU0FBU0MsUUFBUSxRQUFRLDRCQUFnQztBQUV6RCxTQUFTQyx3QkFBd0IsUUFBUSwyREFBOEM7QUFDdkYsU0FBU0Msa0JBQWtCLFFBQVEsNENBQStCO0FBQ2xFLFNBQVNDLEVBQUUsUUFBUSwrQkFBa0I7QUFDckMsU0FBU0MsUUFBUSxRQUFRLG9CQUFvQjtBQUU3QyxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLE1BQU07UUFBQztLQUFRO0lBRWZDLG1CQUFtQjtJQUVuQkMsTUFBTTtJQUVOQyxRQUFRO1FBQ1BDLGNBQWM7WUFDYkMsU0FBUztZQUNUQyxNQUFNO1lBQ05DLElBQUk7UUFDTDtRQUVBQyxvQkFBb0I7WUFDbkJILFNBQVM7WUFDVEMsTUFBTTtZQUNOQyxJQUFJO1FBQ0w7UUFFQUUsa0JBQWtCO1lBQ2pCSixTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtRQUNMO0lBQ0Q7SUFFQUcsS0FBSztRQUNKQyxNQUFNO1FBQ05DLFVBQVU7UUFBT0MsVUFBVTtRQUMzQkMsS0FBSztJQUNOO0FBQ0QsRUFBVztBQUVYLE9BQU8sTUFBTUMsV0FBVztJQUN2QkosTUFBTTtJQUNOSyxZQUFZO1FBQ1hDLFVBQVU7WUFBRU4sTUFBTTtZQUFVTyxRQUFRO1FBQWE7UUFDakRDLE1BQU07WUFBRVIsTUFBTTtZQUFVUyxXQUFXO1FBQUk7UUFDdkNDLFVBQVU7WUFBRVYsTUFBTTtZQUFVTyxRQUFRO1lBQWNMLFVBQVU7UUFBSztJQUNsRTtJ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