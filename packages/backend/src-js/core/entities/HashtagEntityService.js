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
import { bindThis } from "../../decorators.js";
export class HashtagEntityService {
    constructor(){}
    async pack(src) {
        return {
            tag: src.name,
            mentionedUsersCount: src.mentionedUsersCount,
            mentionedLocalUsersCount: src.mentionedLocalUsersCount,
            mentionedRemoteUsersCount: src.mentionedRemoteUsersCount,
            attachedUsersCount: src.attachedUsersCount,
            attachedLocalUsersCount: src.attachedLocalUsersCount,
            attachedRemoteUsersCount: src.attachedRemoteUsersCount
        };
    }
    packMany(hashtags) {
        return Promise.all(hashtags.map((x)=>this.pack(x)));
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiHashtag === "undefined" ? Object : MiHashtag
    ]),
    _ts_metadata("design:returntype", Promise)
], HashtagEntityService.prototype, "pack", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Array
    ]),
    _ts_metadata("design:returntype", void 0)
], HashtagEntityService.prototype, "packMany", null);
HashtagEntityService = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [])
], HashtagEntityService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9jb3JlL2VudGl0aWVzL0hhc2h0YWdFbnRpdHlTZXJ2aWNlLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHR5cGUgeyBQYWNrZWQgfSBmcm9tICdAL21pc2MvanNvbi1zY2hlbWEuanMnO1xuaW1wb3J0IHR5cGUgeyB9IGZyb20gJ0AvbW9kZWxzL0Jsb2NraW5nLmpzJztcbmltcG9ydCB0eXBlIHsgTWlIYXNodGFnIH0gZnJvbSAnQC9tb2RlbHMvSGFzaHRhZy5qcyc7XG5pbXBvcnQgeyBiaW5kVGhpcyB9IGZyb20gJ0AvZGVjb3JhdG9ycy5qcyc7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBjbGFzcyBIYXNodGFnRW50aXR5U2VydmljZSB7XG5cdGNvbnN0cnVjdG9yKFxuXHQpIHtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgcGFjayhcblx0XHRzcmM6IE1pSGFzaHRhZyxcblx0KTogUHJvbWlzZTxQYWNrZWQ8J0hhc2h0YWcnPj4ge1xuXHRcdHJldHVybiB7XG5cdFx0XHR0YWc6IHNyYy5uYW1lLFxuXHRcdFx0bWVudGlvbmVkVXNlcnNDb3VudDogc3JjLm1lbnRpb25lZFVzZXJzQ291bnQsXG5cdFx0XHRtZW50aW9uZWRMb2NhbFVzZXJzQ291bnQ6IHNyYy5tZW50aW9uZWRMb2NhbFVzZXJzQ291bnQsXG5cdFx0XHRtZW50aW9uZWRSZW1vdGVVc2Vyc0NvdW50OiBzcmMubWVudGlvbmVkUmVtb3RlVXNlcnNDb3VudCxcblx0XHRcdGF0dGFjaGVkVXNlcnNDb3VudDogc3JjLmF0dGFjaGVkVXNlcnNDb3VudCxcblx0XHRcdGF0dGFjaGVkTG9jYWxVc2Vyc0NvdW50OiBzcmMuYXR0YWNoZWRMb2NhbFVzZXJzQ291bnQsXG5cdFx0XHRhdHRhY2hlZFJlbW90ZVVzZXJzQ291bnQ6IHNyYy5hdHRhY2hlZFJlbW90ZVVzZXJzQ291bnQsXG5cdFx0fTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgcGFja01hbnkoXG5cdFx0aGFzaHRhZ3M6IE1pSGFzaHRhZ1tdLFxuXHQpIHtcblx0XHRyZXR1cm4gUHJvbWlzZS5hbGwoaGFzaHRhZ3MubWFwKHggPT4gdGhpcy5wYWNrKHgpKSk7XG5cdH1cbn1cblxuIl0sIm5hbWVzIjpbIkluamVjdGFibGUiLCJiaW5kVGhpcyIsIkhhc2h0YWdFbnRpdHlTZXJ2aWNlIiwicGFjayIsInNyYyIsInRhZyIsIm5hbWUiLCJtZW50aW9uZWRVc2Vyc0NvdW50IiwibWVudGlvbmVkTG9jYWxVc2Vyc0NvdW50IiwibWVudGlvbmVkUmVtb3RlVXNlcnNDb3VudCIsImF0dGFjaGVkVXNlcnNDb3VudCIsImF0dGFjaGVkTG9jYWxVc2Vyc0NvdW50IiwiYXR0YWNoZWRSZW1vdGVVc2Vyc0NvdW50IiwicGFja01hbnkiLCJoYXNodGFncyIsIlByb21pc2UiLCJhbGwiLCJtYXAiLCJ4Il0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxVQUFVLFFBQVEsaUJBQWlCO0FBSTVDLFNBQVNDLFFBQVEsUUFBUSxzQkFBa0I7QUFHM0MsT0FBTyxNQUFNQztJQUNaLGFBQ0UsQ0FDRjtJQUVBLE1BQ2FDLEtBQ1pDLEdBQWMsRUFDZTtRQUM3QixPQUFPO1lBQ05DLEtBQUtELElBQUlFLElBQUk7WUFDYkMscUJBQXFCSCxJQUFJRyxtQkFBbUI7WUFDNUNDLDBCQUEwQkosSUFBSUksd0JBQXdCO1lBQ3REQywyQkFBMkJMLElBQUlLLHlCQUF5QjtZQUN4REMsb0JBQW9CTixJQUFJTSxrQkFBa0I7WUFDMUNDLHlCQUF5QlAsSUFBSU8sdUJBQXVCO1lBQ3BEQywwQkFBMEJSLElBQUlRLHdCQUF3QjtRQUN2RDtJQUNEO0lBR09DLFNBQ05DLFFBQXFCLEVBQ3BCO1FBQ0QsT0FBT0MsUUFBUUMsR0FBRyxDQUFDRixTQUFTRyxHQUFHLENBQUNDLENBQUFBLElBQUssSUFBSSxDQUFDZixJQUFJLENBQUNlO0lBQ2hEO0FBQ0QifQ==