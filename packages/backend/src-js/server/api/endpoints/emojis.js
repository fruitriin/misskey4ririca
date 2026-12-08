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
 */ import { IsNull } from "typeorm";
import { Inject, Injectable } from "@nestjs/common";
import { Endpoint } from "../endpoint-base.js";
import { EmojiEntityService } from "../../../core/entities/EmojiEntityService.js";
import { DI } from "../../../di-symbols.js";
export const meta = {
    tags: [
        'meta'
    ],
    requireCredential: false,
    allowGet: true,
    cacheSec: 3600,
    res: {
        type: 'object',
        optional: false,
        nullable: false,
        properties: {
            emojis: {
                type: 'array',
                optional: false,
                nullable: false,
                items: {
                    type: 'object',
                    optional: false,
                    nullable: false,
                    ref: 'EmojiSimple'
                }
            }
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {},
    required: []
};
export default class _class extends Endpoint {
    emojisRepository;
    emojiEntityService;
    constructor(emojisRepository, emojiEntityService){
        super(meta, paramDef, async (ps, me)=>{
            const emojis = await this.emojisRepository.find({
                where: {
                    host: IsNull()
                },
                order: {
                    category: 'ASC',
                    name: 'ASC'
                }
            });
            return {
                emojis: await this.emojiEntityService.packSimpleMany(emojis)
            };
        }), this.emojisRepository = emojisRepository, this.emojiEntityService = emojiEntityService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.emojisRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof EmojisRepository === "undefined" ? Object : EmojisRepository,
        typeof EmojiEntityService === "undefined" ? Object : EmojiEntityService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9lbW9qaXMudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IElzTnVsbCB9IGZyb20gJ3R5cGVvcm0nO1xuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHR5cGUgeyBFbW9qaXNSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgeyBFbmRwb2ludCB9IGZyb20gJ0Avc2VydmVyL2FwaS9lbmRwb2ludC1iYXNlLmpzJztcbmltcG9ydCB7IEVtb2ppRW50aXR5U2VydmljZSB9IGZyb20gJ0AvY29yZS9lbnRpdGllcy9FbW9qaUVudGl0eVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0dGFnczogWydtZXRhJ10sXG5cblx0cmVxdWlyZUNyZWRlbnRpYWw6IGZhbHNlLFxuXHRhbGxvd0dldDogdHJ1ZSxcblx0Y2FjaGVTZWM6IDM2MDAsXG5cblx0cmVzOiB7XG5cdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0cHJvcGVydGllczoge1xuXHRcdFx0ZW1vamlzOiB7XG5cdFx0XHRcdHR5cGU6ICdhcnJheScsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0XHRpdGVtczoge1xuXHRcdFx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0XHRcdHJlZjogJ0Vtb2ppU2ltcGxlJyxcblx0XHRcdFx0fSxcblx0XHRcdH0sXG5cdFx0fSxcblx0fSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0fSxcblx0cmVxdWlyZWQ6IFtdLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkuZW1vamlzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIGVtb2ppc1JlcG9zaXRvcnk6IEVtb2ppc1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIGVtb2ppRW50aXR5U2VydmljZTogRW1vamlFbnRpdHlTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzLCBtZSkgPT4ge1xuXHRcdFx0Y29uc3QgZW1vamlzID0gYXdhaXQgdGhpcy5lbW9qaXNSZXBvc2l0b3J5LmZpbmQoe1xuXHRcdFx0XHR3aGVyZToge1xuXHRcdFx0XHRcdGhvc3Q6IElzTnVsbCgpLFxuXHRcdFx0XHR9LFxuXHRcdFx0XHRvcmRlcjoge1xuXHRcdFx0XHRcdGNhdGVnb3J5OiAnQVNDJyxcblx0XHRcdFx0XHRuYW1lOiAnQVNDJyxcblx0XHRcdFx0fSxcblx0XHRcdH0pO1xuXG5cdFx0XHRyZXR1cm4ge1xuXHRcdFx0XHRlbW9qaXM6IGF3YWl0IHRoaXMuZW1vamlFbnRpdHlTZXJ2aWNlLnBhY2tTaW1wbGVNYW55KGVtb2ppcyksXG5cdFx0XHR9O1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSXNOdWxsIiwiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIkVuZHBvaW50IiwiRW1vamlFbnRpdHlTZXJ2aWNlIiwiREkiLCJtZXRhIiwidGFncyIsInJlcXVpcmVDcmVkZW50aWFsIiwiYWxsb3dHZXQiLCJjYWNoZVNlYyIsInJlcyIsInR5cGUiLCJvcHRpb25hbCIsIm51bGxhYmxlIiwicHJvcGVydGllcyIsImVtb2ppcyIsIml0ZW1zIiwicmVmIiwicGFyYW1EZWYiLCJyZXF1aXJlZCIsImVtb2ppc1JlcG9zaXRvcnkiLCJlbW9qaUVudGl0eVNlcnZpY2UiLCJwcyIsIm1lIiwiZmluZCIsIndoZXJlIiwiaG9zdCIsIm9yZGVyIiwiY2F0ZWdvcnkiLCJuYW1lIiwicGFja1NpbXBsZU1hbnkiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsTUFBTSxRQUFRLFVBQVU7QUFDakMsU0FBU0MsTUFBTSxFQUFFQyxVQUFVLFFBQVEsaUJBQWlCO0FBRXBELFNBQVNDLFFBQVEsUUFBUSxzQkFBZ0M7QUFDekQsU0FBU0Msa0JBQWtCLFFBQVEsK0NBQXdDO0FBQzNFLFNBQVNDLEVBQUUsUUFBUSx5QkFBa0I7QUFFckMsT0FBTyxNQUFNQyxPQUFPO0lBQ25CQyxNQUFNO1FBQUM7S0FBTztJQUVkQyxtQkFBbUI7SUFDbkJDLFVBQVU7SUFDVkMsVUFBVTtJQUVWQyxLQUFLO1FBQ0pDLE1BQU07UUFDTkMsVUFBVTtRQUFPQyxVQUFVO1FBQzNCQyxZQUFZO1lBQ1hDLFFBQVE7Z0JBQ1BKLE1BQU07Z0JBQ05DLFVBQVU7Z0JBQU9DLFVBQVU7Z0JBQzNCRyxPQUFPO29CQUNOTCxNQUFNO29CQUNOQyxVQUFVO29CQUFPQyxVQUFVO29CQUMzQkksS0FBSztnQkFDTjtZQUNEO1FBQ0Q7SUFDRDtBQUNELEVBQVc7QUFFWCxPQUFPLE1BQU1DLFdBQVc7SUFDdkJQLE1BQU07SUFDTkcsWUFBWSxDQUNaO0lBQ0FLLFVBQVUsRUFBRTtBQUNiLEVBQVc7QUFHWCxlQUFlLHFCQUFjakI7OztJQUM1QixZQUNDLEFBQ1FrQixnQkFBa0MsRUFFMUMsQUFBUUMsa0JBQXNDLENBQzdDO1FBQ0QsS0FBSyxDQUFDaEIsTUFBTWEsVUFBVSxPQUFPSSxJQUFJQztZQUNoQyxNQUFNUixTQUFTLE1BQU0sSUFBSSxDQUFDSyxnQkFBZ0IsQ0FBQ0ksSUFBSSxDQUFDO2dCQUMvQ0MsT0FBTztvQkFDTkMsTUFBTTNCO2dCQUNQO2dCQUNBNEIsT0FBTztvQkFDTkMsVUFBVTtvQkFDVkMsTUFBTTtnQkFDUDtZQUNEO1lBRUEsT0FBTztnQkFDTmQsUUFBUSxNQUFNLElBQUksQ0FBQ00sa0JBQWtCLENBQUNTLGNBQWMsQ0FBQ2Y7WUFDdEQ7UUFDRCxTQWxCUUssbUJBQUFBLHVCQUVBQyxxQkFBQUE7SUFpQlQ7QUFDRDs7OzJCQXJCYUQifQ==