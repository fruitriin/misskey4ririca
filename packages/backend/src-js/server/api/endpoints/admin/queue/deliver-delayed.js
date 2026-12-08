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
 */ import { URL } from "node:url";
import { Inject, Injectable } from "@nestjs/common";
import { Endpoint } from "../../../endpoint-base.js";
export const meta = {
    tags: [
        'admin'
    ],
    requireCredential: true,
    requireModerator: true,
    kind: 'read:admin:queue',
    res: {
        type: 'array',
        optional: false,
        nullable: false,
        items: {
            type: 'array',
            optional: false,
            nullable: false,
            prefixItems: [
                {
                    type: 'string'
                },
                {
                    type: 'number'
                }
            ],
            unevaluatedItems: false
        },
        example: [
            [
                'example.com',
                12
            ]
        ]
    }
};
export const paramDef = {
    type: 'object',
    properties: {},
    required: []
};
export default class _class extends Endpoint {
    deliverQueue;
    constructor(deliverQueue){
        super(meta, paramDef, async (ps, me)=>{
            const jobs = await this.deliverQueue.getJobs([
                'delayed'
            ]);
            const counts = new Map();
            for (const job of jobs){
                const host = new URL(job.data.to).host;
                counts.set(host, (counts.get(host) ?? 0) + 1);
            }
            const res = [
                ...counts.entries()
            ].sort((a, b)=>b[1] - a[1]);
            return res;
        }), this.deliverQueue = deliverQueue;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject('queue:deliver')),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof DeliverQueue === "undefined" ? Object : DeliverQueue
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9hZG1pbi9xdWV1ZS9kZWxpdmVyLWRlbGF5ZWQudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IFVSTCB9IGZyb20gJ25vZGU6dXJsJztcbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHR5cGUgeyBEZWxpdmVyUXVldWUgfSBmcm9tICdAL2NvcmUvUXVldWVNb2R1bGUuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0dGFnczogWydhZG1pbiddLFxuXG5cdHJlcXVpcmVDcmVkZW50aWFsOiB0cnVlLFxuXHRyZXF1aXJlTW9kZXJhdG9yOiB0cnVlLFxuXHRraW5kOiAncmVhZDphZG1pbjpxdWV1ZScsXG5cblx0cmVzOiB7XG5cdFx0dHlwZTogJ2FycmF5Jyxcblx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRpdGVtczoge1xuXHRcdFx0dHlwZTogJ2FycmF5Jyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0cHJlZml4SXRlbXM6IFtcblx0XHRcdFx0e1xuXHRcdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHR9LFxuXHRcdFx0XHR7XG5cdFx0XHRcdFx0dHlwZTogJ251bWJlcicsXG5cdFx0XHRcdH0sXG5cdFx0XHRdLFxuXHRcdFx0dW5ldmFsdWF0ZWRJdGVtczogZmFsc2UsXG5cdFx0fSxcblx0XHRleGFtcGxlOiBbW1xuXHRcdFx0J2V4YW1wbGUuY29tJyxcblx0XHRcdDEyLFxuXHRcdF1dLFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge30sXG5cdHJlcXVpcmVkOiBbXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KCdxdWV1ZTpkZWxpdmVyJykgcHVibGljIGRlbGl2ZXJRdWV1ZTogRGVsaXZlclF1ZXVlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzLCBtZSkgPT4ge1xuXHRcdFx0Y29uc3Qgam9icyA9IGF3YWl0IHRoaXMuZGVsaXZlclF1ZXVlLmdldEpvYnMoWydkZWxheWVkJ10pO1xuXG5cdFx0XHRjb25zdCBjb3VudHMgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG5cdFx0XHRmb3IgKGNvbnN0IGpvYiBvZiBqb2JzKSB7XG5cdFx0XHRcdGNvbnN0IGhvc3QgPSBuZXcgVVJMKGpvYi5kYXRhLnRvKS5ob3N0O1xuXHRcdFx0XHRjb3VudHMuc2V0KGhvc3QsIChjb3VudHMuZ2V0KGhvc3QpID8/IDApICsgMSk7XG5cdFx0XHR9XG5cblx0XHRcdGNvbnN0IHJlcyA9IFsuLi5jb3VudHMuZW50cmllcygpXS5zb3J0KChhLCBiKSA9PiBiWzFdIC0gYVsxXSk7XG5cblx0XHRcdHJldHVybiByZXM7XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJVUkwiLCJJbmplY3QiLCJJbmplY3RhYmxlIiwiRW5kcG9pbnQiLCJtZXRhIiwidGFncyIsInJlcXVpcmVDcmVkZW50aWFsIiwicmVxdWlyZU1vZGVyYXRvciIsImtpbmQiLCJyZXMiLCJ0eXBlIiwib3B0aW9uYWwiLCJudWxsYWJsZSIsIml0ZW1zIiwicHJlZml4SXRlbXMiLCJ1bmV2YWx1YXRlZEl0ZW1zIiwiZXhhbXBsZSIsInBhcmFtRGVmIiwicHJvcGVydGllcyIsInJlcXVpcmVkIiwiZGVsaXZlclF1ZXVlIiwicHMiLCJtZSIsImpvYnMiLCJnZXRKb2JzIiwiY291bnRzIiwiTWFwIiwiam9iIiwiaG9zdCIsImRhdGEiLCJ0byIsInNldCIsImdldCIsImVudHJpZXMiLCJzb3J0IiwiYSIsImIiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsR0FBRyxRQUFRLFdBQVc7QUFDL0IsU0FBU0MsTUFBTSxFQUFFQyxVQUFVLFFBQVEsaUJBQWlCO0FBQ3BELFNBQVNDLFFBQVEsUUFBUSw0QkFBZ0M7QUFHekQsT0FBTyxNQUFNQyxPQUFPO0lBQ25CQyxNQUFNO1FBQUM7S0FBUTtJQUVmQyxtQkFBbUI7SUFDbkJDLGtCQUFrQjtJQUNsQkMsTUFBTTtJQUVOQyxLQUFLO1FBQ0pDLE1BQU07UUFDTkMsVUFBVTtRQUFPQyxVQUFVO1FBQzNCQyxPQUFPO1lBQ05ILE1BQU07WUFDTkMsVUFBVTtZQUFPQyxVQUFVO1lBQzNCRSxhQUFhO2dCQUNaO29CQUNDSixNQUFNO2dCQUNQO2dCQUNBO29CQUNDQSxNQUFNO2dCQUNQO2FBQ0E7WUFDREssa0JBQWtCO1FBQ25CO1FBQ0FDLFNBQVM7WUFBQztnQkFDVDtnQkFDQTthQUNBO1NBQUM7SUFDSDtBQUNELEVBQVc7QUFFWCxPQUFPLE1BQU1DLFdBQVc7SUFDdkJQLE1BQU07SUFDTlEsWUFBWSxDQUFDO0lBQ2JDLFVBQVUsRUFBRTtBQUNiLEVBQVc7QUFHWCxlQUFlLHFCQUFjaEI7O0lBQzVCLFlBQ0MsQUFBZ0NpQixZQUEwQixDQUN6RDtRQUNELEtBQUssQ0FBQ2hCLE1BQU1hLFVBQVUsT0FBT0ksSUFBSUM7WUFDaEMsTUFBTUMsT0FBTyxNQUFNLElBQUksQ0FBQ0gsWUFBWSxDQUFDSSxPQUFPLENBQUM7Z0JBQUM7YUFBVTtZQUV4RCxNQUFNQyxTQUFTLElBQUlDO1lBRW5CLEtBQUssTUFBTUMsT0FBT0osS0FBTTtnQkFDdkIsTUFBTUssT0FBTyxJQUFJNUIsSUFBSTJCLElBQUlFLElBQUksQ0FBQ0MsRUFBRSxFQUFFRixJQUFJO2dCQUN0Q0gsT0FBT00sR0FBRyxDQUFDSCxNQUFNLEFBQUNILENBQUFBLE9BQU9PLEdBQUcsQ0FBQ0osU0FBUyxDQUFBLElBQUs7WUFDNUM7WUFFQSxNQUFNbkIsTUFBTTttQkFBSWdCLE9BQU9RLE9BQU87YUFBRyxDQUFDQyxJQUFJLENBQUMsQ0FBQ0MsR0FBR0MsSUFBTUEsQ0FBQyxDQUFDLEVBQUUsR0FBR0QsQ0FBQyxDQUFDLEVBQUU7WUFFNUQsT0FBTzFCO1FBQ1IsU0FmZ0NXLGVBQUFBO0lBZ0JqQztBQUNEIn0=