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
import { Endpoint } from "../../../endpoint-base.js";
import { SystemWebhookService } from "../../../../../core/SystemWebhookService.js";
export const meta = {
    tags: [
        'admin',
        'system-webhook'
    ],
    requireCredential: true,
    requireModerator: true,
    secure: true,
    kind: 'write:admin:system-webhook'
};
export const paramDef = {
    type: 'object',
    properties: {
        id: {
            type: 'string',
            format: 'misskey:id'
        }
    },
    required: [
        'id'
    ]
};
export default class _class extends Endpoint {
    systemWebhookService;
    constructor(systemWebhookService){
        super(meta, paramDef, async (ps, me)=>{
            await this.systemWebhookService.deleteSystemWebhook(ps.id, me);
        }), this.systemWebhookService = systemWebhookService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof SystemWebhookService === "undefined" ? Object : SystemWebhookService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9hZG1pbi9zeXN0ZW0td2ViaG9vay9kZWxldGUudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBFbmRwb2ludCB9IGZyb20gJ0Avc2VydmVyL2FwaS9lbmRwb2ludC1iYXNlLmpzJztcbmltcG9ydCB7IFN5c3RlbVdlYmhvb2tTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1N5c3RlbVdlYmhvb2tTZXJ2aWNlLmpzJztcblxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdHRhZ3M6IFsnYWRtaW4nLCAnc3lzdGVtLXdlYmhvb2snXSxcblxuXHRyZXF1aXJlQ3JlZGVudGlhbDogdHJ1ZSxcblx0cmVxdWlyZU1vZGVyYXRvcjogdHJ1ZSxcblx0c2VjdXJlOiB0cnVlLFxuXHRraW5kOiAnd3JpdGU6YWRtaW46c3lzdGVtLXdlYmhvb2snLFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdGlkOiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdGZvcm1hdDogJ21pc3NrZXk6aWQnLFxuXHRcdH0sXG5cdH0sXG5cdHJlcXVpcmVkOiBbXG5cdFx0J2lkJyxcblx0XSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRwcml2YXRlIHN5c3RlbVdlYmhvb2tTZXJ2aWNlOiBTeXN0ZW1XZWJob29rU2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdGF3YWl0IHRoaXMuc3lzdGVtV2ViaG9va1NlcnZpY2UuZGVsZXRlU3lzdGVtV2ViaG9vayhcblx0XHRcdFx0cHMuaWQsXG5cdFx0XHRcdG1lLFxuXHRcdFx0KTtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdGFibGUiLCJFbmRwb2ludCIsIlN5c3RlbVdlYmhvb2tTZXJ2aWNlIiwibWV0YSIsInRhZ3MiLCJyZXF1aXJlQ3JlZGVudGlhbCIsInJlcXVpcmVNb2RlcmF0b3IiLCJzZWN1cmUiLCJraW5kIiwicGFyYW1EZWYiLCJ0eXBlIiwicHJvcGVydGllcyIsImlkIiwiZm9ybWF0IiwicmVxdWlyZWQiLCJzeXN0ZW1XZWJob29rU2VydmljZSIsInBzIiwibWUiLCJkZWxldGVTeXN0ZW1XZWJob29rIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxVQUFVLFFBQVEsaUJBQWlCO0FBQzVDLFNBQVNDLFFBQVEsUUFBUSw0QkFBZ0M7QUFDekQsU0FBU0Msb0JBQW9CLFFBQVEsOENBQWlDO0FBRXRFLE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsTUFBTTtRQUFDO1FBQVM7S0FBaUI7SUFFakNDLG1CQUFtQjtJQUNuQkMsa0JBQWtCO0lBQ2xCQyxRQUFRO0lBQ1JDLE1BQU07QUFDUCxFQUFXO0FBRVgsT0FBTyxNQUFNQyxXQUFXO0lBQ3ZCQyxNQUFNO0lBQ05DLFlBQVk7UUFDWEMsSUFBSTtZQUNIRixNQUFNO1lBQ05HLFFBQVE7UUFDVDtJQUNEO0lBQ0FDLFVBQVU7UUFDVDtLQUNBO0FBQ0YsRUFBVztBQUdYLGVBQWUscUJBQWNiOztJQUM1QixZQUNDLEFBQVFjLG9CQUEwQyxDQUNqRDtRQUNELEtBQUssQ0FBQ1osTUFBTU0sVUFBVSxPQUFPTyxJQUFJQztZQUNoQyxNQUFNLElBQUksQ0FBQ0Ysb0JBQW9CLENBQUNHLG1CQUFtQixDQUNsREYsR0FBR0osRUFBRSxFQUNMSztRQUVGLFNBUFFGLHVCQUFBQTtJQVFUO0FBQ0QifQ==