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
import { Brackets } from "typeorm";
import { Endpoint } from "../../endpoint-base.js";
import { QueryService } from "../../../../core/QueryService.js";
import { NoteEntityService } from "../../../../core/entities/NoteEntityService.js";
import ActiveUsersChart from "../../../../core/chart/charts/active-users.js";
import { DI } from "../../../../di-symbols.js";
import { RoleService } from "../../../../core/RoleService.js";
import { ApiError } from "../../error.js";
export const meta = {
    tags: [
        'notes'
    ],
    res: {
        type: 'array',
        optional: false,
        nullable: false,
        items: {
            type: 'object',
            optional: false,
            nullable: false,
            ref: 'Note'
        }
    },
    errors: {
        gtlDisabled: {
            message: 'Global timeline has been disabled.',
            code: 'GTL_DISABLED',
            id: '0332fc13-6ab2-4427-ae80-a9fadffd1a6b'
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        withFiles: {
            type: 'boolean',
            default: false
        },
        withRenotes: {
            type: 'boolean',
            default: true
        },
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
        }
    },
    required: []
};
export default class _class extends Endpoint {
    notesRepository;
    noteEntityService;
    queryService;
    roleService;
    activeUsersChart;
    constructor(notesRepository, noteEntityService, queryService, roleService, activeUsersChart){
        super(meta, paramDef, async (ps, me)=>{
            const policies = await this.roleService.getUserPolicies(me ? me.id : null);
            if (!policies.gtlAvailable) {
                throw new ApiError(meta.errors.gtlDisabled);
            }
            //#region Construct query
            const query = this.queryService.makePaginationQuery(this.notesRepository.createQueryBuilder('note'), ps.sinceId, ps.untilId, ps.sinceDate, ps.untilDate).andWhere('note.visibility = \'public\'').andWhere('note.channelId IS NULL').innerJoinAndSelect('note.user', 'user').leftJoinAndSelect('note.reply', 'reply').leftJoinAndSelect('note.renote', 'renote').leftJoinAndSelect('reply.user', 'replyUser').leftJoinAndSelect('renote.user', 'renoteUser');
            this.queryService.generateBaseNoteFilteringQuery(query, me);
            if (me) this.queryService.generateMutedUserRenotesQueryForNotes(query, me);
            if (ps.withFiles) {
                query.andWhere('note.fileIds != \'{}\'');
            }
            if (ps.withRenotes === false) {
                query.andWhere(new Brackets((qb)=>{
                    qb.where('note.renoteId IS NULL');
                    qb.orWhere(new Brackets((qb)=>{
                        qb.where('note.text IS NOT NULL');
                        qb.orWhere('note.fileIds != \'{}\'');
                        qb.orWhere('0 < (SELECT COUNT(*) FROM poll WHERE poll."noteId" = note.id)');
                    }));
                }));
            }
            //#endregion
            const timeline = await query.limit(ps.limit).getMany();
            process.nextTick(()=>{
                if (me) {
                    this.activeUsersChart.read(me);
                }
            });
            return await this.noteEntityService.packMany(timeline, me);
        }), this.notesRepository = notesRepository, this.noteEntityService = noteEntityService, this.queryService = queryService, this.roleService = roleService, this.activeUsersChart = activeUsersChart;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.notesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof NotesRepository === "undefined" ? Object : NotesRepository,
        typeof NoteEntityService === "undefined" ? Object : NoteEntityService,
        typeof QueryService === "undefined" ? Object : QueryService,
        typeof RoleService === "undefined" ? Object : RoleService,
        typeof ActiveUsersChart === "undefined" ? Object : ActiveUsersChart
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9ub3Rlcy9nbG9iYWwtdGltZWxpbmUudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IEJyYWNrZXRzIH0gZnJvbSAndHlwZW9ybSc7XG5pbXBvcnQgdHlwZSB7IE5vdGVzUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgeyBRdWVyeVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvUXVlcnlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IE5vdGVFbnRpdHlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL2VudGl0aWVzL05vdGVFbnRpdHlTZXJ2aWNlLmpzJztcbmltcG9ydCBBY3RpdmVVc2Vyc0NoYXJ0IGZyb20gJ0AvY29yZS9jaGFydC9jaGFydHMvYWN0aXZlLXVzZXJzLmpzJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcbmltcG9ydCB7IFJvbGVTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1JvbGVTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEFwaUVycm9yIH0gZnJvbSAnLi4vLi4vZXJyb3IuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0dGFnczogWydub3RlcyddLFxuXG5cdHJlczoge1xuXHRcdHR5cGU6ICdhcnJheScsXG5cdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0aXRlbXM6IHtcblx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRyZWY6ICdOb3RlJyxcblx0XHR9LFxuXHR9LFxuXG5cdGVycm9yczoge1xuXHRcdGd0bERpc2FibGVkOiB7XG5cdFx0XHRtZXNzYWdlOiAnR2xvYmFsIHRpbWVsaW5lIGhhcyBiZWVuIGRpc2FibGVkLicsXG5cdFx0XHRjb2RlOiAnR1RMX0RJU0FCTEVEJyxcblx0XHRcdGlkOiAnMDMzMmZjMTMtNmFiMi00NDI3LWFlODAtYTlmYWRmZmQxYTZiJyxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdHdpdGhGaWxlczogeyB0eXBlOiAnYm9vbGVhbicsIGRlZmF1bHQ6IGZhbHNlIH0sXG5cdFx0d2l0aFJlbm90ZXM6IHsgdHlwZTogJ2Jvb2xlYW4nLCBkZWZhdWx0OiB0cnVlIH0sXG5cdFx0bGltaXQ6IHsgdHlwZTogJ2ludGVnZXInLCBtaW5pbXVtOiAxLCBtYXhpbXVtOiAxMDAsIGRlZmF1bHQ6IDEwIH0sXG5cdFx0c2luY2VJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcgfSxcblx0XHR1bnRpbElkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJyB9LFxuXHRcdHNpbmNlRGF0ZTogeyB0eXBlOiAnaW50ZWdlcicgfSxcblx0XHR1bnRpbERhdGU6IHsgdHlwZTogJ2ludGVnZXInIH0sXG5cdH0sXG5cdHJlcXVpcmVkOiBbXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLm5vdGVzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIG5vdGVzUmVwb3NpdG9yeTogTm90ZXNSZXBvc2l0b3J5LFxuXG5cdFx0cHJpdmF0ZSBub3RlRW50aXR5U2VydmljZTogTm90ZUVudGl0eVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBxdWVyeVNlcnZpY2U6IFF1ZXJ5U2VydmljZSxcblx0XHRwcml2YXRlIHJvbGVTZXJ2aWNlOiBSb2xlU2VydmljZSxcblx0XHRwcml2YXRlIGFjdGl2ZVVzZXJzQ2hhcnQ6IEFjdGl2ZVVzZXJzQ2hhcnQsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHRjb25zdCBwb2xpY2llcyA9IGF3YWl0IHRoaXMucm9sZVNlcnZpY2UuZ2V0VXNlclBvbGljaWVzKG1lID8gbWUuaWQgOiBudWxsKTtcblx0XHRcdGlmICghcG9saWNpZXMuZ3RsQXZhaWxhYmxlKSB7XG5cdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5ndGxEaXNhYmxlZCk7XG5cdFx0XHR9XG5cblx0XHRcdC8vI3JlZ2lvbiBDb25zdHJ1Y3QgcXVlcnlcblx0XHRcdGNvbnN0IHF1ZXJ5ID0gdGhpcy5xdWVyeVNlcnZpY2UubWFrZVBhZ2luYXRpb25RdWVyeSh0aGlzLm5vdGVzUmVwb3NpdG9yeS5jcmVhdGVRdWVyeUJ1aWxkZXIoJ25vdGUnKSxcblx0XHRcdFx0cHMuc2luY2VJZCwgcHMudW50aWxJZCwgcHMuc2luY2VEYXRlLCBwcy51bnRpbERhdGUpXG5cdFx0XHRcdC5hbmRXaGVyZSgnbm90ZS52aXNpYmlsaXR5ID0gXFwncHVibGljXFwnJylcblx0XHRcdFx0LmFuZFdoZXJlKCdub3RlLmNoYW5uZWxJZCBJUyBOVUxMJylcblx0XHRcdFx0LmlubmVySm9pbkFuZFNlbGVjdCgnbm90ZS51c2VyJywgJ3VzZXInKVxuXHRcdFx0XHQubGVmdEpvaW5BbmRTZWxlY3QoJ25vdGUucmVwbHknLCAncmVwbHknKVxuXHRcdFx0XHQubGVmdEpvaW5BbmRTZWxlY3QoJ25vdGUucmVub3RlJywgJ3Jlbm90ZScpXG5cdFx0XHRcdC5sZWZ0Sm9pbkFuZFNlbGVjdCgncmVwbHkudXNlcicsICdyZXBseVVzZXInKVxuXHRcdFx0XHQubGVmdEpvaW5BbmRTZWxlY3QoJ3Jlbm90ZS51c2VyJywgJ3Jlbm90ZVVzZXInKTtcblxuXHRcdFx0dGhpcy5xdWVyeVNlcnZpY2UuZ2VuZXJhdGVCYXNlTm90ZUZpbHRlcmluZ1F1ZXJ5KHF1ZXJ5LCBtZSk7XG5cdFx0XHRpZiAobWUpIHRoaXMucXVlcnlTZXJ2aWNlLmdlbmVyYXRlTXV0ZWRVc2VyUmVub3Rlc1F1ZXJ5Rm9yTm90ZXMocXVlcnksIG1lKTtcblxuXHRcdFx0aWYgKHBzLndpdGhGaWxlcykge1xuXHRcdFx0XHRxdWVyeS5hbmRXaGVyZSgnbm90ZS5maWxlSWRzICE9IFxcJ3t9XFwnJyk7XG5cdFx0XHR9XG5cblx0XHRcdGlmIChwcy53aXRoUmVub3RlcyA9PT0gZmFsc2UpIHtcblx0XHRcdFx0cXVlcnkuYW5kV2hlcmUobmV3IEJyYWNrZXRzKHFiID0+IHtcblx0XHRcdFx0XHRxYi53aGVyZSgnbm90ZS5yZW5vdGVJZCBJUyBOVUxMJyk7XG5cdFx0XHRcdFx0cWIub3JXaGVyZShuZXcgQnJhY2tldHMocWIgPT4ge1xuXHRcdFx0XHRcdFx0cWIud2hlcmUoJ25vdGUudGV4dCBJUyBOT1QgTlVMTCcpO1xuXHRcdFx0XHRcdFx0cWIub3JXaGVyZSgnbm90ZS5maWxlSWRzICE9IFxcJ3t9XFwnJyk7XG5cdFx0XHRcdFx0XHRxYi5vcldoZXJlKCcwIDwgKFNFTEVDVCBDT1VOVCgqKSBGUk9NIHBvbGwgV0hFUkUgcG9sbC5cIm5vdGVJZFwiID0gbm90ZS5pZCknKTtcblx0XHRcdFx0XHR9KSk7XG5cdFx0XHRcdH0pKTtcblx0XHRcdH1cblx0XHRcdC8vI2VuZHJlZ2lvblxuXG5cdFx0XHRjb25zdCB0aW1lbGluZSA9IGF3YWl0IHF1ZXJ5LmxpbWl0KHBzLmxpbWl0KS5nZXRNYW55KCk7XG5cblx0XHRcdHByb2Nlc3MubmV4dFRpY2soKCkgPT4ge1xuXHRcdFx0XHRpZiAobWUpIHtcblx0XHRcdFx0XHR0aGlzLmFjdGl2ZVVzZXJzQ2hhcnQucmVhZChtZSk7XG5cdFx0XHRcdH1cblx0XHRcdH0pO1xuXG5cdFx0XHRyZXR1cm4gYXdhaXQgdGhpcy5ub3RlRW50aXR5U2VydmljZS5wYWNrTWFueSh0aW1lbGluZSwgbWUpO1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIkJyYWNrZXRzIiwiRW5kcG9pbnQiLCJRdWVyeVNlcnZpY2UiLCJOb3RlRW50aXR5U2VydmljZSIsIkFjdGl2ZVVzZXJzQ2hhcnQiLCJESSIsIlJvbGVTZXJ2aWNlIiwiQXBpRXJyb3IiLCJtZXRhIiwidGFncyIsInJlcyIsInR5cGUiLCJvcHRpb25hbCIsIm51bGxhYmxlIiwiaXRlbXMiLCJyZWYiLCJlcnJvcnMiLCJndGxEaXNhYmxlZCIsIm1lc3NhZ2UiLCJjb2RlIiwiaWQiLCJwYXJhbURlZiIsInByb3BlcnRpZXMiLCJ3aXRoRmlsZXMiLCJkZWZhdWx0Iiwid2l0aFJlbm90ZXMiLCJsaW1pdCIsIm1pbmltdW0iLCJtYXhpbXVtIiwic2luY2VJZCIsImZvcm1hdCIsInVudGlsSWQiLCJzaW5jZURhdGUiLCJ1bnRpbERhdGUiLCJyZXF1aXJlZCIsIm5vdGVzUmVwb3NpdG9yeSIsIm5vdGVFbnRpdHlTZXJ2aWNlIiwicXVlcnlTZXJ2aWNlIiwicm9sZVNlcnZpY2UiLCJhY3RpdmVVc2Vyc0NoYXJ0IiwicHMiLCJtZSIsInBvbGljaWVzIiwiZ2V0VXNlclBvbGljaWVzIiwiZ3RsQXZhaWxhYmxlIiwicXVlcnkiLCJtYWtlUGFnaW5hdGlvblF1ZXJ5IiwiY3JlYXRlUXVlcnlCdWlsZGVyIiwiYW5kV2hlcmUiLCJpbm5lckpvaW5BbmRTZWxlY3QiLCJsZWZ0Sm9pbkFuZFNlbGVjdCIsImdlbmVyYXRlQmFzZU5vdGVGaWx0ZXJpbmdRdWVyeSIsImdlbmVyYXRlTXV0ZWRVc2VyUmVub3Rlc1F1ZXJ5Rm9yTm90ZXMiLCJxYiIsIndoZXJlIiwib3JXaGVyZSIsInRpbWVsaW5lIiwiZ2V0TWFueSIsInByb2Nlc3MiLCJuZXh0VGljayIsInJlYWQiLCJwYWNrTWFueSJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsU0FBU0MsUUFBUSxRQUFRLFVBQVU7QUFFbkMsU0FBU0MsUUFBUSxRQUFRLHlCQUFnQztBQUN6RCxTQUFTQyxZQUFZLFFBQVEsbUNBQXlCO0FBQ3RELFNBQVNDLGlCQUFpQixRQUFRLGlEQUF1QztBQUN6RSxPQUFPQyxzQkFBc0IsZ0RBQXNDO0FBQ25FLFNBQVNDLEVBQUUsUUFBUSw0QkFBa0I7QUFDckMsU0FBU0MsV0FBVyxRQUFRLGtDQUF3QjtBQUNwRCxTQUFTQyxRQUFRLFFBQVEsaUJBQWlCO0FBRTFDLE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsTUFBTTtRQUFDO0tBQVE7SUFFZkMsS0FBSztRQUNKQyxNQUFNO1FBQ05DLFVBQVU7UUFBT0MsVUFBVTtRQUMzQkMsT0FBTztZQUNOSCxNQUFNO1lBQ05DLFVBQVU7WUFBT0MsVUFBVTtZQUMzQkUsS0FBSztRQUNOO0lBQ0Q7SUFFQUMsUUFBUTtRQUNQQyxhQUFhO1lBQ1pDLFNBQVM7WUFDVEMsTUFBTTtZQUNOQyxJQUFJO1FBQ0w7SUFDRDtBQUNELEVBQVc7QUFFWCxPQUFPLE1BQU1DLFdBQVc7SUFDdkJWLE1BQU07SUFDTlcsWUFBWTtRQUNYQyxXQUFXO1lBQUVaLE1BQU07WUFBV2EsU0FBUztRQUFNO1FBQzdDQyxhQUFhO1lBQUVkLE1BQU07WUFBV2EsU0FBUztRQUFLO1FBQzlDRSxPQUFPO1lBQUVmLE1BQU07WUFBV2dCLFNBQVM7WUFBR0MsU0FBUztZQUFLSixTQUFTO1FBQUc7UUFDaEVLLFNBQVM7WUFBRWxCLE1BQU07WUFBVW1CLFFBQVE7UUFBYTtRQUNoREMsU0FBUztZQUFFcEIsTUFBTTtZQUFVbUIsUUFBUTtRQUFhO1FBQ2hERSxXQUFXO1lBQUVyQixNQUFNO1FBQVU7UUFDN0JzQixXQUFXO1lBQUV0QixNQUFNO1FBQVU7SUFDOUI7SUFDQXVCLFVBQVUsRUFBRTtBQUNiLEVBQVc7QUFHWCxlQUFlLHFCQUFjakM7Ozs7OztJQUM1QixZQUNDLEFBQ1FrQyxlQUFnQyxFQUV4QyxBQUFRQyxpQkFBb0MsRUFDNUMsQUFBUUMsWUFBMEIsRUFDbEMsQUFBUUMsV0FBd0IsRUFDaEMsQUFBUUMsZ0JBQWtDLENBQ3pDO1FBQ0QsS0FBSyxDQUFDL0IsTUFBTWEsVUFBVSxPQUFPbUIsSUFBSUM7WUFDaEMsTUFBTUMsV0FBVyxNQUFNLElBQUksQ0FBQ0osV0FBVyxDQUFDSyxlQUFlLENBQUNGLEtBQUtBLEdBQUdyQixFQUFFLEdBQUc7WUFDckUsSUFBSSxDQUFDc0IsU0FBU0UsWUFBWSxFQUFFO2dCQUMzQixNQUFNLElBQUlyQyxTQUFTQyxLQUFLUSxNQUFNLENBQUNDLFdBQVc7WUFDM0M7WUFFQSx5QkFBeUI7WUFDekIsTUFBTTRCLFFBQVEsSUFBSSxDQUFDUixZQUFZLENBQUNTLG1CQUFtQixDQUFDLElBQUksQ0FBQ1gsZUFBZSxDQUFDWSxrQkFBa0IsQ0FBQyxTQUMzRlAsR0FBR1gsT0FBTyxFQUFFVyxHQUFHVCxPQUFPLEVBQUVTLEdBQUdSLFNBQVMsRUFBRVEsR0FBR1AsU0FBUyxFQUNqRGUsUUFBUSxDQUFDLGdDQUNUQSxRQUFRLENBQUMsMEJBQ1RDLGtCQUFrQixDQUFDLGFBQWEsUUFDaENDLGlCQUFpQixDQUFDLGNBQWMsU0FDaENBLGlCQUFpQixDQUFDLGVBQWUsVUFDakNBLGlCQUFpQixDQUFDLGNBQWMsYUFDaENBLGlCQUFpQixDQUFDLGVBQWU7WUFFbkMsSUFBSSxDQUFDYixZQUFZLENBQUNjLDhCQUE4QixDQUFDTixPQUFPSjtZQUN4RCxJQUFJQSxJQUFJLElBQUksQ0FBQ0osWUFBWSxDQUFDZSxxQ0FBcUMsQ0FBQ1AsT0FBT0o7WUFFdkUsSUFBSUQsR0FBR2pCLFNBQVMsRUFBRTtnQkFDakJzQixNQUFNRyxRQUFRLENBQUM7WUFDaEI7WUFFQSxJQUFJUixHQUFHZixXQUFXLEtBQUssT0FBTztnQkFDN0JvQixNQUFNRyxRQUFRLENBQUMsSUFBSWhELFNBQVNxRCxDQUFBQTtvQkFDM0JBLEdBQUdDLEtBQUssQ0FBQztvQkFDVEQsR0FBR0UsT0FBTyxDQUFDLElBQUl2RCxTQUFTcUQsQ0FBQUE7d0JBQ3ZCQSxHQUFHQyxLQUFLLENBQUM7d0JBQ1RELEdBQUdFLE9BQU8sQ0FBQzt3QkFDWEYsR0FBR0UsT0FBTyxDQUFDO29CQUNaO2dCQUNEO1lBQ0Q7WUFDQSxZQUFZO1lBRVosTUFBTUMsV0FBVyxNQUFNWCxNQUFNbkIsS0FBSyxDQUFDYyxHQUFHZCxLQUFLLEVBQUUrQixPQUFPO1lBRXBEQyxRQUFRQyxRQUFRLENBQUM7Z0JBQ2hCLElBQUlsQixJQUFJO29CQUNQLElBQUksQ0FBQ0YsZ0JBQWdCLENBQUNxQixJQUFJLENBQUNuQjtnQkFDNUI7WUFDRDtZQUVBLE9BQU8sTUFBTSxJQUFJLENBQUNMLGlCQUFpQixDQUFDeUIsUUFBUSxDQUFDTCxVQUFVZjtRQUN4RCxTQXBEUU4sa0JBQUFBLHNCQUVBQyxvQkFBQUEsd0JBQ0FDLGVBQUFBLG1CQUNBQyxjQUFBQSxrQkFDQUMsbUJBQUFBO0lBZ0RUO0FBQ0Q7OzsyQkF2RGFKIn0=