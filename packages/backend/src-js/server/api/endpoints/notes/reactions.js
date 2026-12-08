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
import { Endpoint } from "../../endpoint-base.js";
import { NoteReactionEntityService } from "../../../../core/entities/NoteReactionEntityService.js";
import { DI } from "../../../../di-symbols.js";
import { QueryService } from "../../../../core/QueryService.js";
export const meta = {
    tags: [
        'notes',
        'reactions'
    ],
    requireCredential: false,
    allowGet: true,
    cacheSec: 60,
    res: {
        type: 'array',
        optional: false,
        nullable: false,
        items: {
            type: 'object',
            optional: false,
            nullable: false,
            ref: 'NoteReaction'
        }
    },
    errors: {
        noSuchNote: {
            message: 'No such note.',
            code: 'NO_SUCH_NOTE',
            id: '263fff3d-d0e1-4af4-bea7-8408059b451a'
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        noteId: {
            type: 'string',
            format: 'misskey:id'
        },
        type: {
            type: 'string',
            nullable: true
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
    required: [
        'noteId'
    ]
};
export default class _class extends Endpoint {
    noteReactionsRepository;
    noteReactionEntityService;
    queryService;
    constructor(noteReactionsRepository, noteReactionEntityService, queryService){
        super(meta, paramDef, async (ps, me)=>{
            const query = this.queryService.makePaginationQuery(this.noteReactionsRepository.createQueryBuilder('reaction'), ps.sinceId, ps.untilId, ps.sinceDate, ps.untilDate).andWhere('reaction.noteId = :noteId', {
                noteId: ps.noteId
            }).leftJoinAndSelect('reaction.user', 'user').leftJoinAndSelect('reaction.note', 'note');
            if (ps.type) {
                // ローカルリアクションはホスト名が . とされているが
                // DB 上ではそうではないので、必要に応じて変換
                const suffix = '@.:';
                const type = ps.type.endsWith(suffix) ? ps.type.slice(0, ps.type.length - suffix.length) + ':' : ps.type;
                query.andWhere('reaction.reaction = :type', {
                    type
                });
            }
            const reactions = await query.limit(ps.limit).getMany();
            return await this.noteReactionEntityService.packMany(reactions, me);
        }), this.noteReactionsRepository = noteReactionsRepository, this.noteReactionEntityService = noteReactionEntityService, this.queryService = queryService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.noteReactionsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof NoteReactionsRepository === "undefined" ? Object : NoteReactionsRepository,
        typeof NoteReactionEntityService === "undefined" ? Object : NoteReactionEntityService,
        typeof QueryService === "undefined" ? Object : QueryService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9ub3Rlcy9yZWFjdGlvbnMudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IEJyYWNrZXRzLCB0eXBlIEZpbmRPcHRpb25zV2hlcmUgfSBmcm9tICd0eXBlb3JtJztcbmltcG9ydCB0eXBlIHsgTm90ZVJlYWN0aW9uc1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB0eXBlIHsgTWlOb3RlUmVhY3Rpb24gfSBmcm9tICdAL21vZGVscy9Ob3RlUmVhY3Rpb24uanMnO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgeyBOb3RlUmVhY3Rpb25FbnRpdHlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL2VudGl0aWVzL05vdGVSZWFjdGlvbkVudGl0eVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHsgUXVlcnlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1F1ZXJ5U2VydmljZS5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ25vdGVzJywgJ3JlYWN0aW9ucyddLFxuXG5cdHJlcXVpcmVDcmVkZW50aWFsOiBmYWxzZSxcblxuXHRhbGxvd0dldDogdHJ1ZSxcblx0Y2FjaGVTZWM6IDYwLFxuXG5cdHJlczoge1xuXHRcdHR5cGU6ICdhcnJheScsXG5cdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0aXRlbXM6IHtcblx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRyZWY6ICdOb3RlUmVhY3Rpb24nLFxuXHRcdH0sXG5cdH0sXG5cblx0ZXJyb3JzOiB7XG5cdFx0bm9TdWNoTm90ZToge1xuXHRcdFx0bWVzc2FnZTogJ05vIHN1Y2ggbm90ZS4nLFxuXHRcdFx0Y29kZTogJ05PX1NVQ0hfTk9URScsXG5cdFx0XHRpZDogJzI2M2ZmZjNkLWQwZTEtNGFmNC1iZWE3LTg0MDgwNTliNDUxYScsXG5cdFx0fSxcblx0fSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHRub3RlSWQ6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnIH0sXG5cdFx0dHlwZTogeyB0eXBlOiAnc3RyaW5nJywgbnVsbGFibGU6IHRydWUgfSxcblx0XHRsaW1pdDogeyB0eXBlOiAnaW50ZWdlcicsIG1pbmltdW06IDEsIG1heGltdW06IDEwMCwgZGVmYXVsdDogMTAgfSxcblx0XHRzaW5jZUlkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJyB9LFxuXHRcdHVudGlsSWQ6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnIH0sXG5cdFx0c2luY2VEYXRlOiB7IHR5cGU6ICdpbnRlZ2VyJyB9LFxuXHRcdHVudGlsRGF0ZTogeyB0eXBlOiAnaW50ZWdlcicgfSxcblx0fSxcblx0cmVxdWlyZWQ6IFsnbm90ZUlkJ10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5ub3RlUmVhY3Rpb25zUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIG5vdGVSZWFjdGlvbnNSZXBvc2l0b3J5OiBOb3RlUmVhY3Rpb25zUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgbm90ZVJlYWN0aW9uRW50aXR5U2VydmljZTogTm90ZVJlYWN0aW9uRW50aXR5U2VydmljZSxcblx0XHRwcml2YXRlIHF1ZXJ5U2VydmljZTogUXVlcnlTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzLCBtZSkgPT4ge1xuXHRcdFx0Y29uc3QgcXVlcnkgPSB0aGlzLnF1ZXJ5U2VydmljZS5tYWtlUGFnaW5hdGlvblF1ZXJ5KHRoaXMubm90ZVJlYWN0aW9uc1JlcG9zaXRvcnkuY3JlYXRlUXVlcnlCdWlsZGVyKCdyZWFjdGlvbicpLCBwcy5zaW5jZUlkLCBwcy51bnRpbElkLCBwcy5zaW5jZURhdGUsIHBzLnVudGlsRGF0ZSlcblx0XHRcdFx0LmFuZFdoZXJlKCdyZWFjdGlvbi5ub3RlSWQgPSA6bm90ZUlkJywgeyBub3RlSWQ6IHBzLm5vdGVJZCB9KVxuXHRcdFx0XHQubGVmdEpvaW5BbmRTZWxlY3QoJ3JlYWN0aW9uLnVzZXInLCAndXNlcicpXG5cdFx0XHRcdC5sZWZ0Sm9pbkFuZFNlbGVjdCgncmVhY3Rpb24ubm90ZScsICdub3RlJyk7XG5cblx0XHRcdGlmIChwcy50eXBlKSB7XG5cdFx0XHRcdC8vIOODreODvOOCq+ODq+ODquOCouOCr+OCt+ODp+ODs+OBr+ODm+OCueODiOWQjeOBjCAuIOOBqOOBleOCjOOBpuOBhOOCi+OBjFxuXHRcdFx0XHQvLyBEQiDkuIrjgafjga/jgZ3jgYbjgafjga/jgarjgYTjga7jgafjgIHlv4XopoHjgavlv5zjgZjjgablpInmj5tcblx0XHRcdFx0Y29uc3Qgc3VmZml4ID0gJ0AuOic7XG5cdFx0XHRcdGNvbnN0IHR5cGUgPSBwcy50eXBlLmVuZHNXaXRoKHN1ZmZpeCkgPyBwcy50eXBlLnNsaWNlKDAsIHBzLnR5cGUubGVuZ3RoIC0gc3VmZml4Lmxlbmd0aCkgKyAnOicgOiBwcy50eXBlO1xuXHRcdFx0XHRxdWVyeS5hbmRXaGVyZSgncmVhY3Rpb24ucmVhY3Rpb24gPSA6dHlwZScsIHsgdHlwZSB9KTtcblx0XHRcdH1cblxuXHRcdFx0Y29uc3QgcmVhY3Rpb25zID0gYXdhaXQgcXVlcnkubGltaXQocHMubGltaXQpLmdldE1hbnkoKTtcblxuXHRcdFx0cmV0dXJuIGF3YWl0IHRoaXMubm90ZVJlYWN0aW9uRW50aXR5U2VydmljZS5wYWNrTWFueShyZWFjdGlvbnMsIG1lKTtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdCIsIkluamVjdGFibGUiLCJFbmRwb2ludCIsIk5vdGVSZWFjdGlvbkVudGl0eVNlcnZpY2UiLCJESSIsIlF1ZXJ5U2VydmljZSIsIm1ldGEiLCJ0YWdzIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJhbGxvd0dldCIsImNhY2hlU2VjIiwicmVzIiwidHlwZSIsIm9wdGlvbmFsIiwibnVsbGFibGUiLCJpdGVtcyIsInJlZiIsImVycm9ycyIsIm5vU3VjaE5vdGUiLCJtZXNzYWdlIiwiY29kZSIsImlkIiwicGFyYW1EZWYiLCJwcm9wZXJ0aWVzIiwibm90ZUlkIiwiZm9ybWF0IiwibGltaXQiLCJtaW5pbXVtIiwibWF4aW11bSIsImRlZmF1bHQiLCJzaW5jZUlkIiwidW50aWxJZCIsInNpbmNlRGF0ZSIsInVudGlsRGF0ZSIsInJlcXVpcmVkIiwibm90ZVJlYWN0aW9uc1JlcG9zaXRvcnkiLCJub3RlUmVhY3Rpb25FbnRpdHlTZXJ2aWNlIiwicXVlcnlTZXJ2aWNlIiwicHMiLCJtZSIsInF1ZXJ5IiwibWFrZVBhZ2luYXRpb25RdWVyeSIsImNyZWF0ZVF1ZXJ5QnVpbGRlciIsImFuZFdoZXJlIiwibGVmdEpvaW5BbmRTZWxlY3QiLCJzdWZmaXgiLCJlbmRzV2l0aCIsInNsaWNlIiwibGVuZ3RoIiwicmVhY3Rpb25zIiwiZ2V0TWFueSIsInBhY2tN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