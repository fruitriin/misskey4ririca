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
import { Endpoint } from "../endpoint-base.js";
import endpoints from "../endpoints.js";
export const meta = {
    requireCredential: false,
    tags: [
        'meta'
    ],
    res: {
        type: 'array',
        optional: false,
        nullable: false,
        items: {
            type: 'string',
            optional: false,
            nullable: false
        },
        example: [
            'admin/abuse-user-reports',
            'admin/accounts/create',
            'admin/announcements/create',
            '...'
        ]
    }
};
export const paramDef = {
    type: 'object',
    properties: {},
    required: []
};
export default class _class extends Endpoint {
    constructor(){
        super(meta, paramDef, async ()=>{
            return endpoints.map((x)=>x.name);
        });
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9lbmRwb2ludHMudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBFbmRwb2ludCB9IGZyb20gJ0Avc2VydmVyL2FwaS9lbmRwb2ludC1iYXNlLmpzJztcbmltcG9ydCBlbmRwb2ludHMgZnJvbSAnLi4vZW5kcG9pbnRzLmpzJztcblxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdHJlcXVpcmVDcmVkZW50aWFsOiBmYWxzZSxcblxuXHR0YWdzOiBbJ21ldGEnXSxcblxuXHRyZXM6IHtcblx0XHR0eXBlOiAnYXJyYXknLFxuXHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdGl0ZW1zOiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdH0sXG5cdFx0ZXhhbXBsZTogW1xuXHRcdFx0J2FkbWluL2FidXNlLXVzZXItcmVwb3J0cycsXG5cdFx0XHQnYWRtaW4vYWNjb3VudHMvY3JlYXRlJyxcblx0XHRcdCdhZG1pbi9hbm5vdW5jZW1lbnRzL2NyZWF0ZScsXG5cdFx0XHQnLi4uJyxcblx0XHRdLFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge30sXG5cdHJlcXVpcmVkOiBbXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jICgpID0+IHtcblx0XHRcdHJldHVybiBlbmRwb2ludHMubWFwKHggPT4geC5uYW1lKTtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdGFibGUiLCJFbmRwb2ludCIsImVuZHBvaW50cyIsIm1ldGEiLCJyZXF1aXJlQ3JlZGVudGlhbCIsInRhZ3MiLCJyZXMiLCJ0eXBlIiwib3B0aW9uYWwiLCJudWxsYWJsZSIsIml0ZW1zIiwiZXhhbXBsZSIsInBhcmFtRGVmIiwicHJvcGVydGllcyIsInJlcXVpcmVkIiwibWFwIiwieCIsIm5hbWUiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLFVBQVUsUUFBUSxpQkFBaUI7QUFDNUMsU0FBU0MsUUFBUSxRQUFRLHNCQUFnQztBQUN6RCxPQUFPQyxlQUFlLGtCQUFrQjtBQUV4QyxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLG1CQUFtQjtJQUVuQkMsTUFBTTtRQUFDO0tBQU87SUFFZEMsS0FBSztRQUNKQyxNQUFNO1FBQ05DLFVBQVU7UUFBT0MsVUFBVTtRQUMzQkMsT0FBTztZQUNOSCxNQUFNO1lBQ05DLFVBQVU7WUFBT0MsVUFBVTtRQUM1QjtRQUNBRSxTQUFTO1lBQ1I7WUFDQTtZQUNBO1lBQ0E7U0FDQTtJQUNGO0FBQ0QsRUFBVztBQUVYLE9BQU8sTUFBTUMsV0FBVztJQUN2QkwsTUFBTTtJQUNOTSxZQUFZLENBQUM7SUFDYkMsVUFBVSxFQUFFO0FBQ2IsRUFBVztBQUdYLGVBQWUscUJBQWNiO0lBQzVCLGFBQ0U7UUFDRCxLQUFLLENBQUNFLE1BQU1TLFVBQVU7WUFDckIsT0FBT1YsVUFBVWEsR0FBRyxDQUFDQyxDQUFBQSxJQUFLQSxFQUFFQyxJQUFJO1FBQ2pDO0lBQ0Q7QUFDRCJ9