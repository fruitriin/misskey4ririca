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
import ms from "ms";
import { Endpoint } from "../../endpoint-base.js";
import { QueueService } from "../../../../core/QueueService.js";
export const meta = {
    secure: true,
    requireCredential: true,
    limit: {
        duration: ms('1day'),
        max: 1
    }
};
export const paramDef = {
    type: 'object',
    properties: {},
    required: []
};
export default class _class extends Endpoint {
    queueService;
    constructor(queueService){
        super(meta, paramDef, async (ps, me)=>{
            this.queueService.createExportNotesJob(me);
        }), this.queueService = queueService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof QueueService === "undefined" ? Object : QueueService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9pL2V4cG9ydC1ub3Rlcy50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCBtcyBmcm9tICdtcyc7XG5pbXBvcnQgeyBFbmRwb2ludCB9IGZyb20gJ0Avc2VydmVyL2FwaS9lbmRwb2ludC1iYXNlLmpzJztcbmltcG9ydCB7IFF1ZXVlU2VydmljZSB9IGZyb20gJ0AvY29yZS9RdWV1ZVNlcnZpY2UuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0c2VjdXJlOiB0cnVlLFxuXHRyZXF1aXJlQ3JlZGVudGlhbDogdHJ1ZSxcblx0bGltaXQ6IHtcblx0XHRkdXJhdGlvbjogbXMoJzFkYXknKSxcblx0XHRtYXg6IDEsXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7fSxcblx0cmVxdWlyZWQ6IFtdLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdHByaXZhdGUgcXVldWVTZXJ2aWNlOiBRdWV1ZVNlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHR0aGlzLnF1ZXVlU2VydmljZS5jcmVhdGVFeHBvcnROb3Rlc0pvYihtZSk7XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3RhYmxlIiwibXMiLCJFbmRwb2ludCIsIlF1ZXVlU2VydmljZSIsIm1ldGEiLCJzZWN1cmUiLCJyZXF1aXJlQ3JlZGVudGlhbCIsImxpbWl0IiwiZHVyYXRpb24iLCJtYXgiLCJwYXJhbURlZiIsInR5cGUiLCJwcm9wZXJ0aWVzIiwicmVxdWlyZWQiLCJxdWV1ZVNlcnZpY2UiLCJwcyIsIm1lIiwiY3JlYXRlRXhwb3J0Tm90ZXNKb2IiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLFVBQVUsUUFBUSxpQkFBaUI7QUFDNUMsT0FBT0MsUUFBUSxLQUFLO0FBQ3BCLFNBQVNDLFFBQVEsUUFBUSx5QkFBZ0M7QUFDekQsU0FBU0MsWUFBWSxRQUFRLG1DQUF5QjtBQUV0RCxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLFFBQVE7SUFDUkMsbUJBQW1CO0lBQ25CQyxPQUFPO1FBQ05DLFVBQVVQLEdBQUc7UUFDYlEsS0FBSztJQUNOO0FBQ0QsRUFBVztBQUVYLE9BQU8sTUFBTUMsV0FBVztJQUN2QkMsTUFBTTtJQUNOQyxZQUFZLENBQUM7SUFDYkMsVUFBVSxFQUFFO0FBQ2IsRUFBVztBQUdYLGVBQWUscUJBQWNYOztJQUM1QixZQUNDLEFBQVFZLFlBQTBCLENBQ2pDO1FBQ0QsS0FBSyxDQUFDVixNQUFNTSxVQUFVLE9BQU9LLElBQUlDO1lBQ2hDLElBQUksQ0FBQ0YsWUFBWSxDQUFDRyxvQkFBb0IsQ0FBQ0Q7UUFDeEMsU0FKUUYsZUFBQUE7SUFLVDtBQUNEIn0=