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
export class AnnouncementEntityService {
    announcementsRepository;
    announcementReadsRepository;
    idService;
    constructor(announcementsRepository, announcementReadsRepository, idService){
        this.announcementsRepository = announcementsRepository;
        this.announcementReadsRepository = announcementReadsRepository;
        this.idService = idService;
    }
    async pack(src, me) {
        const announcement = typeof src === 'object' ? src : await this.announcementsRepository.findOneByOrFail({
            id: src
        });
        if (me && announcement.isRead === undefined) {
            announcement.isRead = await this.announcementReadsRepository.countBy({
                announcementId: announcement.id,
                userId: me.id
            }).then((count)=>count > 0);
        }
        return {
            id: announcement.id,
            createdAt: this.idService.parse(announcement.id).date.toISOString(),
            updatedAt: announcement.updatedAt?.toISOString() ?? null,
            title: announcement.title,
            text: announcement.text,
            imageUrl: announcement.imageUrl,
            icon: announcement.icon,
            display: announcement.display,
            forYou: announcement.userId === me?.id,
            needConfirmationToRead: announcement.needConfirmationToRead,
            silence: announcement.silence,
            isRead: announcement.isRead !== null ? announcement.isRead : undefined
        };
    }
    async packMany(announcements, me) {
        return (await Promise.allSettled(announcements.map((x)=>this.pack(x, me)))).filter((result)=>result.status === 'fulfilled').map((result)=>result.value);
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], AnnouncementEntityService.prototype, "pack", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Array,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], AnnouncementEntityService.prototype, "packMany", null);
AnnouncementEntityService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.announcementsRepository)),
    _ts_param(1, Inject(DI.announcementReadsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof AnnouncementsRepository === "undefined" ? Object : AnnouncementsRepository,
        typeof AnnouncementReadsRepository === "undefined" ? Object : AnnouncementReadsRepository,
        typeof IdService === "undefined" ? Object : IdService
    ])
], AnnouncementEntityService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9jb3JlL2VudGl0aWVzL0Fubm91bmNlbWVudEVudGl0eVNlcnZpY2UudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcbmltcG9ydCB0eXBlIHsgQW5ub3VuY2VtZW50c1JlcG9zaXRvcnksIEFubm91bmNlbWVudFJlYWRzUmVwb3NpdG9yeSwgTWlBbm5vdW5jZW1lbnQsIE1pVXNlciB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHR5cGUgeyBQYWNrZWQgfSBmcm9tICdAL21pc2MvanNvbi1zY2hlbWEuanMnO1xuaW1wb3J0IHsgYmluZFRoaXMgfSBmcm9tICdAL2RlY29yYXRvcnMuanMnO1xuaW1wb3J0IHsgSWRTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0lkU2VydmljZS5qcyc7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBjbGFzcyBBbm5vdW5jZW1lbnRFbnRpdHlTZXJ2aWNlIHtcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5hbm5vdW5jZW1lbnRzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIGFubm91bmNlbWVudHNSZXBvc2l0b3J5OiBBbm5vdW5jZW1lbnRzUmVwb3NpdG9yeSxcblxuXHRcdEBJbmplY3QoREkuYW5ub3VuY2VtZW50UmVhZHNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgYW5ub3VuY2VtZW50UmVhZHNSZXBvc2l0b3J5OiBBbm5vdW5jZW1lbnRSZWFkc1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIGlkU2VydmljZTogSWRTZXJ2aWNlLFxuXHQpIHtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgcGFjayhcblx0XHRzcmM6IE1pQW5ub3VuY2VtZW50WydpZCddIHwgTWlBbm5vdW5jZW1lbnQgJiB7IGlzUmVhZD86IGJvb2xlYW4gfCBudWxsIH0sXG5cdFx0bWU/OiB7IGlkOiBNaVVzZXJbJ2lkJ10gfSB8IG51bGwgfCB1bmRlZmluZWQsXG5cdCk6IFByb21pc2U8UGFja2VkPCdBbm5vdW5jZW1lbnQnPj4ge1xuXHRcdGNvbnN0IGFubm91bmNlbWVudCA9IHR5cGVvZiBzcmMgPT09ICdvYmplY3QnXG5cdFx0XHQ/IHNyY1xuXHRcdFx0OiBhd2FpdCB0aGlzLmFubm91bmNlbWVudHNSZXBvc2l0b3J5LmZpbmRPbmVCeU9yRmFpbCh7XG5cdFx0XHRcdGlkOiBzcmMsXG5cdFx0XHR9KSBhcyBNaUFubm91bmNlbWVudCAmIHsgaXNSZWFkPzogYm9vbGVhbiB8IG51bGwgfTtcblxuXHRcdGlmIChtZSAmJiBhbm5vdW5jZW1lbnQuaXNSZWFkID09PSB1bmRlZmluZWQpIHtcblx0XHRcdGFubm91bmNlbWVudC5pc1JlYWQgPSBhd2FpdCB0aGlzLmFubm91bmNlbWVudFJlYWRzUmVwb3NpdG9yeVxuXHRcdFx0XHQuY291bnRCeSh7XG5cdFx0XHRcdFx0YW5ub3VuY2VtZW50SWQ6IGFubm91bmNlbWVudC5pZCxcblx0XHRcdFx0XHR1c2VySWQ6IG1lLmlkLFxuXHRcdFx0XHR9KVxuXHRcdFx0XHQudGhlbigoY291bnQ6IG51bWJlcikgPT4gY291bnQgPiAwKTtcblx0XHR9XG5cblx0XHRyZXR1cm4ge1xuXHRcdFx0aWQ6IGFubm91bmNlbWVudC5pZCxcblx0XHRcdGNyZWF0ZWRBdDogdGhpcy5pZFNlcnZpY2UucGFyc2UoYW5ub3VuY2VtZW50LmlkKS5kYXRlLnRvSVNPU3RyaW5nKCksXG5cdFx0XHR1cGRhdGVkQXQ6IGFubm91bmNlbWVudC51cGRhdGVkQXQ/LnRvSVNPU3RyaW5nKCkgPz8gbnVsbCxcblx0XHRcdHRpdGxlOiBhbm5vdW5jZW1lbnQudGl0bGUsXG5cdFx0XHR0ZXh0OiBhbm5vdW5jZW1lbnQudGV4dCxcblx0XHRcdGltYWdlVXJsOiBhbm5vdW5jZW1lbnQuaW1hZ2VVcmwsXG5cdFx0XHRpY29uOiBhbm5vdW5jZW1lbnQuaWNvbixcblx0XHRcdGRpc3BsYXk6IGFubm91bmNlbWVudC5kaXNwbGF5LFxuXHRcdFx0Zm9yWW91OiBhbm5vdW5jZW1lbnQudXNlcklkID09PSBtZT8uaWQsXG5cdFx0XHRuZWVkQ29uZmlybWF0aW9uVG9SZWFkOiBhbm5vdW5jZW1lbnQubmVlZENvbmZpcm1hdGlvblRvUmVhZCxcblx0XHRcdHNpbGVuY2U6IGFubm91bmNlbWVudC5zaWxlbmNlLFxuXHRcdFx0aXNSZWFkOiBhbm5vdW5jZW1lbnQuaXNSZWFkICE9PSBudWxsID8gYW5ub3VuY2VtZW50LmlzUmVhZCA6IHVuZGVmaW5lZCxcblx0XHR9O1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBwYWNrTWFueShcblx0XHRhbm5vdW5jZW1lbnRzOiAoTWlBbm5vdW5jZW1lbnRbJ2lkJ10gfCBNaUFubm91bmNlbWVudCAmIHsgaXNSZWFkPzogYm9vbGVhbiB8IG51bGwgfSB8IE1pQW5ub3VuY2VtZW50KVtdLFxuXHRcdG1lPzogeyBpZDogTWlVc2VyWydpZCddIH0gfCBudWxsIHwgdW5kZWZpbmVkLFxuXHQpIDogUHJvbWlzZTxQYWNrZWQ8J0Fubm91bmNlbWVudCc+W10+IHtcblx0XHRyZXR1cm4gKGF3YWl0IFByb21pc2UuYWxsU2V0dGxlZChhbm5vdW5jZW1lbnRzLm1hcCh4ID0+IHRoaXMucGFjayh4LCBtZSkpKSlcblx0XHRcdC5maWx0ZXIocmVzdWx0ID0+IHJlc3VsdC5zdGF0dXMgPT09ICdmdWxmaWxsZWQnKVxuXHRcdFx0Lm1hcChyZXN1bHQgPT4gKHJlc3VsdCBhcyBQcm9taXNlRnVsZmlsbGVkUmVzdWx0PFBhY2tlZDwnQW5ub3VuY2VtZW50Jz4+KS52YWx1ZSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwiREkiLCJiaW5kVGhpcyIsIklkU2VydmljZSIsIkFubm91bmNlbWVudEVudGl0eVNlcnZpY2UiLCJhbm5vdW5jZW1lbnRzUmVwb3NpdG9yeSIsImFubm91bmNlbWVudFJlYWRzUmVwb3NpdG9yeSIsImlkU2VydmljZSIsInBhY2siLCJzcmMiLCJtZSIsImFubm91bmNlbWVudCIsImZpbmRPbmVCeU9yRmFpbCIsImlkIiwiaXNSZWFkIiwidW5kZWZpbmVkIiwiY291bnRCeSIsImFubm91bmNlbWVudElkIiwidXNlcklkIiwidGhlbiIsImNvdW50IiwiY3JlYXRlZEF0IiwicGFyc2UiLCJkYXRlIiwidG9JU09TdHJpbmciLCJ1cGRhdGVkQXQiLCJ0aXRsZSIsInRleHQiLCJpbWFnZVVybCIsImljb24iLCJkaXNwbGF5IiwiZm9yWW91IiwibmVlZENvbmZpcm1hdGlvblRvUmVhZCIsInNpbGVuY2UiLCJwYWNrTWFueSIsImFubm91bmNlbWVudHMiLCJQcm9taXNlIiwiYWxsU2V0dGxlZCIsIm1hcCIsIngiLCJmaWx0ZXIiLCJyZXN1bHQiLCJzdGF0dXMiLCJ2YWx1ZSJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsU0FBU0MsRUFBRSxRQUFRLHNCQUFrQjtBQUdyQyxTQUFTQyxRQUFRLFFBQVEsc0JBQWtCO0FBQzNDLFNBQVNDLFNBQVMsUUFBUSxrQkFBc0I7QUFHaEQsT0FBTyxNQUFNQzs7OztJQUNaLFlBQ0MsQUFDUUMsdUJBQWdELEVBRXhELEFBQ1FDLDJCQUF3RCxFQUVoRSxBQUFRQyxTQUFvQixDQUMzQjthQU5PRiwwQkFBQUE7YUFHQUMsOEJBQUFBO2FBRUFDLFlBQUFBO0lBRVQ7SUFFQSxNQUNhQyxLQUNaQyxHQUF3RSxFQUN4RUMsRUFBNEMsRUFDVjtRQUNsQyxNQUFNQyxlQUFlLE9BQU9GLFFBQVEsV0FDakNBLE1BQ0EsTUFBTSxJQUFJLENBQUNKLHVCQUF1QixDQUFDTyxlQUFlLENBQUM7WUFDcERDLElBQUlKO1FBQ0w7UUFFRCxJQUFJQyxNQUFNQyxhQUFhRyxNQUFNLEtBQUtDLFdBQVc7WUFDNUNKLGFBQWFHLE1BQU0sR0FBRyxNQUFNLElBQUksQ0FBQ1IsMkJBQTJCLENBQzFEVSxPQUFPLENBQUM7Z0JBQ1JDLGdCQUFnQk4sYUFBYUUsRUFBRTtnQkFDL0JLLFFBQVFSLEdBQUdHLEVBQUU7WUFDZCxHQUNDTSxJQUFJLENBQUMsQ0FBQ0MsUUFBa0JBLFFBQVE7UUFDbkM7UUFFQSxPQUFPO1lBQ05QLElBQUlGLGFBQWFFLEVBQUU7WUFDbkJRLFdBQVcsSUFBSSxDQUFDZCxTQUFTLENBQUNlLEtBQUssQ0FBQ1gsYUFBYUUsRUFBRSxFQUFFVSxJQUFJLENBQUNDLFdBQVc7WUFDakVDLFdBQVdkLGFBQWFjLFNBQVMsRUFBRUQsaUJBQWlCO1lBQ3BERSxPQUFPZixhQUFhZSxLQUFLO1lBQ3pCQyxNQUFNaEIsYUFBYWdCLElBQUk7WUFDdkJDLFVBQVVqQixhQUFhaUIsUUFBUTtZQUMvQkMsTUFBTWxCLGFBQWFrQixJQUFJO1lBQ3ZCQyxTQUFTbkIsYUFBYW1CLE9BQU87WUFDN0JDLFFBQVFwQixhQUFhTyxNQUFNLEtBQUtSLElBQUlHO1lBQ3BDbUIsd0JBQXdCckIsYUFBYXFCLHNCQUFzQjtZQUMzREMsU0FBU3RCLGFBQWFzQixPQUFPO1lBQzdCbkIsUUFBUUgsYUFBYUcsTUFBTSxLQUFLLE9BQU9ILGFBQWFHLE1BQU0sR0FBR0M7UUFDOUQ7SUFDRDtJQUVBLE1BQ2FtQixTQUNaQyxhQUF1RyxFQUN2R3pCLEVBQTRDLEVBQ1A7UUFDckMsT0FBTyxBQUFDLENBQUEsTUFBTTBCLFFBQVFDLFVBQVUsQ0FBQ0YsY0FBY0csR0FBRyxDQUFDQyxDQUFBQSxJQUFLLElBQUksQ0FBQy9CLElBQUksQ0FBQytCLEdBQUc3QixLQUFJLEVBQ3ZFOEIsTUFBTSxDQUFDQyxDQUFBQSxTQUFVQSxPQUFPQyxNQUFNLEtBQUssYUFDbkNKLEdBQUcsQ0FBQ0csQ0FBQUEsU0FBVSxBQUFDQSxPQUEwREUsS0FBSztJQUNqRjtBQUNEOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7MkJBdkRhdEM7MkJBR0FDIn0=