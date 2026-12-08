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
import { IdService } from "../IdService.js";
import { UserEntityService } from "./UserEntityService.js";
export class FlashEntityService {
    flashsRepository;
    flashLikesRepository;
    userEntityService;
    idService;
    constructor(flashsRepository, flashLikesRepository, userEntityService, idService){
        this.flashsRepository = flashsRepository;
        this.flashLikesRepository = flashLikesRepository;
        this.userEntityService = userEntityService;
        this.idService = idService;
    }
    async pack(src, me, hint) {
        const meId = me ? me.id : null;
        const flash = typeof src === 'object' ? src : await this.flashsRepository.findOneByOrFail({
            id: src
        });
        // { schema: 'UserDetailed' } すると無限ループするので注意
        const user = hint?.packedUser ?? await this.userEntityService.pack(flash.user ?? flash.userId, me);
        let isLiked = undefined;
        if (meId) {
            isLiked = hint?.likedFlashIds ? hint.likedFlashIds.includes(flash.id) : await this.flashLikesRepository.exists({
                where: {
                    flashId: flash.id,
                    userId: meId
                }
            });
        }
        return {
            id: flash.id,
            createdAt: this.idService.parse(flash.id).date.toISOString(),
            updatedAt: flash.updatedAt.toISOString(),
            userId: flash.userId,
            user: user,
            title: flash.title,
            summary: flash.summary,
            script: flash.script,
            visibility: flash.visibility,
            likedCount: flash.likedCount,
            isLiked: isLiked
        };
    }
    async packMany(flashes, me) {
        const _users = flashes.map(({ user, userId })=>user ?? userId);
        const _userMap = await this.userEntityService.packMany(_users, me).then((users)=>new Map(users.map((u)=>[
                    u.id,
                    u
                ])));
        const _likedFlashIds = me ? await this.flashLikesRepository.createQueryBuilder('flashLike').select('flashLike.flashId').where('flashLike.userId = :userId', {
            userId: me.id
        }).getRawMany().then((likes)=>[
                ...new Set(likes.map((like)=>like.flashLike_flashId))
            ]) : [];
        return Promise.all(flashes.map((flash)=>this.pack(flash, me, {
                packedUser: _userMap.get(flash.userId),
                likedFlashIds: _likedFlashIds
            })));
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
], FlashEntityService.prototype, "pack", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Array,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], FlashEntityService.prototype, "packMany", null);
FlashEntityService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.flashsRepository)),
    _ts_param(1, Inject(DI.flashLikesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof FlashsRepository === "undefined" ? Object : FlashsRepository,
        typeof FlashLikesRepository === "undefined" ? Object : FlashLikesRepository,
        typeof UserEntityService === "undefined" ? Object : UserEntityService,
        typeof IdService === "undefined" ? Object : IdService
    ])
], FlashEntityService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9jb3JlL2VudGl0aWVzL0ZsYXNoRW50aXR5U2VydmljZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHR5cGUgeyBGbGFzaExpa2VzUmVwb3NpdG9yeSwgRmxhc2hzUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHR5cGUgeyBQYWNrZWQgfSBmcm9tICdAL21pc2MvanNvbi1zY2hlbWEuanMnO1xuaW1wb3J0IHR5cGUgeyBNaVVzZXIgfSBmcm9tICdAL21vZGVscy9Vc2VyLmpzJztcbmltcG9ydCB0eXBlIHsgTWlGbGFzaCB9IGZyb20gJ0AvbW9kZWxzL0ZsYXNoLmpzJztcbmltcG9ydCB7IGJpbmRUaGlzIH0gZnJvbSAnQC9kZWNvcmF0b3JzLmpzJztcbmltcG9ydCB7IElkU2VydmljZSB9IGZyb20gJ0AvY29yZS9JZFNlcnZpY2UuanMnO1xuaW1wb3J0IHsgVXNlckVudGl0eVNlcnZpY2UgfSBmcm9tICcuL1VzZXJFbnRpdHlTZXJ2aWNlLmpzJztcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGNsYXNzIEZsYXNoRW50aXR5U2VydmljZSB7XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkuZmxhc2hzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIGZsYXNoc1JlcG9zaXRvcnk6IEZsYXNoc1JlcG9zaXRvcnksXG5cdFx0QEluamVjdChESS5mbGFzaExpa2VzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIGZsYXNoTGlrZXNSZXBvc2l0b3J5OiBGbGFzaExpa2VzUmVwb3NpdG9yeSxcblx0XHRwcml2YXRlIHVzZXJFbnRpdHlTZXJ2aWNlOiBVc2VyRW50aXR5U2VydmljZSxcblx0XHRwcml2YXRlIGlkU2VydmljZTogSWRTZXJ2aWNlLFxuXHQpIHtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgcGFjayhcblx0XHRzcmM6IE1pRmxhc2hbJ2lkJ10gfCBNaUZsYXNoLFxuXHRcdG1lPzogeyBpZDogTWlVc2VyWydpZCddIH0gfCBudWxsIHwgdW5kZWZpbmVkLFxuXHRcdGhpbnQ/OiB7XG5cdFx0XHRwYWNrZWRVc2VyPzogUGFja2VkPCdVc2VyTGl0ZSc+LFxuXHRcdFx0bGlrZWRGbGFzaElkcz86IE1pRmxhc2hbJ2lkJ11bXSxcblx0XHR9LFxuXHQpOiBQcm9taXNlPFBhY2tlZDwnRmxhc2gnPj4ge1xuXHRcdGNvbnN0IG1lSWQgPSBtZSA/IG1lLmlkIDogbnVsbDtcblx0XHRjb25zdCBmbGFzaCA9IHR5cGVvZiBzcmMgPT09ICdvYmplY3QnID8gc3JjIDogYXdhaXQgdGhpcy5mbGFzaHNSZXBvc2l0b3J5LmZpbmRPbmVCeU9yRmFpbCh7IGlkOiBzcmMgfSk7XG5cblx0XHQvLyB7IHNjaGVtYTogJ1VzZXJEZXRhaWxlZCcgfSDjgZnjgovjgajnhKHpmZDjg6vjg7zjg5fjgZnjgovjga7jgafms6jmhI9cblx0XHRjb25zdCB1c2VyID0gaGludD8ucGFja2VkVXNlciA/PyBhd2FpdCB0aGlzLnVzZXJFbnRpdHlTZXJ2aWNlLnBhY2soZmxhc2gudXNlciA/PyBmbGFzaC51c2VySWQsIG1lKTtcblxuXHRcdGxldCBpc0xpa2VkID0gdW5kZWZpbmVkO1xuXHRcdGlmIChtZUlkKSB7XG5cdFx0XHRpc0xpa2VkID0gaGludD8ubGlrZWRGbGFzaElkc1xuXHRcdFx0XHQ/IGhpbnQubGlrZWRGbGFzaElkcy5pbmNsdWRlcyhmbGFzaC5pZClcblx0XHRcdFx0OiBhd2FpdCB0aGlzLmZsYXNoTGlrZXNSZXBvc2l0b3J5LmV4aXN0cyh7IHdoZXJlOiB7IGZsYXNoSWQ6IGZsYXNoLmlkLCB1c2VySWQ6IG1lSWQgfSB9KTtcblx0XHR9XG5cblx0XHRyZXR1cm4ge1xuXHRcdFx0aWQ6IGZsYXNoLmlkLFxuXHRcdFx0Y3JlYXRlZEF0OiB0aGlzLmlkU2VydmljZS5wYXJzZShmbGFzaC5pZCkuZGF0ZS50b0lTT1N0cmluZygpLFxuXHRcdFx0dXBkYXRlZEF0OiBmbGFzaC51cGRhdGVkQXQudG9JU09TdHJpbmcoKSxcblx0XHRcdHVzZXJJZDogZmxhc2gudXNlcklkLFxuXHRcdFx0dXNlcjogdXNlcixcblx0XHRcdHRpdGxlOiBmbGFzaC50aXRsZSxcblx0XHRcdHN1bW1hcnk6IGZsYXNoLnN1bW1hcnksXG5cdFx0XHRzY3JpcHQ6IGZsYXNoLnNjcmlwdCxcblx0XHRcdHZpc2liaWxpdHk6IGZsYXNoLnZpc2liaWxpdHksXG5cdFx0XHRsaWtlZENvdW50OiBmbGFzaC5saWtlZENvdW50LFxuXHRcdFx0aXNMaWtlZDogaXNMaWtlZCxcblx0XHR9O1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBwYWNrTWFueShcblx0XHRmbGFzaGVzOiBNaUZsYXNoW10sXG5cdFx0bWU/OiB7IGlkOiBNaVVzZXJbJ2lkJ10gfSB8IG51bGwgfCB1bmRlZmluZWQsXG5cdCkge1xuXHRcdGNvbnN0IF91c2VycyA9IGZsYXNoZXMubWFwKCh7IHVzZXIsIHVzZXJJZCB9KSA9PiB1c2VyID8/IHVzZXJJZCk7XG5cdFx0Y29uc3QgX3VzZXJNYXAgPSBhd2FpdCB0aGlzLnVzZXJFbnRpdHlTZXJ2aWNlLnBhY2tNYW55KF91c2VycywgbWUpXG5cdFx0XHQudGhlbih1c2VycyA9PiBuZXcgTWFwKHVzZXJzLm1hcCh1ID0+IFt1LmlkLCB1XSkpKTtcblx0XHRjb25zdCBfbGlrZWRGbGFzaElkcyA9IG1lXG5cdFx0XHQ/IGF3YWl0IHRoaXMuZmxhc2hMaWtlc1JlcG9zaXRvcnkuY3JlYXRlUXVlcnlCdWlsZGVyKCdmbGFzaExpa2UnKVxuXHRcdFx0XHQuc2VsZWN0KCdmbGFzaExpa2UuZmxhc2hJZCcpXG5cdFx0XHRcdC53aGVyZSgnZmxhc2hMaWtlLnVzZXJJZCA9IDp1c2VySWQnLCB7IHVzZXJJZDogbWUuaWQgfSlcblx0XHRcdFx0LmdldFJhd01hbnk8eyBmbGFzaExpa2VfZmxhc2hJZDogc3RyaW5nIH0+KClcblx0XHRcdFx0LnRoZW4obGlrZXMgPT4gWy4uLm5ldyBTZXQobGlrZXMubWFwKGxpa2UgPT4gbGlrZS5mbGFzaExpa2VfZmxhc2hJZCkpXSlcblx0XHRcdDogW107XG5cdFx0cmV0dXJuIFByb21pc2UuYWxsKFxuXHRcdFx0Zmxhc2hlcy5tYXAoZmxhc2ggPT4gdGhpcy5wYWNrKGZsYXNoLCBtZSwge1xuXHRcdFx0XHRwYWNrZWRVc2VyOiBfdXNlck1hcC5nZXQoZmxhc2gudXNlcklkKSxcblx0XHRcdFx0bGlrZWRGbGFzaElkczogX2xpa2VkRmxhc2hJZHMsXG5cdFx0XHR9KSksXG5cdFx0KTtcblx0fVxufVxuXG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIkRJIiwiYmluZFRoaXMiLCJJZFNlcnZpY2UiLCJVc2VyRW50aXR5U2VydmljZSIsIkZsYXNoRW50aXR5U2VydmljZSIsImZsYXNoc1JlcG9zaXRvcnkiLCJmbGFzaExpa2VzUmVwb3NpdG9yeSIsInVzZXJFbnRpdHlTZXJ2aWNlIiwiaWRTZXJ2aWNlIiwicGFjayIsInNyYyIsIm1lIiwiaGludCIsIm1lSWQiLCJpZCIsImZsYXNoIiwiZmluZE9uZUJ5T3JGYWlsIiwidXNlciIsInBhY2tlZFVzZXIiLCJ1c2VySWQiLCJpc0xpa2VkIiwidW5kZWZpbmVkIiwibGlrZWRGbGFzaElkcyIsImluY2x1ZGVzIiwiZXhpc3RzIiwid2hlcmUiLCJmbGFzaElkIiwiY3JlYXRlZEF0IiwicGFyc2UiLCJkYXRlIiwidG9JU09TdHJpbmciLCJ1cGRhdGVkQXQiLCJ0aXRsZSIsInN1bW1hcnkiLCJzY3JpcHQiLCJ2aXNpYmlsaXR5IiwibGlrZWRDb3VudCIsInBhY2tNYW55IiwiZmxhc2hlcyIsIl91c2VycyIsIm1hcCIsIl91c2VyTWFwIiwidGhlbiIsInVzZXJzIiwiTWFwIiwidSIsIl9saWtlZEZsYXNoSWRzIiwiY3JlYXRlUXVlcnlCdWlsZGVyIiwic2VsZWN0IiwiZ2V0UmF3TWFueSIsImxpa2VzIiwiU2V0IiwibGlrZSIsImZsYXNoTGlrZV9mbGFzaElkIiwiUHJvbWlzZSIsImFsbCIsImdldCJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsU0FBU0MsRUFBRSxRQUFRLHNCQUFrQjtBQUtyQyxTQUFTQyxRQUFRLFFBQVEsc0JBQWtCO0FBQzNDLFNBQVNDLFNBQVMsUUFBUSxrQkFBc0I7QUFDaEQsU0FBU0MsaUJBQWlCLFFBQVEseUJBQXlCO0FBRzNELE9BQU8sTUFBTUM7Ozs7O0lBQ1osWUFDQyxBQUNRQyxnQkFBa0MsRUFDMUMsQUFDUUMsb0JBQTBDLEVBQ2xELEFBQVFDLGlCQUFvQyxFQUM1QyxBQUFRQyxTQUFvQixDQUMzQjthQUxPSCxtQkFBQUE7YUFFQUMsdUJBQUFBO2FBQ0FDLG9CQUFBQTthQUNBQyxZQUFBQTtJQUVUO0lBRUEsTUFDYUMsS0FDWkMsR0FBNEIsRUFDNUJDLEVBQTRDLEVBQzVDQyxJQUdDLEVBQzBCO1FBQzNCLE1BQU1DLE9BQU9GLEtBQUtBLEdBQUdHLEVBQUUsR0FBRztRQUMxQixNQUFNQyxRQUFRLE9BQU9MLFFBQVEsV0FBV0EsTUFBTSxNQUFNLElBQUksQ0FBQ0wsZ0JBQWdCLENBQUNXLGVBQWUsQ0FBQztZQUFFRixJQUFJSjtRQUFJO1FBRXBHLDRDQUE0QztRQUM1QyxNQUFNTyxPQUFPTCxNQUFNTSxjQUFjLE1BQU0sSUFBSSxDQUFDWCxpQkFBaUIsQ0FBQ0UsSUFBSSxDQUFDTSxNQUFNRSxJQUFJLElBQUlGLE1BQU1JLE1BQU0sRUFBRVI7UUFFL0YsSUFBSVMsVUFBVUM7UUFDZCxJQUFJUixNQUFNO1lBQ1RPLFVBQVVSLE1BQU1VLGdCQUNiVixLQUFLVSxhQUFhLENBQUNDLFFBQVEsQ0FBQ1IsTUFBTUQsRUFBRSxJQUNwQyxNQUFNLElBQUksQ0FBQ1Isb0JBQW9CLENBQUNrQixNQUFNLENBQUM7Z0JBQUVDLE9BQU87b0JBQUVDLFNBQVNYLE1BQU1ELEVBQUU7b0JBQUVLLFFBQVFOO2dCQUFLO1lBQUU7UUFDeEY7UUFFQSxPQUFPO1lBQ05DLElBQUlDLE1BQU1ELEVBQUU7WUFDWmEsV0FBVyxJQUFJLENBQUNuQixTQUFTLENBQUNvQixLQUFLLENBQUNiLE1BQU1ELEVBQUUsRUFBRWUsSUFBSSxDQUFDQyxXQUFXO1lBQzFEQyxXQUFXaEIsTUFBTWdCLFNBQVMsQ0FBQ0QsV0FBVztZQUN0Q1gsUUFBUUosTUFBTUksTUFBTTtZQUNwQkYsTUFBTUE7WUFDTmUsT0FBT2pCLE1BQU1pQixLQUFLO1lBQ2xCQyxTQUFTbEIsTUFBTWtCLE9BQU87WUFDdEJDLFFBQVFuQixNQUFNbUIsTUFBTTtZQUNwQkMsWUFBWXBCLE1BQU1vQixVQUFVO1lBQzVCQyxZQUFZckIsTUFBTXFCLFVBQVU7WUFDNUJoQixTQUFTQTtRQUNWO0lBQ0Q7SUFFQSxNQUNhaUIsU0FDWkMsT0FBa0IsRUFDbEIzQixFQUE0QyxFQUMzQztRQUNELE1BQU00QixTQUFTRCxRQUFRRSxHQUFHLENBQUMsQ0FBQyxFQUFFdkIsSUFBSSxFQUFFRSxNQUFNLEVBQUUsR0FBS0YsUUFBUUU7UUFDekQsTUFBTXNCLFdBQVcsTUFBTSxJQUFJLENBQUNsQyxpQkFBaUIsQ0FBQzhCLFFBQVEsQ0FBQ0UsUUFBUTVCLElBQzdEK0IsSUFBSSxDQUFDQyxDQUFBQSxRQUFTLElBQUlDLElBQUlELE1BQU1ILEdBQUcsQ0FBQ0ssQ0FBQUEsSUFBSztvQkFBQ0EsRUFBRS9CLEVBQUU7b0JBQUUrQjtpQkFBRTtRQUNoRCxNQUFNQyxpQkFBaUJuQyxLQUNwQixNQUFNLElBQUksQ0FBQ0wsb0JBQW9CLENBQUN5QyxrQkFBa0IsQ0FBQyxhQUNuREMsTUFBTSxDQUFDLHFCQUNQdkIsS0FBSyxDQUFDLDhCQUE4QjtZQUFFTixRQUFRUixHQUFHRyxFQUFFO1FBQUMsR0FDcERtQyxVQUFVLEdBQ1ZQLElBQUksQ0FBQ1EsQ0FBQUEsUUFBUzttQkFBSSxJQUFJQyxJQUFJRCxNQUFNVixHQUFHLENBQUNZLENBQUFBLE9BQVFBLEtBQUtDLGlCQUFpQjthQUFHLElBQ3JFLEVBQUU7UUFDTCxPQUFPQyxRQUFRQyxHQUFHLENBQ2pCakIsUUFBUUUsR0FBRyxDQUFDekIsQ0FBQUEsUUFBUyxJQUFJLENBQUNOLElBQUksQ0FBQ00sT0FBT0osSUFBSTtnQkFDekNPLFlBQVl1QixTQUFTZSxHQUFHLENBQUN6QyxNQUFNSSxNQUFNO2dCQUNyQ0csZUFBZXdCO1lBQ2hCO0lBRUY7QUFDRDs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OzsyQkFwRWF6QzsyQkFFQUMifQ==