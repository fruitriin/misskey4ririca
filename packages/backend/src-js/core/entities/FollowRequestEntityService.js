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
import { UserEntityService } from "./UserEntityService.js";
export class FollowRequestEntityService {
    followRequestsRepository;
    userEntityService;
    constructor(followRequestsRepository, userEntityService){
        this.followRequestsRepository = followRequestsRepository;
        this.userEntityService = userEntityService;
    }
    async pack(src, me, hint) {
        const request = typeof src === 'object' ? src : await this.followRequestsRepository.findOneByOrFail({
            id: src
        });
        return {
            id: request.id,
            follower: hint?.packedFollower ?? await this.userEntityService.pack(request.followerId, me),
            followee: hint?.packedFollowee ?? await this.userEntityService.pack(request.followeeId, me)
        };
    }
    async packMany(requests, me) {
        const _followers = requests.map(({ follower, followerId })=>follower ?? followerId);
        const _followees = requests.map(({ followee, followeeId })=>followee ?? followeeId);
        const _userMap = await this.userEntityService.packMany([
            ..._followers,
            ..._followees
        ], me).then((users)=>new Map(users.map((u)=>[
                    u.id,
                    u
                ])));
        return Promise.all(requests.map((req)=>{
            const packedFollower = _userMap.get(req.followerId);
            const packedFollowee = _userMap.get(req.followeeId);
            return this.pack(req, me, {
                packedFollower,
                packedFollowee
            });
        }));
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Object,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], FollowRequestEntityService.prototype, "pack", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Array,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], FollowRequestEntityService.prototype, "packMany", null);
FollowRequestEntityService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.followRequestsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof FollowRequestsRepository === "undefined" ? Object : FollowRequestsRepository,
        typeof UserEntityService === "undefined" ? Object : UserEntityService
    ])
], FollowRequestEntityService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9jb3JlL2VudGl0aWVzL0ZvbGxvd1JlcXVlc3RFbnRpdHlTZXJ2aWNlLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgdHlwZSB7IEZvbGxvd1JlcXVlc3RzUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHR5cGUgeyB9IGZyb20gJ0AvbW9kZWxzL0Jsb2NraW5nLmpzJztcbmltcG9ydCB0eXBlIHsgTWlVc2VyIH0gZnJvbSAnQC9tb2RlbHMvVXNlci5qcyc7XG5pbXBvcnQgdHlwZSB7IE1pRm9sbG93UmVxdWVzdCB9IGZyb20gJ0AvbW9kZWxzL0ZvbGxvd1JlcXVlc3QuanMnO1xuaW1wb3J0IHsgYmluZFRoaXMgfSBmcm9tICdAL2RlY29yYXRvcnMuanMnO1xuaW1wb3J0IHR5cGUgeyBQYWNrZWQgfSBmcm9tICdAL21pc2MvanNvbi1zY2hlbWEuanMnO1xuaW1wb3J0IHsgVXNlckVudGl0eVNlcnZpY2UgfSBmcm9tICcuL1VzZXJFbnRpdHlTZXJ2aWNlLmpzJztcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGNsYXNzIEZvbGxvd1JlcXVlc3RFbnRpdHlTZXJ2aWNlIHtcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5mb2xsb3dSZXF1ZXN0c1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBmb2xsb3dSZXF1ZXN0c1JlcG9zaXRvcnk6IEZvbGxvd1JlcXVlc3RzUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgdXNlckVudGl0eVNlcnZpY2U6IFVzZXJFbnRpdHlTZXJ2aWNlLFxuXHQpIHtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgcGFjayhcblx0XHRzcmM6IE1pRm9sbG93UmVxdWVzdFsnaWQnXSB8IE1pRm9sbG93UmVxdWVzdCxcblx0XHRtZT86IHsgaWQ6IE1pVXNlclsnaWQnXSB9IHwgbnVsbCB8IHVuZGVmaW5lZCxcblx0XHRoaW50Pzoge1xuXHRcdFx0cGFja2VkRm9sbG93ZXI/OiBQYWNrZWQ8J1VzZXJMaXRlJz4sXG5cdFx0XHRwYWNrZWRGb2xsb3dlZT86IFBhY2tlZDwnVXNlckxpdGUnPixcblx0XHR9LFxuXHQpIHtcblx0XHRjb25zdCByZXF1ZXN0ID0gdHlwZW9mIHNyYyA9PT0gJ29iamVjdCcgPyBzcmMgOiBhd2FpdCB0aGlzLmZvbGxvd1JlcXVlc3RzUmVwb3NpdG9yeS5maW5kT25lQnlPckZhaWwoeyBpZDogc3JjIH0pO1xuXG5cdFx0cmV0dXJuIHtcblx0XHRcdGlkOiByZXF1ZXN0LmlkLFxuXHRcdFx0Zm9sbG93ZXI6IGhpbnQ/LnBhY2tlZEZvbGxvd2VyID8/IGF3YWl0IHRoaXMudXNlckVudGl0eVNlcnZpY2UucGFjayhyZXF1ZXN0LmZvbGxvd2VySWQsIG1lKSxcblx0XHRcdGZvbGxvd2VlOiBoaW50Py5wYWNrZWRGb2xsb3dlZSA/PyBhd2FpdCB0aGlzLnVzZXJFbnRpdHlTZXJ2aWNlLnBhY2socmVxdWVzdC5mb2xsb3dlZUlkLCBtZSksXG5cdFx0fTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgcGFja01hbnkoXG5cdFx0cmVxdWVzdHM6IE1pRm9sbG93UmVxdWVzdFtdLFxuXHRcdG1lPzogeyBpZDogTWlVc2VyWydpZCddIH0gfCBudWxsIHwgdW5kZWZpbmVkLFxuXHQpIHtcblx0XHRjb25zdCBfZm9sbG93ZXJzID0gcmVxdWVzdHMubWFwKCh7IGZvbGxvd2VyLCBmb2xsb3dlcklkIH0pID0+IGZvbGxvd2VyID8/IGZvbGxvd2VySWQpO1xuXHRcdGNvbnN0IF9mb2xsb3dlZXMgPSByZXF1ZXN0cy5tYXAoKHsgZm9sbG93ZWUsIGZvbGxvd2VlSWQgfSkgPT4gZm9sbG93ZWUgPz8gZm9sbG93ZWVJZCk7XG5cdFx0Y29uc3QgX3VzZXJNYXAgPSBhd2FpdCB0aGlzLnVzZXJFbnRpdHlTZXJ2aWNlLnBhY2tNYW55KFsuLi5fZm9sbG93ZXJzLCAuLi5fZm9sbG93ZWVzXSwgbWUpXG5cdFx0XHQudGhlbih1c2VycyA9PiBuZXcgTWFwKHVzZXJzLm1hcCh1ID0+IFt1LmlkLCB1XSkpKTtcblx0XHRyZXR1cm4gUHJvbWlzZS5hbGwoXG5cdFx0XHRyZXF1ZXN0cy5tYXAocmVxID0+IHtcblx0XHRcdFx0Y29uc3QgcGFja2VkRm9sbG93ZXIgPSBfdXNlck1hcC5nZXQocmVxLmZvbGxvd2VySWQpO1xuXHRcdFx0XHRjb25zdCBwYWNrZWRGb2xsb3dlZSA9IF91c2VyTWFwLmdldChyZXEuZm9sbG93ZWVJZCk7XG5cdFx0XHRcdHJldHVybiB0aGlzLnBhY2socmVxLCBtZSwgeyBwYWNrZWRGb2xsb3dlciwgcGFja2VkRm9sbG93ZWUgfSk7XG5cdFx0XHR9KSxcblx0XHQpO1xuXHR9XG59XG5cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwiREkiLCJiaW5kVGhpcyIsIlVzZXJFbnRpdHlTZXJ2aWNlIiwiRm9sbG93UmVxdWVzdEVudGl0eVNlcnZpY2UiLCJmb2xsb3dSZXF1ZXN0c1JlcG9zaXRvcnkiLCJ1c2VyRW50aXR5U2VydmljZSIsInBhY2siLCJzcmMiLCJtZSIsImhpbnQiLCJyZXF1ZXN0IiwiZmluZE9uZUJ5T3JGYWlsIiwiaWQiLCJmb2xsb3dlciIsInBhY2tlZEZvbGxvd2VyIiwiZm9sbG93ZXJJZCIsImZvbGxvd2VlIiwicGFja2VkRm9sbG93ZWUiLCJmb2xsb3dlZUlkIiwicGFja01hbnkiLCJyZXF1ZXN0cyIsIl9mb2xsb3dlcnMiLCJtYXAiLCJfZm9sbG93ZWVzIiwiX3VzZXJNYXAiLCJ0aGVuIiwidXNlcnMiLCJNYXAiLCJ1IiwiUHJvbWlzZSIsImFsbCIsInJlcSIsImdldCJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsU0FBU0MsRUFBRSxRQUFRLHNCQUFrQjtBQUtyQyxTQUFTQyxRQUFRLFFBQVEsc0JBQWtCO0FBRTNDLFNBQVNDLGlCQUFpQixRQUFRLHlCQUF5QjtBQUczRCxPQUFPLE1BQU1DOzs7SUFDWixZQUNDLEFBQ1FDLHdCQUFrRCxFQUUxRCxBQUFRQyxpQkFBb0MsQ0FDM0M7YUFIT0QsMkJBQUFBO2FBRUFDLG9CQUFBQTtJQUVUO0lBRUEsTUFDYUMsS0FDWkMsR0FBNEMsRUFDNUNDLEVBQTRDLEVBQzVDQyxJQUdDLEVBQ0E7UUFDRCxNQUFNQyxVQUFVLE9BQU9ILFFBQVEsV0FBV0EsTUFBTSxNQUFNLElBQUksQ0FBQ0gsd0JBQXdCLENBQUNPLGVBQWUsQ0FBQztZQUFFQyxJQUFJTDtRQUFJO1FBRTlHLE9BQU87WUFDTkssSUFBSUYsUUFBUUUsRUFBRTtZQUNkQyxVQUFVSixNQUFNSyxrQkFBa0IsTUFBTSxJQUFJLENBQUNULGlCQUFpQixDQUFDQyxJQUFJLENBQUNJLFFBQVFLLFVBQVUsRUFBRVA7WUFDeEZRLFVBQVVQLE1BQU1RLGtCQUFrQixNQUFNLElBQUksQ0FBQ1osaUJBQWlCLENBQUNDLElBQUksQ0FBQ0ksUUFBUVEsVUFBVSxFQUFFVjtRQUN6RjtJQUNEO0lBRUEsTUFDYVcsU0FDWkMsUUFBMkIsRUFDM0JaLEVBQTRDLEVBQzNDO1FBQ0QsTUFBTWEsYUFBYUQsU0FBU0UsR0FBRyxDQUFDLENBQUMsRUFBRVQsUUFBUSxFQUFFRSxVQUFVLEVBQUUsR0FBS0YsWUFBWUU7UUFDMUUsTUFBTVEsYUFBYUgsU0FBU0UsR0FBRyxDQUFDLENBQUMsRUFBRU4sUUFBUSxFQUFFRSxVQUFVLEVBQUUsR0FBS0YsWUFBWUU7UUFDMUUsTUFBTU0sV0FBVyxNQUFNLElBQUksQ0FBQ25CLGlCQUFpQixDQUFDYyxRQUFRLENBQUM7ZUFBSUU7ZUFBZUU7U0FBVyxFQUFFZixJQUNyRmlCLElBQUksQ0FBQ0MsQ0FBQUEsUUFBUyxJQUFJQyxJQUFJRCxNQUFNSixHQUFHLENBQUNNLENBQUFBLElBQUs7b0JBQUNBLEVBQUVoQixFQUFFO29CQUFFZ0I7aUJBQUU7UUFDaEQsT0FBT0MsUUFBUUMsR0FBRyxDQUNqQlYsU0FBU0UsR0FBRyxDQUFDUyxDQUFBQTtZQUNaLE1BQU1qQixpQkFBaUJVLFNBQVNRLEdBQUcsQ0FBQ0QsSUFBSWhCLFVBQVU7WUFDbEQsTUFBTUUsaUJBQWlCTyxTQUFTUSxHQUFHLENBQUNELElBQUliLFVBQVU7WUFDbEQsT0FBTyxJQUFJLENBQUNaLElBQUksQ0FBQ3lCLEtBQUt2QixJQUFJO2dCQUFFTTtnQkFBZ0JHO1lBQWU7UUFDNUQ7SUFFRjtBQUNEOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OzJCQTFDYWIifQ==