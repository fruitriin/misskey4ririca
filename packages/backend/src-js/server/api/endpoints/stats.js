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
import { Endpoint } from "../endpoint-base.js";
import { DI } from "../../../di-symbols.js";
import NotesChart from "../../../core/chart/charts/notes.js";
import UsersChart from "../../../core/chart/charts/users.js";
export const meta = {
    requireCredential: false,
    tags: [
        'meta'
    ],
    res: {
        type: 'object',
        optional: false,
        nullable: false,
        properties: {
            notesCount: {
                type: 'number',
                optional: false,
                nullable: false
            },
            originalNotesCount: {
                type: 'number',
                optional: false,
                nullable: false
            },
            usersCount: {
                type: 'number',
                optional: false,
                nullable: false
            },
            originalUsersCount: {
                type: 'number',
                optional: false,
                nullable: false
            },
            instances: {
                type: 'number',
                optional: false,
                nullable: false
            },
            driveUsageLocal: {
                type: 'number',
                optional: false,
                nullable: false
            },
            driveUsageRemote: {
                type: 'number',
                optional: false,
                nullable: false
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
    instancesRepository;
    noteReactionsRepository;
    notesChart;
    usersChart;
    constructor(instancesRepository, noteReactionsRepository, notesChart, usersChart){
        super(meta, paramDef, async ()=>{
            const notesChart = await this.notesChart.getChart('hour', 1, null);
            const notesCount = notesChart.local.total[0] + notesChart.remote.total[0];
            const originalNotesCount = notesChart.local.total[0];
            const usersChart = await this.usersChart.getChart('hour', 1, null);
            const usersCount = usersChart.local.total[0] + usersChart.remote.total[0];
            const originalUsersCount = usersChart.local.total[0];
            const [reactionsCount, //originalReactionsCount,
            instances] = await Promise.all([
                this.noteReactionsRepository.count({
                    cache: 3600000
                }),
                //this.noteReactionsRepository.count({ where: { userHost: IsNull() }, cache: 3600000 }),
                this.instancesRepository.count({
                    cache: 3600000
                })
            ]);
            return {
                notesCount,
                originalNotesCount,
                usersCount,
                originalUsersCount,
                reactionsCount,
                //originalReactionsCount,
                instances,
                driveUsageLocal: 0,
                driveUsageRemote: 0
            };
        }), this.instancesRepository = instancesRepository, this.noteReactionsRepository = noteReactionsRepository, this.notesChart = notesChart, this.usersChart = usersChart;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.instancesRepository)),
    _ts_param(1, Inject(DI.noteReactionsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof InstancesRepository === "undefined" ? Object : InstancesRepository,
        typeof NoteReactionsRepository === "undefined" ? Object : NoteReactionsRepository,
        typeof NotesChart === "undefined" ? Object : NotesChart,
        typeof UsersChart === "undefined" ? Object : UsersChart
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9zdGF0cy50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHR5cGUgeyBJbnN0YW5jZXNSZXBvc2l0b3J5LCBOb3RlUmVhY3Rpb25zUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgTm90ZXNDaGFydCBmcm9tICdAL2NvcmUvY2hhcnQvY2hhcnRzL25vdGVzLmpzJztcbmltcG9ydCBVc2Vyc0NoYXJ0IGZyb20gJ0AvY29yZS9jaGFydC9jaGFydHMvdXNlcnMuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0cmVxdWlyZUNyZWRlbnRpYWw6IGZhbHNlLFxuXG5cdHRhZ3M6IFsnbWV0YSddLFxuXG5cdHJlczoge1xuXHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdHByb3BlcnRpZXM6IHtcblx0XHRcdG5vdGVzQ291bnQ6IHtcblx0XHRcdFx0dHlwZTogJ251bWJlcicsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0fSxcblx0XHRcdG9yaWdpbmFsTm90ZXNDb3VudDoge1xuXHRcdFx0XHR0eXBlOiAnbnVtYmVyJyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHR9LFxuXHRcdFx0dXNlcnNDb3VudDoge1xuXHRcdFx0XHR0eXBlOiAnbnVtYmVyJyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHR9LFxuXHRcdFx0b3JpZ2luYWxVc2Vyc0NvdW50OiB7XG5cdFx0XHRcdHR5cGU6ICdudW1iZXInLFxuXHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdH0sXG5cdFx0XHRpbnN0YW5jZXM6IHtcblx0XHRcdFx0dHlwZTogJ251bWJlcicsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0fSxcblx0XHRcdGRyaXZlVXNhZ2VMb2NhbDoge1xuXHRcdFx0XHR0eXBlOiAnbnVtYmVyJyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHR9LFxuXHRcdFx0ZHJpdmVVc2FnZVJlbW90ZToge1xuXHRcdFx0XHR0eXBlOiAnbnVtYmVyJyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHR9LFxuXHRcdH0sXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7fSxcblx0cmVxdWlyZWQ6IFtdLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkuaW5zdGFuY2VzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIGluc3RhbmNlc1JlcG9zaXRvcnk6IEluc3RhbmNlc1JlcG9zaXRvcnksXG5cblx0XHRASW5qZWN0KERJLm5vdGVSZWFjdGlvbnNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgbm90ZVJlYWN0aW9uc1JlcG9zaXRvcnk6IE5vdGVSZWFjdGlvbnNSZXBvc2l0b3J5LFxuXG5cdFx0cHJpdmF0ZSBub3Rlc0NoYXJ0OiBOb3Rlc0NoYXJ0LFxuXHRcdHByaXZhdGUgdXNlcnNDaGFydDogVXNlcnNDaGFydCxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jICgpID0+IHtcblx0XHRcdGNvbnN0IG5vdGVzQ2hhcnQgPSBhd2FpdCB0aGlzLm5vdGVzQ2hhcnQuZ2V0Q2hhcnQoJ2hvdXInLCAxLCBudWxsKTtcblx0XHRcdGNvbnN0IG5vdGVzQ291bnQgPSBub3Rlc0NoYXJ0LmxvY2FsLnRvdGFsWzBdICsgbm90ZXNDaGFydC5yZW1vdGUudG90YWxbMF07XG5cdFx0XHRjb25zdCBvcmlnaW5hbE5vdGVzQ291bnQgPSBub3Rlc0NoYXJ0LmxvY2FsLnRvdGFsWzBdO1xuXG5cdFx0XHRjb25zdCB1c2Vyc0NoYXJ0ID0gYXdhaXQgdGhpcy51c2Vyc0NoYXJ0LmdldENoYXJ0KCdob3VyJywgMSwgbnVsbCk7XG5cdFx0XHRjb25zdCB1c2Vyc0NvdW50ID0gdXNlcnNDaGFydC5sb2NhbC50b3RhbFswXSArIHVzZXJzQ2hhcnQucmVtb3RlLnRvdGFsWzBdO1xuXHRcdFx0Y29uc3Qgb3JpZ2luYWxVc2Vyc0NvdW50ID0gdXNlcnNDaGFydC5sb2NhbC50b3RhbFswXTtcblxuXHRcdFx0Y29uc3QgW1xuXHRcdFx0XHRyZWFjdGlvbnNDb3VudCxcblx0XHRcdFx0Ly9vcmlnaW5hbFJlYWN0aW9uc0NvdW50LFxuXHRcdFx0XHRpbnN0YW5jZXMsXG5cdFx0XHRdID0gYXdhaXQgUHJvbWlzZS5hbGwoW1xuXHRcdFx0XHR0aGlzLm5vdGVSZWFjdGlvbnNSZXBvc2l0b3J5LmNvdW50KHsgY2FjaGU6IDM2MDAwMDAgfSksIC8vIDEgaG91clxuXHRcdFx0XHQvL3RoaXMubm90ZVJlYWN0aW9uc1JlcG9zaXRvcnkuY291bnQoeyB3aGVyZTogeyB1c2VySG9zdDogSXNOdWxsKCkgfSwgY2FjaGU6IDM2MDAwMDAgfSksXG5cdFx0XHRcdHRoaXMuaW5zdGFuY2VzUmVwb3NpdG9yeS5jb3VudCh7IGNhY2hlOiAzNjAwMDAwIH0pLFxuXHRcdFx0XSk7XG5cblx0XHRcdHJldHVybiB7XG5cdFx0XHRcdG5vdGVzQ291bnQsXG5cdFx0XHRcdG9yaWdpbmFsTm90ZXNDb3VudCxcblx0XHRcdFx0dXNlcnNDb3VudCxcblx0XHRcdFx0b3JpZ2luYWxVc2Vyc0NvdW50LFxuXHRcdFx0XHRyZWFjdGlvbnNDb3VudCxcblx0XHRcdFx0Ly9vcmlnaW5hbFJlYWN0aW9uc0NvdW50LFxuXHRcdFx0XHRpbnN0YW5jZXMsXG5cdFx0XHRcdGRyaXZlVXNhZ2VMb2NhbDogMCxcblx0XHRcdFx0ZHJpdmVVc2FnZVJlbW90ZTogMCxcblx0XHRcdH07XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwiRW5kcG9pbnQiLCJESSIsIk5vdGVzQ2hhcnQiLCJVc2Vyc0NoYXJ0IiwibWV0YSIsInJlcXVpcmVDcmVkZW50aWFsIiwidGFncyIsInJlcyIsInR5cGUiLCJvcHRpb25hbCIsIm51bGxhYmxlIiwicHJvcGVydGllcyIsIm5vdGVzQ291bnQiLCJvcmlnaW5hbE5vdGVzQ291bnQiLCJ1c2Vyc0NvdW50Iiwib3JpZ2luYWxVc2Vyc0NvdW50IiwiaW5zdGFuY2VzIiwiZHJpdmVVc2FnZUxvY2FsIiwiZHJpdmVVc2FnZVJlbW90ZSIsInBhcmFtRGVmIiwicmVxdWlyZWQiLCJpbnN0YW5jZXNSZXBvc2l0b3J5Iiwibm90ZVJlYWN0aW9uc1JlcG9zaXRvcnkiLCJub3Rlc0NoYXJ0IiwidXNlcnNDaGFydCIsImdldENoYXJ0IiwibG9jYWwiLCJ0b3RhbCIsInJlbW90ZSIsInJlYWN0aW9uc0NvdW50IiwiUHJvbWlzZSIsImFsbCIsImNvdW50IiwiY2FjaGUiXSwibWFwcGluZ3MiOiI7Ozs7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