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
import { QueryService } from "../../../../../core/QueryService.js";
import { DI } from "../../../../../di-symbols.js";
import { IdService } from "../../../../../core/IdService.js";
export const meta = {
    tags: [
        'admin'
    ],
    requireCredential: true,
    requireModerator: true,
    kind: 'read:admin:announcements',
    res: {
        type: 'array',
        optional: false,
        nullable: false,
        items: {
            type: 'object',
            optional: false,
            nullable: false,
            properties: {
                id: {
                    type: 'string',
                    optional: false,
                    nullable: false,
                    format: 'id',
                    example: 'xxxxxxxxxx'
                },
                createdAt: {
                    type: 'string',
                    optional: false,
                    nullable: false,
                    format: 'date-time'
                },
                updatedAt: {
                    type: 'string',
                    optional: false,
                    nullable: true,
                    format: 'date-time'
                },
                text: {
                    type: 'string',
                    optional: false,
                    nullable: false
                },
                title: {
                    type: 'string',
                    optional: false,
                    nullable: false
                },
                icon: {
                    type: 'string',
                    optional: false,
                    nullable: false,
                    enum: [
                        'info',
                        'warning',
                        'error',
                        'success'
                    ]
                },
                display: {
                    type: 'string',
                    optional: false,
                    nullable: false,
                    enum: [
                        'normal',
                        'banner',
                        'dialog'
                    ]
                },
                isActive: {
                    type: 'boolean',
                    optional: false,
                    nullable: false
                },
                forExistingUsers: {
                    type: 'boolean',
                    optional: false,
                    nullable: false
                },
                silence: {
                    type: 'boolean',
                    optional: false,
                    nullable: false
                },
                needConfirmationToRead: {
                    type: 'boolean',
                    optional: false,
                    nullable: false
                },
                userId: {
                    type: 'string',
                    optional: false,
                    nullable: true
                },
                imageUrl: {
                    type: 'string',
                    optional: false,
                    nullable: true
                },
                reads: {
                    type: 'number',
                    optional: false,
                    nullable: false
                }
            }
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
        userId: {
            type: 'string',
            format: 'misskey:id',
            nullable: true
        },
        status: {
            type: 'string',
            enum: [
                'all',
                'active',
                'archived'
            ],
            default: 'active'
        }
    },
    required: []
};
export default class _class extends Endpoint {
    announcementsRepository;
    announcementReadsRepository;
    queryService;
    idService;
    constructor(announcementsRepository, announcementReadsRepository, queryService, idService){
        super(meta, paramDef, async (ps, me)=>{
            const query = this.queryService.makePaginationQuery(this.announcementsRepository.createQueryBuilder('announcement'), ps.sinceId, ps.untilId, ps.sinceDate, ps.untilDate);
            if (ps.status === 'archived') {
                query.andWhere('announcement.isActive = false');
            } else if (ps.status === 'active') {
                query.andWhere('announcement.isActive = true');
            }
            if (ps.userId) {
                query.andWhere('announcement.userId = :userId', {
                    userId: ps.userId
                });
            } else {
                query.andWhere('announcement.userId IS NULL');
            }
            const announcements = await query.limit(ps.limit).getMany();
            const reads = new Map();
            for (const announcement of announcements){
                reads.set(announcement, await this.announcementReadsRepository.countBy({
                    announcementId: announcement.id
                }));
            }
            return announcements.map((announcement)=>({
                    id: announcement.id,
                    createdAt: this.idService.parse(announcement.id).date.toISOString(),
                    updatedAt: announcement.updatedAt?.toISOString() ?? null,
                    title: announcement.title,
                    text: announcement.text,
                    imageUrl: announcement.imageUrl,
                    icon: announcement.icon,
                    display: announcement.display,
                    isActive: announcement.isActive,
                    forExistingUsers: announcement.forExistingUsers,
                    silence: announcement.silence,
                    needConfirmationToRead: announcement.needConfirmationToRead,
                    userId: announcement.userId,
                    reads: reads.get(announcement)
                }));
        }), this.announcementsRepository = announcementsRepository, this.announcementReadsRepository = announcementReadsRepository, this.queryService = queryService, this.idService = idService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.announcementsRepository)),
    _ts_param(1, Inject(DI.announcementReadsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof AnnouncementsRepository === "undefined" ? Object : AnnouncementsRepository,
        typeof AnnouncementReadsRepository === "undefined" ? Object : AnnouncementReadsRepository,
        typeof QueryService === "undefined" ? Object : QueryService,
        typeof IdService === "undefined" ? Object : IdService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9hZG1pbi9hbm5vdW5jZW1lbnRzL2xpc3QudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB0eXBlIHsgQW5ub3VuY2VtZW50c1JlcG9zaXRvcnksIEFubm91bmNlbWVudFJlYWRzUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHR5cGUgeyBNaUFubm91bmNlbWVudCB9IGZyb20gJ0AvbW9kZWxzL0Fubm91bmNlbWVudC5qcyc7XG5pbXBvcnQgeyBFbmRwb2ludCB9IGZyb20gJ0Avc2VydmVyL2FwaS9lbmRwb2ludC1iYXNlLmpzJztcbmltcG9ydCB7IFF1ZXJ5U2VydmljZSB9IGZyb20gJ0AvY29yZS9RdWVyeVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHsgSWRTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0lkU2VydmljZS5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ2FkbWluJ10sXG5cblx0cmVxdWlyZUNyZWRlbnRpYWw6IHRydWUsXG5cdHJlcXVpcmVNb2RlcmF0b3I6IHRydWUsXG5cdGtpbmQ6ICdyZWFkOmFkbWluOmFubm91bmNlbWVudHMnLFxuXG5cdHJlczoge1xuXHRcdHR5cGU6ICdhcnJheScsXG5cdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0aXRlbXM6IHtcblx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRwcm9wZXJ0aWVzOiB7XG5cdFx0XHRcdGlkOiB7XG5cdFx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdFx0Zm9ybWF0OiAnaWQnLFxuXHRcdFx0XHRcdGV4YW1wbGU6ICd4eHh4eHh4eHh4Jyxcblx0XHRcdFx0fSxcblx0XHRcdFx0Y3JlYXRlZEF0OiB7XG5cdFx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdFx0Zm9ybWF0OiAnZGF0ZS10aW1lJyxcblx0XHRcdFx0fSxcblx0XHRcdFx0dXBkYXRlZEF0OiB7XG5cdFx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogdHJ1ZSxcblx0XHRcdFx0XHRmb3JtYXQ6ICdkYXRlLXRpbWUnLFxuXHRcdFx0XHR9LFxuXHRcdFx0XHR0ZXh0OiB7XG5cdFx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdH0sXG5cdFx0XHRcdHRpdGxlOiB7XG5cdFx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdH0sXG5cdFx0XHRcdGljb246IHtcblx0XHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdFx0XHRlbnVtOiBbJ2luZm8nLCAnd2FybmluZycsICdlcnJvcicsICdzdWNjZXNzJ10sXG5cdFx0XHRcdH0sXG5cdFx0XHRcdGRpc3BsYXk6IHtcblx0XHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdFx0XHRlbnVtOiBbJ25vcm1hbCcsICdiYW5uZXInLCAnZGlhbG9nJ10sXG5cdFx0XHRcdH0sXG5cdFx0XHRcdGlzQWN0aXZlOiB7XG5cdFx0XHRcdFx0dHlwZTogJ2Jvb2xlYW4nLFxuXHRcdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0XHR9LFxuXHRcdFx0XHRmb3JFeGlzdGluZ1VzZXJzOiB7XG5cdFx0XHRcdFx0dHlwZTogJ2Jvb2xlYW4nLFxuXHRcdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0XHR9LFxuXHRcdFx0XHRzaWxlbmNlOiB7XG5cdFx0XHRcdFx0dHlwZTogJ2Jvb2xlYW4nLFxuXHRcdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0XHR9LFxuXHRcdFx0XHRuZWVkQ29uZmlybWF0aW9uVG9SZWFkOiB7XG5cdFx0XHRcdFx0dHlwZTogJ2Jvb2xlYW4nLFxuXHRcdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0XHR9LFxuXHRcdFx0XHR1c2VySWQ6IHtcblx0XHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiB0cnVlLFxuXHRcdFx0XHR9LFxuXHRcdFx0XHRpbWFnZVVybDoge1xuXHRcdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IHRydWUsXG5cdFx0XHRcdH0sXG5cdFx0XHRcdHJlYWRzOiB7XG5cdFx0XHRcdFx0dHlwZTogJ251bWJlcicsXG5cdFx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdH0sXG5cdFx0XHR9LFxuXHRcdH0sXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0bGltaXQ6IHsgdHlwZTogJ2ludGVnZXInLCBtaW5pbXVtOiAxLCBtYXhpbXVtOiAxMDAsIGRlZmF1bHQ6IDEwIH0sXG5cdFx0c2luY2VJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcgfSxcblx0XHR1bnRpbElkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJyB9LFxuXHRcdHNpbmNlRGF0ZTogeyB0eXBlOiAnaW50ZWdlcicgfSxcblx0XHR1bnRpbERhdGU6IHsgdHlwZTogJ2ludGVnZXInIH0sXG5cdFx0dXNlcklkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJywgbnVsbGFibGU6IHRydWUgfSxcblx0XHRzdGF0dXM6IHsgdHlwZTogJ3N0cmluZycsIGVudW06IFsnYWxsJywgJ2FjdGl2ZScsICdhcmNoaXZlZCddLCBkZWZhdWx0OiAnYWN0aXZlJyB9LFxuXHR9LFxuXHRyZXF1aXJlZDogW10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5hbm5vdW5jZW1lbnRzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIGFubm91bmNlbWVudHNSZXBvc2l0b3J5OiBBbm5vdW5jZW1lbnRzUmVwb3NpdG9yeSxcblxuXHRcdEBJbmplY3QoREkuYW5ub3VuY2VtZW50UmVhZHNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgYW5ub3VuY2VtZW50UmVhZHNSZXBvc2l0b3J5OiBBbm5vdW5jZW1lbnRSZWFkc1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIHF1ZXJ5U2VydmljZTogUXVlcnlTZXJ2aWNlLFxuXHRcdHByaXZhdGUgaWRTZXJ2aWNlOiBJZFNlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHRjb25zdCBxdWVyeSA9IHRoaXMucXVlcnlTZXJ2aWNlLm1ha2VQYWdpbmF0aW9uUXVlcnkodGhpcy5hbm5vdW5jZW1lbnRzUmVwb3NpdG9yeS5jcmVhdGVRdWVyeUJ1aWxkZXIoJ2Fubm91bmNlbWVudCcpLCBwcy5zaW5jZUlkLCBwcy51bnRpbElkLCBwcy5zaW5jZURhdGUsIHBzLnVudGlsRGF0ZSk7XG5cblx0XHRcdGlmIChwcy5zdGF0dXMgPT09ICdhcmNoaXZlZCcpIHtcblx0XHRcdFx0cXVlcnkuYW5kV2hlcmUoJ2Fubm91bmNlbWVudC5pc0FjdGl2ZSA9IGZhbHNlJyk7XG5cdFx0XHR9IGVsc2UgaWYgKHBzLnN0YXR1cyA9PT0gJ2FjdGl2ZScpIHtcblx0XHRcdFx0cXVlcnkuYW5kV2hlcmUoJ2Fubm91bmNlbWVudC5pc0FjdGl2ZSA9IHRydWUnKTtcblx0XHRcdH1cblxuXHRcdFx0aWYgKHBzLnVzZXJJZCkge1xuXHRcdFx0XHRxdWVyeS5hbmRXaGVyZSgnYW5ub3VuY2VtZW50LnVzZXJJZCA9IDp1c2VySWQnLCB7IHVzZXJJZDogcHMudXNlcklkIH0pO1xuXHRcdFx0fSBlbHNlIHtcblx0XHRcdFx0cXVlcnkuYW5kV2hlcmUoJ2Fubm91bmNlbWVudC51c2VySWQgSVMgTlVMTCcpO1xuXHRcdFx0fVxuXG5cdFx0XHRjb25zdCBhbm5vdW5jZW1lbnRzID0gYXdhaXQgcXVlcnkubGltaXQocHMubGltaXQpLmdldE1hbnkoKTtcblxuXHRcdFx0Y29uc3QgcmVhZHMgPSBuZXcgTWFwPE1pQW5ub3VuY2VtZW50LCBudW1iZXI+KCk7XG5cblx0XHRcdGZvciAoY29uc3QgYW5ub3VuY2VtZW50IG9mIGFubm91bmNlbWVudHMpIHtcblx0XHRcdFx0cmVhZHMuc2V0KGFubm91bmNlbWVudCwgYXdhaXQgdGhpcy5hbm5vdW5jZW1lbnRSZWFkc1JlcG9zaXRvcnkuY291bnRCeSh7XG5cdFx0XHRcdFx0YW5ub3VuY2VtZW50SWQ6IGFubm91bmNlbWVudC5pZCxcblx0XHRcdFx0fSkpO1xuXHRcdFx0fVxuXG5cdFx0XHRyZXR1cm4gYW5ub3VuY2VtZW50cy5tYXAoYW5ub3VuY2VtZW50ID0+ICh7XG5cdFx0XHRcdGlkOiBhbm5vdW5jZW1lbnQuaWQsXG5cdFx0XHRcdGNyZWF0ZWRBdDogdGhpcy5pZFNlcnZpY2UucGFyc2UoYW5ub3VuY2VtZW50LmlkKS5kYXRlLnRvSVNPU3RyaW5nKCksXG5cdFx0XHRcdHVwZGF0ZWRBdDogYW5ub3VuY2VtZW50LnVwZGF0ZWRBdD8udG9JU09TdHJpbmcoKSA/PyBudWxsLFxuXHRcdFx0XHR0aXRsZTogYW5ub3VuY2VtZW50LnRpdGxlLFxuXHRcdFx0XHR0ZXh0OiBhbm5vdW5jZW1lbnQudGV4dCxcblx0XHRcdFx0aW1hZ2VVcmw6IGFubm91bmNlbWVudC5pbWFnZVVybCxcblx0XHRcdFx0aWNvbjogYW5ub3VuY2VtZW50Lmljb24sXG5cdFx0XHRcdGRpc3BsYXk6IGFubm91bmNlbWVudC5kaXNwbGF5LFxuXHRcdFx0XHRpc0FjdGl2ZTogYW5ub3VuY2VtZW50LmlzQWN0aXZlLFxuXHRcdFx0XHRmb3JFeGlzdGluZ1VzZXJzOiBhbm5vdW5jZW1lbnQuZm9yRXhpc3RpbmdVc2Vycyxcblx0XHRcdFx0c2lsZW5jZTogYW5ub3VuY2VtZW50LnNpbGVuY2UsXG5cdFx0XHRcdG5lZWRDb25maXJtYXRpb25Ub1JlYWQ6IGFubm91bmNlbWVudC5uZWVkQ29uZmlybWF0aW9uVG9SZWFkLFxuXHRcdFx0XHR1c2VySWQ6IGFubm91bmNlbWVudC51c2VySWQsXG5cdFx0XHRcdHJlYWRzOiByZWFkcy5nZXQoYW5ub3VuY2VtZW50KSEsXG5cdFx0XHR9KSk7XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwiRW5kcG9pbnQiLCJRdWVyeVNlcnZpY2UiLCJESSIsIklkU2VydmljZSIsIm1ldGEiLCJ0YWdzIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJyZXF1aXJlTW9kZXJhdG9yIiwia2luZCIsInJlcyIsInR5cGUiLCJvcHRpb25hbCIsIm51bGxhYmxlIiwiaXRlbXMiLCJwcm9wZXJ0aWVzIiwiaWQiLCJmb3JtYXQiLCJleGFtcGxlIiwiY3JlYXRlZEF0IiwidXBkYXRlZEF0IiwidGV4dCIsInRpdGxlIiwiaWNvbiIsImVudW0iLCJkaXNwbGF5IiwiaXNBY3RpdmUiLCJmb3JFeGlzdGluZ1VzZXJzIiwic2lsZW5jZSIsIm5lZWRDb25maXJtYXRpb25Ub1JlYWQiLCJ1c2VySWQiLCJpbWFnZVVybCIsInJlYWRzIiwicGFyYW1EZWYiLCJsaW1pdCIsIm1pbmltdW0iLCJtYXhpbXVtIiwiZGVmYXVsdCIsInNpbmNlSWQiLCJ1bnRpbElkIiwic2luY2VEYXRlIiwidW50aWxEYXRlIiwic3RhdHVzIiwicmVxdWlyZWQiLCJhbm5vdW5jZW1lbnRzUmVwb3NpdG9yeSIsImFubm91bmNlbWVudFJlYWRzUmVwb3NpdG9yeSIsInF1ZXJ5U2VydmljZSIsImlkU2VydmljZSIsInBzIiwibWUiLCJxdWVyeSIsIm1ha2VQYWdpbmF0aW9uUXVlcnkiLCJjcmVhdGVRdWVyeUJ1aWxkZXIiLCJhbmRXaGVyZSIsImFubm91bmNlbWVudHMiLCJnZXRNYW55IiwiTWFwIiwiYW5ub3VuY2VtZW50Iiwic2V0IiwiY291bnRCeSIsImFubm91bmNlbWVudElkIiwibWFwIiwicGFyc2UiLCJkYXRlIiwidG9JU09TdHJpbmciLCJnZXQiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsTUFBTSxFQUFFQyxVQUFVLFFBQVEsaUJBQWlCO0FBR3BELFNBQVNDLFFBQVEsUUFBUSw0QkFBZ0M7QUFDekQsU0FBU0MsWUFBWSxRQUFRLHNDQUF5QjtBQUN0RCxTQUFTQyxFQUFFLFFBQVEsK0JBQWtCO0FBQ3JDLFNBQVNDLFNBQVMsUUFBUSxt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