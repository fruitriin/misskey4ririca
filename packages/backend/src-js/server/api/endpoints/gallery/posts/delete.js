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
import { DI } from "../../../../../di-symbols.js";
import { ModerationLogService } from "../../../../../core/ModerationLogService.js";
import { RoleService } from "../../../../../core/RoleService.js";
import { ApiError } from "../../../error.js";
export const meta = {
    tags: [
        'gallery'
    ],
    requireCredential: true,
    kind: 'write:gallery',
    errors: {
        noSuchPost: {
            message: 'No such post.',
            code: 'NO_SUCH_POST',
            id: 'ae52f367-4bd7-4ecd-afc6-5672fff427f5'
        },
        accessDenied: {
            message: 'Access denied.',
            code: 'ACCESS_DENIED',
            id: 'c86e09de-1c48-43ac-a435-1c7e42ed4496'
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        postId: {
            type: 'string',
            format: 'misskey:id'
        }
    },
    required: [
        'postId'
    ]
};
export default class _class extends Endpoint {
    galleryPostsRepository;
    usersRepository;
    moderationLogService;
    roleService;
    constructor(galleryPostsRepository, usersRepository, moderationLogService, roleService){
        super(meta, paramDef, async (ps, me)=>{
            const post = await this.galleryPostsRepository.findOneBy({
                id: ps.postId
            });
            if (post == null) {
                throw new ApiError(meta.errors.noSuchPost);
            }
            if (!await this.roleService.isModerator(me) && post.userId !== me.id) {
                throw new ApiError(meta.errors.accessDenied);
            }
            await this.galleryPostsRepository.delete(post.id);
            if (post.userId !== me.id) {
                const user = await this.usersRepository.findOneByOrFail({
                    id: post.userId
                });
                this.moderationLogService.log(me, 'deleteGalleryPost', {
                    postId: post.id,
                    postUserId: post.userId,
                    postUserUsername: user.username,
                    post
                });
            }
        }), this.galleryPostsRepository = galleryPostsRepository, this.usersRepository = usersRepository, this.moderationLogService = moderationLogService, this.roleService = roleService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.galleryPostsRepository)),
    _ts_param(1, Inject(DI.usersRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof GalleryPostsRepository === "undefined" ? Object : GalleryPostsRepository,
        typeof UsersRepository === "undefined" ? Object : UsersRepository,
        typeof ModerationLogService === "undefined" ? Object : ModerationLogService,
        typeof RoleService === "undefined" ? Object : RoleService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9nYWxsZXJ5L3Bvc3RzL2RlbGV0ZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgdHlwZSB7IEdhbGxlcnlQb3N0c1JlcG9zaXRvcnksIFVzZXJzUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHsgTW9kZXJhdGlvbkxvZ1NlcnZpY2UgfSBmcm9tICdAL2NvcmUvTW9kZXJhdGlvbkxvZ1NlcnZpY2UuanMnO1xuaW1wb3J0IHsgUm9sZVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvUm9sZVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgQXBpRXJyb3IgfSBmcm9tICcuLi8uLi8uLi9lcnJvci5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ2dhbGxlcnknXSxcblxuXHRyZXF1aXJlQ3JlZGVudGlhbDogdHJ1ZSxcblxuXHRraW5kOiAnd3JpdGU6Z2FsbGVyeScsXG5cblx0ZXJyb3JzOiB7XG5cdFx0bm9TdWNoUG9zdDoge1xuXHRcdFx0bWVzc2FnZTogJ05vIHN1Y2ggcG9zdC4nLFxuXHRcdFx0Y29kZTogJ05PX1NVQ0hfUE9TVCcsXG5cdFx0XHRpZDogJ2FlNTJmMzY3LTRiZDctNGVjZC1hZmM2LTU2NzJmZmY0MjdmNScsXG5cdFx0fSxcblxuXHRcdGFjY2Vzc0RlbmllZDoge1xuXHRcdFx0bWVzc2FnZTogJ0FjY2VzcyBkZW5pZWQuJyxcblx0XHRcdGNvZGU6ICdBQ0NFU1NfREVOSUVEJyxcblx0XHRcdGlkOiAnYzg2ZTA5ZGUtMWM0OC00M2FjLWE0MzUtMWM3ZTQyZWQ0NDk2Jyxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdHBvc3RJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcgfSxcblx0fSxcblx0cmVxdWlyZWQ6IFsncG9zdElkJ10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5nYWxsZXJ5UG9zdHNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgZ2FsbGVyeVBvc3RzUmVwb3NpdG9yeTogR2FsbGVyeVBvc3RzUmVwb3NpdG9yeSxcblxuXHRcdEBJbmplY3QoREkudXNlcnNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgdXNlcnNSZXBvc2l0b3J5OiBVc2Vyc1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIG1vZGVyYXRpb25Mb2dTZXJ2aWNlOiBNb2RlcmF0aW9uTG9nU2VydmljZSxcblx0XHRwcml2YXRlIHJvbGVTZXJ2aWNlOiBSb2xlU2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdGNvbnN0IHBvc3QgPSBhd2FpdCB0aGlzLmdhbGxlcnlQb3N0c1JlcG9zaXRvcnkuZmluZE9uZUJ5KHsgaWQ6IHBzLnBvc3RJZCB9KTtcblxuXHRcdFx0aWYgKHBvc3QgPT0gbnVsbCkge1xuXHRcdFx0XHR0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMubm9TdWNoUG9zdCk7XG5cdFx0XHR9XG5cblx0XHRcdGlmICghYXdhaXQgdGhpcy5yb2xlU2VydmljZS5pc01vZGVyYXRvcihtZSkgJiYgcG9zdC51c2VySWQgIT09IG1lLmlkKSB7XG5cdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5hY2Nlc3NEZW5pZWQpO1xuXHRcdFx0fVxuXG5cdFx0XHRhd2FpdCB0aGlzLmdhbGxlcnlQb3N0c1JlcG9zaXRvcnkuZGVsZXRlKHBvc3QuaWQpO1xuXG5cdFx0XHRpZiAocG9zdC51c2VySWQgIT09IG1lLmlkKSB7XG5cdFx0XHRcdGNvbnN0IHVzZXIgPSBhd2FpdCB0aGlzLnVzZXJzUmVwb3NpdG9yeS5maW5kT25lQnlPckZhaWwoeyBpZDogcG9zdC51c2VySWQgfSk7XG5cdFx0XHRcdHRoaXMubW9kZXJhdGlvbkxvZ1NlcnZpY2UubG9nKG1lLCAnZGVsZXRlR2FsbGVyeVBvc3QnLCB7XG5cdFx0XHRcdFx0cG9zdElkOiBwb3N0LmlkLFxuXHRcdFx0XHRcdHBvc3RVc2VySWQ6IHBvc3QudXNlcklkLFxuXHRcdFx0XHRcdHBvc3RVc2VyVXNlcm5hbWU6IHVzZXIudXNlcm5hbWUsXG5cdFx0XHRcdFx0cG9zdCxcblx0XHRcdFx0fSk7XG5cdFx0XHR9XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwiRW5kcG9pbnQiLCJESSIsIk1vZGVyYXRpb25Mb2dTZXJ2aWNlIiwiUm9sZVNlcnZpY2UiLCJBcGlFcnJvciIsIm1ldGEiLCJ0YWdzIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJraW5kIiwiZXJyb3JzIiwibm9TdWNoUG9zdCIsIm1lc3NhZ2UiLCJjb2RlIiwiaWQiLCJhY2Nlc3NEZW5pZWQiLCJwYXJhbURlZiIsInR5cGUiLCJwcm9wZXJ0aWVzIiwicG9zdElkIiwiZm9ybWF0IiwicmVxdWlyZWQiLCJnYWxsZXJ5UG9zdHNSZXBvc2l0b3J5IiwidXNlcnNSZXBvc2l0b3J5IiwibW9kZXJhdGlvbkxvZ1NlcnZpY2UiLCJyb2xlU2VydmljZSIsInBzIiwibWUiLCJwb3N0IiwiZmluZE9uZUJ5IiwiaXNNb2RlcmF0b3IiLCJ1c2VySWQiLCJkZWxldGUiLCJ1c2VyIiwiZmluZE9uZUJ5T3JGYWlsIiwibG9nIiwicG9zdFVzZXJJZCIsInBvc3RVc2VyVXNlcm5hbWUiLCJ1c2VybmFtZSJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsU0FBU0MsUUFBUSxRQUFRLDRCQUFnQztBQUV6RCxTQUFTQyxFQUFFLFFBQVEsK0JBQWtCO0FBQ3JDLFNBQVNDLG9CQUFvQixRQUFRLDhDQUFpQztBQUN0RSxTQUFTQyxXQUFXLFFBQVEscUNBQXdCO0FBQ3BELFNBQVNDLFFBQVEsUUFBUSxvQkFBb0I7QUFFN0MsT0FBTyxNQUFNQyxPQUFPO0lBQ25CQyxNQUFNO1FBQUM7S0FBVTtJQUVqQkMsbUJBQW1CO0lBRW5CQyxNQUFNO0lBRU5DLFFBQVE7UUFDUEMsWUFBWTtZQUNYQyxTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtRQUNMO1FBRUFDLGNBQWM7WUFDYkgsU0FBUztZQUNUQyxNQUFNO1lBQ05DLElBQUk7UUFDTDtJQUNEO0FBQ0QsRUFBVztBQUVYLE9BQU8sTUFBTUUsV0FBVztJQUN2QkMsTUFBTTtJQUNOQyxZQUFZO1FBQ1hDLFFBQVE7WUFBRUYsTUFBTTtZQUFVRyxRQUFRO1FBQWE7SUFDaEQ7SUFDQUMsVUFBVTtRQUFDO0tBQVM7QUFDckIsRUFBVztBQUdYLGVBQWUscUJBQWNwQjs7Ozs7SUFDNUIsWUFDQyxBQUNRcUIsc0JBQThDLEVBRXRELEFBQ1FDLGVBQWdDLEVBRXhDLEFBQVFDLG9CQUEwQyxFQUNsRCxBQUFRQyxXQUF3QixDQUMvQjtRQUNELEtBQUssQ0FBQ25CLE1BQU1VLFVBQVUsT0FBT1UsSUFBSUM7WUFDaEMsTUFBTUMsT0FBTyxNQUFNLElBQUksQ0FBQ04sc0JBQXNCLENBQUNPLFNBQVMsQ0FBQztnQkFBRWYsSUFBSVksR0FBR1AsTUFBTTtZQUFDO1lBRXpFLElBQUlTLFFBQVEsTUFBTTtnQkFDakIsTUFBTSxJQUFJdkIsU0FBU0MsS0FBS0ksTUFBTSxDQUFDQyxVQUFVO1lBQzFDO1lBRUEsSUFBSSxDQUFDLE1BQU0sSUFBSSxDQUFDYyxXQUFXLENBQUNLLFdBQVcsQ0FBQ0gsT0FBT0MsS0FBS0csTUFBTSxLQUFLSixHQUFHYixFQUFFLEVBQUU7Z0JBQ3JFLE1BQU0sSUFBSVQsU0FBU0MsS0FBS0ksTUFBTSxDQUFDSyxZQUFZO1lBQzVDO1lBRUEsTUFBTSxJQUFJLENBQUNPLHNCQUFzQixDQUFDVSxNQUFNLENBQUNKLEtBQUtkLEVBQUU7WUFFaEQsSUFBSWMsS0FBS0csTUFBTSxLQUFLSixHQUFHYixFQUFFLEVBQUU7Z0JBQzFCLE1BQU1tQixPQUFPLE1BQU0sSUFBSSxDQUFDVixlQUFlLENBQUNXLGVBQWUsQ0FBQztvQkFBRXBCLElBQUljLEtBQUtHLE1BQU07Z0JBQUM7Z0JBQzFFLElBQUksQ0FBQ1Asb0JBQW9CLENBQUNXLEdBQUcsQ0FBQ1IsSUFBSSxxQkFBcUI7b0JBQ3REUixRQUFRUyxLQUFLZCxFQUFFO29CQUNmc0IsWUFBWVIsS0FBS0csTUFBTTtvQkFDdkJNLGtCQUFrQkosS0FBS0ssUUFBUTtvQkFDL0JWO2dCQUNEO1lBQ0Q7UUFDRCxTQTlCUU4seUJBQUFBLDZCQUdBQyxrQkFBQUEsc0JBRUFDLHVCQUFBQSwyQkFDQUMsY0FBQUE7SUF5QlQ7QUFDRDs7OzJCQWpDYUg7MkJBR0FDIn0=