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
import { DataSource } from "typeorm";
import { Endpoint } from "../../endpoint-base.js";
import { DI } from "../../../../di-symbols.js";
export const meta = {
    requireCredential: true,
    requireAdmin: true,
    kind: 'read:admin:index-stats',
    tags: [
        'admin'
    ],
    res: {
        type: 'array',
        items: {
            type: 'object',
            properties: {
                tablename: {
                    type: 'string'
                },
                indexname: {
                    type: 'string'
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
    db;
    constructor(db){
        super(meta, paramDef, async ()=>{
            const stats = await this.db.query('SELECT * FROM pg_indexes;').then((recs)=>{
                const res = [];
                for (const rec of recs){
                    res.push(rec);
                }
                return res;
            });
            return stats;
        }), this.db = db;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.db)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof DataSource === "undefined" ? Object : DataSource
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9hZG1pbi9nZXQtaW5kZXgtc3RhdHMudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IERhdGFTb3VyY2UgfSBmcm9tICd0eXBlb3JtJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0cmVxdWlyZUNyZWRlbnRpYWw6IHRydWUsXG5cdHJlcXVpcmVBZG1pbjogdHJ1ZSxcblx0a2luZDogJ3JlYWQ6YWRtaW46aW5kZXgtc3RhdHMnLFxuXG5cdHRhZ3M6IFsnYWRtaW4nXSxcblx0cmVzOiB7XG5cdFx0dHlwZTogJ2FycmF5Jyxcblx0XHRpdGVtczoge1xuXHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRwcm9wZXJ0aWVzOiB7XG5cdFx0XHRcdHRhYmxlbmFtZTogeyB0eXBlOiAnc3RyaW5nJyB9LFxuXHRcdFx0XHRpbmRleG5hbWU6IHsgdHlwZTogJ3N0cmluZycgfSxcblx0XHRcdH0sXG5cdFx0fSxcblx0fSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHt9LFxuXHRyZXF1aXJlZDogW10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5kYilcblx0XHRwcml2YXRlIGRiOiBEYXRhU291cmNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKCkgPT4ge1xuXHRcdFx0Y29uc3Qgc3RhdHMgPSBhd2FpdCB0aGlzLmRiLnF1ZXJ5KCdTRUxFQ1QgKiBGUk9NIHBnX2luZGV4ZXM7JykudGhlbihyZWNzID0+IHtcblx0XHRcdFx0Y29uc3QgcmVzID0gW10gYXMgeyB0YWJsZW5hbWU6IHN0cmluZzsgaW5kZXhuYW1lOiBzdHJpbmc7IH1bXTtcblx0XHRcdFx0Zm9yIChjb25zdCByZWMgb2YgcmVjcykge1xuXHRcdFx0XHRcdHJlcy5wdXNoKHJlYyk7XG5cdFx0XHRcdH1cblx0XHRcdFx0cmV0dXJuIHJlcztcblx0XHRcdH0pO1xuXG5cdFx0XHRyZXR1cm4gc3RhdHM7XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwiRGF0YVNvdXJjZSIsIkVuZHBvaW50IiwiREkiLCJtZXRhIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJyZXF1aXJlQWRtaW4iLCJraW5kIiwidGFncyIsInJlcyIsInR5cGUiLCJpdGVtcyIsInByb3BlcnRpZXMiLCJ0YWJsZW5hbWUiLCJpbmRleG5hbWUiLCJwYXJhbURlZiIsInJlcXVpcmVkIiwiZGIiLCJzdGF0cyIsInF1ZXJ5IiwidGhlbiIsInJlY3MiLCJyZWMiLCJwdXNoIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUNwRCxTQUFTQyxVQUFVLFFBQVEsVUFBVTtBQUNyQyxTQUFTQyxRQUFRLFFBQVEseUJBQWdDO0FBQ3pELFNBQVNDLEVBQUUsUUFBUSw0QkFBa0I7QUFFckMsT0FBTyxNQUFNQyxPQUFPO0lBQ25CQyxtQkFBbUI7SUFDbkJDLGNBQWM7SUFDZEMsTUFBTTtJQUVOQyxNQUFNO1FBQUM7S0FBUTtJQUNmQyxLQUFLO1FBQ0pDLE1BQU07UUFDTkMsT0FBTztZQUNORCxNQUFNO1lBQ05FLFlBQVk7Z0JBQ1hDLFdBQVc7b0JBQUVILE1BQU07Z0JBQVM7Z0JBQzVCSSxXQUFXO29CQUFFSixNQUFNO2dCQUFTO1lBQzdCO1FBQ0Q7SUFDRDtBQUNELEVBQVc7QUFFWCxPQUFPLE1BQU1LLFdBQVc7SUFDdkJMLE1BQU07SUFDTkUsWUFBWSxDQUFDO0lBQ2JJLFVBQVUsRUFBRTtBQUNiLEVBQVc7QUFHWCxlQUFlLHFCQUFjZDs7SUFDNUIsWUFDQyxBQUNRZSxFQUFjLENBQ3JCO1FBQ0QsS0FBSyxDQUFDYixNQUFNVyxVQUFVO1lBQ3JCLE1BQU1HLFFBQVEsTUFBTSxJQUFJLENBQUNELEVBQUUsQ0FBQ0UsS0FBSyxDQUFDLDZCQUE2QkMsSUFBSSxDQUFDQyxDQUFBQTtnQkFDbkUsTUFBTVosTUFBTSxFQUFFO2dCQUNkLEtBQUssTUFBTWEsT0FBT0QsS0FBTTtvQkFDdkJaLElBQUljLElBQUksQ0FBQ0Q7Z0JBQ1Y7Z0JBQ0EsT0FBT2I7WUFDUjtZQUVBLE9BQU9TO1FBQ1IsU0FaUUQsS0FBQUE7SUFhVDtBQUNEOzs7MkJBZmFBIn0=