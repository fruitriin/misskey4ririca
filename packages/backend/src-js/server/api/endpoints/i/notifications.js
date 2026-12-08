/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ function _ts_decorate(decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for(var i = decorators.length - 1; i >= 0; i--)if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
}
function _ts_metadata(k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
}
import { Injectable } from "@nestjs/common";
import { notificationTypes, obsoleteNotificationTypes } from "../../../../types.js";
import { Endpoint } from "../../endpoint-base.js";
import { NotificationEntityService } from "../../../../core/entities/NotificationEntityService.js";
import { NotificationService } from "../../../../core/NotificationService.js";
import { IdService } from "../../../../core/IdService.js";
export const meta = {
    tags: [
        'account',
        'notifications'
    ],
    requireCredential: true,
    limit: {
        duration: 30000,
        max: 30
    },
    kind: 'read:notifications',
    res: {
        type: 'array',
        optional: false,
        nullable: false,
        items: {
            type: 'object',
            optional: false,
            nullable: false,
            ref: 'Notification'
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
        markAsRead: {
            type: 'boolean',
            default: true
        },
        // 後方互換のため、廃止された通知タイプも受け付ける
        includeTypes: {
            type: 'array',
            items: {
                type: 'string',
                enum: [
                    ...notificationTypes,
                    ...obsoleteNotificationTypes
                ]
            }
        },
        excludeTypes: {
            type: 'array',
            items: {
                type: 'string',
                enum: [
                    ...notificationTypes,
                    ...obsoleteNotificationTypes
                ]
            }
        }
    },
    required: []
};
export default class _class extends Endpoint {
    idService;
    notificationEntityService;
    notificationService;
    constructor(idService, notificationEntityService, notificationService){
        super(meta, paramDef, async (ps, me)=>{
            const untilId = ps.untilId ?? (ps.untilDate ? this.idService.gen(ps.untilDate) : undefined);
            const sinceId = ps.sinceId ?? (ps.sinceDate ? this.idService.gen(ps.sinceDate) : undefined);
            // includeTypes が空の場合はクエリしない
            if (ps.includeTypes && ps.includeTypes.length === 0) {
                return [];
            }
            // excludeTypes に全指定されている場合はクエリしない
            if (notificationTypes.every((type)=>ps.excludeTypes?.includes(type))) {
                return [];
            }
            const includeTypes = ps.includeTypes && ps.includeTypes.filter((type)=>!obsoleteNotificationTypes.includes(type));
            const excludeTypes = ps.excludeTypes && ps.excludeTypes.filter((type)=>!obsoleteNotificationTypes.includes(type));
            const notifications = await this.notificationService.getNotifications(me.id, {
                sinceId: sinceId,
                untilId: untilId,
                limit: ps.limit,
                includeTypes,
                excludeTypes
            });
            // Mark all as read
            if (ps.markAsRead) {
                this.notificationService.readAllNotification(me.id);
            }
            return await this.notificationEntityService.packMany(notifications, me.id);
        }), this.idService = idService, this.notificationEntityService = notificationEntityService, this.notificationService = notificationService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof IdService === "undefined" ? Object : IdService,
        typeof NotificationEntityService === "undefined" ? Object : NotificationEntityService,
        typeof NotificationService === "undefined" ? Object : NotificationService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9pL25vdGlmaWNhdGlvbnMudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluIH0gZnJvbSAndHlwZW9ybSc7XG5pbXBvcnQgKiBhcyBSZWRpcyBmcm9tICdpb3JlZGlzJztcbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB0eXBlIHsgTm90ZXNSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgeyBGaWx0ZXJVbmlvbkJ5UHJvcGVydHksIG5vdGlmaWNhdGlvblR5cGVzLCBvYnNvbGV0ZU5vdGlmaWNhdGlvblR5cGVzIH0gZnJvbSAnQC90eXBlcy5qcyc7XG5pbXBvcnQgeyBFbmRwb2ludCB9IGZyb20gJ0Avc2VydmVyL2FwaS9lbmRwb2ludC1iYXNlLmpzJztcbmltcG9ydCB7IE5vdGlmaWNhdGlvbkVudGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvZW50aXRpZXMvTm90aWZpY2F0aW9uRW50aXR5U2VydmljZS5qcyc7XG5pbXBvcnQgeyBOb3RpZmljYXRpb25TZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL05vdGlmaWNhdGlvblNlcnZpY2UuanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHsgSWRTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0lkU2VydmljZS5qcyc7XG5pbXBvcnQgeyBNaU5vdGlmaWNhdGlvbiB9IGZyb20gJ0AvbW9kZWxzL05vdGlmaWNhdGlvbi5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ2FjY291bnQnLCAnbm90aWZpY2F0aW9ucyddLFxuXG5cdHJlcXVpcmVDcmVkZW50aWFsOiB0cnVlLFxuXG5cdGxpbWl0OiB7XG5cdFx0ZHVyYXRpb246IDMwMDAwLFxuXHRcdG1heDogMzAsXG5cdH0sXG5cblx0a2luZDogJ3JlYWQ6bm90aWZpY2F0aW9ucycsXG5cblx0cmVzOiB7XG5cdFx0dHlwZTogJ2FycmF5Jyxcblx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRpdGVtczoge1xuXHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdHJlZjogJ05vdGlmaWNhdGlvbicsXG5cdFx0fSxcblx0fSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHRsaW1pdDogeyB0eXBlOiAnaW50ZWdlcicsIG1pbmltdW06IDEsIG1heGltdW06IDEwMCwgZGVmYXVsdDogMTAgfSxcblx0XHRzaW5jZUlkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJyB9LFxuXHRcdHVudGlsSWQ6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnIH0sXG5cdFx0c2luY2VEYXRlOiB7IHR5cGU6ICdpbnRlZ2VyJyB9LFxuXHRcdHVudGlsRGF0ZTogeyB0eXBlOiAnaW50ZWdlcicgfSxcblx0XHRtYXJrQXNSZWFkOiB7IHR5cGU6ICdib29sZWFuJywgZGVmYXVsdDogdHJ1ZSB9LFxuXHRcdC8vIOW+jOaWueS6kuaPm+OBruOBn+OCgeOAgeW7g+atouOBleOCjOOBn+mAmuefpeOCv+OCpOODl+OCguWPl+OBkeS7mOOBkeOCi1xuXHRcdGluY2x1ZGVUeXBlczogeyB0eXBlOiAnYXJyYXknLCBpdGVtczoge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsIGVudW06IFsuLi5ub3RpZmljYXRpb25UeXBlcywgLi4ub2Jzb2xldGVOb3RpZmljYXRpb25UeXBlc10sXG5cdFx0fSB9LFxuXHRcdGV4Y2x1ZGVUeXBlczogeyB0eXBlOiAnYXJyYXknLCBpdGVtczoge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsIGVudW06IFsuLi5ub3RpZmljYXRpb25UeXBlcywgLi4ub2Jzb2xldGVOb3RpZmljYXRpb25UeXBlc10sXG5cdFx0fSB9LFxuXHR9LFxuXHRyZXF1aXJlZDogW10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0cHJpdmF0ZSBpZFNlcnZpY2U6IElkU2VydmljZSxcblx0XHRwcml2YXRlIG5vdGlmaWNhdGlvbkVudGl0eVNlcnZpY2U6IE5vdGlmaWNhdGlvbkVudGl0eVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBub3RpZmljYXRpb25TZXJ2aWNlOiBOb3RpZmljYXRpb25TZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzLCBtZSkgPT4ge1xuXHRcdFx0Y29uc3QgdW50aWxJZCA9IHBzLnVudGlsSWQgPz8gKHBzLnVudGlsRGF0ZSA/IHRoaXMuaWRTZXJ2aWNlLmdlbihwcy51bnRpbERhdGUhKSA6IHVuZGVmaW5lZCk7XG5cdFx0XHRjb25zdCBzaW5jZUlkID0gcHMuc2luY2VJZCA/PyAocHMuc2luY2VEYXRlID8gdGhpcy5pZFNlcnZpY2UuZ2VuKHBzLnNpbmNlRGF0ZSEpIDogdW5kZWZpbmVkKTtcblxuXHRcdFx0Ly8gaW5jbHVkZVR5cGVzIOOBjOepuuOBruWgtOWQiOOBr+OCr+OCqOODquOBl+OBquOBhFxuXHRcdFx0aWYgKHBzLmluY2x1ZGVUeXBlcyAmJiBwcy5pbmNsdWRlVHlwZXMubGVuZ3RoID09PSAwKSB7XG5cdFx0XHRcdHJldHVybiBbXTtcblx0XHRcdH1cblx0XHRcdC8vIGV4Y2x1ZGVUeXBlcyDjgavlhajmjIflrprjgZXjgozjgabjgYTjgovloLTlkIjjga/jgq/jgqjjg6rjgZfjgarjgYRcblx0XHRcdGlmIChub3RpZmljYXRpb25UeXBlcy5ldmVyeSh0eXBlID0+IHBzLmV4Y2x1ZGVUeXBlcz8uaW5jbHVkZXModHlwZSkpKSB7XG5cdFx0XHRcdHJldHVybiBbXTtcblx0XHRcdH1cblxuXHRcdFx0Y29uc3QgaW5jbHVkZVR5cGVzID0gcHMuaW5jbHVkZVR5cGVzICYmIHBzLmluY2x1ZGVUeXBlcy5maWx0ZXIodHlwZSA9PiAhKG9ic29sZXRlTm90aWZpY2F0aW9uVHlwZXMpLmluY2x1ZGVzKHR5cGUgYXMgYW55KSkgYXMgdHlwZW9mIG5vdGlmaWNhdGlvblR5cGVzW251bWJlcl1bXTtcblx0XHRcdGNvbnN0IGV4Y2x1ZGVUeXBlcyA9IHBzLmV4Y2x1ZGVUeXBlcyAmJiBwcy5leGNsdWRlVHlwZXMuZmlsdGVyKHR5cGUgPT4gIShvYnNvbGV0ZU5vdGlmaWNhdGlvblR5cGVzKS5pbmNsdWRlcyh0eXBlIGFzIGFueSkpIGFzIHR5cGVvZiBub3RpZmljYXRpb25UeXBlc1tudW1iZXJdW107XG5cblx0XHRcdGNvbnN0IG5vdGlmaWNhdGlvbnMgPSBhd2FpdCB0aGlzLm5vdGlmaWNhdGlvblNlcnZpY2UuZ2V0Tm90aWZpY2F0aW9ucyhtZS5pZCwge1xuXHRcdFx0XHRzaW5jZUlkOiBzaW5jZUlkLFxuXHRcdFx0XHR1bnRpbElkOiB1bnRpbElkLFxuXHRcdFx0XHRsaW1pdDogcHMubGltaXQsXG5cdFx0XHRcdGluY2x1ZGVUeXBlcyxcblx0XHRcdFx0ZXhjbHVkZVR5cGVzLFxuXHRcdFx0fSk7XG5cblx0XHRcdC8vIE1hcmsgYWxsIGFzIHJlYWRcblx0XHRcdGlmIChwcy5tYXJrQXNSZWFkKSB7XG5cdFx0XHRcdHRoaXMubm90aWZpY2F0aW9uU2VydmljZS5yZWFkQWxsTm90aWZpY2F0aW9uKG1lLmlkKTtcblx0XHRcdH1cblxuXHRcdFx0cmV0dXJuIGF3YWl0IHRoaXMubm90aWZpY2F0aW9uRW50aXR5U2VydmljZS5wYWNrTWFueShub3RpZmljYXRpb25zLCBtZS5pZCk7XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3RhYmxlIiwibm90aWZpY2F0aW9uVHlwZXMiLCJvYnNvbGV0ZU5vdGlmaWNhdGlvblR5cGVzIiwiRW5kcG9pbnQiLCJOb3RpZmljYXRpb25FbnRpdHlTZXJ2aWNlIiwiTm90aWZpY2F0aW9uU2VydmljZSIsIklkU2VydmljZSIsIm1ldGEiLCJ0YWdzIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJsaW1pdCIsImR1cmF0aW9uIiwibWF4Iiwia2luZCIsInJlcyIsInR5cGUiLCJvcHRpb25hbCIsIm51bGxhYmxlIiwiaXRlbXMiLCJyZWYiLCJwYXJhbURlZiIsInByb3BlcnRpZXMiLCJtaW5pbXVtIiwibWF4aW11bSIsImRlZmF1bHQiLCJzaW5jZUlkIiwiZm9ybWF0IiwidW50aWxJZCIsInNpbmNlRGF0ZSIsInVudGlsRGF0ZSIsIm1hcmtBc1JlYWQiLCJpbmNsdWRlVHlwZXMiLCJlbnVtIiwiZXhjbHVkZVR5cGVzIiwicmVxdWlyZWQiLCJpZFNlcnZpY2UiLCJub3RpZmljYXRpb25FbnRpdHlTZXJ2aWNlIiwibm90aWZpY2F0aW9uU2VydmljZSIsInBzIiwibWUiLCJnZW4iLCJ1bmRlZmluZWQiLCJsZW5ndGgiLCJldmVyeSIsImluY2x1ZGVzIiwiZmlsdGVyIiwibm90aWZpY2F0aW9ucyIsImdldE5vdGlmaWNhdGlvbnMiLCJpZCIsInJlYWRBbGxOb3RpZmljYXRpb24iLCJwYWNrTWFueSJdLCJtYXBwaW5ncyI6IkFBQUE7OztDQUdDOzs7Ozs7Ozs7QUFJRCxTQUFpQkEsVUFBVSxRQUFRLGlCQUFpQjtBQUVwRCxTQUFnQ0MsaUJBQWlCLEVBQUVDLHlCQUF5QixRQUFRLHVCQUFhO0FBQ2pHLFNBQVNDLFFBQVEsUUFBUSx5QkFBZ0M7QUFDekQsU0FBU0MseUJBQXlCLFFBQVEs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