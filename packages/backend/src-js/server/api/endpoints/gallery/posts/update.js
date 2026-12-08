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
 */ import ms from "ms";
import { Inject, Injectable } from "@nestjs/common";
import { Endpoint } from "../../../endpoint-base.js";
import { GalleryPostEntityService } from "../../../../../core/entities/GalleryPostEntityService.js";
import { DI } from "../../../../../di-symbols.js";
export const meta = {
    tags: [
        'gallery'
    ],
    requireCredential: true,
    prohibitMoved: true,
    kind: 'write:gallery',
    limit: {
        duration: ms('1hour'),
        max: 300
    },
    res: {
        type: 'object',
        optional: false,
        nullable: false,
        ref: 'GalleryPost'
    },
    errors: {}
};
export const paramDef = {
    type: 'object',
    properties: {
        postId: {
            type: 'string',
            format: 'misskey:id'
        },
        title: {
            type: 'string',
            minLength: 1
        },
        description: {
            type: 'string',
            nullable: true
        },
        fileIds: {
            type: 'array',
            uniqueItems: true,
            minItems: 1,
            maxItems: 32,
            items: {
                type: 'string',
                format: 'misskey:id'
            }
        },
        isSensitive: {
            type: 'boolean',
            default: false
        }
    },
    required: [
        'postId'
    ]
};
export default class _class extends Endpoint {
    galleryPostsRepository;
    driveFilesRepository;
    galleryPostEntityService;
    constructor(galleryPostsRepository, driveFilesRepository, galleryPostEntityService){
        super(meta, paramDef, async (ps, me)=>{
            let files;
            if (ps.fileIds) {
                files = (await Promise.all(ps.fileIds.map((fileId)=>this.driveFilesRepository.findOneBy({
                        id: fileId,
                        userId: me.id
                    })))).filter((x)=>x != null);
                if (files.length === 0) {
                    throw new Error();
                }
            }
            await this.galleryPostsRepository.update({
                id: ps.postId,
                userId: me.id
            }, {
                updatedAt: new Date(),
                title: ps.title,
                description: ps.description,
                isSensitive: ps.isSensitive,
                fileIds: files ? files.map((file)=>file.id) : undefined
            });
            const post = await this.galleryPostsRepository.findOneByOrFail({
                id: ps.postId
            });
            return await this.galleryPostEntityService.pack(post, me);
        }), this.galleryPostsRepository = galleryPostsRepository, this.driveFilesRepository = driveFilesRepository, this.galleryPostEntityService = galleryPostEntityService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.galleryPostsRepository)),
    _ts_param(1, Inject(DI.driveFilesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof GalleryPostsRepository === "undefined" ? Object : GalleryPostsRepository,
        typeof DriveFilesRepository === "undefined" ? Object : DriveFilesRepository,
        typeof GalleryPostEntityService === "undefined" ? Object : GalleryPostEntityService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9nYWxsZXJ5L3Bvc3RzL3VwZGF0ZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IG1zIGZyb20gJ21zJztcbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHR5cGUgeyBEcml2ZUZpbGVzUmVwb3NpdG9yeSwgR2FsbGVyeVBvc3RzUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHR5cGUgeyBNaURyaXZlRmlsZSB9IGZyb20gJ0AvbW9kZWxzL0RyaXZlRmlsZS5qcyc7XG5pbXBvcnQgeyBHYWxsZXJ5UG9zdEVudGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvZW50aXRpZXMvR2FsbGVyeVBvc3RFbnRpdHlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcblxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdHRhZ3M6IFsnZ2FsbGVyeSddLFxuXG5cdHJlcXVpcmVDcmVkZW50aWFsOiB0cnVlLFxuXG5cdHByb2hpYml0TW92ZWQ6IHRydWUsXG5cblx0a2luZDogJ3dyaXRlOmdhbGxlcnknLFxuXG5cdGxpbWl0OiB7XG5cdFx0ZHVyYXRpb246IG1zKCcxaG91cicpLFxuXHRcdG1heDogMzAwLFxuXHR9LFxuXG5cdHJlczoge1xuXHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdHJlZjogJ0dhbGxlcnlQb3N0Jyxcblx0fSxcblxuXHRlcnJvcnM6IHtcblxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdHBvc3RJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcgfSxcblx0XHR0aXRsZTogeyB0eXBlOiAnc3RyaW5nJywgbWluTGVuZ3RoOiAxIH0sXG5cdFx0ZGVzY3JpcHRpb246IHsgdHlwZTogJ3N0cmluZycsIG51bGxhYmxlOiB0cnVlIH0sXG5cdFx0ZmlsZUlkczogeyB0eXBlOiAnYXJyYXknLCB1bmlxdWVJdGVtczogdHJ1ZSwgbWluSXRlbXM6IDEsIG1heEl0ZW1zOiAzMiwgaXRlbXM6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJyxcblx0XHR9IH0sXG5cdFx0aXNTZW5zaXRpdmU6IHsgdHlwZTogJ2Jvb2xlYW4nLCBkZWZhdWx0OiBmYWxzZSB9LFxuXHR9LFxuXHRyZXF1aXJlZDogWydwb3N0SWQnXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLmdhbGxlcnlQb3N0c1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBnYWxsZXJ5UG9zdHNSZXBvc2l0b3J5OiBHYWxsZXJ5UG9zdHNSZXBvc2l0b3J5LFxuXG5cdFx0QEluamVjdChESS5kcml2ZUZpbGVzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIGRyaXZlRmlsZXNSZXBvc2l0b3J5OiBEcml2ZUZpbGVzUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgZ2FsbGVyeVBvc3RFbnRpdHlTZXJ2aWNlOiBHYWxsZXJ5UG9zdEVudGl0eVNlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHRsZXQgZmlsZXM6IEFycmF5PE1pRHJpdmVGaWxlPiB8IHVuZGVmaW5lZDtcblxuXHRcdFx0aWYgKHBzLmZpbGVJZHMpIHtcblx0XHRcdFx0ZmlsZXMgPSAoYXdhaXQgUHJvbWlzZS5hbGwocHMuZmlsZUlkcy5tYXAoZmlsZUlkID0+XG5cdFx0XHRcdFx0dGhpcy5kcml2ZUZpbGVzUmVwb3NpdG9yeS5maW5kT25lQnkoe1xuXHRcdFx0XHRcdFx0aWQ6IGZpbGVJZCxcblx0XHRcdFx0XHRcdHVzZXJJZDogbWUuaWQsXG5cdFx0XHRcdFx0fSksXG5cdFx0XHRcdCkpKS5maWx0ZXIoeCA9PiB4ICE9IG51bGwpO1xuXG5cdFx0XHRcdGlmIChmaWxlcy5sZW5ndGggPT09IDApIHtcblx0XHRcdFx0XHR0aHJvdyBuZXcgRXJyb3IoKTtcblx0XHRcdFx0fVxuXHRcdFx0fVxuXG5cdFx0XHRhd2FpdCB0aGlzLmdhbGxlcnlQb3N0c1JlcG9zaXRvcnkudXBkYXRlKHtcblx0XHRcdFx0aWQ6IHBzLnBvc3RJZCxcblx0XHRcdFx0dXNlcklkOiBtZS5pZCxcblx0XHRcdH0sIHtcblx0XHRcdFx0dXBkYXRlZEF0OiBuZXcgRGF0ZSgpLFxuXHRcdFx0XHR0aXRsZTogcHMudGl0bGUsXG5cdFx0XHRcdGRlc2NyaXB0aW9uOiBwcy5kZXNjcmlwdGlvbixcblx0XHRcdFx0aXNTZW5zaXRpdmU6IHBzLmlzU2Vuc2l0aXZlLFxuXHRcdFx0XHRmaWxlSWRzOiBmaWxlcyA/IGZpbGVzLm1hcChmaWxlID0+IGZpbGUuaWQpIDogdW5kZWZpbmVkLFxuXHRcdFx0fSk7XG5cblx0XHRcdGNvbnN0IHBvc3QgPSBhd2FpdCB0aGlzLmdhbGxlcnlQb3N0c1JlcG9zaXRvcnkuZmluZE9uZUJ5T3JGYWlsKHsgaWQ6IHBzLnBvc3RJZCB9KTtcblxuXHRcdFx0cmV0dXJuIGF3YWl0IHRoaXMuZ2FsbGVyeVBvc3RFbnRpdHlTZXJ2aWNlLnBhY2socG9zdCwgbWUpO1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsibXMiLCJJbmplY3QiLCJJbmplY3RhYmxlIiwiRW5kcG9pbnQiLCJHYWxsZXJ5UG9zdEVudGl0eVNlcnZpY2UiLCJESSIsIm1ldGEiLCJ0YWdzIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJwcm9oaWJpdE1vdmVkIiwia2luZCIsImxpbWl0IiwiZHVyYXRpb24iLCJtYXgiLCJyZXMiLCJ0eXBlIiwib3B0aW9uYWwiLCJudWxsYWJsZSIsInJlZiIsImVycm9ycyIsInBhcmFtRGVmIiwicHJvcGVydGllcyIsInBvc3RJZCIsImZvcm1hdCIsInRpdGxlIiwibWluTGVuZ3RoIiwiZGVzY3JpcHRpb24iLCJmaWxlSWRzIiwidW5pcXVlSXRlbXMiLCJtaW5JdGVtcyIsIm1heEl0ZW1zIiwiaXRlbXMiLCJpc1NlbnNpdGl2ZSIsImRlZmF1bHQiLCJyZXF1aXJlZCIsImdhbGxlcnlQb3N0c1JlcG9zaXRvcnkiLCJkcml2ZUZpbGVzUmVwb3NpdG9yeSIsImdhbGxlcnlQb3N0RW50aXR5U2VydmljZSIsInBzIiwibWUiLCJmaWxlcyIsIlByb21pc2UiLCJhbGwiLCJtYXAiLCJmaWxlSWQiLCJmaW5kT25lQnkiLCJpZCIsInVzZXJJZCIsImZpbHRlciIsIngiLCJsZW5ndGgiLCJFcnJvciIsInVwZGF0ZSIsInVwZGF0ZWRBdCIsIkRhdGUiLCJmaWxlIiwidW5kZWZpbmVkIiwicG9zdCIsImZpbmRPbmVCeU9yRmFpbCIsInBhY2siXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsT0FBT0EsUUFBUSxLQUFLO0FBQ3BCLFNBQVNDLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUNwRCxTQUFTQyxRQUFRLFFBQVEsNEJBQWdDO0FBR3pELFNBQVNDLHdCQUF3QixRQUFRLDJEQUE4QztBQUN2RixTQUFTQyxFQUFFLFFBQVEsK0JBQWtCO0FBRXJDLE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsTUFBTTtRQUFDO0tBQVU7SUFFakJDLG1CQUFtQjtJQUVuQkMsZUFBZTtJQUVmQyxNQUFNO0lBRU5DLE9BQU87UUFDTkMsVUFBVVosR0FBRztRQUNiYSxLQUFLO0lBQ047SUFFQUMsS0FBSztRQUNKQyxNQUFNO1FBQ05DLFVBQVU7UUFBT0MsVUFBVTtRQUMzQkMsS0FBSztJQUNOO0lBRUFDLFFBQVEsQ0FFUjtBQUNELEVBQVc7QUFFWCxPQUFPLE1BQU1DLFdBQVc7SUFDdkJMLE1BQU07SUFDTk0sWUFBWTtRQUNYQyxRQUFRO1lBQUVQLE1BQU07WUFBVVEsUUFBUTtRQUFhO1FBQy9DQyxPQUFPO1lBQUVULE1BQU07WUFBVVUsV0FBVztRQUFFO1FBQ3RDQyxhQUFhO1lBQUVYLE1BQU07WUFBVUUsVUFBVTtRQUFLO1FBQzlDVSxTQUFTO1lBQUVaLE1BQU07WUFBU2EsYUFBYTtZQUFNQyxVQUFVO1lBQUdDLFVBQVU7WUFBSUMsT0FBTztnQkFDOUVoQixNQUFNO2dCQUFVUSxRQUFRO1lBQ3pCO1FBQUU7UUFDRlMsYUFBYTtZQUFFakIsTUFBTTtZQUFXa0IsU0FBUztRQUFNO0lBQ2hEO0lBQ0FDLFVBQVU7UUFBQztLQUFTO0FBQ3JCLEVBQVc7QUFHWCxlQUFlLHFCQUFjL0I7Ozs7SUFDNUIsWUFDQyxBQUNRZ0Msc0JBQThDLEVBRXRELEFBQ1FDLG9CQUEwQyxFQUVsRCxBQUFRQyx3QkFBa0QsQ0FDekQ7UUFDRCxLQUFLLENBQUMvQixNQUFNYyxVQUFVLE9BQU9rQixJQUFJQztZQUNoQyxJQUFJQztZQUVKLElBQUlGLEdBQUdYLE9BQU8sRUFBRTtnQkFDZmEsUUFBUSxBQUFDLENBQUEsTUFBTUMsUUFBUUMsR0FBRyxDQUFDSixHQUFHWCxPQUFPLENBQUNnQixHQUFHLENBQUNDLENBQUFBLFNBQ3pDLElBQUksQ0FBQ1Isb0JBQW9CLENBQUNTLFNBQVMsQ0FBQzt3QkFDbkNDLElBQUlGO3dCQUNKRyxRQUFRUixHQUFHTyxFQUFFO29CQUNkLElBQ0EsRUFBR0UsTUFBTSxDQUFDQyxDQUFBQSxJQUFLQSxLQUFLO2dCQUVyQixJQUFJVCxNQUFNVSxNQUFNLEtBQUssR0FBRztvQkFDdkIsTUFBTSxJQUFJQztnQkFDWDtZQUNEO1lBRUEsTUFBTSxJQUFJLENBQUNoQixzQkFBc0IsQ0FBQ2lCLE1BQU0sQ0FBQztnQkFDeENOLElBQUlSLEdBQUdoQixNQUFNO2dCQUNieUIsUUFBUVIsR0FBR08sRUFBRTtZQUNkLEdBQUc7Z0JBQ0ZPLFdBQVcsSUFBSUM7Z0JBQ2Y5QixPQUFPYyxHQUFHZCxLQUFLO2dCQUNmRSxhQUFhWSxHQUFHWixXQUFXO2dCQUMzQk0sYUFBYU0sR0FBR04sV0FBVztnQkFDM0JMLFNBQVNhLFFBQVFBLE1BQU1HLEdBQUcsQ0FBQ1ksQ0FBQUEsT0FBUUEsS0FBS1QsRUFBRSxJQUFJVTtZQUMvQztZQUVBLE1BQU1DLE9BQU8sTUFBTSxJQUFJLENBQUN0QixzQkFBc0IsQ0FBQ3VCLGVBQWUsQ0FBQztnQkFBRVosSUFBSVIsR0FBR2hCLE1BQU07WUFBQztZQUUvRSxPQUFPLE1BQU0sSUFBSSxDQUFDZSx3QkFBd0IsQ0FBQ3NCLElBQUksQ0FBQ0YsTUFBTWxCO1FBQ3ZELFNBckNRSix5QkFBQUEsNkJBR0FDLHVCQUFBQSwyQkFFQUMsMkJBQUFBO0lBaUNUO0FBQ0Q7OzsyQkF4Q2FGOzJCQUdBQyJ9