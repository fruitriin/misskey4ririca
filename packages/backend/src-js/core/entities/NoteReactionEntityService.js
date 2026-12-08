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
import { DI } from "../../di-symbols.js";
import { bindThis } from "../../decorators.js";
import { ModuleRef } from "@nestjs/core";
export class NoteReactionEntityService {
    moduleRef;
    noteReactionsRepository;
    userEntityService;
    noteEntityService;
    reactionService;
    idService;
    constructor(moduleRef, noteReactionsRepository){
        this.moduleRef = moduleRef;
        this.noteReactionsRepository = noteReactionsRepository;
    }
    onModuleInit() {
        this.userEntityService = this.moduleRef.get('UserEntityService');
        this.noteEntityService = this.moduleRef.get('NoteEntityService');
        this.reactionService = this.moduleRef.get('ReactionService');
        this.idService = this.moduleRef.get('IdService');
    }
    async pack(src, me, options, hints) {
        const _opts = Object.assign({}, options);
        const reaction = typeof src === 'object' ? src : await this.noteReactionsRepository.findOneByOrFail({
            id: src
        });
        return {
            id: reaction.id,
            createdAt: this.idService.parse(reaction.id).date.toISOString(),
            user: hints?.packedUser ?? await this.userEntityService.pack(reaction.user ?? reaction.userId, me),
            type: this.reactionService.convertLegacyReaction(reaction.reaction)
        };
    }
    async packMany(reactions, me, options) {
        const opts = Object.assign({}, options);
        const _users = reactions.map(({ user, userId })=>user ?? userId);
        const _userMap = await this.userEntityService.packMany(_users, me).then((users)=>new Map(users.map((u)=>[
                    u.id,
                    u
                ])));
        return Promise.all(reactions.map((reaction)=>this.pack(reaction, me, opts, {
                packedUser: _userMap.get(reaction.userId)
            })));
    }
    async packWithNote(src, me, options, hints) {
        const _opts = Object.assign({}, options);
        const reaction = typeof src === 'object' ? src : await this.noteReactionsRepository.findOneByOrFail({
            id: src
        });
        return {
            id: reaction.id,
            createdAt: this.idService.parse(reaction.id).date.toISOString(),
            user: hints?.packedUser ?? await this.userEntityService.pack(reaction.user ?? reaction.userId, me),
            type: this.reactionService.convertLegacyReaction(reaction.reaction),
            note: await this.noteEntityService.pack(reaction.note ?? reaction.noteId, me)
        };
    }
    async packManyWithNote(reactions, me, options) {
        const opts = Object.assign({}, options);
        const _users = reactions.map(({ user, userId })=>user ?? userId);
        const _userMap = await this.userEntityService.packMany(_users, me).then((users)=>new Map(users.map((u)=>[
                    u.id,
                    u
                ])));
        return Promise.all(reactions.map((reaction)=>this.packWithNote(reaction, me, opts, {
                packedUser: _userMap.get(reaction.userId)
            })));
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Object,
        Object,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], NoteReactionEntityService.prototype, "pack", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Array,
        Object,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], NoteReactionEntityService.prototype, "packMany", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Object,
        Object,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], NoteReactionEntityService.prototype, "packWithNote", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Array,
        Object,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], NoteReactionEntityService.prototype, "packManyWithNote", null);
NoteReactionEntityService = _ts_decorate([
    Injectable(),
    _ts_param(1, Inject(DI.noteReactionsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof ModuleRef === "undefined" ? Object : ModuleRef,
        typeof NoteReactionsRepository === "undefined" ? Object : NoteReactionsRepository
    ])
], NoteReactionEntityService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9jb3JlL2VudGl0aWVzL05vdGVSZWFjdGlvbkVudGl0eVNlcnZpY2UudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcbmltcG9ydCB0eXBlIHsgTm90ZVJlYWN0aW9uc1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB0eXBlIHsgUGFja2VkIH0gZnJvbSAnQC9taXNjL2pzb24tc2NoZW1hLmpzJztcbmltcG9ydCB7IGJpbmRUaGlzIH0gZnJvbSAnQC9kZWNvcmF0b3JzLmpzJztcbmltcG9ydCB7IElkU2VydmljZSB9IGZyb20gJ0AvY29yZS9JZFNlcnZpY2UuanMnO1xuaW1wb3J0IHR5cGUgeyBPbk1vZHVsZUluaXQgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgdHlwZSB7IH0gZnJvbSAnQC9tb2RlbHMvQmxvY2tpbmcuanMnO1xuaW1wb3J0IHR5cGUgeyBNaVVzZXIgfSBmcm9tICdAL21vZGVscy9Vc2VyLmpzJztcbmltcG9ydCB0eXBlIHsgTWlOb3RlUmVhY3Rpb24gfSBmcm9tICdAL21vZGVscy9Ob3RlUmVhY3Rpb24uanMnO1xuaW1wb3J0IHR5cGUgeyBSZWFjdGlvblNlcnZpY2UgfSBmcm9tICcuLi9SZWFjdGlvblNlcnZpY2UuanMnO1xuaW1wb3J0IHR5cGUgeyBVc2VyRW50aXR5U2VydmljZSB9IGZyb20gJy4vVXNlckVudGl0eVNlcnZpY2UuanMnO1xuaW1wb3J0IHR5cGUgeyBOb3RlRW50aXR5U2VydmljZSB9IGZyb20gJy4vTm90ZUVudGl0eVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgTW9kdWxlUmVmIH0gZnJvbSAnQG5lc3Rqcy9jb3JlJztcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGNsYXNzIE5vdGVSZWFjdGlvbkVudGl0eVNlcnZpY2UgaW1wbGVtZW50cyBPbk1vZHVsZUluaXQge1xuXHRwcml2YXRlIHVzZXJFbnRpdHlTZXJ2aWNlOiBVc2VyRW50aXR5U2VydmljZTtcblx0cHJpdmF0ZSBub3RlRW50aXR5U2VydmljZTogTm90ZUVudGl0eVNlcnZpY2U7XG5cdHByaXZhdGUgcmVhY3Rpb25TZXJ2aWNlOiBSZWFjdGlvblNlcnZpY2U7XG5cdHByaXZhdGUgaWRTZXJ2aWNlOiBJZFNlcnZpY2U7XG5cblx0Y29uc3RydWN0b3IoXG5cdFx0cHJpdmF0ZSBtb2R1bGVSZWY6IE1vZHVsZVJlZixcblxuXHRcdEBJbmplY3QoREkubm90ZVJlYWN0aW9uc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBub3RlUmVhY3Rpb25zUmVwb3NpdG9yeTogTm90ZVJlYWN0aW9uc1JlcG9zaXRvcnksXG5cblx0XHQvL3ByaXZhdGUgdXNlckVudGl0eVNlcnZpY2U6IFVzZXJFbnRpdHlTZXJ2aWNlLFxuXHRcdC8vcHJpdmF0ZSBub3RlRW50aXR5U2VydmljZTogTm90ZUVudGl0eVNlcnZpY2UsXG5cdFx0Ly9wcml2YXRlIHJlYWN0aW9uU2VydmljZTogUmVhY3Rpb25TZXJ2aWNlLFxuXHRcdC8vcHJpdmF0ZSBpZFNlcnZpY2U6IElkU2VydmljZSxcblx0KSB7XG5cdH1cblxuXHRvbk1vZHVsZUluaXQoKSB7XG5cdFx0dGhpcy51c2VyRW50aXR5U2VydmljZSA9IHRoaXMubW9kdWxlUmVmLmdldCgnVXNlckVudGl0eVNlcnZpY2UnKTtcblx0XHR0aGlzLm5vdGVFbnRpdHlTZXJ2aWNlID0gdGhpcy5tb2R1bGVSZWYuZ2V0KCdOb3RlRW50aXR5U2VydmljZScpO1xuXHRcdHRoaXMucmVhY3Rpb25TZXJ2aWNlID0gdGhpcy5tb2R1bGVSZWYuZ2V0KCdSZWFjdGlvblNlcnZpY2UnKTtcblx0XHR0aGlzLmlkU2VydmljZSA9IHRoaXMubW9kdWxlUmVmLmdldCgnSWRTZXJ2aWNlJyk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIHBhY2soXG5cdFx0c3JjOiBNaU5vdGVSZWFjdGlvblsnaWQnXSB8IE1pTm90ZVJlYWN0aW9uLFxuXHRcdG1lPzogeyBpZDogTWlVc2VyWydpZCddIH0gfCBudWxsIHwgdW5kZWZpbmVkLFxuXHRcdG9wdGlvbnM/OiBvYmplY3QsXG5cdFx0aGludHM/OiB7XG5cdFx0XHRwYWNrZWRVc2VyPzogUGFja2VkPCdVc2VyTGl0ZSc+XG5cdFx0fSxcblx0KTogUHJvbWlzZTxQYWNrZWQ8J05vdGVSZWFjdGlvbic+PiB7XG5cdFx0Y29uc3QgX29wdHMgPSBPYmplY3QuYXNzaWduKHtcblx0XHR9LCBvcHRpb25zKTtcblxuXHRcdGNvbnN0IHJlYWN0aW9uID0gdHlwZW9mIHNyYyA9PT0gJ29iamVjdCcgPyBzcmMgOiBhd2FpdCB0aGlzLm5vdGVSZWFjdGlvbnNSZXBvc2l0b3J5LmZpbmRPbmVCeU9yRmFpbCh7IGlkOiBzcmMgfSk7XG5cblx0XHRyZXR1cm4ge1xuXHRcdFx0aWQ6IHJlYWN0aW9uLmlkLFxuXHRcdFx0Y3JlYXRlZEF0OiB0aGlzLmlkU2VydmljZS5wYXJzZShyZWFjdGlvbi5pZCkuZGF0ZS50b0lTT1N0cmluZygpLFxuXHRcdFx0dXNlcjogaGludHM/LnBhY2tlZFVzZXIgPz8gYXdhaXQgdGhpcy51c2VyRW50aXR5U2VydmljZS5wYWNrKHJlYWN0aW9uLnVzZXIgPz8gcmVhY3Rpb24udXNlcklkLCBtZSksXG5cdFx0XHR0eXBlOiB0aGlzLnJlYWN0aW9uU2VydmljZS5jb252ZXJ0TGVnYWN5UmVhY3Rpb24ocmVhY3Rpb24ucmVhY3Rpb24pLFxuXHRcdH07XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIHBhY2tNYW55KFxuXHRcdHJlYWN0aW9uczogTWlOb3RlUmVhY3Rpb25bXSxcblx0XHRtZT86IHsgaWQ6IE1pVXNlclsnaWQnXSB9IHwgbnVsbCB8IHVuZGVmaW5lZCxcblx0XHRvcHRpb25zPzogb2JqZWN0LFxuXHQpOiBQcm9taXNlPFBhY2tlZDwnTm90ZVJlYWN0aW9uJz5bXT4ge1xuXHRcdGNvbnN0IG9wdHMgPSBPYmplY3QuYXNzaWduKHtcblx0XHR9LCBvcHRpb25zKTtcblx0XHRjb25zdCBfdXNlcnMgPSByZWFjdGlvbnMubWFwKCh7IHVzZXIsIHVzZXJJZCB9KSA9PiB1c2VyID8/IHVzZXJJZCk7XG5cdFx0Y29uc3QgX3VzZXJNYXAgPSBhd2FpdCB0aGlzLnVzZXJFbnRpdHlTZXJ2aWNlLnBhY2tNYW55KF91c2VycywgbWUpXG5cdFx0XHQudGhlbih1c2VycyA9PiBuZXcgTWFwKHVzZXJzLm1hcCh1ID0+IFt1LmlkLCB1XSkpKTtcblx0XHRyZXR1cm4gUHJvbWlzZS5hbGwocmVhY3Rpb25zLm1hcChyZWFjdGlvbiA9PiB0aGlzLnBhY2socmVhY3Rpb24sIG1lLCBvcHRzLCB7IHBhY2tlZFVzZXI6IF91c2VyTWFwLmdldChyZWFjdGlvbi51c2VySWQpIH0pKSk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIHBhY2tXaXRoTm90ZShcblx0XHRzcmM6IE1pTm90ZVJlYWN0aW9uWydpZCddIHwgTWlOb3RlUmVhY3Rpb24sXG5cdFx0bWU/OiB7IGlkOiBNaVVzZXJbJ2lkJ10gfSB8IG51bGwgfCB1bmRlZmluZWQsXG5cdFx0b3B0aW9ucz86IG9iamVjdCxcblx0XHRoaW50cz86IHtcblx0XHRcdHBhY2tlZFVzZXI/OiBQYWNrZWQ8J1VzZXJMaXRlJz5cblx0XHR9LFxuXHQpOiBQcm9taXNlPFBhY2tlZDwnTm90ZVJlYWN0aW9uV2l0aE5vdGUnPj4ge1xuXHRcdGNvbnN0IF9vcHRzID0gT2JqZWN0LmFzc2lnbih7XG5cdFx0fSwgb3B0aW9ucyk7XG5cblx0XHRjb25zdCByZWFjdGlvbiA9IHR5cGVvZiBzcmMgPT09ICdvYmplY3QnID8gc3JjIDogYXdhaXQgdGhpcy5ub3RlUmVhY3Rpb25zUmVwb3NpdG9yeS5maW5kT25lQnlPckZhaWwoeyBpZDogc3JjIH0pO1xuXG5cdFx0cmV0dXJuIHtcblx0XHRcdGlkOiByZWFjdGlvbi5pZCxcblx0XHRcdGNyZWF0ZWRBdDogdGhpcy5pZFNlcnZpY2UucGFyc2UocmVhY3Rpb24uaWQpLmRhdGUudG9JU09TdHJpbmcoKSxcblx0XHRcdHVzZXI6IGhpbnRzPy5wYWNrZWRVc2VyID8/IGF3YWl0IHRoaXMudXNlckVudGl0eVNlcnZpY2UucGFjayhyZWFjdGlvbi51c2VyID8/IHJlYWN0aW9uLnVzZXJJZCwgbWUpLFxuXHRcdFx0dHlwZTogdGhpcy5yZWFjdGlvblNlcnZpY2UuY29udmVydExlZ2FjeVJlYWN0aW9uKHJlYWN0aW9uLnJlYWN0aW9uKSxcblx0XHRcdG5vdGU6IGF3YWl0IHRoaXMubm90ZUVudGl0eVNlcnZpY2UucGFjayhyZWFjdGlvbi5ub3RlID8/IHJlYWN0aW9uLm5vdGVJZCwgbWUpLFxuXHRcdH07XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIHBhY2tNYW55V2l0aE5vdGUoXG5cdFx0cmVhY3Rpb25zOiBNaU5vdGVSZWFjdGlvbltdLFxuXHRcdG1lPzogeyBpZDogTWlVc2VyWydpZCddIH0gfCBudWxsIHwgdW5kZWZpbmVkLFxuXHRcdG9wdGlvbnM/OiBvYmplY3QsXG5cdCk6IFByb21pc2U8UGFja2VkPCdOb3RlUmVhY3Rpb25XaXRoTm90ZSc+W10+IHtcblx0XHRjb25zdCBvcHRzID0gT2JqZWN0LmFzc2lnbih7XG5cdFx0fSwgb3B0aW9ucyk7XG5cdFx0Y29uc3QgX3VzZXJzID0gcmVhY3Rpb25zLm1hcCgoeyB1c2VyLCB1c2VySWQgfSkgPT4gdXNlciA/PyB1c2VySWQpO1xuXHRcdGNvbnN0IF91c2VyTWFwID0gYXdhaXQgdGhpcy51c2VyRW50aXR5U2VydmljZS5wYWNrTWFueShfdXNlcnMsIG1lKVxuXHRcdFx0LnRoZW4odXNlcnMgPT4gbmV3IE1hcCh1c2Vycy5tYXAodSA9PiBbdS5pZCwgdV0pKSk7XG5cdFx0cmV0dXJuIFByb21pc2UuYWxsKHJlYWN0aW9ucy5tYXAocmVhY3Rpb24gPT4gdGhpcy5wYWNrV2l0aE5vdGUocmVhY3Rpb24sIG1lLCBvcHRzLCB7IHBhY2tlZFVzZXI6IF91c2VyTWFwLmdldChyZWFjdGlvbi51c2VySWQpIH0pKSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwiREkiLCJiaW5kVGhpcyIsIk1vZHVsZVJlZiIsIk5vdGVSZWFjdGlvbkVudGl0eVNlcnZpY2UiLCJ1c2VyRW50aXR5U2VydmljZSIsIm5vdGVFbnRpdHlTZXJ2aWNlIiwicmVhY3Rpb25TZXJ2aWNlIiwiaWRTZXJ2aWNlIiwibW9kdWxlUmVmIiwibm90ZVJlYWN0aW9uc1JlcG9zaXRvcnkiLCJvbk1vZHVsZUluaXQiLCJnZXQiLCJwYWNrIiwic3JjIiwibWUiLCJvcHRpb25zIiwiaGludHMiLCJfb3B0cyIsIk9iamVjdCIsImFzc2lnbiIsInJlYWN0aW9uIiwiZmluZE9uZUJ5T3JGYWlsIiwiaWQiLCJjcmVhdGVkQXQiLCJwYXJzZSIsImRhdGUiLCJ0b0lTT1N0cmluZyIsInVzZXIiLCJwYWNrZWRVc2VyIiwidXNlcklkIiwidHlwZSIsImNvbnZlcnRMZWdhY3lSZWFjdGlvbiIsInBhY2tNYW55IiwicmVhY3Rpb25zIiwib3B0cyIsIl91c2VycyIsIm1hcCIsIl91c2VyTWFwIiwidGhlbiIsInVzZXJzIiwiTWFwIiwidSIsIlByb21pc2UiLCJhbGwiLCJwYWNrV2l0aE5vdGUiLCJub3RlIiwibm90ZUlkIiwicGFja01hbnlXaXRoTm90ZSJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsU0FBU0MsRUFBRSxRQUFRLHNCQUFrQjtBQUdyQyxTQUFTQyxRQUFRLFFBQVEsc0JBQWtCO0FBUzNDLFNBQVNDLFNBQVMsUUFBUSxlQUFlO0FBR3pDLE9BQU8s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