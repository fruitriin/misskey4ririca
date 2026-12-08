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
import { obsoleteNotificationTypes, notificationTypes } from "../../../../types.js";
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
            if (notifications.length === 0) {
                return [];
            }
            // Mark all as read
            if (ps.markAsRead) {
                this.notificationService.readAllNotification(me.id);
            }
            // grouping
            let groupedNotifications = [
                notifications[0]
            ];
            for(let i = 1; i < notifications.length; i++){
                const notification = notifications[i];
                const prev = notifications[i - 1];
                let prevGroupedNotification = groupedNotifications.at(-1);
                if (prev.type === 'reaction' && notification.type === 'reaction' && prev.noteId === notification.noteId) {
                    if (prevGroupedNotification.type !== 'reaction:grouped') {
                        groupedNotifications[groupedNotifications.length - 1] = {
                            type: 'reaction:grouped',
                            id: '',
                            createdAt: prev.createdAt,
                            noteId: prev.noteId,
                            reactions: [
                                {
                                    userId: prev.notifierId,
                                    reaction: prev.reaction
                                }
                            ]
                        };
                        prevGroupedNotification = groupedNotifications.at(-1);
                    }
                    prevGroupedNotification.reactions.push({
                        userId: notification.notifierId,
                        reaction: notification.reaction
                    });
                    prevGroupedNotification.id = notification.id;
                    continue;
                }
                if (prev.type === 'renote' && notification.type === 'renote' && prev.targetNoteId === notification.targetNoteId) {
                    if (prevGroupedNotification.type !== 'renote:grouped') {
                        groupedNotifications[groupedNotifications.length - 1] = {
                            type: 'renote:grouped',
                            id: '',
                            createdAt: notification.createdAt,
                            noteId: prev.noteId,
                            userIds: [
                                prev.notifierId
                            ]
                        };
                        prevGroupedNotification = groupedNotifications.at(-1);
                    }
                    prevGroupedNotification.userIds.push(notification.notifierId);
                    prevGroupedNotification.id = notification.id;
                    continue;
                }
                groupedNotifications.push(notification);
            }
            groupedNotifications = groupedNotifications.slice(0, ps.limit);
            return await this.notificationEntityService.packGroupedMany(groupedNotifications, me.id);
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

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9pL25vdGlmaWNhdGlvbnMtZ3JvdXBlZC50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW4gfSBmcm9tICd0eXBlb3JtJztcbmltcG9ydCAqIGFzIFJlZGlzIGZyb20gJ2lvcmVkaXMnO1xuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHR5cGUgeyBOb3Rlc1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB7XG5cdG9ic29sZXRlTm90aWZpY2F0aW9uVHlwZXMsXG5cdGdyb3VwZWROb3RpZmljYXRpb25UeXBlcyxcblx0RmlsdGVyVW5pb25CeVByb3BlcnR5LFxuXHRub3RpZmljYXRpb25UeXBlcyxcbn0gZnJvbSAnQC90eXBlcy5qcyc7XG5pbXBvcnQgeyBFbmRwb2ludCB9IGZyb20gJ0Avc2VydmVyL2FwaS9lbmRwb2ludC1iYXNlLmpzJztcbmltcG9ydCB7IE5vdGlmaWNhdGlvbkVudGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvZW50aXRpZXMvTm90aWZpY2F0aW9uRW50aXR5U2VydmljZS5qcyc7XG5pbXBvcnQgeyBOb3RpZmljYXRpb25TZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL05vdGlmaWNhdGlvblNlcnZpY2UuanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHsgSWRTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0lkU2VydmljZS5qcyc7XG5pbXBvcnQgeyBNaUdyb3VwZWROb3RpZmljYXRpb24sIE1pTm90aWZpY2F0aW9uIH0gZnJvbSAnQC9tb2RlbHMvTm90aWZpY2F0aW9uLmpzJztcblxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdHRhZ3M6IFsnYWNjb3VudCcsICdub3RpZmljYXRpb25zJ10sXG5cblx0cmVxdWlyZUNyZWRlbnRpYWw6IHRydWUsXG5cblx0bGltaXQ6IHtcblx0XHRkdXJhdGlvbjogMzAwMDAsXG5cdFx0bWF4OiAzMCxcblx0fSxcblxuXHRraW5kOiAncmVhZDpub3RpZmljYXRpb25zJyxcblxuXHRyZXM6IHtcblx0XHR0eXBlOiAnYXJyYXknLFxuXHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdGl0ZW1zOiB7XG5cdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0cmVmOiAnTm90aWZpY2F0aW9uJyxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdGxpbWl0OiB7IHR5cGU6ICdpbnRlZ2VyJywgbWluaW11bTogMSwgbWF4aW11bTogMTAwLCBkZWZhdWx0OiAxMCB9LFxuXHRcdHNpbmNlSWQ6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnIH0sXG5cdFx0dW50aWxJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcgfSxcblx0XHRzaW5jZURhdGU6IHsgdHlwZTogJ2ludGVnZXInIH0sXG5cdFx0dW50aWxEYXRlOiB7IHR5cGU6ICdpbnRlZ2VyJyB9LFxuXHRcdG1hcmtBc1JlYWQ6IHsgdHlwZTogJ2Jvb2xlYW4nLCBkZWZhdWx0OiB0cnVlIH0sXG5cdFx0Ly8g5b6M5pa55LqS5o+b44Gu44Gf44KB44CB5buD5q2i44GV44KM44Gf6YCa55+l44K/44Kk44OX44KC5Y+X44GR5LuY44GR44KLXG5cdFx0aW5jbHVkZVR5cGVzOiB7IHR5cGU6ICdhcnJheScsIGl0ZW1zOiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJywgZW51bTogWy4uLm5vdGlmaWNhdGlvblR5cGVzLCAuLi5vYnNvbGV0ZU5vdGlmaWNhdGlvblR5cGVzXSxcblx0XHR9IH0sXG5cdFx0ZXhjbHVkZVR5cGVzOiB7IHR5cGU6ICdhcnJheScsIGl0ZW1zOiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJywgZW51bTogWy4uLm5vdGlmaWNhdGlvblR5cGVzLCAuLi5vYnNvbGV0ZU5vdGlmaWNhdGlvblR5cGVzXSxcblx0XHR9IH0sXG5cdH0sXG5cdHJlcXVpcmVkOiBbXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRwcml2YXRlIGlkU2VydmljZTogSWRTZXJ2aWNlLFxuXHRcdHByaXZhdGUgbm90aWZpY2F0aW9uRW50aXR5U2VydmljZTogTm90aWZpY2F0aW9uRW50aXR5U2VydmljZSxcblx0XHRwcml2YXRlIG5vdGlmaWNhdGlvblNlcnZpY2U6IE5vdGlmaWNhdGlvblNlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHRjb25zdCB1bnRpbElkID0gcHMudW50aWxJZCA/PyAocHMudW50aWxEYXRlID8gdGhpcy5pZFNlcnZpY2UuZ2VuKHBzLnVudGlsRGF0ZSEpIDogdW5kZWZpbmVkKTtcblx0XHRcdGNvbnN0IHNpbmNlSWQgPSBwcy5zaW5jZUlkID8/IChwcy5zaW5jZURhdGUgPyB0aGlzLmlkU2VydmljZS5nZW4ocHMuc2luY2VEYXRlISkgOiB1bmRlZmluZWQpO1xuXG5cdFx0XHQvLyBpbmNsdWRlVHlwZXMg44GM56m644Gu5aC05ZCI44Gv44Kv44Ko44Oq44GX44Gq44GEXG5cdFx0XHRpZiAocHMuaW5jbHVkZVR5cGVzICYmIHBzLmluY2x1ZGVUeXBlcy5sZW5ndGggPT09IDApIHtcblx0XHRcdFx0cmV0dXJuIFtdO1xuXHRcdFx0fVxuXHRcdFx0Ly8gZXhjbHVkZVR5cGVzIOOBq+WFqOaMh+WumuOBleOCjOOBpuOBhOOCi+WgtOWQiOOBr+OCr+OCqOODquOBl+OBquOBhFxuXHRcdFx0aWYgKG5vdGlmaWNhdGlvblR5cGVzLmV2ZXJ5KHR5cGUgPT4gcHMuZXhjbHVkZVR5cGVzPy5pbmNsdWRlcyh0eXBlKSkpIHtcblx0XHRcdFx0cmV0dXJuIFtdO1xuXHRcdFx0fVxuXG5cdFx0XHRjb25zdCBpbmNsdWRlVHlwZXMgPSBwcy5pbmNsdWRlVHlwZXMgJiYgcHMuaW5jbHVkZVR5cGVzLmZpbHRlcih0eXBlID0+ICEob2Jzb2xldGVOb3RpZmljYXRpb25UeXBlcykuaW5jbHVkZXModHlwZSBhcyBhbnkpKSBhcyB0eXBlb2YgZ3JvdXBlZE5vdGlmaWNhdGlvblR5cGVzW251bWJlcl1bXTtcblx0XHRcdGNvbnN0IGV4Y2x1ZGVUeXBlcyA9IHBzLmV4Y2x1ZGVUeXBlcyAmJiBwcy5leGNsdWRlVHlwZXMuZmlsdGVyKHR5cGUgPT4gIShvYnNvbGV0ZU5vdGlmaWNhdGlvblR5cGVzKS5pbmNsdWRlcyh0eXBlIGFzIGFueSkpIGFzIHR5cGVvZiBncm91cGVkTm90aWZpY2F0aW9uVHlwZXNbbnVtYmVyXVtdO1xuXG5cdFx0XHRjb25zdCBub3RpZmljYXRpb25zID0gYXdhaXQgdGhpcy5ub3RpZmljYXRpb25TZXJ2aWNlLmdldE5vdGlmaWNhdGlvbnMobWUuaWQsIHtcblx0XHRcdFx0c2luY2VJZDogc2luY2VJZCxcblx0XHRcdFx0dW50aWxJZDogdW50aWxJZCxcblx0XHRcdFx0bGltaXQ6IHBzLmxpbWl0LFxuXHRcdFx0XHRpbmNsdWRlVHlwZXMsXG5cdFx0XHRcdGV4Y2x1ZGVUeXBlcyxcblx0XHRcdH0pO1xuXG5cdFx0XHRpZiAobm90aWZpY2F0aW9ucy5sZW5ndGggPT09IDApIHtcblx0XHRcdFx0cmV0dXJuIFtdO1xuXHRcdFx0fVxuXG5cdFx0XHQvLyBNYXJrIGFsbCBhcyByZWFkXG5cdFx0XHRpZiAocHMubWFya0FzUmVhZCkge1xuXHRcdFx0XHR0aGlzLm5vdGlmaWNhdGlvblNlcnZpY2UucmVhZEFsbE5vdGlmaWNhdGlvbihtZS5pZCk7XG5cdFx0XHR9XG5cblx0XHRcdC8vIGdyb3VwaW5nXG5cdFx0XHRsZXQgZ3JvdXBlZE5vdGlmaWNhdGlvbnMgPSBbbm90aWZpY2F0aW9uc1swXV0gYXMgTWlHcm91cGVkTm90aWZpY2F0aW9uW107XG5cdFx0XHRmb3IgKGxldCBpID0gMTsgaSA8IG5vdGlmaWNhdGlvbnMubGVuZ3RoOyBpKyspIHtcblx0XHRcdFx0Y29uc3Qgbm90aWZpY2F0aW9uID0gbm90aWZpY2F0aW9uc1tpXTtcblx0XHRcdFx0Y29uc3QgcHJldiA9IG5vdGlmaWNhdGlvbnNbaSAtIDFdO1xuXHRcdFx0XHRsZXQgcHJldkdyb3VwZWROb3RpZmljYXRpb24gPSBncm91cGVkTm90aWZpY2F0aW9ucy5hdCgtMSkhO1xuXG5cdFx0XHRcdGlmIChwcmV2LnR5cGUgPT09ICdyZWFjdGlvbicgJiYgbm90aWZpY2F0aW9uLnR5cGUgPT09ICdyZWFjdGlvbicgJiYgcHJldi5ub3RlSWQgPT09IG5vdGlmaWNhdGlvbi5ub3RlSWQpIHtcblx0XHRcdFx0XHRpZiAocHJldkdyb3VwZWROb3RpZmljYXRpb24udHlwZSAhPT0gJ3JlYWN0aW9uOmdyb3VwZWQnKSB7XG5cdFx0XHRcdFx0XHRncm91cGVkTm90aWZpY2F0aW9uc1tncm91cGVkTm90aWZpY2F0aW9ucy5sZW5ndGggLSAxXSA9IHtcblx0XHRcdFx0XHRcdFx0dHlwZTogJ3JlYWN0aW9uOmdyb3VwZWQnLFxuXHRcdFx0XHRcdFx0XHRpZDogJycsXG5cdFx0XHRcdFx0XHRcdGNyZWF0ZWRBdDogcHJldi5jcmVhdGVkQXQsXG5cdFx0XHRcdFx0XHRcdG5vdGVJZDogcHJldi5ub3RlSWQhLFxuXHRcdFx0XHRcdFx0XHRyZWFjdGlvbnM6IFt7XG5cdFx0XHRcdFx0XHRcdFx0dXNlcklkOiBwcmV2Lm5vdGlmaWVySWQhLFxuXHRcdFx0XHRcdFx0XHRcdHJlYWN0aW9uOiBwcmV2LnJlYWN0aW9uISxcblx0XHRcdFx0XHRcdFx0fV0sXG5cdFx0XHRcdFx0XHR9O1xuXHRcdFx0XHRcdFx0cHJldkdyb3VwZWROb3RpZmljYXRpb24gPSBncm91cGVkTm90aWZpY2F0aW9ucy5hdCgtMSkhO1xuXHRcdFx0XHRcdH1cblx0XHRcdFx0XHQocHJldkdyb3VwZWROb3RpZmljYXRpb24gYXMgRmlsdGVyVW5pb25CeVByb3BlcnR5PE1pR3JvdXBlZE5vdGlmaWNhdGlvbiwgJ3R5cGUnLCAncmVhY3Rpb246Z3JvdXBlZCc+KS5yZWFjdGlvbnMucHVzaCh7XG5cdFx0XHRcdFx0XHR1c2VySWQ6IG5vdGlmaWNhdGlvbi5ub3RpZmllcklkISxcblx0XHRcdFx0XHRcdHJlYWN0aW9uOiBub3RpZmljYXRpb24ucmVhY3Rpb24hLFxuXHRcdFx0XHRcdH0pO1xuXHRcdFx0XHRcdHByZXZHcm91cGVkTm90aWZpY2F0aW9uLmlkID0gbm90aWZpY2F0aW9uLmlkO1xuXHRcdFx0XHRcdGNvbnRpbnVlO1xuXHRcdFx0XHR9XG5cdFx0XHRcdGlmIChwcmV2LnR5cGUgPT09ICdyZW5vdGUnICYmIG5vdGlmaWNhdGlvbi50eXBlID09PSAncmVub3RlJyAmJiBwcmV2LnRhcmdldE5vdGVJZCA9PT0gbm90aWZpY2F0aW9uLnRhcmdldE5vdGVJZCkge1xuXHRcdFx0XHRcdGlmIChwcmV2R3JvdXBlZE5vdGlmaWNhdGlvbi50eXBlICE9PSAncmVub3RlOmdyb3VwZWQnKSB7XG5cdFx0XHRcdFx0XHRncm91cGVkTm90aWZpY2F0aW9uc1tncm91cGVkTm90aWZpY2F0aW9ucy5sZW5ndGggLSAxXSA9IHtcblx0XHRcdFx0XHRcdFx0dHlwZTogJ3Jlbm90ZTpncm91cGVkJyxcblx0XHRcdFx0XHRcdFx0aWQ6ICcnLFxuXHRcdFx0XHRcdFx0XHRjcmVhdGVkQXQ6IG5vdGlmaWNhdGlvbi5jcmVhdGVkQXQsXG5cdFx0XHRcdFx0XHRcdG5vdGVJZDogcHJldi5ub3RlSWQhLFxuXHRcdFx0XHRcdFx0XHR1c2VySWRzOiBbcHJldi5ub3RpZmllcklkIV0sXG5cdFx0XHRcdFx0XHR9O1xuXHRcdFx0XHRcdFx0cHJldkdyb3VwZWROb3RpZmljYXRpb24gPSBncm91cGVkTm90aWZpY2F0aW9ucy5hdCgtMSkhO1xuXHRcdFx0XHRcdH1cblx0XHRcdFx0XHQocHJldkdyb3VwZWROb3RpZmljYXRpb24gYXMgRmlsdGVyVW5pb25CeVByb3BlcnR5PE1pR3JvdXBlZE5vdGlmaWNhdGlvbiwgJ3R5cGUnLCAncmVub3RlOmdyb3VwZWQnPikudXNlcklkcy5wdXNoKG5vdGlmaWNhdGlvbi5ub3RpZmllcklkISk7XG5cdFx0XHRcdFx0cHJldkdyb3VwZWROb3RpZmljYXRpb24uaWQgPSBub3RpZmljYXRpb24uaWQ7XG5cdFx0XHRcdFx0Y29udGludWU7XG5cdFx0XHRcdH1cblxuXHRcdFx0XHRncm91cGVkTm90aWZpY2F0aW9ucy5wdXNoKG5vdGlmaWNhdGlvbik7XG5cdFx0XHR9XG5cblx0XHRcdGdyb3VwZWROb3RpZmljYXRpb25zID0gZ3JvdXBlZE5vdGlmaWNhdGlvbnMuc2xpY2UoMCwgcHMubGltaXQpO1xuXG5cdFx0XHRyZXR1cm4gYXdhaXQgdGhpcy5ub3RpZmljYXRpb25FbnRpdHlTZXJ2aWNlLnBhY2tHcm91cGVkTWFueShncm91cGVkTm90aWZpY2F0aW9ucywgbWUuaWQpO1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0YWJsZSIsIm9ic29sZXRlTm90aWZpY2F0aW9uVHlwZXMiLCJub3RpZmljYXRpb25UeXBlcyIsIkVuZHBvaW50IiwiTm90aWZpY2F0aW9uRW50aXR5U2VydmljZSIsIk5vdGlmaWNhdGlvblNlcnZpY2UiLCJJZFNlcnZpY2UiLCJtZXRhIiwidGFncyIsInJlcXVpcmVDcmVkZW50aWFsIiwibGltaXQiLCJkdXJhdGlvbiIsIm1heCIsImtpbmQiLCJyZXMiLCJ0eXBlIiwib3B0aW9uYWwiLCJudWxsYWJsZSIsIml0ZW1zIiwicmVmIiwicGFyYW1EZWYiLCJwcm9wZXJ0aWVzIiwibWluaW11bSIsIm1heGltdW0iLCJkZWZhdWx0Iiwic2luY2VJZCIsImZvcm1hdCIsInVudGlsSWQiLCJzaW5jZURhdGUiLCJ1bnRpbERhdGUiLCJtYXJrQXNSZWFkIiwiaW5jbHVkZVR5cGVzIiwiZW51bSIsImV4Y2x1ZGVUeXBlcyIsInJlcXVpcmVkIiwiaWRTZXJ2aWNlIiwibm90aWZpY2F0aW9uRW50aXR5U2VydmljZSIsIm5vdGlmaWNhdGlvblNlcnZpY2UiLCJwcyIsIm1lIiwiZ2VuIiwidW5kZWZpbmVkIiwibGVuZ3RoIiwiZXZlcnkiLCJpbmNsdWRlcyIsImZpbHRlciIsIm5vdGlmaWNhdGlvbnMiLCJnZXROb3RpZmljYXRpb25zIiwiaWQiLCJyZWFkQWxsTm90aWZpY2F0aW9uIiwiZ3JvdXBlZE5vdGlmaWNhdGlvbnMiLCJpIiwibm90aWZpY2F0aW9uIiwicHJldiIsInByZXZHcm91cGVkTm90aWZpY2F0aW9uIiwiYXQiLCJub3RlSWQiLCJjcmVhdGVkQXQiLCJyZWFjdGlvbnMiLCJ1c2VySWQiLCJub3RpZmllcklkIiwicmVhY3Rpb24iLCJwdXNoIiwidGFyZ2V0Tm90ZUlkIiwidXNlcklkcyIsInNsaWNlIiwicGFja0dyb3VwZWRNYW55Il0sIm1hcHBpbmdzIjoiQUFBQTs7O0NBR0M7Ozs7Ozs7OztBQUlELFNBQWlCQSxVQUFVLFFBQVEsaUJBQWlCO0FBRXBELFNBQ0NDLHlCQUF5QixFQUd6QkMsaUJBQWlCLFFBQ1gsdUJBQWE7QUFDcEIsU0FBU0MsUUFBUSxRQUFRLHlCQUFnQztBQUN6RCxTQUFTQyx5QkFBeUIsUUFBUSx5REFBK0M7QUFDekYsU0FBU0MsbUJBQW1CLFFBQVEsMENBQWdDO0FBRXBFLFNBQVNDLFNBQVMsUUFBUSxnQ0FBc0I7QUFHaEQsT0FBTyxNQUFNQyxPQUFPO0lBQ25CQyxNQUFNO1FBQUM7UUFBVztLQUFnQjtJQUVsQ0MsbUJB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