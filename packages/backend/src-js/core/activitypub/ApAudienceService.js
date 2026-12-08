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
import { concat, unique } from "../../misc/prelude/array.js";
import { bindThis } from "../../decorators.js";
import { getApIds } from "./type.js";
import { ApPersonService } from "./models/ApPersonService.js";
export class ApAudienceService {
    apPersonService;
    constructor(apPersonService){
        this.apPersonService = apPersonService;
    }
    async parseAudience(actor, to, cc, resolver) {
        const toGroups = this.groupingAudience(getApIds(to), actor);
        const ccGroups = this.groupingAudience(getApIds(cc), actor);
        const others = unique(concat([
            toGroups.other,
            ccGroups.other
        ]));
        const limit = promiseLimit(2);
        const mentionedUsers = (await Promise.all(others.map((id)=>limit(()=>this.apPersonService.resolvePerson(id, resolver).catch(()=>null))))).filter((x)=>x != null);
        if (toGroups.public.length > 0) {
            return {
                visibility: 'public',
                mentionedUsers,
                visibleUsers: []
            };
        }
        if (ccGroups.public.length > 0) {
            return {
                visibility: 'home',
                mentionedUsers,
                visibleUsers: []
            };
        }
        if (toGroups.followers.length > 0 || ccGroups.followers.length > 0) {
            return {
                visibility: 'followers',
                mentionedUsers,
                visibleUsers: []
            };
        }
        return {
            visibility: 'specified',
            mentionedUsers,
            visibleUsers: mentionedUsers
        };
    }
    groupingAudience(ids, actor) {
        const groups = {
            public: [],
            followers: [],
            other: []
        };
        for (const id of ids){
            if (this.isPublic(id)) {
                groups.public.push(id);
            } else if (this.isFollowers(id, actor)) {
                groups.followers.push(id);
            } else {
                groups.other.push(id);
            }
        }
        groups.other = unique(groups.other);
        return groups;
    }
    isPublic(id) {
        return [
            'https://www.w3.org/ns/activitystreams#Public',
            'as:Public',
            'Public'
        ].includes(id);
    }
    isFollowers(id, actor) {
        return id === (actor.followersUri ?? `${actor.uri}/followers`);
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiRemoteUser === "undefined" ? Object : MiRemoteUser,
        typeof ApObject === "undefined" ? Object : ApObject,
        typeof ApObject === "undefined" ? Object : ApObject,
        typeof Resolver === "undefined" ? Object : Resolver
    ]),
    _ts_metadata("design:returntype", Promise)
], ApAudienceService.prototype, "parseAudience", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Array,
        typeof MiRemoteUser === "undefined" ? Object : MiRemoteUser
    ]),
    _ts_metadata("design:returntype", typeof GroupedAudience === "undefined" ? Object : GroupedAudience)
], ApAudienceService.prototype, "groupingAudience", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String
    ]),
    _ts_metadata("design:returntype", Boolean)
], ApAudienceService.prototype, "isPublic", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String,
        typeof MiRemoteUser === "undefined" ? Object : MiRemoteUser
    ]),
    _ts_metadata("design:returntype", Boolean)
], ApAudienceService.prototype, "isFollowers", null);
ApAudienceService = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof ApPersonService === "undefined" ? Object : ApPersonService
    ])
], ApAudienceService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9jb3JlL2FjdGl2aXR5cHViL0FwQXVkaWVuY2VTZXJ2aWNlLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHByb21pc2VMaW1pdCBmcm9tICdwcm9taXNlLWxpbWl0JztcbmltcG9ydCB0eXBlIHsgTWlSZW1vdGVVc2VyLCBNaVVzZXIgfSBmcm9tICdAL21vZGVscy9Vc2VyLmpzJztcbmltcG9ydCB7IGNvbmNhdCwgdW5pcXVlIH0gZnJvbSAnQC9taXNjL3ByZWx1ZGUvYXJyYXkuanMnO1xuaW1wb3J0IHsgYmluZFRoaXMgfSBmcm9tICdAL2RlY29yYXRvcnMuanMnO1xuaW1wb3J0IHsgZ2V0QXBJZHMgfSBmcm9tICcuL3R5cGUuanMnO1xuaW1wb3J0IHsgQXBQZXJzb25TZXJ2aWNlIH0gZnJvbSAnLi9tb2RlbHMvQXBQZXJzb25TZXJ2aWNlLmpzJztcbmltcG9ydCB0eXBlIHsgQXBPYmplY3QgfSBmcm9tICcuL3R5cGUuanMnO1xuaW1wb3J0IHR5cGUgeyBSZXNvbHZlciB9IGZyb20gJy4vQXBSZXNvbHZlclNlcnZpY2UuanMnO1xuXG50eXBlIFZpc2liaWxpdHkgPSAncHVibGljJyB8ICdob21lJyB8ICdmb2xsb3dlcnMnIHwgJ3NwZWNpZmllZCc7XG5cbnR5cGUgQXVkaWVuY2VJbmZvID0ge1xuXHR2aXNpYmlsaXR5OiBWaXNpYmlsaXR5LFxuXHRtZW50aW9uZWRVc2VyczogTWlVc2VyW10sXG5cdHZpc2libGVVc2VyczogTWlVc2VyW10sXG59O1xuXG50eXBlIEdyb3VwZWRBdWRpZW5jZSA9IFJlY29yZDwncHVibGljJyB8ICdmb2xsb3dlcnMnIHwgJ290aGVyJywgc3RyaW5nW10+O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgY2xhc3MgQXBBdWRpZW5jZVNlcnZpY2Uge1xuXHRjb25zdHJ1Y3Rvcihcblx0XHRwcml2YXRlIGFwUGVyc29uU2VydmljZTogQXBQZXJzb25TZXJ2aWNlLFxuXHQpIHtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgcGFyc2VBdWRpZW5jZShhY3RvcjogTWlSZW1vdGVVc2VyLCB0bz86IEFwT2JqZWN0LCBjYz86IEFwT2JqZWN0LCByZXNvbHZlcj86IFJlc29sdmVyKTogUHJvbWlzZTxBdWRpZW5jZUluZm8+IHtcblx0XHRjb25zdCB0b0dyb3VwcyA9IHRoaXMuZ3JvdXBpbmdBdWRpZW5jZShnZXRBcElkcyh0byksIGFjdG9yKTtcblx0XHRjb25zdCBjY0dyb3VwcyA9IHRoaXMuZ3JvdXBpbmdBdWRpZW5jZShnZXRBcElkcyhjYyksIGFjdG9yKTtcblxuXHRcdGNvbnN0IG90aGVycyA9IHVuaXF1ZShjb25jYXQoW3RvR3JvdXBzLm90aGVyLCBjY0dyb3Vwcy5vdGhlcl0pKTtcblxuXHRcdGNvbnN0IGxpbWl0ID0gcHJvbWlzZUxpbWl0PE1pVXNlciB8IG51bGw+KDIpO1xuXHRcdGNvbnN0IG1lbnRpb25lZFVzZXJzID0gKGF3YWl0IFByb21pc2UuYWxsKFxuXHRcdFx0b3RoZXJzLm1hcChpZCA9PiBsaW1pdCgoKSA9PiB0aGlzLmFwUGVyc29uU2VydmljZS5yZXNvbHZlUGVyc29uKGlkLCByZXNvbHZlcikuY2F0Y2goKCkgPT4gbnVsbCkpKSxcblx0XHQpKS5maWx0ZXIoeCA9PiB4ICE9IG51bGwpO1xuXG5cdFx0aWYgKHRvR3JvdXBzLnB1YmxpYy5sZW5ndGggPiAwKSB7XG5cdFx0XHRyZXR1cm4ge1xuXHRcdFx0XHR2aXNpYmlsaXR5OiAncHVibGljJyxcblx0XHRcdFx0bWVudGlvbmVkVXNlcnMsXG5cdFx0XHRcdHZpc2libGVVc2VyczogW10sXG5cdFx0XHR9O1xuXHRcdH1cblxuXHRcdGlmIChjY0dyb3Vwcy5wdWJsaWMubGVuZ3RoID4gMCkge1xuXHRcdFx0cmV0dXJuIHtcblx0XHRcdFx0dmlzaWJpbGl0eTogJ2hvbWUnLFxuXHRcdFx0XHRtZW50aW9uZWRVc2Vycyxcblx0XHRcdFx0dmlzaWJsZVVzZXJzOiBbXSxcblx0XHRcdH07XG5cdFx0fVxuXG5cdFx0aWYgKHRvR3JvdXBzLmZvbGxvd2Vycy5sZW5ndGggPiAwIHx8IGNjR3JvdXBzLmZvbGxvd2Vycy5sZW5ndGggPiAwKSB7XG5cdFx0XHRyZXR1cm4ge1xuXHRcdFx0XHR2aXNpYmlsaXR5OiAnZm9sbG93ZXJzJyxcblx0XHRcdFx0bWVudGlvbmVkVXNlcnMsXG5cdFx0XHRcdHZpc2libGVVc2VyczogW10sXG5cdFx0XHR9O1xuXHRcdH1cblxuXHRcdHJldHVybiB7XG5cdFx0XHR2aXNpYmlsaXR5OiAnc3BlY2lmaWVkJyxcblx0XHRcdG1lbnRpb25lZFVzZXJzLFxuXHRcdFx0dmlzaWJsZVVzZXJzOiBtZW50aW9uZWRVc2Vycyxcblx0XHR9O1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHByaXZhdGUgZ3JvdXBpbmdBdWRpZW5jZShpZHM6IHN0cmluZ1tdLCBhY3RvcjogTWlSZW1vdGVVc2VyKTogR3JvdXBlZEF1ZGllbmNlIHtcblx0XHRjb25zdCBncm91cHM6IEdyb3VwZWRBdWRpZW5jZSA9IHtcblx0XHRcdHB1YmxpYzogW10sXG5cdFx0XHRmb2xsb3dlcnM6IFtdLFxuXHRcdFx0b3RoZXI6IFtdLFxuXHRcdH07XG5cblx0XHRmb3IgKGNvbnN0IGlkIG9mIGlkcykge1xuXHRcdFx0aWYgKHRoaXMuaXNQdWJsaWMoaWQpKSB7XG5cdFx0XHRcdGdyb3Vwcy5wdWJsaWMucHVzaChpZCk7XG5cdFx0XHR9IGVsc2UgaWYgKHRoaXMuaXNGb2xsb3dlcnMoaWQsIGFjdG9yKSkge1xuXHRcdFx0XHRncm91cHMuZm9sbG93ZXJzLnB1c2goaWQpO1xuXHRcdFx0fSBlbHNlIHtcblx0XHRcdFx0Z3JvdXBzLm90aGVyLnB1c2goaWQpO1xuXHRcdFx0fVxuXHRcdH1cblxuXHRcdGdyb3Vwcy5vdGhlciA9IHVuaXF1ZShncm91cHMub3RoZXIpO1xuXG5cdFx0cmV0dXJuIGdyb3Vwcztcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwcml2YXRlIGlzUHVibGljKGlkOiBzdHJpbmcpOiBib29sZWFuIHtcblx0XHRyZXR1cm4gW1xuXHRcdFx0J2h0dHBzOi8vd3d3LnczLm9yZy9ucy9hY3Rpdml0eXN0cmVhbXMjUHVibGljJyxcblx0XHRcdCdhczpQdWJsaWMnLFxuXHRcdFx0J1B1YmxpYycsXG5cdFx0XS5pbmNsdWRlcyhpZCk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHJpdmF0ZSBpc0ZvbGxvd2VycyhpZDogc3RyaW5nLCBhY3RvcjogTWlSZW1vdGVVc2VyKTogYm9vbGVhbiB7XG5cdFx0cmV0dXJuIGlkID09PSAoYWN0b3IuZm9sbG93ZXJzVXJpID8/IGAke2FjdG9yLnVyaX0vZm9sbG93ZXJzYCk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3RhYmxlIiwicHJvbWlzZUxpbWl0IiwiY29uY2F0IiwidW5pcXVlIiwiYmluZFRoaXMiLCJnZXRBcElkcyIsIkFwUGVyc29uU2VydmljZSIsIkFwQXVkaWVuY2VTZXJ2aWNlIiwiYXBQZXJzb25TZXJ2aWNlIiwicGFyc2VBdWRpZW5jZSIsImFjdG9yIiwidG8iLCJjYyIsInJlc29sdmVyIiwidG9Hcm91cHMiLCJncm91cGluZ0F1ZGllbmNlIiwiY2NHcm91cHMiLCJvdGhlcnMiLCJvdGhlciIsImxpbWl0IiwibWVudGlvbmVkVXNlcnMiLCJQcm9taXNlIiwiYWxsIiwibWFwIiwiaWQiLCJyZXNvbHZlUGVyc29uIiwiY2F0Y2giLCJmaWx0ZXIiLCJ4IiwicHVibGljIiwibGVuZ3RoIiwidmlzaWJpbGl0eSIsInZpc2libGVVc2VycyIsImZvbGxvd2VycyIsImlkcyIsImdyb3VwcyIsImlzUHVibGljIiwicHVzaCIsImlzRm9sbG93ZXJzIiwiaW5jbHVkZXMiLCJmb2xsb3dlcnNVcmkiLCJ1cmkiXSwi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