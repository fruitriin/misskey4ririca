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
 */ import { Entity, PrimaryColumn, Index, Column } from "typeorm";
import { id } from "./util/id.js";
export class MiHashtag {
    id;
    name;
    mentionedUserIds;
    mentionedUsersCount;
    mentionedLocalUserIds;
    mentionedLocalUsersCount;
    mentionedRemoteUserIds;
    mentionedRemoteUsersCount;
    attachedUserIds;
    attachedUsersCount;
    attachedLocalUserIds;
    attachedLocalUsersCount;
    attachedRemoteUserIds;
    attachedRemoteUsersCount;
}
_ts_decorate([
    PrimaryColumn(id()),
    _ts_metadata("design:type", String)
], MiHashtag.prototype, "id", void 0);
_ts_decorate([
    Index({
        unique: true
    }),
    Column('varchar', {
        length: 128
    }),
    _ts_metadata("design:type", String)
], MiHashtag.prototype, "name", void 0);
_ts_decorate([
    Column({
        ...id(),
        array: true
    }),
    _ts_metadata("design:type", Array)
], MiHashtag.prototype, "mentionedUserIds", void 0);
_ts_decorate([
    Index(),
    Column('integer', {
        default: 0
    }),
    _ts_metadata("design:type", Number)
], MiHashtag.prototype, "mentionedUsersCount", void 0);
_ts_decorate([
    Column({
        ...id(),
        array: true
    }),
    _ts_metadata("design:type", Array)
], MiHashtag.prototype, "mentionedLocalUserIds", void 0);
_ts_decorate([
    Index(),
    Column('integer', {
        default: 0
    }),
    _ts_metadata("design:type", Number)
], MiHashtag.prototype, "mentionedLocalUsersCount", void 0);
_ts_decorate([
    Column({
        ...id(),
        array: true
    }),
    _ts_metadata("design:type", Array)
], MiHashtag.prototype, "mentionedRemoteUserIds", void 0);
_ts_decorate([
    Index(),
    Column('integer', {
        default: 0
    }),
    _ts_metadata("design:type", Number)
], MiHashtag.prototype, "mentionedRemoteUsersCount", void 0);
_ts_decorate([
    Column({
        ...id(),
        array: true
    }),
    _ts_metadata("design:type", Array)
], MiHashtag.prototype, "attachedUserIds", void 0);
_ts_decorate([
    Index(),
    Column('integer', {
        default: 0
    }),
    _ts_metadata("design:type", Number)
], MiHashtag.prototype, "attachedUsersCount", void 0);
_ts_decorate([
    Column({
        ...id(),
        array: true
    }),
    _ts_metadata("design:type", Array)
], MiHashtag.prototype, "attachedLocalUserIds", void 0);
_ts_decorate([
    Index(),
    Column('integer', {
        default: 0
    }),
    _ts_metadata("design:type", Number)
], MiHashtag.prototype, "attachedLocalUsersCount", void 0);
_ts_decorate([
    Column({
        ...id(),
        array: true
    }),
    _ts_metadata("design:type", Array)
], MiHashtag.prototype, "attachedRemoteUserIds", void 0);
_ts_decorate([
    Index(),
    Column('integer', {
        default: 0
    }),
    _ts_metadata("design:type", Number)
], MiHashtag.prototype, "attachedRemoteUsersCount", void 0);
MiHashtag = _ts_decorate([
    Entity('hashtag')
], MiHashtag);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9tb2RlbHMvSGFzaHRhZy50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgRW50aXR5LCBQcmltYXJ5Q29sdW1uLCBJbmRleCwgQ29sdW1uIH0gZnJvbSAndHlwZW9ybSc7XG5pbXBvcnQgeyBpZCB9IGZyb20gJy4vdXRpbC9pZC5qcyc7XG5pbXBvcnQgdHlwZSB7IE1pVXNlciB9IGZyb20gJy4vVXNlci5qcyc7XG5cbkBFbnRpdHkoJ2hhc2h0YWcnKVxuZXhwb3J0IGNsYXNzIE1pSGFzaHRhZyB7XG5cdEBQcmltYXJ5Q29sdW1uKGlkKCkpXG5cdHB1YmxpYyBpZDogc3RyaW5nO1xuXG5cdEBJbmRleCh7IHVuaXF1ZTogdHJ1ZSB9KVxuXHRAQ29sdW1uKCd2YXJjaGFyJywge1xuXHRcdGxlbmd0aDogMTI4LFxuXHR9KVxuXHRwdWJsaWMgbmFtZTogc3RyaW5nO1xuXG5cdEBDb2x1bW4oe1xuXHRcdC4uLmlkKCksXG5cdFx0YXJyYXk6IHRydWUsXG5cdH0pXG5cdHB1YmxpYyBtZW50aW9uZWRVc2VySWRzOiBNaVVzZXJbJ2lkJ11bXTtcblxuXHRASW5kZXgoKVxuXHRAQ29sdW1uKCdpbnRlZ2VyJywge1xuXHRcdGRlZmF1bHQ6IDAsXG5cdH0pXG5cdHB1YmxpYyBtZW50aW9uZWRVc2Vyc0NvdW50OiBudW1iZXI7XG5cblx0QENvbHVtbih7XG5cdFx0Li4uaWQoKSxcblx0XHRhcnJheTogdHJ1ZSxcblx0fSlcblx0cHVibGljIG1lbnRpb25lZExvY2FsVXNlcklkczogTWlVc2VyWydpZCddW107XG5cblx0QEluZGV4KClcblx0QENvbHVtbignaW50ZWdlcicsIHtcblx0XHRkZWZhdWx0OiAwLFxuXHR9KVxuXHRwdWJsaWMgbWVudGlvbmVkTG9jYWxVc2Vyc0NvdW50OiBudW1iZXI7XG5cblx0QENvbHVtbih7XG5cdFx0Li4uaWQoKSxcblx0XHRhcnJheTogdHJ1ZSxcblx0fSlcblx0cHVibGljIG1lbnRpb25lZFJlbW90ZVVzZXJJZHM6IE1pVXNlclsnaWQnXVtdO1xuXG5cdEBJbmRleCgpXG5cdEBDb2x1bW4oJ2ludGVnZXInLCB7XG5cdFx0ZGVmYXVsdDogMCxcblx0fSlcblx0cHVibGljIG1lbnRpb25lZFJlbW90ZVVzZXJzQ291bnQ6IG51bWJlcjtcblxuXHRAQ29sdW1uKHtcblx0XHQuLi5pZCgpLFxuXHRcdGFycmF5OiB0cnVlLFxuXHR9KVxuXHRwdWJsaWMgYXR0YWNoZWRVc2VySWRzOiBNaVVzZXJbJ2lkJ11bXTtcblxuXHRASW5kZXgoKVxuXHRAQ29sdW1uKCdpbnRlZ2VyJywge1xuXHRcdGRlZmF1bHQ6IDAsXG5cdH0pXG5cdHB1YmxpYyBhdHRhY2hlZFVzZXJzQ291bnQ6IG51bWJlcjtcblxuXHRAQ29sdW1uKHtcblx0XHQuLi5pZCgpLFxuXHRcdGFycmF5OiB0cnVlLFxuXHR9KVxuXHRwdWJsaWMgYXR0YWNoZWRMb2NhbFVzZXJJZHM6IE1pVXNlclsnaWQnXVtdO1xuXG5cdEBJbmRleCgpXG5cdEBDb2x1bW4oJ2ludGVnZXInLCB7XG5cdFx0ZGVmYXVsdDogMCxcblx0fSlcblx0cHVibGljIGF0dGFjaGVkTG9jYWxVc2Vyc0NvdW50OiBudW1iZXI7XG5cblx0QENvbHVtbih7XG5cdFx0Li4uaWQoKSxcblx0XHRhcnJheTogdHJ1ZSxcblx0fSlcblx0cHVibGljIGF0dGFjaGVkUmVtb3RlVXNlcklkczogTWlVc2VyWydpZCddW107XG5cblx0QEluZGV4KClcblx0QENvbHVtbignaW50ZWdlcicsIHtcblx0XHRkZWZhdWx0OiAwLFxuXHR9KVxuXHRwdWJsaWMgYXR0YWNoZWRSZW1vdGVVc2Vyc0NvdW50OiBudW1iZXI7XG59XG4iXSwibmFtZXMiOlsiRW50aXR5IiwiUHJpbWFyeUNvbHVtbiIsIkluZGV4IiwiQ29sdW1uIiwiaWQiLCJNaUhhc2h0YWciLCJuYW1lIiwibWVudGlvbmVkVXNlcklkcyIsIm1lbnRpb25lZFVzZXJzQ291bnQiLCJtZW50aW9uZWRMb2NhbFVzZXJJZHMiLCJtZW50aW9uZWRMb2NhbFVzZXJzQ291bnQiLCJtZW50aW9uZWRSZW1vdGVVc2VySWRzIiwibWVudGlvbmVkUmVtb3RlVXNlcnNDb3VudCIsImF0dGFjaGVkVXNlcklkcyIsImF0dGFjaGVkVXNlcnNDb3VudCIsImF0dGFjaGVkTG9jYWxVc2VySWRzIiwiYXR0YWNoZWRMb2NhbFVzZXJzQ291bnQiLCJhdHRhY2hlZFJlbW90ZVVzZXJJZHMiLCJhdHRhY2hlZFJlbW90ZVVzZXJzQ291bnQiLCJ1bmlxdWUiLCJsZW5ndGgiLCJhcnJheSIsImRlZmF1bHQiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsYUFBYSxFQUFFQyxLQUFLLEVBQUVDLE1BQU0sUUFBUSxVQUFVO0FBQy9ELFNBQVNDLEVBQUUsUUFBUSxlQUFlO0FBSWxDLE9BQU8sTUFBTUM7SUFFTEQsR0FBVztJQU1YRSxLQUFhO0lBTWJDLGlCQUFpQztJQU1qQ0Msb0JBQTRCO0lBTTVCQyxzQkFBc0M7SUFNdENDLHlCQUFpQztJQU1qQ0MsdUJBQXVDO0lBTXZDQywwQkFBa0M7SUFNbENDLGdCQUFnQztJQU1oQ0MsbUJBQTJCO0lBTTNCQyxxQkFBcUM7SUFNckNDLHdCQUFnQztJQU1oQ0Msc0JBQXNDO0lBTXRDQyx5QkFBaUM7QUFDekM7Ozs7Ozs7UUE3RVVDLFFBQVE7OztRQUVoQkMsUUFBUTs7Ozs7O1FBS1IsR0FBR2hCLElBQUk7UUFDUGlCLE9BQU87Ozs7Ozs7UUFNUEMsU0FBUzs7Ozs7O1FBS1QsR0FBR2xCLElBQUk7UUFDUGlCLE9BQU87Ozs7Ozs7UUFNUEMsU0FBUzs7Ozs7O1FBS1QsR0FBR2xCLElBQUk7UUFDUGlCLE9BQU87Ozs7Ozs7UUFNUEMsU0FBUzs7Ozs7O1FBS1QsR0FBR2xCLElBQUk7UUFDUGlCLE9BQU87Ozs7Ozs7UUFNUEMsU0FBUzs7Ozs7O1FBS1QsR0FBR2xCLElBQUk7UUFDUGlCLE9BQU87Ozs7Ozs7UUFNUEMsU0FBUzs7Ozs7O1FBS1QsR0FBR2xCLElBQUk7UUFDUGlCLE9BQU87Ozs7Ozs7UUFNUEMsU0FBUyJ9