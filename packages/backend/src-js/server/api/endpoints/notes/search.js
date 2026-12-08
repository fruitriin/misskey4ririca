function _ts_decorate(decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for(var i = decorators.length - 1; i >= 0; i--)if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
}
function _ts_metadata(k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
}
/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ import { Injectable } from "@nestjs/common";
import { Endpoint } from "../../endpoint-base.js";
import { SearchService } from "../../../../core/SearchService.js";
import { NoteEntityService } from "../../../../core/entities/NoteEntityService.js";
import { RoleService } from "../../../../core/RoleService.js";
import { IdService } from "../../../../core/IdService.js";
import { ApiError } from "../../error.js";
export const meta = {
    tags: [
        'notes'
    ],
    requireCredential: false,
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
        unavailable: {
            message: 'Search of notes unavailable.',
            code: 'UNAVAILABLE',
            id: '0b44998d-77aa-4427-80d0-d2c9b8523011'
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        query: {
            type: 'string'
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
        limit: {
            type: 'integer',
            minimum: 1,
            maximum: 100,
            default: 10
        },
        offset: {
            type: 'integer',
            default: 0
        },
        host: {
            type: 'string',
            description: 'The local host is represented with `.`.'
        },
        userId: {
            type: 'string',
            format: 'misskey:id',
            nullable: true,
            default: null
        },
        channelId: {
            type: 'string',
            format: 'misskey:id',
            nullable: true,
            default: null
        }
    },
    required: [
        'query'
    ]
};
export default class _class extends Endpoint {
    noteEntityService;
    searchService;
    roleService;
    idService;
    constructor(noteEntityService, searchService, roleService, idService){
        super(meta, paramDef, async (ps, me)=>{
            const untilId = ps.untilId ?? (ps.untilDate ? this.idService.gen(ps.untilDate) : undefined);
            const sinceId = ps.sinceId ?? (ps.sinceDate ? this.idService.gen(ps.sinceDate) : undefined);
            const policies = await this.roleService.getUserPolicies(me ? me.id : null);
            if (!policies.canSearchNotes) {
                throw new ApiError(meta.errors.unavailable);
            }
            const notes = await this.searchService.searchNote(ps.query, me, {
                userId: ps.userId,
                channelId: ps.channelId,
                host: ps.host
            }, {
                untilId: untilId,
                sinceId: sinceId,
                limit: ps.limit
            });
            return await this.noteEntityService.packMany(notes, me);
        }), this.noteEntityService = noteEntityService, this.searchService = searchService, this.roleService = roleService, this.idService = idService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof NoteEntityService === "undefined" ? Object : NoteEntityService,
        typeof SearchService === "undefined" ? Object : SearchService,
        typeof RoleService === "undefined" ? Object : RoleService,
        typeof IdService === "undefined" ? Object : IdService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9ub3Rlcy9zZWFyY2gudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBFbmRwb2ludCB9IGZyb20gJ0Avc2VydmVyL2FwaS9lbmRwb2ludC1iYXNlLmpzJztcbmltcG9ydCB7IFNlYXJjaFNlcnZpY2UgfSBmcm9tICdAL2NvcmUvU2VhcmNoU2VydmljZS5qcyc7XG5pbXBvcnQgeyBOb3RlRW50aXR5U2VydmljZSB9IGZyb20gJ0AvY29yZS9lbnRpdGllcy9Ob3RlRW50aXR5U2VydmljZS5qcyc7XG5pbXBvcnQgeyBSb2xlU2VydmljZSB9IGZyb20gJ0AvY29yZS9Sb2xlU2VydmljZS5qcyc7XG5pbXBvcnQgeyBJZFNlcnZpY2UgfSBmcm9tICdAL2NvcmUvSWRTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEFwaUVycm9yIH0gZnJvbSAnLi4vLi4vZXJyb3IuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0dGFnczogWydub3RlcyddLFxuXG5cdHJlcXVpcmVDcmVkZW50aWFsOiBmYWxzZSxcblxuXHRyZXM6IHtcblx0XHR0eXBlOiAnYXJyYXknLFxuXHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdGl0ZW1zOiB7XG5cdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0cmVmOiAnTm90ZScsXG5cdFx0fSxcblx0fSxcblxuXHRlcnJvcnM6IHtcblx0XHR1bmF2YWlsYWJsZToge1xuXHRcdFx0bWVzc2FnZTogJ1NlYXJjaCBvZiBub3RlcyB1bmF2YWlsYWJsZS4nLFxuXHRcdFx0Y29kZTogJ1VOQVZBSUxBQkxFJyxcblx0XHRcdGlkOiAnMGI0NDk5OGQtNzdhYS00NDI3LTgwZDAtZDJjOWI4NTIzMDExJyxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdHF1ZXJ5OiB7IHR5cGU6ICdzdHJpbmcnIH0sXG5cdFx0c2luY2VJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcgfSxcblx0XHR1bnRpbElkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJyB9LFxuXHRcdHNpbmNlRGF0ZTogeyB0eXBlOiAnaW50ZWdlcicgfSxcblx0XHR1bnRpbERhdGU6IHsgdHlwZTogJ2ludGVnZXInIH0sXG5cdFx0bGltaXQ6IHsgdHlwZTogJ2ludGVnZXInLCBtaW5pbXVtOiAxLCBtYXhpbXVtOiAxMDAsIGRlZmF1bHQ6IDEwIH0sXG5cdFx0b2Zmc2V0OiB7IHR5cGU6ICdpbnRlZ2VyJywgZGVmYXVsdDogMCB9LFxuXHRcdGhvc3Q6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0ZGVzY3JpcHRpb246ICdUaGUgbG9jYWwgaG9zdCBpcyByZXByZXNlbnRlZCB3aXRoIGAuYC4nLFxuXHRcdH0sXG5cdFx0dXNlcklkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJywgbnVsbGFibGU6IHRydWUsIGRlZmF1bHQ6IG51bGwgfSxcblx0XHRjaGFubmVsSWQ6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnLCBudWxsYWJsZTogdHJ1ZSwgZGVmYXVsdDogbnVsbCB9LFxuXHR9LFxuXHRyZXF1aXJlZDogWydxdWVyeSddLFxufSBhcyBjb25zdDtcblxuLy8gVE9ETzog44Ot44K444OD44Kv44KS44K144O844OT44K544Gr5YiH44KK5Ye644GZXG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRwcml2YXRlIG5vdGVFbnRpdHlTZXJ2aWNlOiBOb3RlRW50aXR5U2VydmljZSxcblx0XHRwcml2YXRlIHNlYXJjaFNlcnZpY2U6IFNlYXJjaFNlcnZpY2UsXG5cdFx0cHJpdmF0ZSByb2xlU2VydmljZTogUm9sZVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBpZFNlcnZpY2U6IElkU2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdGNvbnN0IHVudGlsSWQgPSBwcy51bnRpbElkID8/IChwcy51bnRpbERhdGUgPyB0aGlzLmlkU2VydmljZS5nZW4ocHMudW50aWxEYXRlISkgOiB1bmRlZmluZWQpO1xuXHRcdFx0Y29uc3Qgc2luY2VJZCA9IHBzLnNpbmNlSWQgPz8gKHBzLnNpbmNlRGF0ZSA/IHRoaXMuaWRTZXJ2aWNlLmdlbihwcy5zaW5jZURhdGUhKSA6IHVuZGVmaW5lZCk7XG5cblx0XHRcdGNvbnN0IHBvbGljaWVzID0gYXdhaXQgdGhpcy5yb2xlU2VydmljZS5nZXRVc2VyUG9saWNpZXMobWUgPyBtZS5pZCA6IG51bGwpO1xuXHRcdFx0aWYgKCFwb2xpY2llcy5jYW5TZWFyY2hOb3Rlcykge1xuXHRcdFx0XHR0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMudW5hdmFpbGFibGUpO1xuXHRcdFx0fVxuXG5cdFx0XHRjb25zdCBub3RlcyA9IGF3YWl0IHRoaXMuc2VhcmNoU2VydmljZS5zZWFyY2hOb3RlKHBzLnF1ZXJ5LCBtZSwge1xuXHRcdFx0XHR1c2VySWQ6IHBzLnVzZXJJZCxcblx0XHRcdFx0Y2hhbm5lbElkOiBwcy5jaGFubmVsSWQsXG5cdFx0XHRcdGhvc3Q6IHBzLmhvc3QsXG5cdFx0XHR9LCB7XG5cdFx0XHRcdHVudGlsSWQ6IHVudGlsSWQsXG5cdFx0XHRcdHNpbmNlSWQ6IHNpbmNlSWQsXG5cdFx0XHRcdGxpbWl0OiBwcy5saW1pdCxcblx0XHRcdH0pO1xuXG5cdFx0XHRyZXR1cm4gYXdhaXQgdGhpcy5ub3RlRW50aXR5U2VydmljZS5wYWNrTWFueShub3RlcywgbWUpO1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0YWJsZSIsIkVuZHBvaW50IiwiU2VhcmNoU2VydmljZSIsIk5vdGVFbnRpdHlTZXJ2aWNlIiwiUm9sZVNlcnZpY2UiLCJJZFNlcnZpY2UiLCJBcGlFcnJvciIsIm1ldGEiLCJ0YWdzIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJyZXMiLCJ0eXBlIiwib3B0aW9uYWwiLCJudWxsYWJsZSIsIml0ZW1zIiwicmVmIiwiZXJyb3JzIiwidW5hdmFpbGFibGUiLCJtZXNzYWdlIiwiY29kZSIsImlkIiwicGFyYW1EZWYiLCJwcm9wZXJ0aWVzIiwicXVlcnkiLCJzaW5jZUlkIiwiZm9ybWF0IiwidW50aWxJZCIsInNpbmNlRGF0ZSIsInVudGlsRGF0ZSIsImxpbWl0IiwibWluaW11bSIsIm1heGltdW0iLCJkZWZhdWx0Iiwib2Zmc2V0IiwiaG9zdCIsImRlc2NyaXB0aW9uIiwidXNlcklkIiwiY2hhbm5lbElkIiwicmVxdWlyZWQiLCJub3RlRW50aXR5U2VydmljZSIsInNlYXJjaFNlcnZpY2UiLCJyb2xlU2VydmljZSIsImlkU2VydmljZSIsInBzIiwibWUiLCJnZW4iLCJ1bmRlZmluZWQiLCJwb2xpY2llcyIsImdldFVzZXJQb2xpY2llcyIsImNhblNlYXJjaE5vdGVzIiwibm90ZXMiLCJzZWFyY2hOb3RlIiwicGFja01hbnkiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLFVBQVUsUUFBUSxpQkFBaUI7QUFDNUMsU0FBU0Ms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