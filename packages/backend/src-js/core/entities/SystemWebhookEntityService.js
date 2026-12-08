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
import { In } from "typeorm";
import { DI } from "../../di-symbols.js";
import { bindThis } from "../../decorators.js";
export class SystemWebhookEntityService {
    systemWebhooksRepository;
    constructor(systemWebhooksRepository){
        this.systemWebhooksRepository = systemWebhooksRepository;
    }
    async pack(src, opts) {
        const webhook = typeof src === 'object' ? src : opts?.webhooks.get(src) ?? await this.systemWebhooksRepository.findOneByOrFail({
            id: src
        });
        return {
            id: webhook.id,
            isActive: webhook.isActive,
            updatedAt: webhook.updatedAt.toISOString(),
            latestSentAt: webhook.latestSentAt?.toISOString() ?? null,
            latestStatus: webhook.latestStatus,
            name: webhook.name,
            on: webhook.on,
            url: webhook.url,
            secret: webhook.secret
        };
    }
    async packMany(src) {
        if (src.length === 0) {
            return [];
        }
        const webhooks = Array.of();
        webhooks.push(...src.filter((it)=>typeof it === 'object'));
        const ids = src.filter((it)=>typeof it === 'string');
        if (ids.length > 0) {
            webhooks.push(...await this.systemWebhooksRepository.findBy({
                id: In(ids)
            }));
        }
        return Promise.all(webhooks.map((x)=>this.pack(x, {
                webhooks: new Map(webhooks.map((x)=>[
                        x.id,
                        x
                    ]))
            }))).then((it)=>it.sort((a, b)=>a.id.localeCompare(b.id)));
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
], SystemWebhookEntityService.prototype, "pack", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Array
    ]),
    _ts_metadata("design:returntype", Promise)
], SystemWebhookEntityService.prototype, "packMany", null);
SystemWebhookEntityService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.systemWebhooksRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof SystemWebhooksRepository === "undefined" ? Object : SystemWebhooksRepository
    ])
], SystemWebhookEntityService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9jb3JlL2VudGl0aWVzL1N5c3RlbVdlYmhvb2tFbnRpdHlTZXJ2aWNlLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBJbiB9IGZyb20gJ3R5cGVvcm0nO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHR5cGUgeyBNaVN5c3RlbVdlYmhvb2ssIFN5c3RlbVdlYmhvb2tzUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHsgYmluZFRoaXMgfSBmcm9tICdAL2RlY29yYXRvcnMuanMnO1xuaW1wb3J0IHsgUGFja2VkIH0gZnJvbSAnQC9taXNjL2pzb24tc2NoZW1hLmpzJztcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGNsYXNzIFN5c3RlbVdlYmhvb2tFbnRpdHlTZXJ2aWNlIHtcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5zeXN0ZW1XZWJob29rc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBzeXN0ZW1XZWJob29rc1JlcG9zaXRvcnk6IFN5c3RlbVdlYmhvb2tzUmVwb3NpdG9yeSxcblx0KSB7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIHBhY2soXG5cdFx0c3JjOiBNaVN5c3RlbVdlYmhvb2tbJ2lkJ10gfCBNaVN5c3RlbVdlYmhvb2ssXG5cdFx0b3B0cz86IHtcblx0XHRcdHdlYmhvb2tzOiBNYXA8c3RyaW5nLCBNaVN5c3RlbVdlYmhvb2s+XG5cdFx0fSxcblx0KTogUHJvbWlzZTxQYWNrZWQ8J1N5c3RlbVdlYmhvb2snPj4ge1xuXHRcdGNvbnN0IHdlYmhvb2sgPSB0eXBlb2Ygc3JjID09PSAnb2JqZWN0J1xuXHRcdFx0PyBzcmNcblx0XHRcdDogb3B0cz8ud2ViaG9va3MuZ2V0KHNyYykgPz8gYXdhaXQgdGhpcy5zeXN0ZW1XZWJob29rc1JlcG9zaXRvcnkuZmluZE9uZUJ5T3JGYWlsKHsgaWQ6IHNyYyB9KTtcblxuXHRcdHJldHVybiB7XG5cdFx0XHRpZDogd2ViaG9vay5pZCxcblx0XHRcdGlzQWN0aXZlOiB3ZWJob29rLmlzQWN0aXZlLFxuXHRcdFx0dXBkYXRlZEF0OiB3ZWJob29rLnVwZGF0ZWRBdC50b0lTT1N0cmluZygpLFxuXHRcdFx0bGF0ZXN0U2VudEF0OiB3ZWJob29rLmxhdGVzdFNlbnRBdD8udG9JU09TdHJpbmcoKSA/PyBudWxsLFxuXHRcdFx0bGF0ZXN0U3RhdHVzOiB3ZWJob29rLmxhdGVzdFN0YXR1cyxcblx0XHRcdG5hbWU6IHdlYmhvb2submFtZSxcblx0XHRcdG9uOiB3ZWJob29rLm9uLFxuXHRcdFx0dXJsOiB3ZWJob29rLnVybCxcblx0XHRcdHNlY3JldDogd2ViaG9vay5zZWNyZXQsXG5cdFx0fTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgcGFja01hbnkoc3JjOiBNaVN5c3RlbVdlYmhvb2tbJ2lkJ11bXSB8IE1pU3lzdGVtV2ViaG9va1tdKTogUHJvbWlzZTxQYWNrZWQ8J1N5c3RlbVdlYmhvb2snPltdPiB7XG5cdFx0aWYgKHNyYy5sZW5ndGggPT09IDApIHtcblx0XHRcdHJldHVybiBbXTtcblx0XHR9XG5cblx0XHRjb25zdCB3ZWJob29rcyA9IEFycmF5Lm9mPE1pU3lzdGVtV2ViaG9vaz4oKTtcblx0XHR3ZWJob29rcy5wdXNoKFxuXHRcdFx0Li4uc3JjLmZpbHRlcigoaXQpOiBpdCBpcyBNaVN5c3RlbVdlYmhvb2sgPT4gdHlwZW9mIGl0ID09PSAnb2JqZWN0JyksXG5cdFx0KTtcblxuXHRcdGNvbnN0IGlkcyA9IHNyYy5maWx0ZXIoKGl0KTogaXQgaXMgTWlTeXN0ZW1XZWJob29rWydpZCddID0+IHR5cGVvZiBpdCA9PT0gJ3N0cmluZycpO1xuXHRcdGlmIChpZHMubGVuZ3RoID4gMCkge1xuXHRcdFx0d2ViaG9va3MucHVzaChcblx0XHRcdFx0Li4uYXdhaXQgdGhpcy5zeXN0ZW1XZWJob29rc1JlcG9zaXRvcnkuZmluZEJ5KHsgaWQ6IEluKGlkcykgfSksXG5cdFx0XHQpO1xuXHRcdH1cblxuXHRcdHJldHVybiBQcm9taXNlXG5cdFx0XHQuYWxsKFxuXHRcdFx0XHR3ZWJob29rcy5tYXAoeCA9PlxuXHRcdFx0XHRcdHRoaXMucGFjayh4LCB7XG5cdFx0XHRcdFx0XHR3ZWJob29rczogbmV3IE1hcCh3ZWJob29rcy5tYXAoeCA9PiBbeC5pZCwgeF0pKSxcblx0XHRcdFx0XHR9KSxcblx0XHRcdFx0KSxcblx0XHRcdClcblx0XHRcdC50aGVuKGl0ID0+IGl0LnNvcnQoKGEsIGIpID0+IGEuaWQubG9jYWxlQ29tcGFyZShiLmlkKSkpO1xuXHR9XG59XG5cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwiSW4iLCJESSIsImJpbmRUaGlzIiwiU3lzdGVtV2ViaG9va0VudGl0eVNlcnZpY2UiLCJzeXN0ZW1XZWJob29rc1JlcG9zaXRvcnkiLCJwYWNrIiwic3JjIiwib3B0cyIsIndlYmhvb2siLCJ3ZWJob29rcyIsImdldCIsImZpbmRPbmVCeU9yRmFpbCIsImlkIiwiaXNBY3RpdmUiLCJ1cGRhdGVkQXQiLCJ0b0lTT1N0cmluZyIsImxhdGVzdFNlbnRBdCIsImxhdGVzdFN0YXR1cyIsIm5hbWUiLCJvbiIsInVybCIsInNlY3JldCIsInBhY2tNYW55IiwibGVuZ3RoIiwiQXJyYXkiLCJvZiIsInB1c2giLCJmaWx0ZXIiLCJpdCIsImlkcyIsImZpbmRCeSIsIlByb21pc2UiLCJhbGwiLCJtYXAiLCJ4IiwiTWFwIiwidGhlbiIsInNvcnQiLCJhIiwiYiIsImxvY2FsZUNvbXBhcmUiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsTUFBTSxFQUFFQyxVQUFVLFFBQVEsaUJBQWlCO0FBQ3BELFNBQVNDLEVBQUUsUUFBUSxVQUFVO0FBQzdCLFNBQVNDLEVBQUUsUUFBUSxzQkFBa0I7QUFFckMsU0FBU0MsUUFBUSxRQUFRLHNCQUFrQjtBQUkzQyxPQUFPLE1BQU1DOztJQUNaLFlBQ0MsQUFDUUMsd0JBQWtELENBQ3pEO2FBRE9BLDJCQUFBQTtJQUVUO0lBRUEsTUFDYUMsS0FDWkMsR0FBNEMsRUFDNUNDLElBRUMsRUFDa0M7UUFDbkMsTUFBTUMsVUFBVSxPQUFPRixRQUFRLFdBQzVCQSxNQUNBQyxNQUFNRSxTQUFTQyxJQUFJSixRQUFRLE1BQU0sSUFBSSxDQUFDRix3QkFBd0IsQ0FBQ08sZUFBZSxDQUFDO1lBQUVDLElBQUlOO1FBQUk7UUFFNUYsT0FBTztZQUNOTSxJQUFJSixRQUFRSSxFQUFFO1lBQ2RDLFVBQVVMLFFBQVFLLFFBQVE7WUFDMUJDLFdBQVdOLFFBQVFNLFNBQVMsQ0FBQ0MsV0FBVztZQUN4Q0MsY0FBY1IsUUFBUVEsWUFBWSxFQUFFRCxpQkFBaUI7WUFDckRFLGNBQWNULFFBQVFTLFlBQVk7WUFDbENDLE1BQU1WLFFBQVFVLElBQUk7WUFDbEJDLElBQUlYLFFBQVFXLEVBQUU7WUFDZEMsS0FBS1osUUFBUVksR0FBRztZQUNoQkMsUUFBUWIsUUFBUWEsTUFBTTtRQUN2QjtJQUNEO0lBRUEsTUFDYUMsU0FBU2hCLEdBQWdELEVBQXNDO1FBQzNHLElBQUlBLElBQUlpQixNQUFNLEtBQUssR0FBRztZQUNyQixPQUFPLEVBQUU7UUFDVjtRQUVBLE1BQU1kLFdBQVdlLE1BQU1DLEVBQUU7UUFDekJoQixTQUFTaUIsSUFBSSxJQUNUcEIsSUFBSXFCLE1BQU0sQ0FBQyxDQUFDQyxLQUE4QixPQUFPQSxPQUFPO1FBRzVELE1BQU1DLE1BQU12QixJQUFJcUIsTUFBTSxDQUFDLENBQUNDLEtBQW9DLE9BQU9BLE9BQU87UUFDMUUsSUFBSUMsSUFBSU4sTUFBTSxHQUFHLEdBQUc7WUFDbkJkLFNBQVNpQixJQUFJLElBQ1QsTUFBTSxJQUFJLENBQUN0Qix3QkFBd0IsQ0FBQzBCLE1BQU0sQ0FBQztnQkFBRWxCLElBQUlaLEdBQUc2QjtZQUFLO1FBRTlEO1FBRUEsT0FBT0UsUUFDTEMsR0FBRyxDQUNIdkIsU0FBU3dCLEdBQUcsQ0FBQ0MsQ0FBQUEsSUFDWixJQUFJLENBQUM3QixJQUFJLENBQUM2QixHQUFHO2dCQUNaekIsVUFBVSxJQUFJMEIsSUFBSTFCLFNBQVN3QixHQUFHLENBQUNDLENBQUFBLElBQUs7d0JBQUNBLEVBQUV0QixFQUFFO3dCQUFFc0I7cUJBQUU7WUFDOUMsS0FHREUsSUFBSSxDQUFDUixDQUFBQSxLQUFNQSxHQUFHUyxJQUFJLENBQUMsQ0FBQ0MsR0FBR0MsSUFBTUQsRUFBRTFCLEVBQUUsQ0FBQzRCLGFBQWEsQ0FBQ0QsRUFBRTNCLEVBQUU7SUFDdkQ7QUFDRDs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7MkJBekRhUiJ9