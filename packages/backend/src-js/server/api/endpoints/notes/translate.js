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
 */ import { URLSearchParams } from "node:url";
import { Inject, Injectable } from "@nestjs/common";
import { Endpoint } from "../../endpoint-base.js";
import { NoteEntityService } from "../../../../core/entities/NoteEntityService.js";
import { HttpRequestService } from "../../../../core/HttpRequestService.js";
import { GetterService } from "../../GetterService.js";
import { RoleService } from "../../../../core/RoleService.js";
import { ApiError } from "../../error.js";
import { MiMeta } from "../../../../models/_.js";
import { DI } from "../../../../di-symbols.js";
export const meta = {
    tags: [
        'notes'
    ],
    requireCredential: true,
    kind: 'read:account',
    res: {
        type: 'object',
        optional: true,
        nullable: false,
        properties: {
            sourceLang: {
                type: 'string'
            },
            text: {
                type: 'string'
            }
        }
    },
    errors: {
        unavailable: {
            message: 'Translate of notes unavailable.',
            code: 'UNAVAILABLE',
            id: '50a70314-2d8a-431b-b433-efa5cc56444c'
        },
        noSuchNote: {
            message: 'No such note.',
            code: 'NO_SUCH_NOTE',
            id: 'bea9b03f-36e0-49c5-a4db-627a029f8971'
        },
        cannotTranslateInvisibleNote: {
            message: 'Cannot translate invisible note.',
            code: 'CANNOT_TRANSLATE_INVISIBLE_NOTE',
            id: 'ea29f2ca-c368-43b3-aaf1-5ac3e74bbe5d'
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
        targetLang: {
            type: 'string'
        }
    },
    required: [
        'noteId',
        'targetLang'
    ]
};
export default class _class extends Endpoint {
    serverSettings;
    noteEntityService;
    getterService;
    httpRequestService;
    roleService;
    constructor(serverSettings, noteEntityService, getterService, httpRequestService, roleService){
        super(meta, paramDef, async (ps, me)=>{
            const policies = await this.roleService.getUserPolicies(me.id);
            if (!policies.canUseTranslator) {
                throw new ApiError(meta.errors.unavailable);
            }
            const note = await this.getterService.getNote(ps.noteId).catch((err)=>{
                if (err.id === '9725d0ce-ba28-4dde-95a7-2cbb2c15de24') throw new ApiError(meta.errors.noSuchNote);
                throw err;
            });
            if (!await this.noteEntityService.isVisibleForMe(note, me.id)) {
                throw new ApiError(meta.errors.cannotTranslateInvisibleNote);
            }
            if (note.text == null) {
                return;
            }
            if (this.serverSettings.deeplAuthKey == null) {
                throw new ApiError(meta.errors.unavailable);
            }
            let targetLang = ps.targetLang;
            if (targetLang.includes('-')) targetLang = targetLang.split('-')[0];
            const params = new URLSearchParams();
            params.append('text', note.text);
            params.append('target_lang', targetLang);
            const endpoint = this.serverSettings.deeplIsPro ? 'https://api.deepl.com/v2/translate' : 'https://api-free.deepl.com/v2/translate';
            const res = await this.httpRequestService.send(endpoint, {
                method: 'POST',
                headers: {
                    'Authorization': `DeepL-Auth-Key ${this.serverSettings.deeplAuthKey}`,
                    'Content-Type': 'application/x-www-form-urlencoded',
                    Accept: 'application/json, */*'
                },
                body: params.toString()
            });
            const json = await res.json();
            return {
                sourceLang: json.translations[0].detected_source_language,
                text: json.translations[0].text
            };
        }), this.serverSettings = serverSettings, this.noteEntityService = noteEntityService, this.getterService = getterService, this.httpRequestService = httpRequestService, this.roleService = roleService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.meta)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiMeta === "undefined" ? Object : MiMeta,
        typeof NoteEntityService === "undefined" ? Object : NoteEntityService,
        typeof GetterService === "undefined" ? Object : GetterService,
        typeof HttpRequestService === "undefined" ? Object : HttpRequestService,
        typeof RoleService === "undefined" ? Object : RoleService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9ub3Rlcy90cmFuc2xhdGUudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IFVSTFNlYXJjaFBhcmFtcyB9IGZyb20gJ25vZGU6dXJsJztcbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHsgTm90ZUVudGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvZW50aXRpZXMvTm90ZUVudGl0eVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgSHR0cFJlcXVlc3RTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0h0dHBSZXF1ZXN0U2VydmljZS5qcyc7XG5pbXBvcnQgeyBHZXR0ZXJTZXJ2aWNlIH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL0dldHRlclNlcnZpY2UuanMnO1xuaW1wb3J0IHsgUm9sZVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvUm9sZVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgQXBpRXJyb3IgfSBmcm9tICcuLi8uLi9lcnJvci5qcyc7XG5pbXBvcnQgeyBNaU1ldGEgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcblxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdHRhZ3M6IFsnbm90ZXMnXSxcblxuXHRyZXF1aXJlQ3JlZGVudGlhbDogdHJ1ZSxcblx0a2luZDogJ3JlYWQ6YWNjb3VudCcsXG5cblx0cmVzOiB7XG5cdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0b3B0aW9uYWw6IHRydWUsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRwcm9wZXJ0aWVzOiB7XG5cdFx0XHRzb3VyY2VMYW5nOiB7IHR5cGU6ICdzdHJpbmcnIH0sXG5cdFx0XHR0ZXh0OiB7IHR5cGU6ICdzdHJpbmcnIH0sXG5cdFx0fSxcblx0fSxcblxuXHRlcnJvcnM6IHtcblx0XHR1bmF2YWlsYWJsZToge1xuXHRcdFx0bWVzc2FnZTogJ1RyYW5zbGF0ZSBvZiBub3RlcyB1bmF2YWlsYWJsZS4nLFxuXHRcdFx0Y29kZTogJ1VOQVZBSUxBQkxFJyxcblx0XHRcdGlkOiAnNTBhNzAzMTQtMmQ4YS00MzFiLWI0MzMtZWZhNWNjNTY0NDRjJyxcblx0XHR9LFxuXHRcdG5vU3VjaE5vdGU6IHtcblx0XHRcdG1lc3NhZ2U6ICdObyBzdWNoIG5vdGUuJyxcblx0XHRcdGNvZGU6ICdOT19TVUNIX05PVEUnLFxuXHRcdFx0aWQ6ICdiZWE5YjAzZi0zNmUwLTQ5YzUtYTRkYi02MjdhMDI5Zjg5NzEnLFxuXHRcdH0sXG5cdFx0Y2Fubm90VHJhbnNsYXRlSW52aXNpYmxlTm90ZToge1xuXHRcdFx0bWVzc2FnZTogJ0Nhbm5vdCB0cmFuc2xhdGUgaW52aXNpYmxlIG5vdGUuJyxcblx0XHRcdGNvZGU6ICdDQU5OT1RfVFJBTlNMQVRFX0lOVklTSUJMRV9OT1RFJyxcblx0XHRcdGlkOiAnZWEyOWYyY2EtYzM2OC00M2IzLWFhZjEtNWFjM2U3NGJiZTVkJyxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdG5vdGVJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcgfSxcblx0XHR0YXJnZXRMYW5nOiB7IHR5cGU6ICdzdHJpbmcnIH0sXG5cdH0sXG5cdHJlcXVpcmVkOiBbJ25vdGVJZCcsICd0YXJnZXRMYW5nJ10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5tZXRhKVxuXHRcdHByaXZhdGUgc2VydmVyU2V0dGluZ3M6IE1pTWV0YSxcblxuXHRcdHByaXZhdGUgbm90ZUVudGl0eVNlcnZpY2U6IE5vdGVFbnRpdHlTZXJ2aWNlLFxuXHRcdHByaXZhdGUgZ2V0dGVyU2VydmljZTogR2V0dGVyU2VydmljZSxcblx0XHRwcml2YXRlIGh0dHBSZXF1ZXN0U2VydmljZTogSHR0cFJlcXVlc3RTZXJ2aWNlLFxuXHRcdHByaXZhdGUgcm9sZVNlcnZpY2U6IFJvbGVTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzLCBtZSkgPT4ge1xuXHRcdFx0Y29uc3QgcG9saWNpZXMgPSBhd2FpdCB0aGlzLnJvbGVTZXJ2aWNlLmdldFVzZXJQb2xpY2llcyhtZS5pZCk7XG5cdFx0XHRpZiAoIXBvbGljaWVzLmNhblVzZVRyYW5zbGF0b3IpIHtcblx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLnVuYXZhaWxhYmxlKTtcblx0XHRcdH1cblxuXHRcdFx0Y29uc3Qgbm90ZSA9IGF3YWl0IHRoaXMuZ2V0dGVyU2VydmljZS5nZXROb3RlKHBzLm5vdGVJZCkuY2F0Y2goZXJyID0+IHtcblx0XHRcdFx0aWYgKGVyci5pZCA9PT0gJzk3MjVkMGNlLWJhMjgtNGRkZS05NWE3LTJjYmIyYzE1ZGUyNCcpIHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5ub1N1Y2hOb3RlKTtcblx0XHRcdFx0dGhyb3cgZXJyO1xuXHRcdFx0fSk7XG5cblx0XHRcdGlmICghKGF3YWl0IHRoaXMubm90ZUVudGl0eVNlcnZpY2UuaXNWaXNpYmxlRm9yTWUobm90ZSwgbWUuaWQpKSkge1xuXHRcdFx0XHR0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMuY2Fubm90VHJhbnNsYXRlSW52aXNpYmxlTm90ZSk7XG5cdFx0XHR9XG5cblx0XHRcdGlmIChub3RlLnRleHQgPT0gbnVsbCkge1xuXHRcdFx0XHRyZXR1cm47XG5cdFx0XHR9XG5cblx0XHRcdGlmICh0aGlzLnNlcnZlclNldHRpbmdzLmRlZXBsQXV0aEtleSA9PSBudWxsKSB7XG5cdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy51bmF2YWlsYWJsZSk7XG5cdFx0XHR9XG5cblx0XHRcdGxldCB0YXJnZXRMYW5nID0gcHMudGFyZ2V0TGFuZztcblx0XHRcdGlmICh0YXJnZXRMYW5nLmluY2x1ZGVzKCctJykpIHRhcmdldExhbmcgPSB0YXJnZXRMYW5nLnNwbGl0KCctJylbMF07XG5cblx0XHRcdGNvbnN0IHBhcmFtcyA9IG5ldyBVUkxTZWFyY2hQYXJhbXMoKTtcblx0XHRcdHBhcmFtcy5hcHBlbmQoJ3RleHQnLCBub3RlLnRleHQpO1xuXHRcdFx0cGFyYW1zLmFwcGVuZCgndGFyZ2V0X2xhbmcnLCB0YXJnZXRMYW5nKTtcblxuXHRcdFx0Y29uc3QgZW5kcG9pbnQgPSB0aGlzLnNlcnZlclNldHRpbmdzLmRlZXBsSXNQcm8gPyAnaHR0cHM6Ly9hcGkuZGVlcGwuY29tL3YyL3RyYW5zbGF0ZScgOiAnaHR0cHM6Ly9hcGktZnJlZS5kZWVwbC5jb20vdjIvdHJhbnNsYXRlJztcblxuXHRcdFx0Y29uc3QgcmVzID0gYXdhaXQgdGhpcy5odHRwUmVxdWVzdFNlcnZpY2Uuc2VuZChlbmRwb2ludCwge1xuXHRcdFx0XHRtZXRob2Q6ICdQT1NUJyxcblx0XHRcdFx0aGVhZGVyczoge1xuXHRcdFx0XHRcdCdBdXRob3JpemF0aW9uJzogYERlZXBMLUF1dGgtS2V5ICR7dGhpcy5zZXJ2ZXJTZXR0aW5ncy5kZWVwbEF1dGhLZXl9YCxcblx0XHRcdFx0XHQnQ29udGVudC1UeXBlJzogJ2FwcGxpY2F0aW9uL3gtd3d3LWZvcm0tdXJsZW5jb2RlZCcsXG5cdFx0XHRcdFx0QWNjZXB0OiAnYXBwbGljYXRpb24vanNvbiwgKi8qJyxcblx0XHRcdFx0fSxcblx0XHRcdFx0Ym9keTogcGFyYW1zLnRvU3RyaW5nKCksXG5cdFx0XHR9KTtcblxuXHRcdFx0Y29uc3QganNvbiA9IChhd2FpdCByZXMuanNvbigpKSBhcyB7XG5cdFx0XHRcdHRyYW5zbGF0aW9uczoge1xuXHRcdFx0XHRcdGRldGVjdGVkX3NvdXJjZV9sYW5ndWFnZTogc3RyaW5nO1xuXHRcdFx0XHRcdHRleHQ6IHN0cmluZztcblx0XHRcdFx0fVtdO1xuXHRcdFx0fTtcblxuXHRcdFx0cmV0dXJuIHtcblx0XHRcdFx0c291cmNlTGFuZzoganNvbi50cmFuc2xhdGlvbnNbMF0uZGV0ZWN0ZWRfc291cmNlX2xhbmd1YWdlLFxuXHRcdFx0XHR0ZXh0OiBqc29uLnRyYW5zbGF0aW9uc1swXS50ZXh0LFxuXHRcdFx0fTtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIlVSTFNlYXJjaFBhcmFtcyIsIkluamVjdCIsIkluamVjdGFibGUiLCJFbmRwb2ludCIsIk5vdGVFbnRpdHlTZXJ2aWNlIiwiSHR0cFJlcXVlc3RTZXJ2aWNlIiwiR2V0dGVyU2VydmljZSIsIlJvbGVTZXJ2aWNlIiwiQXBpRXJyb3IiLCJNaU1ldGEiLCJESSIsIm1ldGEiLCJ0YWdzIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJraW5kIiwicmVzIiwidHlwZSIsIm9wdGlvbmFsIiwibnVsbGFibGUiLCJwcm9wZXJ0aWVzIiwic291cmNlTGFuZyIsInRleHQiLCJlcnJvcnMiLCJ1bmF2YWlsYWJsZSIsIm1lc3NhZ2UiLCJjb2RlIiwiaWQiLCJub1N1Y2hOb3RlIiwiY2Fubm90VHJhbnNsYXRlSW52aXNpYmxlTm90ZSIsInBhcmFtRGVmIiwibm90ZUlkIiwiZm9ybWF0IiwidGFyZ2V0TGFuZyIsInJlcXVpcmVkIiwic2VydmVyU2V0dGluZ3MiLCJub3RlRW50aXR5U2VydmljZSIsImdldHRlclNlcnZpY2UiLCJodHRwUmVxdWVzdFNlcnZpY2UiLCJyb2xlU2VydmljZSIsInBzIiwibWUiLCJwb2xpY2llcyIsImdldFVzZXJQb2xpY2llcyIsImNhblVzZVRyYW5zbGF0b3IiLCJub3RlIiwiZ2V0Tm90ZSIsImNhdGNoIiwiZXJyIiwiaXNWaXNpYmxlRm9yTWUiLCJkZWVwbEF1dGhLZXkiLCJpbmNsdWRlcyIsInNwbGl0IiwicGFyYW1zIiwiYXBwZW5kIiwiZW5kcG9pbnQiLCJkZWVwbElzUHJvIiwic2VuZCIsIm1ldGhvZCIsImhlYWRlcnMiLCJBY2NlcHQiLCJib2R5IiwidG9TdHJpbmciLCJqc29uIiwidHJhbnNsYXRpb25zIiwiZGV0ZWN0ZWRfc291cmNlX2xhbmd1YWdlIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLGVBQWUsUUFBUSxXQUFXO0FBQzNDLFNBQVNDLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUNwRCxTQUFTQyxRQUFRLFFBQVEseUJBQWdDO0FBQ3pELFNBQVNDLGlCQUFpQixRQUFRLGlEQUF1QztBQUN6RSxTQUFTQyxrQkFBa0IsUUFBUSx5Q0FBK0I7QUFDbEUsU0FBU0MsYUFBYSxRQUFRLHlCQUFnQztBQUM5RCxTQUFTQyxXQUFXLFFBQVEsa0NBQXdCO0FBQ3BELFNBQVNDLFFBQVEsUUFBUSxpQkFBaUI7QUFDMUMsU0FBU0MsTUFBTSxRQUFRLDBCQUFnQjtBQUN2QyxTQUFTQyxFQUFFLFFBQVEsNEJBQWtCO0FBRXJDLE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsTUFBTTtRQUFDO0tBQVE7SUFFZkMsbUJBQW1CO0lBQ25CQyxNQUFNO0lBRU5DLEtBQUs7UUFDSkMsTUFBTTtRQUNOQyxVQUFVO1FBQU1DLFVBQVU7UUFDMUJDLFlBQVk7WUFDWEMsWUFBWTtnQkFBRUosTUFBTTtZQUFTO1lBQzdCSyxNQUFNO2dCQUFFTCxNQUFNO1lBQVM7UUFDeEI7SUFDRDtJQUVBTSxRQUFRO1FBQ1BDLGFBQWE7WUFDWkMsU0FBUztZQUNUQyxNQUFNO1lBQ05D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