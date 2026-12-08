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
    inboxQueue;
    constructor(inboxQueue){
        super(meta, paramDef, async (ps, me)=>{
            const jobs = await this.inboxQueue.getJobs([
                'delayed'
            ]);
            const counts = new Map();
            for (const job of jobs){
                const host = new URL(job.data.signature.keyId).host;
                counts.set(host, (counts.get(host) ?? 0) + 1);
            }
            const res = [
                ...counts.entries()
            ].sort((a, b)=>b[1] - a[1]);
            return res;
        }), this.inboxQueue = inboxQueue;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject('queue:inbox')),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof InboxQueue === "undefined" ? Object : InboxQueue
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9hZG1pbi9xdWV1ZS9pbmJveC1kZWxheWVkLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBVUkwgfSBmcm9tICdub2RlOnVybCc7XG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBFbmRwb2ludCB9IGZyb20gJ0Avc2VydmVyL2FwaS9lbmRwb2ludC1iYXNlLmpzJztcbmltcG9ydCB0eXBlIHsgSW5ib3hRdWV1ZSB9IGZyb20gJ0AvY29yZS9RdWV1ZU1vZHVsZS5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ2FkbWluJ10sXG5cblx0cmVxdWlyZUNyZWRlbnRpYWw6IHRydWUsXG5cdHJlcXVpcmVNb2RlcmF0b3I6IHRydWUsXG5cdGtpbmQ6ICdyZWFkOmFkbWluOnF1ZXVlJyxcblxuXHRyZXM6IHtcblx0XHR0eXBlOiAnYXJyYXknLFxuXHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdGl0ZW1zOiB7XG5cdFx0XHR0eXBlOiAnYXJyYXknLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRwcmVmaXhJdGVtczogW1xuXHRcdFx0XHR7XG5cdFx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdH0sXG5cdFx0XHRcdHtcblx0XHRcdFx0XHR0eXBlOiAnbnVtYmVyJyxcblx0XHRcdFx0fSxcblx0XHRcdF0sXG5cdFx0XHR1bmV2YWx1YXRlZEl0ZW1zOiBmYWxzZSxcblx0XHR9LFxuXHRcdGV4YW1wbGU6IFtbXG5cdFx0XHQnZXhhbXBsZS5jb20nLFxuXHRcdFx0MTIsXG5cdFx0XV0sXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7fSxcblx0cmVxdWlyZWQ6IFtdLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoJ3F1ZXVlOmluYm94JykgcHVibGljIGluYm94UXVldWU6IEluYm94UXVldWUsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHRjb25zdCBqb2JzID0gYXdhaXQgdGhpcy5pbmJveFF1ZXVlLmdldEpvYnMoWydkZWxheWVkJ10pO1xuXG5cdFx0XHRjb25zdCBjb3VudHMgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG5cdFx0XHRmb3IgKGNvbnN0IGpvYiBvZiBqb2JzKSB7XG5cdFx0XHRcdGNvbnN0IGhvc3QgPSBuZXcgVVJMKGpvYi5kYXRhLnNpZ25hdHVyZS5rZXlJZCkuaG9zdDtcblx0XHRcdFx0Y291bnRzLnNldChob3N0LCAoY291bnRzLmdldChob3N0KSA/PyAwKSArIDEpO1xuXHRcdFx0fVxuXG5cdFx0XHRjb25zdCByZXMgPSBbLi4uY291bnRzLmVudHJpZXMoKV0uc29ydCgoYSwgYikgPT4gYlsxXSAtIGFbMV0pO1xuXG5cdFx0XHRyZXR1cm4gcmVzO1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiVVJMIiwiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIkVuZHBvaW50IiwibWV0YSIsInRhZ3MiLCJyZXF1aXJlQ3JlZGVudGlhbCIsInJlcXVpcmVNb2RlcmF0b3IiLCJraW5kIiwicmVzIiwidHlwZSIsIm9wdGlvbmFsIiwibnVsbGFibGUiLCJpdGVtcyIsInByZWZpeEl0ZW1zIiwidW5ldmFsdWF0ZWRJdGVtcyIsImV4YW1wbGUiLCJwYXJhbURlZiIsInByb3BlcnRpZXMiLCJyZXF1aXJlZCIsImluYm94UXVldWUiLCJwcyIsIm1lIiwiam9icyIsImdldEpvYnMiLCJjb3VudHMiLCJNYXAiLCJqb2IiLCJob3N0IiwiZGF0YSIsInNpZ25hdHVyZSIsImtleUlkIiwic2V0IiwiZ2V0IiwiZW50cmllcyIsInNvcnQiLCJhIiwiYiJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxHQUFHLFFBQVEsV0FBVztBQUMvQixTQUFTQyxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsU0FBU0MsUUFBUSxRQUFRLDRCQUFnQztBQUd6RCxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLE1BQU07UUFBQztLQUFRO0lBRWZDLG1CQUFtQjtJQUNuQkMsa0JBQWtCO0lBQ2xCQyxNQUFNO0lBRU5DLEtBQUs7UUFDSkMsTUFBTTtRQUNOQyxVQUFVO1FBQU9DLFVBQVU7UUFDM0JDLE9BQU87WUFDTkgsTUFBTTtZQUNOQyxVQUFVO1lBQU9DLFVBQVU7WUFDM0JFLGFBQWE7Z0JBQ1o7b0JBQ0NKLE1BQU07Z0JBQ1A7Z0JBQ0E7b0JBQ0NBLE1BQU07Z0JBQ1A7YUFDQTtZQUNESyxrQkFBa0I7UUFDbkI7UUFDQUMsU0FBUztZQUFDO2dCQUNUO2dCQUNBO2FBQ0E7U0FBQztJQUNIO0FBQ0QsRUFBVztBQUVYLE9BQU8sTUFBTUMsV0FBVztJQUN2QlAsTUFBTTtJQUNOUSxZQUFZLENBQUM7SUFDYkMsVUFBVSxFQUFFO0FBQ2IsRUFBVztBQUdYLGVBQWUscUJBQWNoQjs7SUFDNUIsWUFDQyxBQUE4QmlCLFVBQXNCLENBQ25EO1FBQ0QsS0FBSyxDQUFDaEIsTUFBTWEsVUFBVSxPQUFPSSxJQUFJQztZQUNoQyxNQUFNQyxPQUFPLE1BQU0sSUFBSSxDQUFDSCxVQUFVLENBQUNJLE9BQU8sQ0FBQztnQkFBQzthQUFVO1lBRXRELE1BQU1DLFNBQVMsSUFBSUM7WUFFbkIsS0FBSyxNQUFNQyxPQUFPSixLQUFNO2dCQUN2QixNQUFNSyxPQUFPLElBQUk1QixJQUFJMkIsSUFBSUUsSUFBSSxDQUFDQyxTQUFTLENBQUNDLEtBQUssRUFBRUgsSUFBSTtnQkFDbkRILE9BQU9PLEdBQUcsQ0FBQ0osTUFBTSxBQUFDSCxDQUFBQSxPQUFPUSxHQUFHLENBQUNMLFNBQVMsQ0FBQSxJQUFLO1lBQzVDO1lBRUEsTUFBTW5CLE1BQU07bUJBQUlnQixPQUFPUyxPQUFPO2FBQUcsQ0FBQ0MsSUFBSSxDQUFDLENBQUNDLEdBQUdDLElBQU1BLENBQUMsQ0FBQyxFQUFFLEdBQUdELENBQUMsQ0FBQyxFQUFFO1lBRTVELE9BQU8zQjtRQUNSLFNBZjhCVyxhQUFBQTtJQWdCL0I7QUFDRCJ9