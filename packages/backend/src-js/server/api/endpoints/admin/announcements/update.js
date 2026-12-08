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
import { AnnouncementService } from "../../../../../core/AnnouncementService.js";
import { ApiError } from "../../../error.js";
export const meta = {
    tags: [
        'admin'
    ],
    requireCredential: true,
    requireModerator: true,
    kind: 'write:admin:announcements',
    errors: {
        noSuchAnnouncement: {
            message: 'No such announcement.',
            code: 'NO_SUCH_ANNOUNCEMENT',
            id: 'd3aae5a7-6372-4cb4-b61c-f511ffc2d7cc'
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        id: {
            type: 'string',
            format: 'misskey:id'
        },
        title: {
            type: 'string',
            minLength: 1
        },
        text: {
            type: 'string',
            minLength: 1
        },
        imageUrl: {
            type: 'string',
            nullable: true,
            minLength: 0
        },
        icon: {
            type: 'string',
            enum: [
                'info',
                'warning',
                'error',
                'success'
            ]
        },
        display: {
            type: 'string',
            enum: [
                'normal',
                'banner',
                'dialog'
            ]
        },
        forExistingUsers: {
            type: 'boolean'
        },
        silence: {
            type: 'boolean'
        },
        needConfirmationToRead: {
            type: 'boolean'
        },
        isActive: {
            type: 'boolean'
        }
    },
    required: [
        'id'
    ]
};
export default class _class extends Endpoint {
    announcementsRepository;
    announcementService;
    constructor(announcementsRepository, announcementService){
        super(meta, paramDef, async (ps, me)=>{
            const announcement = await this.announcementsRepository.findOneBy({
                id: ps.id
            });
            if (announcement == null) throw new ApiError(meta.errors.noSuchAnnouncement);
            await this.announcementService.update(announcement, {
                updatedAt: new Date(),
                title: ps.title,
                text: ps.text,
                /* eslint-disable-next-line @typescript-eslint/prefer-nullish-coalescing -- 空の文字列の場合、nullを渡すようにするため */ imageUrl: ps.imageUrl || null,
                display: ps.display,
                icon: ps.icon,
                forExistingUsers: ps.forExistingUsers,
                silence: ps.silence,
                needConfirmationToRead: ps.needConfirmationToRead,
                isActive: ps.isActive
            }, me);
        }), this.announcementsRepository = announcementsRepository, this.announcementService = announcementService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.announcementsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof AnnouncementsRepository === "undefined" ? Object : AnnouncementsRepository,
        typeof AnnouncementService === "undefined" ? Object : AnnouncementService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9hZG1pbi9hbm5vdW5jZW1lbnRzL3VwZGF0ZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgdHlwZSB7IEFubm91bmNlbWVudHNSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgeyBBbm5vdW5jZW1lbnRTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0Fubm91bmNlbWVudFNlcnZpY2UuanMnO1xuaW1wb3J0IHsgQXBpRXJyb3IgfSBmcm9tICcuLi8uLi8uLi9lcnJvci5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ2FkbWluJ10sXG5cblx0cmVxdWlyZUNyZWRlbnRpYWw6IHRydWUsXG5cdHJlcXVpcmVNb2RlcmF0b3I6IHRydWUsXG5cdGtpbmQ6ICd3cml0ZTphZG1pbjphbm5vdW5jZW1lbnRzJyxcblxuXHRlcnJvcnM6IHtcblx0XHRub1N1Y2hBbm5vdW5jZW1lbnQ6IHtcblx0XHRcdG1lc3NhZ2U6ICdObyBzdWNoIGFubm91bmNlbWVudC4nLFxuXHRcdFx0Y29kZTogJ05PX1NVQ0hfQU5OT1VOQ0VNRU5UJyxcblx0XHRcdGlkOiAnZDNhYWU1YTctNjM3Mi00Y2I0LWI2MWMtZjUxMWZmYzJkN2NjJyxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdGlkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJyB9LFxuXHRcdHRpdGxlOiB7IHR5cGU6ICdzdHJpbmcnLCBtaW5MZW5ndGg6IDEgfSxcblx0XHR0ZXh0OiB7IHR5cGU6ICdzdHJpbmcnLCBtaW5MZW5ndGg6IDEgfSxcblx0XHRpbWFnZVVybDogeyB0eXBlOiAnc3RyaW5nJywgbnVsbGFibGU6IHRydWUsIG1pbkxlbmd0aDogMCB9LFxuXHRcdGljb246IHsgdHlwZTogJ3N0cmluZycsIGVudW06IFsnaW5mbycsICd3YXJuaW5nJywgJ2Vycm9yJywgJ3N1Y2Nlc3MnXSB9LFxuXHRcdGRpc3BsYXk6IHsgdHlwZTogJ3N0cmluZycsIGVudW06IFsnbm9ybWFsJywgJ2Jhbm5lcicsICdkaWFsb2cnXSB9LFxuXHRcdGZvckV4aXN0aW5nVXNlcnM6IHsgdHlwZTogJ2Jvb2xlYW4nIH0sXG5cdFx0c2lsZW5jZTogeyB0eXBlOiAnYm9vbGVhbicgfSxcblx0XHRuZWVkQ29uZmlybWF0aW9uVG9SZWFkOiB7IHR5cGU6ICdib29sZWFuJyB9LFxuXHRcdGlzQWN0aXZlOiB7IHR5cGU6ICdib29sZWFuJyB9LFxuXHR9LFxuXHRyZXF1aXJlZDogWydpZCddLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkuYW5ub3VuY2VtZW50c1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBhbm5vdW5jZW1lbnRzUmVwb3NpdG9yeTogQW5ub3VuY2VtZW50c1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIGFubm91bmNlbWVudFNlcnZpY2U6IEFubm91bmNlbWVudFNlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHRjb25zdCBhbm5vdW5jZW1lbnQgPSBhd2FpdCB0aGlzLmFubm91bmNlbWVudHNSZXBvc2l0b3J5LmZpbmRPbmVCeSh7IGlkOiBwcy5pZCB9KTtcblxuXHRcdFx0aWYgKGFubm91bmNlbWVudCA9PSBudWxsKSB0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMubm9TdWNoQW5ub3VuY2VtZW50KTtcblxuXHRcdFx0YXdhaXQgdGhpcy5hbm5vdW5jZW1lbnRTZXJ2aWNlLnVwZGF0ZShhbm5vdW5jZW1lbnQsIHtcblx0XHRcdFx0dXBkYXRlZEF0OiBuZXcgRGF0ZSgpLFxuXHRcdFx0XHR0aXRsZTogcHMudGl0bGUsXG5cdFx0XHRcdHRleHQ6IHBzLnRleHQsXG5cdFx0XHRcdC8qIGVzbGludC1kaXNhYmxlLW5leHQtbGluZSBAdHlwZXNjcmlwdC1lc2xpbnQvcHJlZmVyLW51bGxpc2gtY29hbGVzY2luZyAtLSDnqbrjga7mloflrZfliJfjga7loLTlkIjjgIFudWxs44KS5rih44GZ44KI44GG44Gr44GZ44KL44Gf44KBICovXG5cdFx0XHRcdGltYWdlVXJsOiBwcy5pbWFnZVVybCB8fCBudWxsLFxuXHRcdFx0XHRkaXNwbGF5OiBwcy5kaXNwbGF5LFxuXHRcdFx0XHRpY29uOiBwcy5pY29uLFxuXHRcdFx0XHRmb3JFeGlzdGluZ1VzZXJzOiBwcy5mb3JFeGlzdGluZ1VzZXJzLFxuXHRcdFx0XHRzaWxlbmNlOiBwcy5zaWxlbmNlLFxuXHRcdFx0XHRuZWVkQ29uZmlybWF0aW9uVG9SZWFkOiBwcy5uZWVkQ29uZmlybWF0aW9uVG9SZWFkLFxuXHRcdFx0XHRpc0FjdGl2ZTogcHMuaXNBY3RpdmUsXG5cdFx0XHR9LCBtZSk7XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwiRW5kcG9pbnQiLCJESSIsIkFubm91bmNlbWVudFNlcnZpY2UiLCJBcGlFcnJvciIsIm1ldGEiLCJ0YWdzIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJyZXF1aXJlTW9kZXJhdG9yIiwia2luZCIsImVycm9ycyIsIm5vU3VjaEFubm91bmNlbWVudCIsIm1lc3NhZ2UiLCJjb2RlIiwiaWQiLCJwYXJhbURlZiIsInR5cGUiLCJwcm9wZXJ0aWVzIiwiZm9ybWF0IiwidGl0bGUiLCJtaW5MZW5ndGgiLCJ0ZXh0IiwiaW1hZ2VVcmwiLCJudWxsYWJsZSIsImljb24iLCJlbnVtIiwiZGlzcGxheSIsImZvckV4aXN0aW5nVXNlcnMiLCJzaWxlbmNlIiwibmVlZENvbmZpcm1hdGlvblRvUmVhZCIsImlzQWN0aXZlIiwicmVxdWlyZWQiLCJhbm5vdW5jZW1lbnRzUmVwb3NpdG9yeSIsImFubm91bmNlbWVudFNlcnZpY2UiLCJwcyIsIm1lIiwiYW5ub3VuY2VtZW50IiwiZmluZE9uZUJ5IiwidXBkYXRlIiwidXBkYXRlZEF0IiwiRGF0ZSJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsU0FBU0MsUUFBUSxRQUFRLDRCQUFnQztBQUV6RCxTQUFTQyxFQUFFLFFBQVEsK0JBQWtCO0FBQ3JDLFNBQVNDLG1CQUFtQixRQUFRLDZDQUFnQztBQUNwRSxTQUFTQyxRQUFRLFFBQVEsb0JBQW9CO0FBRTdDLE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsTUFBTTtRQUFDO0tBQVE7SUFFZkMsbUJBQW1CO0lBQ25CQyxrQkFBa0I7SUFDbEJDLE1BQU07SUFFTkMsUUFBUTtRQUNQQyxvQkFBb0I7WUFDbkJDLFNBQVM7WUFDVEMsTUFBTTtZQUNOQyxJQUFJO1FBQ0w7SUFDRDtBQUNELEVBQVc7QUFFWCxPQUFPLE1BQU1DLFdBQVc7SUFDdkJDLE1BQU07SUFDTkMsWUFBWTtRQUNYSCxJQUFJO1lBQUVFLE1BQU07WUFBVUUsUUFBUTtRQUFhO1FBQzNDQyxPQUFPO1lBQUVILE1BQU07WUFBVUksV0FBVztRQUFFO1FBQ3RDQyxNQUFNO1lBQUVMLE1BQU07WUFBVUksV0FBVztRQUFFO1FBQ3JDRSxVQUFVO1lBQUVOLE1BQU07WUFBVU8sVUFBVTtZQUFNSCxXQUFXO1FBQUU7UUFDekRJLE1BQU07WUFBRVIsTUFBTTtZQUFVUyxNQUFNO2dCQUFDO2dCQUFRO2dCQUFXO2dCQUFTO2FBQVU7UUFBQztRQUN0RUMsU0FBUztZQUFFVixNQUFNO1lBQVVTLE1BQU07Z0JBQUM7Z0JBQVU7Z0JBQVU7YUFBUztRQUFDO1FBQ2hFRSxrQkFBa0I7WUFBRVgsTUFBTTtRQUFVO1FBQ3BDWSxTQUFTO1lBQUVaLE1BQU07UUFBVTtRQUMzQmEsd0JBQXdCO1lBQUViLE1BQU07UUFBVTtRQUMxQ2MsVUFBVTtZQUFFZCxNQUFNO1FBQVU7SUFDN0I7SUFDQWUsVUFBVTtRQUFDO0tBQUs7QUFDakIsRUFBVztBQUdYLGVBQWUscUJBQWM5Qjs7O0lBQzVCLFlBQ0MsQUFDUStCLHVCQUFnRCxFQUV4RCxBQUFRQyxtQkFBd0MsQ0FDL0M7UUFDRCxLQUFLLENBQUM1QixNQUFNVSxVQUFVLE9BQU9tQixJQUFJQztZQUNoQyxNQUFNQyxlQUFlLE1BQU0sSUFBSSxDQUFDSix1QkFBdUIsQ0FBQ0ssU0FBUyxDQUFDO2dCQUFFdkIsSUFBSW9CLEdBQUdwQixFQUFFO1lBQUM7WUFFOUUsSUFBSXNCLGdCQUFnQixNQUFNLE1BQU0sSUFBSWhDLFNBQVNDLEtBQUtLLE1BQU0sQ0FBQ0Msa0JBQWtCO1lBRTNFLE1BQU0sSUFBSSxDQUFDc0IsbUJBQW1CLENBQUNLLE1BQU0sQ0FBQ0YsY0FBYztnQkFDbkRHLFdBQVcsSUFBSUM7Z0JBQ2ZyQixPQUFPZSxHQUFHZixLQUFLO2dCQUNmRSxNQUFNYSxHQUFHYixJQUFJO2dCQUNiLG9HQUFvRyxHQUNwR0MsVUFBVVksR0FBR1osUUFBUSxJQUFJO2dCQUN6QkksU0FBU1EsR0FBR1IsT0FBTztnQkFDbkJGLE1BQU1VLEdBQUdWLElBQUk7Z0JBQ2JHLGtCQUFrQk8sR0FBR1AsZ0JBQWdCO2dCQUNyQ0MsU0FBU00sR0FBR04sT0FBTztnQkFDbkJDLHdCQUF3QkssR0FBR0wsc0JBQXNCO2dCQUNqREMsVUFBVUksR0FBR0osUUFBUTtZQUN0QixHQUFHSztRQUNKLFNBdEJRSCwwQkFBQUEsOEJBRUFDLHNCQUFBQTtJQXFCVDtBQUNEOzs7MkJBekJhRCJ9