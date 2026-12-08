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
import { DI } from "../di-symbols.js";
import { IdService } from "./IdService.js";
import { bindThis } from "../decorators.js";
export class ModerationLogService {
    moderationLogsRepository;
    idService;
    constructor(moderationLogsRepository, idService){
        this.moderationLogsRepository = moderationLogsRepository;
        this.idService = idService;
    }
    async log(moderator, type, info) {
        await this.moderationLogsRepository.insert({
            id: this.idService.gen(),
            userId: moderator.id,
            type: type,
            info: info ?? {}
        });
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        typeof T === "undefined" ? Object : T,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], ModerationLogService.prototype, "log", null);
ModerationLogService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.moderationLogsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof ModerationLogsRepository === "undefined" ? Object : ModerationLogsRepository,
        typeof IdService === "undefined" ? Object : IdService
    ])
], ModerationLogService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9jb3JlL01vZGVyYXRpb25Mb2dTZXJ2aWNlLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgdHlwZSB7IE1vZGVyYXRpb25Mb2dzUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHR5cGUgeyBNaVVzZXIgfSBmcm9tICdAL21vZGVscy9Vc2VyLmpzJztcbmltcG9ydCB7IElkU2VydmljZSB9IGZyb20gJ0AvY29yZS9JZFNlcnZpY2UuanMnO1xuaW1wb3J0IHsgYmluZFRoaXMgfSBmcm9tICdAL2RlY29yYXRvcnMuanMnO1xuaW1wb3J0IHR5cGUgeyBNb2RlcmF0aW9uTG9nUGF5bG9hZHMgfSBmcm9tICdAL3R5cGVzLmpzJztcbmltcG9ydCB7IG1vZGVyYXRpb25Mb2dUeXBlcyB9IGZyb20gJ0AvdHlwZXMuanMnO1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgY2xhc3MgTW9kZXJhdGlvbkxvZ1NlcnZpY2Uge1xuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLm1vZGVyYXRpb25Mb2dzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIG1vZGVyYXRpb25Mb2dzUmVwb3NpdG9yeTogTW9kZXJhdGlvbkxvZ3NSZXBvc2l0b3J5LFxuXG5cdFx0cHJpdmF0ZSBpZFNlcnZpY2U6IElkU2VydmljZSxcblx0KSB7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIGxvZzxUIGV4dGVuZHMgdHlwZW9mIG1vZGVyYXRpb25Mb2dUeXBlc1tudW1iZXJdPihtb2RlcmF0b3I6IHsgaWQ6IE1pVXNlclsnaWQnXSB9LCB0eXBlOiBULCBpbmZvPzogTW9kZXJhdGlvbkxvZ1BheWxvYWRzW1RdKSB7XG5cdFx0YXdhaXQgdGhpcy5tb2RlcmF0aW9uTG9nc1JlcG9zaXRvcnkuaW5zZXJ0KHtcblx0XHRcdGlkOiB0aGlzLmlkU2VydmljZS5nZW4oKSxcblx0XHRcdHVzZXJJZDogbW9kZXJhdG9yLmlkLFxuXHRcdFx0dHlwZTogdHlwZSxcblx0XHRcdGluZm86IChpbmZvIGFzIGFueSkgPz8ge30sXG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwiREkiLCJJZFNlcnZpY2UiLCJiaW5kVGhpcyIsIk1vZGVyYXRpb25Mb2dTZXJ2aWNlIiwibW9kZXJhdGlvbkxvZ3NSZXBvc2l0b3J5IiwiaWRTZXJ2aWNlIiwibG9nIiwibW9kZXJhdG9yIiwidHlwZSIsImluZm8iLCJpbnNlcnQiLCJpZCIsImdlbiIsInVzZXJJZCJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsU0FBU0MsRUFBRSxRQUFRLG1CQUFrQjtBQUdyQyxTQUFTQyxTQUFTLFFBQVEsaUJBQXNCO0FBQ2hELFNBQVNDLFFBQVEsUUFBUSxtQkFBa0I7QUFLM0MsT0FBTyxNQUFNQzs7O0lBQ1osWUFDQyxBQUNRQyx3QkFBa0QsRUFFMUQsQUFBUUMsU0FBb0IsQ0FDM0I7YUFIT0QsMkJBQUFBO2FBRUFDLFlBQUFBO0lBRVQ7SUFFQSxNQUNhQyxJQUFpREMsU0FBK0IsRUFBRUMsSUFBTyxFQUFFQyxJQUErQixFQUFFO1FBQ3hJLE1BQU0sSUFBSSxDQUFDTCx3QkFBd0IsQ0FBQ00sTUFBTSxDQUFDO1lBQzFDQyxJQUFJLElBQUksQ0FBQ04sU0FBUyxDQUFDTyxHQUFHO1lBQ3RCQyxRQUFRTixVQUFVSSxFQUFFO1lBQ3BCSCxNQUFNQTtZQUNOQyxNQUFNLEFBQUNBLFFBQWdCLENBQUM7UUFDekI7SUFDRDtBQUNEOzs7Ozs7Ozs7Ozs7OzJCQWhCYUwifQ==