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
import { MiGalleryPost } from "../../../../../models/GalleryPost.js";
import { IdService } from "../../../../../core/IdService.js";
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
        max: 20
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
        'title',
        'fileIds'
    ]
};
export default class _class extends Endpoint {
    galleryPostsRepository;
    driveFilesRepository;
    galleryPostEntityService;
    idService;
    constructor(galleryPostsRepository, driveFilesRepository, galleryPostEntityService, idService){
        super(meta, paramDef, async (ps, me)=>{
            const files = (await Promise.all(ps.fileIds.map((fileId)=>this.driveFilesRepository.findOneBy({
                    id: fileId,
                    userId: me.id
                })))).filter((x)=>x != null);
            if (files.length === 0) {
                throw new Error();
            }
            const post = await this.galleryPostsRepository.insertOne(new MiGalleryPost({
                id: this.idService.gen(),
                updatedAt: new Date(),
                title: ps.title,
                description: ps.description,
                userId: me.id,
                isSensitive: ps.isSensitive,
                fileIds: files.map((file)=>file.id)
            }));
            return await this.galleryPostEntityService.pack(post, me);
        }), this.galleryPostsRepository = galleryPostsRepository, this.driveFilesRepository = driveFilesRepository, this.galleryPostEntityService = galleryPostEntityService, this.idService = idService;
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
        typeof GalleryPostEntityService === "undefined" ? Object : GalleryPostEntityService,
        typeof IdService === "undefined" ? Object : IdService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9nYWxsZXJ5L3Bvc3RzL2NyZWF0ZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IG1zIGZyb20gJ21zJztcbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHR5cGUgeyBEcml2ZUZpbGVzUmVwb3NpdG9yeSwgR2FsbGVyeVBvc3RzUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHsgTWlHYWxsZXJ5UG9zdCB9IGZyb20gJ0AvbW9kZWxzL0dhbGxlcnlQb3N0LmpzJztcbmltcG9ydCB0eXBlIHsgTWlEcml2ZUZpbGUgfSBmcm9tICdAL21vZGVscy9Ecml2ZUZpbGUuanMnO1xuaW1wb3J0IHsgSWRTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0lkU2VydmljZS5qcyc7XG5pbXBvcnQgeyBHYWxsZXJ5UG9zdEVudGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvZW50aXRpZXMvR2FsbGVyeVBvc3RFbnRpdHlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcblxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdHRhZ3M6IFsnZ2FsbGVyeSddLFxuXG5cdHJlcXVpcmVDcmVkZW50aWFsOiB0cnVlLFxuXG5cdHByb2hpYml0TW92ZWQ6IHRydWUsXG5cblx0a2luZDogJ3dyaXRlOmdhbGxlcnknLFxuXG5cdGxpbWl0OiB7XG5cdFx0ZHVyYXRpb246IG1zKCcxaG91cicpLFxuXHRcdG1heDogMjAsXG5cdH0sXG5cblx0cmVzOiB7XG5cdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0cmVmOiAnR2FsbGVyeVBvc3QnLFxuXHR9LFxuXG5cdGVycm9yczoge1xuXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0dGl0bGU6IHsgdHlwZTogJ3N0cmluZycsIG1pbkxlbmd0aDogMSB9LFxuXHRcdGRlc2NyaXB0aW9uOiB7IHR5cGU6ICdzdHJpbmcnLCBudWxsYWJsZTogdHJ1ZSB9LFxuXHRcdGZpbGVJZHM6IHsgdHlwZTogJ2FycmF5JywgdW5pcXVlSXRlbXM6IHRydWUsIG1pbkl0ZW1zOiAxLCBtYXhJdGVtczogMzIsIGl0ZW1zOiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcsXG5cdFx0fSB9LFxuXHRcdGlzU2Vuc2l0aXZlOiB7IHR5cGU6ICdib29sZWFuJywgZGVmYXVsdDogZmFsc2UgfSxcblx0fSxcblx0cmVxdWlyZWQ6IFsndGl0bGUnLCAnZmlsZUlkcyddLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkuZ2FsbGVyeVBvc3RzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIGdhbGxlcnlQb3N0c1JlcG9zaXRvcnk6IEdhbGxlcnlQb3N0c1JlcG9zaXRvcnksXG5cblx0XHRASW5qZWN0KERJLmRyaXZlRmlsZXNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgZHJpdmVGaWxlc1JlcG9zaXRvcnk6IERyaXZlRmlsZXNSZXBvc2l0b3J5LFxuXG5cdFx0cHJpdmF0ZSBnYWxsZXJ5UG9zdEVudGl0eVNlcnZpY2U6IEdhbGxlcnlQb3N0RW50aXR5U2VydmljZSxcblx0XHRwcml2YXRlIGlkU2VydmljZTogSWRTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzLCBtZSkgPT4ge1xuXHRcdFx0Y29uc3QgZmlsZXMgPSAoYXdhaXQgUHJvbWlzZS5hbGwocHMuZmlsZUlkcy5tYXAoZmlsZUlkID0+XG5cdFx0XHRcdHRoaXMuZHJpdmVGaWxlc1JlcG9zaXRvcnkuZmluZE9uZUJ5KHtcblx0XHRcdFx0XHRpZDogZmlsZUlkLFxuXHRcdFx0XHRcdHVzZXJJZDogbWUuaWQsXG5cdFx0XHRcdH0pLFxuXHRcdFx0KSkpLmZpbHRlcih4ID0+IHggIT0gbnVsbCk7XG5cblx0XHRcdGlmIChmaWxlcy5sZW5ndGggPT09IDApIHtcblx0XHRcdFx0dGhyb3cgbmV3IEVycm9yKCk7XG5cdFx0XHR9XG5cblx0XHRcdGNvbnN0IHBvc3QgPSBhd2FpdCB0aGlzLmdhbGxlcnlQb3N0c1JlcG9zaXRvcnkuaW5zZXJ0T25lKG5ldyBNaUdhbGxlcnlQb3N0KHtcblx0XHRcdFx0aWQ6IHRoaXMuaWRTZXJ2aWNlLmdlbigpLFxuXHRcdFx0XHR1cGRhdGVkQXQ6IG5ldyBEYXRlKCksXG5cdFx0XHRcdHRpdGxlOiBwcy50aXRsZSxcblx0XHRcdFx0ZGVzY3JpcHRpb246IHBzLmRlc2NyaXB0aW9uLFxuXHRcdFx0XHR1c2VySWQ6IG1lLmlkLFxuXHRcdFx0XHRpc1NlbnNpdGl2ZTogcHMuaXNTZW5zaXRpdmUsXG5cdFx0XHRcdGZpbGVJZHM6IGZpbGVzLm1hcChmaWxlID0+IGZpbGUuaWQpLFxuXHRcdFx0fSkpO1xuXG5cdFx0XHRyZXR1cm4gYXdhaXQgdGhpcy5nYWxsZXJ5UG9zdEVudGl0eVNlcnZpY2UucGFjayhwb3N0LCBtZSk7XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJtcyIsIkluamVjdCIsIkluamVjdGFibGUiLCJFbmRwb2ludCIsIk1pR2FsbGVyeVBvc3QiLCJJZFNlcnZpY2UiLCJHYWxsZXJ5UG9zdEVudGl0eVNlcnZpY2UiLCJESSIsIm1ldGEiLCJ0YWdzIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJwcm9oaWJpdE1vdmVkIiwia2luZCIsImxpbWl0IiwiZHVyYXRpb24iLCJtYXgiLCJyZXMiLCJ0eXBlIiwib3B0aW9uYWwiLCJudWxsYWJsZSIsInJlZiIsImVycm9ycyIsInBhcmFtRGVmIiwicHJvcGVydGllcyIsInRpdGxlIiwibWluTGVuZ3RoIiwiZGVzY3JpcHRpb24iLCJmaWxlSWRzIiwidW5pcXVlSXRlbXMiLCJtaW5JdGVtcyIsIm1heEl0ZW1zIiwiaXRlbXMiLCJmb3JtYXQiLCJpc1NlbnNpdGl2ZSIsImRlZmF1bHQiLCJyZXF1aXJlZCIsImdhbGxlcnlQb3N0c1JlcG9zaXRvcnkiLCJkcml2ZUZpbGVzUmVwb3NpdG9yeSIsImdhbGxlcnlQb3N0RW50aXR5U2VydmljZSIsImlkU2VydmljZSIsInBzIiwibWUiLCJmaWxlcyIsIlByb21pc2UiLCJhbGwiLCJtYXAiLCJmaWxlSWQiLCJmaW5kT25lQnkiLCJpZCIsInVzZXJJZCIsImZpbHRlciIsIngiLCJsZW5ndGgiLCJFcnJvciIsInBvc3QiLCJpbnNlcnRPbmUiLCJnZW4iLCJ1cGRhdGVkQXQiLCJEYXRlIiwiZmlsZSIsInBhY2siXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsT0FBT0EsUUFBUSxLQUFLO0FBQ3BCLFNBQVNDLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUNwRCxTQUFTQyxRQUFRLFFBQVEsNEJBQWdDO0FBRXpELFNBQVNDLGFBQWEsUUFBUSx1Q0FBMEI7QUFFeEQsU0FBU0MsU0FBUyxRQUFRLG1DQUFzQjtBQUNoRCxTQUFTQyx3QkFBd0IsUUFBUSwyREFBOEM7QUFDdkYsU0FBU0MsRUFBRSxRQUFRLCtCQUFrQjtBQUVyQyxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLE1BQU07UUFBQztLQUFVO0lBRWpCQyxtQkFBbUI7SUFFbkJDLGVBQWU7SUFFZkMsTUFBTTtJQUVOQyxPQUFPO1FBQ05DLFVBQVVkLEdBQUc7UUFDYmUsS0FBSztJQUNOO0lBRUFDLEtBQUs7UUFDSkMsTUFBTTtRQUNOQyxVQUFVO1FBQU9DLFVBQVU7UUFDM0JDLEtBQUs7SUFDTjtJQUVBQyxRQUFRLENBRVI7QUFDRCxFQUFXO0FBRVgsT0FBTyxNQUFNQyxXQUFXO0lBQ3ZCTCxNQUFNO0lBQ05NLFlBQVk7UUFDWEMsT0FBTztZQUFFUCxNQUFNO1lBQVVRLFdBQVc7UUFBRTtRQUN0Q0MsYUFBYTtZQUFFVCxNQUFNO1lBQVVFLFVBQVU7UUFBSztRQUM5Q1EsU0FBUztZQUFFVixNQUFNO1lBQVNXLGFBQWE7WUFBTUMsVUFBVTtZQUFHQyxVQUFVO1lBQUlDLE9BQU87Z0JBQzlFZCxNQUFNO2dCQUFVZSxRQUFRO1lBQ3pCO1FBQUU7UUFDRkMsYUFBYTtZQUFFaEIsTUFBTTtZQUFXaUIsU0FBUztRQUFNO0lBQ2hEO0lBQ0FDLFVBQVU7UUFBQztRQUFTO0tBQVU7QUFDL0IsRUFBVztBQUdYLGVBQWUscUJBQWNoQzs7Ozs7SUFDNUIsWUFDQyxBQUNRaUMsc0JBQThDLEVBRXRELEFBQ1FDLG9CQUEwQyxFQUVsRCxBQUFRQyx3QkFBa0QsRUFDMUQsQUFBUUMsU0FBb0IsQ0FDM0I7UUFDRCxLQUFLLENBQUMvQixNQUFNYyxVQUFVLE9BQU9rQixJQUFJQztZQUNoQyxNQUFNQyxRQUFRLEFBQUMsQ0FBQSxNQUFNQyxRQUFRQyxHQUFHLENBQUNKLEdBQUdiLE9BQU8sQ0FBQ2tCLEdBQUcsQ0FBQ0MsQ0FBQUEsU0FDL0MsSUFBSSxDQUFDVCxvQkFBb0IsQ0FBQ1UsU0FBUyxDQUFDO29CQUNuQ0MsSUFBSUY7b0JBQ0pHLFFBQVFSLEdBQUdPLEVBQUU7Z0JBQ2QsSUFDQSxFQUFHRSxNQUFNLENBQUNDLENBQUFBLElBQUtBLEtBQUs7WUFFckIsSUFBSVQsTUFBTVUsTUFBTSxLQUFLLEdBQUc7Z0JBQ3ZCLE1BQU0sSUFBSUM7WUFDWDtZQUVBLE1BQU1DLE9BQU8sTUFBTSxJQUFJLENBQUNsQixzQkFBc0IsQ0FBQ21CLFNBQVMsQ0FBQyxJQUFJbkQsY0FBYztnQkFDMUU0QyxJQUFJLElBQUksQ0FBQ1QsU0FBUyxDQUFDaUIsR0FBRztnQkFDdEJDLFdBQVcsSUFBSUM7Z0JBQ2ZsQyxPQUFPZ0IsR0FBR2hCLEtBQUs7Z0JBQ2ZFLGFBQWFjLEdBQUdkLFdBQVc7Z0JBQzNCdUIsUUFBUVIsR0FBR08sRUFBRTtnQkFDYmYsYUFBYU8sR0FBR1AsV0FBVztnQkFDM0JOLFNBQVNlLE1BQU1HLEdBQUcsQ0FBQ2MsQ0FBQUEsT0FBUUEsS0FBS1gsRUFBRTtZQUNuQztZQUVBLE9BQU8sTUFBTSxJQUFJLENBQUNWLHdCQUF3QixDQUFDc0IsSUFBSSxDQUFDTixNQUFNYjtRQUN2RCxTQS9CUUwseUJBQUFBLDZCQUdBQyx1QkFBQUEsMkJBRUFDLDJCQUFBQSwrQkFDQUMsWUFBQUE7SUEwQlQ7QUFDRDs7OzJCQWxDYUg7MkJBR0FDIn0=