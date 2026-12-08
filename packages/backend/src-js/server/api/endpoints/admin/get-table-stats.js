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
    kind: 'read:admin:table-stats',
    tags: [
        'admin'
    ],
    res: {
        type: 'object',
        optional: false,
        nullable: false,
        additionalProperties: {
            type: 'object',
            properties: {
                count: {
                    type: 'number'
                },
                size: {
                    type: 'number'
                }
            },
            required: [
                'count',
                'size'
            ]
        },
        example: {
            migrations: {
                count: 66,
                size: 32768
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
            const sizes = await this.db.query(`
			SELECT relname AS "table", reltuples as "count", pg_total_relation_size(C.oid) AS "size"
			FROM pg_class C LEFT JOIN pg_namespace N ON (N.oid = C.relnamespace)
			WHERE nspname NOT IN ('pg_catalog', 'information_schema')
				AND C.relkind <> 'i'
				AND nspname !~ '^pg_toast';`).then((recs)=>{
                const res = {};
                for (const rec of recs){
                    res[rec.table] = {
                        count: parseInt(rec.count, 10),
                        size: parseInt(rec.size, 10)
                    };
                }
                return res;
            });
            return sizes;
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

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9hZG1pbi9nZXQtdGFibGUtc3RhdHMudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IERhdGFTb3VyY2UgfSBmcm9tICd0eXBlb3JtJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0cmVxdWlyZUNyZWRlbnRpYWw6IHRydWUsXG5cdHJlcXVpcmVBZG1pbjogdHJ1ZSxcblx0a2luZDogJ3JlYWQ6YWRtaW46dGFibGUtc3RhdHMnLFxuXG5cdHRhZ3M6IFsnYWRtaW4nXSxcblxuXHRyZXM6IHtcblx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRhZGRpdGlvbmFsUHJvcGVydGllczoge1xuXHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRwcm9wZXJ0aWVzOiB7XG5cdFx0XHRcdGNvdW50OiB7XG5cdFx0XHRcdFx0dHlwZTogJ251bWJlcicsXG5cdFx0XHRcdH0sXG5cdFx0XHRcdHNpemU6IHtcblx0XHRcdFx0XHR0eXBlOiAnbnVtYmVyJyxcblx0XHRcdFx0fSxcblx0XHRcdH0sXG5cdFx0XHRyZXF1aXJlZDogWydjb3VudCcsICdzaXplJ10sXG5cdFx0fSxcblx0XHRleGFtcGxlOiB7XG5cdFx0XHRtaWdyYXRpb25zOiB7XG5cdFx0XHRcdGNvdW50OiA2Nixcblx0XHRcdFx0c2l6ZTogMzI3NjgsXG5cdFx0XHR9LFxuXHRcdH0sXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7fSxcblx0cmVxdWlyZWQ6IFtdLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkuZGIpXG5cdFx0cHJpdmF0ZSBkYjogRGF0YVNvdXJjZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jICgpID0+IHtcblx0XHRcdGNvbnN0IHNpemVzID0gYXdhaXQgdGhpcy5kYi5xdWVyeShgXG5cdFx0XHRTRUxFQ1QgcmVsbmFtZSBBUyBcInRhYmxlXCIsIHJlbHR1cGxlcyBhcyBcImNvdW50XCIsIHBnX3RvdGFsX3JlbGF0aW9uX3NpemUoQy5vaWQpIEFTIFwic2l6ZVwiXG5cdFx0XHRGUk9NIHBnX2NsYXNzIEMgTEVGVCBKT0lOIHBnX25hbWVzcGFjZSBOIE9OIChOLm9pZCA9IEMucmVsbmFtZXNwYWNlKVxuXHRcdFx0V0hFUkUgbnNwbmFtZSBOT1QgSU4gKCdwZ19jYXRhbG9nJywgJ2luZm9ybWF0aW9uX3NjaGVtYScpXG5cdFx0XHRcdEFORCBDLnJlbGtpbmQgPD4gJ2knXG5cdFx0XHRcdEFORCBuc3BuYW1lICF+ICdecGdfdG9hc3QnO2ApXG5cdFx0XHRcdC50aGVuKHJlY3MgPT4ge1xuXHRcdFx0XHRcdGNvbnN0IHJlcyA9IHt9IGFzIFJlY29yZDxzdHJpbmcsIHsgY291bnQ6IG51bWJlcjsgc2l6ZTogbnVtYmVyOyB9Pjtcblx0XHRcdFx0XHRmb3IgKGNvbnN0IHJlYyBvZiByZWNzKSB7XG5cdFx0XHRcdFx0XHRyZXNbcmVjLnRhYmxlXSA9IHtcblx0XHRcdFx0XHRcdFx0Y291bnQ6IHBhcnNlSW50KHJlYy5jb3VudCwgMTApLFxuXHRcdFx0XHRcdFx0XHRzaXplOiBwYXJzZUludChyZWMuc2l6ZSwgMTApLFxuXHRcdFx0XHRcdFx0fTtcblx0XHRcdFx0XHR9XG5cdFx0XHRcdFx0cmV0dXJuIHJlcztcblx0XHRcdFx0fSk7XG5cblx0XHRcdHJldHVybiBzaXplcztcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdCIsIkluamVjdGFibGUiLCJEYXRhU291cmNlIiwiRW5kcG9pbnQiLCJESSIsIm1ldGEiLCJyZXF1aXJlQ3JlZGVudGlhbCIsInJlcXVpcmVBZG1pbiIsImtpbmQiLCJ0YWdzIiwicmVzIiwidHlwZSIsIm9wdGlvbmFsIiwibnVsbGFibGUiLCJhZGRpdGlvbmFsUHJvcGVydGllcyIsInByb3BlcnRpZXMiLCJjb3VudCIsInNpemUiLCJyZXF1aXJlZCIsImV4YW1wbGUiLCJtaWdyYXRpb25zIiwicGFyYW1EZWYiLCJkYiIsInNpemVzIiwicXVlcnkiLCJ0aGVuIiwicmVjcyIsInJlYyIsInRhYmxlIiwicGFyc2VJbnQiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsTUFBTSxFQUFFQyxVQUFVLFFBQVEsaUJBQWlCO0FBQ3BELFNBQVNDLFVBQVUsUUFBUSxVQUFVO0FBQ3JDLFNBQVNDLFFBQVEsUUFBUSx5QkFBZ0M7QUFDekQsU0FBU0MsRUFBRSxRQUFRLDRCQUFrQjtBQUVyQyxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLG1CQUFtQjtJQUNuQkMsY0FBYztJQUNkQyxNQUFNO0lBRU5DLE1BQU07UUFBQztLQUFRO0lBRWZDLEtBQUs7UUFDSkMsTUFBTTtRQUNOQyxVQUFVO1FBQU9DLFVBQVU7UUFDM0JDLHNCQUFzQjtZQUNyQkgsTUFBTTtZQUNOSSxZQUFZO2dCQUNYQyxPQUFPO29CQUNOTCxNQUFNO2dCQUNQO2dCQUNBTSxNQUFNO29CQUNMTixNQUFNO2dCQUNQO1lBQ0Q7WUFDQU8sVUFBVTtnQkFBQztnQkFBUzthQUFPO1FBQzVCO1FBQ0FDLFNBQVM7WUFDUkMsWUFBWTtnQkFDWEosT0FBTztnQkFDUEMsTUFBTTtZQUNQO1FBQ0Q7SUFDRDtBQUNELEVBQVc7QUFFWCxPQUFPLE1BQU1JLFdBQVc7SUFDdkJWLE1BQU07SUFDTkksWUFBWSxDQUFDO0lBQ2JHLFVBQVUsRUFBRTtBQUNiLEVBQVc7QUFHWCxlQUFlLHFCQUFjZjs7SUFDNUIsWUFDQyxBQUNRbUIsRUFBYyxDQUNyQjtRQUNELEtBQUssQ0FBQ2pCLE1BQU1nQixVQUFVO1lBQ3JCLE1BQU1FLFFBQVEsTUFBTSxJQUFJLENBQUNELEVBQUUsQ0FBQ0UsS0FBSyxDQUFDLENBQUM7Ozs7OytCQUtQLENBQUMsRUFDM0JDLElBQUksQ0FBQ0MsQ0FBQUE7Z0JBQ0wsTUFBTWhCLE1BQU0sQ0FBQztnQkFDYixLQUFLLE1BQU1pQixPQUFPRCxLQUFNO29CQUN2QmhCLEdBQUcsQ0FBQ2lCLElBQUlDLEtBQUssQ0FBQyxHQUFHO3dCQUNoQlosT0FBT2EsU0FBU0YsSUFBSVgsS0FBSyxFQUFFO3dCQUMzQkMsTUFBTVksU0FBU0YsSUFBSVYsSUFBSSxFQUFFO29CQUMxQjtnQkFDRDtnQkFDQSxPQUFPUDtZQUNSO1lBRUQsT0FBT2E7UUFDUixTQXJCUUQsS0FBQUE7SUFzQlQ7QUFDRDs7OzJCQXhCYUEifQ==