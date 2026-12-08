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
import promiseLimit from "promise-limit";
import { toArray, unique } from "../../../misc/prelude/array.js";
import { bindThis } from "../../../decorators.js";
import { isMention } from "../type.js";
import { Resolver } from "../ApResolverService.js";
import { ApPersonService } from "./ApPersonService.js";
export class ApMentionService {
    apPersonService;
    constructor(apPersonService){
        this.apPersonService = apPersonService;
    }
    async extractApMentions(tags, resolver) {
        const hrefs = unique(this.extractApMentionObjects(tags).map((x)=>x.href));
        const limit = promiseLimit(2);
        const mentionedUsers = (await Promise.all(hrefs.map((x)=>limit(()=>this.apPersonService.resolvePerson(x, resolver).catch(()=>null))))).filter((x)=>x != null);
        return mentionedUsers;
    }
    extractApMentionObjects(tags) {
        if (tags == null) return [];
        return toArray(tags).filter(isMention);
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        typeof Resolver === "undefined" ? Object : Resolver
    ]),
    _ts_metadata("design:returntype", Promise)
], ApMentionService.prototype, "extractApMentions", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", Array)
], ApMentionService.prototype, "extractApMentionObjects", null);
ApMentionService = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof ApPersonService === "undefined" ? Object : ApPersonService
    ])
], ApMentionService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9jb3JlL2FjdGl2aXR5cHViL21vZGVscy9BcE1lbnRpb25TZXJ2aWNlLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHByb21pc2VMaW1pdCBmcm9tICdwcm9taXNlLWxpbWl0JztcbmltcG9ydCB0eXBlIHsgTWlVc2VyIH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgeyB0b0FycmF5LCB1bmlxdWUgfSBmcm9tICdAL21pc2MvcHJlbHVkZS9hcnJheS5qcyc7XG5pbXBvcnQgeyBiaW5kVGhpcyB9IGZyb20gJ0AvZGVjb3JhdG9ycy5qcyc7XG5pbXBvcnQgeyBpc01lbnRpb24gfSBmcm9tICcuLi90eXBlLmpzJztcbmltcG9ydCB7IFJlc29sdmVyIH0gZnJvbSAnLi4vQXBSZXNvbHZlclNlcnZpY2UuanMnO1xuaW1wb3J0IHsgQXBQZXJzb25TZXJ2aWNlIH0gZnJvbSAnLi9BcFBlcnNvblNlcnZpY2UuanMnO1xuaW1wb3J0IHR5cGUgeyBJT2JqZWN0LCBJQXBNZW50aW9uIH0gZnJvbSAnLi4vdHlwZS5qcyc7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBjbGFzcyBBcE1lbnRpb25TZXJ2aWNlIHtcblx0Y29uc3RydWN0b3IoXG5cdFx0cHJpdmF0ZSBhcFBlcnNvblNlcnZpY2U6IEFwUGVyc29uU2VydmljZSxcblx0KSB7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIGV4dHJhY3RBcE1lbnRpb25zKHRhZ3M6IElPYmplY3QgfCBJT2JqZWN0W10gfCBudWxsIHwgdW5kZWZpbmVkLCByZXNvbHZlcjogUmVzb2x2ZXIpOiBQcm9taXNlPE1pVXNlcltdPiB7XG5cdFx0Y29uc3QgaHJlZnMgPSB1bmlxdWUodGhpcy5leHRyYWN0QXBNZW50aW9uT2JqZWN0cyh0YWdzKS5tYXAoeCA9PiB4LmhyZWYpKTtcblxuXHRcdGNvbnN0IGxpbWl0ID0gcHJvbWlzZUxpbWl0PE1pVXNlciB8IG51bGw+KDIpO1xuXHRcdGNvbnN0IG1lbnRpb25lZFVzZXJzID0gKGF3YWl0IFByb21pc2UuYWxsKFxuXHRcdFx0aHJlZnMubWFwKHggPT4gbGltaXQoKCkgPT4gdGhpcy5hcFBlcnNvblNlcnZpY2UucmVzb2x2ZVBlcnNvbih4LCByZXNvbHZlcikuY2F0Y2goKCkgPT4gbnVsbCkpKSxcblx0XHQpKS5maWx0ZXIoeCA9PiB4ICE9IG51bGwpO1xuXG5cdFx0cmV0dXJuIG1lbnRpb25lZFVzZXJzO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBleHRyYWN0QXBNZW50aW9uT2JqZWN0cyh0YWdzOiBJT2JqZWN0IHwgSU9iamVjdFtdIHwgbnVsbCB8IHVuZGVmaW5lZCk6IElBcE1lbnRpb25bXSB7XG5cdFx0aWYgKHRhZ3MgPT0gbnVsbCkgcmV0dXJuIFtdO1xuXHRcdHJldHVybiB0b0FycmF5KHRhZ3MpLmZpbHRlcihpc01lbnRpb24pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0YWJsZSIsInByb21pc2VMaW1pdCIsInRvQXJyYXkiLCJ1bmlxdWUiLCJiaW5kVGhpcyIsImlzTWVudGlvbiIsIlJlc29sdmVyIiwiQXBQZXJzb25TZXJ2aWNlIiwiQXBNZW50aW9uU2VydmljZSIsImFwUGVyc29uU2VydmljZSIsImV4dHJhY3RBcE1lbnRpb25zIiwidGFncyIsInJlc29sdmVyIiwiaHJlZnMiLCJleHRyYWN0QXBNZW50aW9uT2JqZWN0cyIsIm1hcCIsIngiLCJocmVmIiwibGltaXQiLCJtZW50aW9uZWRVc2VycyIsIlByb21pc2UiLCJhbGwiLCJyZXNvbHZlUGVyc29uIiwiY2F0Y2giLCJmaWx0ZXIiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLFVBQVUsUUFBUSxpQkFBaUI7QUFDNUMsT0FBT0Msa0JBQWtCLGdCQUFnQjtBQUV6QyxTQUFTQyxPQUFPLEVBQUVDLE1BQU0sUUFBUSxpQ0FBMEI7QUFDMUQsU0FBU0MsUUFBUSxRQUFRLHlCQUFrQjtBQUMzQyxTQUFTQyxTQUFTLFFBQVEsYUFBYTtBQUN2QyxTQUFTQyxRQUFRLFFBQVEsMEJBQTBCO0FBQ25ELFNBQVNDLGVBQWUsUUFBUSx1QkFBdUI7QUFJdkQsT0FBTyxNQUFNQzs7SUFDWixZQUNDLEFBQVFDLGVBQWdDLENBQ3ZDO2FBRE9BLGtCQUFBQTtJQUVUO0lBRUEsTUFDYUMsa0JBQWtCQyxJQUE0QyxFQUFFQyxRQUFrQixFQUFxQjtRQUNuSCxNQUFNQyxRQUFRVixPQUFPLElBQUksQ0FBQ1csdUJBQXVCLENBQUNILE1BQU1JLEdBQUcsQ0FBQ0MsQ0FBQUEsSUFBS0EsRUFBRUMsSUFBSTtRQUV2RSxNQUFNQyxRQUFRakIsYUFBNEI7UUFDMUMsTUFBTWtCLGlCQUFpQixBQUFDLENBQUEsTUFBTUMsUUFBUUMsR0FBRyxDQUN4Q1IsTUFBTUUsR0FBRyxDQUFDQyxDQUFBQSxJQUFLRSxNQUFNLElBQU0sSUFBSSxDQUFDVCxlQUFlLENBQUNhLGFBQWEsQ0FBQ04sR0FBR0osVUFBVVcsS0FBSyxDQUFDLElBQU0sUUFDeEYsRUFBR0MsTUFBTSxDQUFDUixDQUFBQSxJQUFLQSxLQUFLO1FBRXBCLE9BQU9HO0lBQ1I7SUFHT0wsd0JBQXdCSCxJQUE0QyxFQUFnQjtRQUMxRixJQUFJQSxRQUFRLE1BQU0sT0FBTyxFQUFFO1FBQzNCLE9BQU9ULFFBQVFTLE1BQU1hLE1BQU0sQ0FBQ25CO0lBQzdCO0FBQ0QifQ==