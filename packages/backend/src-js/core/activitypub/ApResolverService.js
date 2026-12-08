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
 */ import { Inject, Injectable, Scope } from "@nestjs/common";
import { IsNull, Not } from "typeorm";
import { HttpRequestService } from "../HttpRequestService.js";
import { DI } from "../../di-symbols.js";
import { UtilityService } from "../UtilityService.js";
import { bindThis } from "../../decorators.js";
import { LoggerService } from "../LoggerService.js";
import { SystemAccountService } from "../SystemAccountService.js";
import { IdentifiableError } from "../../misc/identifiable-error.js";
import { isCollectionOrOrderedCollection } from "./type.js";
import { ApDbResolverService } from "./ApDbResolverService.js";
import { ApRendererService } from "./ApRendererService.js";
import { ApRequestService } from "./ApRequestService.js";
import { FetchAllowSoftFailMask } from "./misc/check-against-url.js";
import { ModuleRef } from "@nestjs/core";
export class Resolver {
    config;
    meta;
    usersRepository;
    notesRepository;
    pollsRepository;
    noteReactionsRepository;
    followRequestsRepository;
    utilityService;
    systemAccountService;
    apRequestService;
    httpRequestService;
    apRendererService;
    apDbResolverService;
    loggerService;
    history;
    user;
    logger;
    recursionLimit = 256;
    constructor(config, meta, usersRepository, notesRepository, pollsRepository, noteReactionsRepository, followRequestsRepository, utilityService, systemAccountService, apRequestService, httpRequestService, apRendererService, apDbResolverService, loggerService){
        this.config = config;
        this.meta = meta;
        this.usersRepository = usersRepository;
        this.notesRepository = notesRepository;
        this.pollsRepository = pollsRepository;
        this.noteReactionsRepository = noteReactionsRepository;
        this.followRequestsRepository = followRequestsRepository;
        this.utilityService = utilityService;
        this.systemAccountService = systemAccountService;
        this.apRequestService = apRequestService;
        this.httpRequestService = httpRequestService;
        this.apRendererService = apRendererService;
        this.apDbResolverService = apDbResolverService;
        this.loggerService = loggerService;
        this.history = new Set();
        this.logger = this.loggerService.getLogger('ap-resolve');
    }
    getHistory() {
        return Array.from(this.history);
    }
    getRecursionLimit() {
        return this.recursionLimit;
    }
    async resolveCollection(value) {
        const collection = typeof value === 'string' ? await this.resolve(value) : value;
        if (isCollectionOrOrderedCollection(collection)) {
            return collection;
        } else {
            throw new IdentifiableError('f100eccf-f347-43fb-9b45-96a0831fb635', `unrecognized collection type: ${collection.type}`);
        }
    }
    async resolve(value, allowSoftfail = FetchAllowSoftFailMask.Strict) {
        if (typeof value !== 'string') {
            return value;
        }
        if (value.includes('#')) {
            // URLs with fragment parts cannot be resolved correctly because
            // the fragment part does not get transmitted over HTTP(S).
            // Avoid strange behaviour by not trying to resolve these at all.
            throw new IdentifiableError('b94fd5b1-0e3b-4678-9df2-dad4cd515ab2', `cannot resolve URL with fragment: ${value}`);
        }
        if (this.history.has(value)) {
            throw new IdentifiableError('0dc86cf6-7cd6-4e56-b1e6-5903d62d7ea5', 'cannot resolve already resolved one');
        }
        if (this.history.size > this.recursionLimit) {
            throw new IdentifiableError('d592da9f-822f-4d91-83d7-4ceefabcf3d2', `hit recursion limit: ${this.utilityService.extractDbHost(value)}`);
        }
        this.history.add(value);
        const host = this.utilityService.extractDbHost(value);
        if (this.utilityService.isSelfHost(host)) {
            return await this.resolveLocal(value);
        }
        if (!this.utilityService.isFederationAllowedHost(host)) {
            throw new IdentifiableError('09d79f9e-64f1-4316-9cfa-e75c4d091574', 'Instance is blocked');
        }
        if (this.meta.signToActivityPubGet && !this.user) {
            this.user = await this.systemAccountService.fetch('actor');
        }
        const object = this.user ? await this.apRequestService.signedGet(value, this.user, allowSoftfail) : await this.httpRequestService.getActivityJson(value, undefined, allowSoftfail);
        if (Array.isArray(object['@context']) ? !object['@context'].includes('https://www.w3.org/ns/activitystreams') : object['@context'] !== 'https://www.w3.org/ns/activitystreams') {
            throw new IdentifiableError('72180409-793c-4973-868e-5a118eb5519b', 'invalid response');
        }
        return object;
    }
    resolveLocal(url) {
        const parsed = this.apDbResolverService.parseUri(url);
        if (!parsed.local) throw new IdentifiableError('02b40cd0-fa92-4b0c-acc9-fb2ada952ab8', 'resolveLocal: not local');
        switch(parsed.type){
            case 'notes':
                return this.notesRepository.findOneByOrFail({
                    id: parsed.id
                }).then(async (note)=>{
                    if (parsed.rest === 'activity') {
                        // this refers to the create activity and not the note itself
                        return this.apRendererService.addContext(this.apRendererService.renderCreate(await this.apRendererService.renderNote(note), note));
                    } else {
                        return this.apRendererService.renderNote(note);
                    }
                });
            case 'users':
                return this.usersRepository.findOneByOrFail({
                    id: parsed.id
                }).then((user)=>this.apRendererService.renderPerson(user));
            case 'questions':
                // Polls are indexed by the note they are attached to.
                return Promise.all([
                    this.notesRepository.findOneByOrFail({
                        id: parsed.id
                    }),
                    this.pollsRepository.findOneByOrFail({
                        noteId: parsed.id
                    })
                ]).then(([note, poll])=>this.apRendererService.renderQuestion({
                        id: note.userId
                    }, note, poll));
            case 'likes':
                return this.noteReactionsRepository.findOneByOrFail({
                    id: parsed.id
                }).then(async (reaction)=>this.apRendererService.addContext(await this.apRendererService.renderLike(reaction, {
                        uri: null
                    })));
            case 'follows':
                return this.followRequestsRepository.findOneBy({
                    id: parsed.id
                }).then(async (followRequest)=>{
                    if (followRequest == null) throw new IdentifiableError('a9d946e5-d276-47f8-95fb-f04230289bb0', 'resolveLocal: invalid follow request ID');
                    const [follower, followee] = await Promise.all([
                        this.usersRepository.findOneBy({
                            id: followRequest.followerId,
                            host: IsNull()
                        }),
                        this.usersRepository.findOneBy({
                            id: followRequest.followeeId,
                            host: Not(IsNull())
                        })
                    ]);
                    if (follower == null || followee == null) {
                        throw new IdentifiableError('06ae3170-1796-4d93-a697-2611ea6d83b6', 'resolveLocal: follower or followee does not exist');
                    }
                    return this.apRendererService.addContext(this.apRendererService.renderFollow(follower, followee, url));
                });
            default:
                throw new IdentifiableError('7a5d2fc0-94bc-4db6-b8b8-1bf24a2e23d0', `resolveLocal: type ${parsed.type} unhandled`);
        }
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", Array)
], Resolver.prototype, "getHistory", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", Number)
], Resolver.prototype, "getRecursionLimit", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], Resolver.prototype, "resolveCollection", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        typeof FetchAllowSoftFailMask === "undefined" ? Object : FetchAllowSoftFailMask
    ]),
    _ts_metadata("design:returntype", Promise)
], Resolver.prototype, "resolve", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String
    ]),
    _ts_metadata("design:returntype", typeof Promise === "undefined" ? Object : Promise)
], Resolver.prototype, "resolveLocal", null);
Resolver = _ts_decorate([
    Injectable({
        scope: Scope.TRANSIENT
    }),
    _ts_param(0, Inject(DI.config)),
    _ts_param(1, Inject(DI.meta)),
    _ts_param(2, Inject(DI.usersRepository)),
    _ts_param(3, Inject(DI.notesRepository)),
    _ts_param(4, Inject(DI.pollsRepository)),
    _ts_param(5, Inject(DI.noteReactionsRepository)),
    _ts_param(6, Inject(DI.followRequestsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Config === "undefined" ? Object : Config,
        typeof MiMeta === "undefined" ? Object : MiMeta,
        typeof UsersRepository === "undefined" ? Object : UsersRepository,
        typeof NotesRepository === "undefined" ? Object : NotesRepository,
        typeof PollsRepository === "undefined" ? Object : PollsRepository,
        typeof NoteReactionsRepository === "undefined" ? Object : NoteReactionsRepository,
        typeof FollowRequestsRepository === "undefined" ? Object : FollowRequestsRepository,
        typeof UtilityService === "undefined" ? Object : UtilityService,
        typeof SystemAccountService === "undefined" ? Object : SystemAccountService,
        typeof ApRequestService === "undefined" ? Object : ApRequestService,
        typeof HttpRequestService === "undefined" ? Object : HttpRequestService,
        typeof ApRendererService === "undefined" ? Object : ApRendererService,
        typeof ApDbResolverService === "undefined" ? Object : ApDbResolverService,
        typeof LoggerService === "undefined" ? Object : LoggerService
    ])
], Resolver);
export class ApResolverService {
    moduleRef;
    constructor(moduleRef){
        this.moduleRef = moduleRef;
    }
    async createResolver() {
        return await this.moduleRef.create(Resolver);
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", Promise)
], ApResolverService.prototype, "createResolver", null);
ApResolverService = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof ModuleRef === "undefined" ? Object : ModuleRef
    ])
], ApResolverService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9jb3JlL2FjdGl2aXR5cHViL0FwUmVzb2x2ZXJTZXJ2aWNlLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUsIFNjb3BlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgSXNOdWxsLCBOb3QgfSBmcm9tICd0eXBlb3JtJztcbmltcG9ydCB0eXBlIHsgTWlMb2NhbFVzZXIsIE1pUmVtb3RlVXNlciB9IGZyb20gJ0AvbW9kZWxzL1VzZXIuanMnO1xuaW1wb3J0IHR5cGUge1xuXHRGb2xsb3dSZXF1ZXN0c1JlcG9zaXRvcnksXG5cdE1pTWV0YSxcblx0Tm90ZVJlYWN0aW9uc1JlcG9zaXRvcnksXG5cdE5vdGVzUmVwb3NpdG9yeSxcblx0UG9sbHNSZXBvc2l0b3J5LFxuXHRVc2Vyc1JlcG9zaXRvcnlcbn0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgdHlwZSB7IENvbmZpZyB9IGZyb20gJ0AvY29uZmlnLmpzJztcbmltcG9ydCB7IEh0dHBSZXF1ZXN0U2VydmljZSB9IGZyb20gJ0AvY29yZS9IdHRwUmVxdWVzdFNlcnZpY2UuanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHsgVXRpbGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvVXRpbGl0eVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgYmluZFRoaXMgfSBmcm9tICdAL2RlY29yYXRvcnMuanMnO1xuaW1wb3J0IHsgTG9nZ2VyU2VydmljZSB9IGZyb20gJ0AvY29yZS9Mb2dnZXJTZXJ2aWNlLmpzJztcbmltcG9ydCB0eXBlIExvZ2dlciBmcm9tICdAL2xvZ2dlci5qcyc7XG5pbXBvcnQgeyBTeXN0ZW1BY2NvdW50U2VydmljZSB9IGZyb20gJ0AvY29yZS9TeXN0ZW1BY2NvdW50U2VydmljZS5qcyc7XG5pbXBvcnQgeyBJZGVudGlmaWFibGVFcnJvciB9IGZyb20gJ0AvbWlzYy9pZGVudGlmaWFibGUtZXJyb3IuanMnO1xuaW1wb3J0IHR5cGUgeyBJQ29sbGVjdGlvbiwgSU9iamVjdCwgSU9yZGVyZWRDb2xsZWN0aW9uIH0gZnJvbSAnLi90eXBlLmpzJztcbmltcG9ydCB7IGlzQ29sbGVjdGlvbk9yT3JkZXJlZENvbGxlY3Rpb24gfSBmcm9tICcuL3R5cGUuanMnO1xuaW1wb3J0IHsgQXBEYlJlc29sdmVyU2VydmljZSB9IGZyb20gJy4vQXBEYlJlc29sdmVyU2VydmljZS5qcyc7XG5pbXBvcnQgeyBBcFJlbmRlcmVyU2VydmljZSB9IGZyb20gJy4vQXBSZW5kZXJlclNlcnZpY2UuanMnO1xuaW1wb3J0IHsgQXBSZXF1ZXN0U2VydmljZSB9IGZyb20gJy4vQXBSZXF1ZXN0U2VydmljZS5qcyc7XG5pbXBvcnQgeyBGZXRjaEFsbG93U29mdEZhaWxNYXNrIH0gZnJvbSAnLi9taXNjL2NoZWNrLWFnYWluc3QtdXJsLmpzJztcbmltcG9ydCB7IE1vZHVsZVJlZiB9IGZyb20gJ0BuZXN0anMvY29yZSc7XG5cbkBJbmplY3RhYmxlKHsgc2NvcGU6IFNjb3BlLlRSQU5TSUVOVCB9KVxuZXhwb3J0IGNsYXNzIFJlc29sdmVyIHtcblx0cHJpdmF0ZSBoaXN0b3J5OiBTZXQ8c3RyaW5nPjtcblx0cHJpdmF0ZSB1c2VyPzogTWlMb2NhbFVzZXI7XG5cdHByaXZhdGUgbG9nZ2VyOiBMb2dnZXI7XG5cdHByaXZhdGUgcmVjdXJzaW9uTGltaXQgPSAyNTY7XG5cblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5jb25maWcpXG5cdFx0cHJpdmF0ZSBjb25maWc6IENvbmZpZyxcblxuXHRcdEBJbmplY3QoREkubWV0YSlcblx0XHRwcml2YXRlIG1ldGE6IE1pTWV0YSxcblxuXHRcdEBJbmplY3QoREkudXNlcnNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgdXNlcnNSZXBvc2l0b3J5OiBVc2Vyc1JlcG9zaXRvcnksXG5cblx0XHRASW5qZWN0KERJLm5vdGVzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIG5vdGVzUmVwb3NpdG9yeTogTm90ZXNSZXBvc2l0b3J5LFxuXG5cdFx0QEluamVjdChESS5wb2xsc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBwb2xsc1JlcG9zaXRvcnk6IFBvbGxzUmVwb3NpdG9yeSxcblxuXHRcdEBJbmplY3QoREkubm90ZVJlYWN0aW9uc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBub3RlUmVhY3Rpb25zUmVwb3NpdG9yeTogTm90ZVJlYWN0aW9uc1JlcG9zaXRvcnksXG5cblx0XHRASW5qZWN0KERJLmZvbGxvd1JlcXVlc3RzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIGZvbGxvd1JlcXVlc3RzUmVwb3NpdG9yeTogRm9sbG93UmVxdWVzdHNSZXBvc2l0b3J5LFxuXG5cdFx0cHJpdmF0ZSB1dGlsaXR5U2VydmljZTogVXRpbGl0eVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBzeXN0ZW1BY2NvdW50U2VydmljZTogU3lzdGVtQWNjb3VudFNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBhcFJlcXVlc3RTZXJ2aWNlOiBBcFJlcXVlc3RTZXJ2aWNlLFxuXHRcdHByaXZhdGUgaHR0cFJlcXVlc3RTZXJ2aWNlOiBIdHRwUmVxdWVzdFNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBhcFJlbmRlcmVyU2VydmljZTogQXBSZW5kZXJlclNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBhcERiUmVzb2x2ZXJTZXJ2aWNlOiBBcERiUmVzb2x2ZXJTZXJ2aWNlLFxuXHRcdHByaXZhdGUgbG9nZ2VyU2VydmljZTogTG9nZ2VyU2VydmljZSxcblx0KSB7XG5cdFx0dGhpcy5oaXN0b3J5ID0gbmV3IFNldCgpO1xuXHRcdHRoaXMubG9nZ2VyID0gdGhpcy5sb2dnZXJTZXJ2aWNlLmdldExvZ2dlcignYXAtcmVzb2x2ZScpO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBnZXRIaXN0b3J5KCk6IHN0cmluZ1tdIHtcblx0XHRyZXR1cm4gQXJyYXkuZnJvbSh0aGlzLmhpc3RvcnkpO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBnZXRSZWN1cnNpb25MaW1pdCgpOiBudW1iZXIge1xuXHRcdHJldHVybiB0aGlzLnJlY3Vyc2lvbkxpbWl0O1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyByZXNvbHZlQ29sbGVjdGlvbih2YWx1ZTogc3RyaW5nIHwgSU9iamVjdCk6IFByb21pc2U8SUNvbGxlY3Rpb24gfCBJT3JkZXJlZENvbGxlY3Rpb24+IHtcblx0XHRjb25zdCBjb2xsZWN0aW9uID0gdHlwZW9mIHZhbHVlID09PSAnc3RyaW5nJ1xuXHRcdFx0PyBhd2FpdCB0aGlzLnJlc29sdmUodmFsdWUpXG5cdFx0XHQ6IHZhbHVlO1xuXG5cdFx0aWYgKGlzQ29sbGVjdGlvbk9yT3JkZXJlZENvbGxlY3Rpb24oY29sbGVjdGlvbikpIHtcblx0XHRcdHJldHVybiBjb2xsZWN0aW9uO1xuXHRcdH0gZWxzZSB7XG5cdFx0XHR0aHJvdyBuZXcgSWRlbnRpZmlhYmxlRXJyb3IoJ2YxMDBlY2NmLWYzNDctNDNmYi05YjQ1LTk2YTA4MzFmYjYzNScsIGB1bnJlY29nbml6ZWQgY29sbGVjdGlvbiB0eXBlOiAke2NvbGxlY3Rpb24udHlwZX1gKTtcblx0XHR9XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIHJlc29sdmUodmFsdWU6IHN0cmluZyB8IElPYmplY3QsIGFsbG93U29mdGZhaWw6IEZldGNoQWxsb3dTb2Z0RmFpbE1hc2sgPSBGZXRjaEFsbG93U29mdEZhaWxNYXNrLlN0cmljdCk6IFByb21pc2U8SU9iamVjdD4ge1xuXHRcdGlmICh0eXBlb2YgdmFsdWUgIT09ICdzdHJpbmcnKSB7XG5cdFx0XHRyZXR1cm4gdmFsdWU7XG5cdFx0fVxuXG5cdFx0aWYgKHZhbHVlLmluY2x1ZGVzKCcjJykpIHtcblx0XHRcdC8vIFVSTHMgd2l0aCBmcmFnbWVudCBwYXJ0cyBjYW5ub3QgYmUgcmVzb2x2ZWQgY29ycmVjdGx5IGJlY2F1c2Vcblx0XHRcdC8vIHRoZSBmcmFnbWVudCBwYXJ0IGRvZXMgbm90IGdldCB0cmFuc21pdHRlZCBvdmVyIEhUVFAoUykuXG5cdFx0XHQvLyBBdm9pZCBzdHJhbmdlIGJlaGF2aW91ciBieSBub3QgdHJ5aW5nIHRvIHJlc29sdmUgdGhlc2UgYXQgYWxsLlxuXHRcdFx0dGhyb3cgbmV3IElkZW50aWZpYWJsZUVycm9yKCdiOTRmZDViMS0wZTNiLTQ2NzgtOWRmMi1kYWQ0Y2Q1MTVhYjInLCBgY2Fubm90IHJlc29sdmUgVVJMIHdpdGggZnJhZ21lbnQ6ICR7dmFsdWV9YCk7XG5cdFx0fVxuXG5cdFx0aWYgKHRoaXMuaGlzdG9yeS5oYXModmFsdWUpKSB7XG5cdFx0XHR0aHJvdyBuZXcgSWRlbnRpZmlhYmxlRXJyb3IoJzBkYzg2Y2Y2LTdjZDYtNGU1Ni1iMWU2LTU5MDNkNjJkN2VhNScsICdjYW5ub3QgcmVzb2x2ZSBhbHJlYWR5IHJlc29sdmVkIG9uZScpO1xuXHRcdH1cblxuXHRcdGlmICh0aGlzLmhpc3Rvcnkuc2l6ZSA+IHRoaXMucmVjdXJzaW9uTGltaXQpIHtcblx0XHRcdHRocm93IG5ldyBJZGVudGlmaWFibGVFcnJvcignZDU5MmRhOWYtODIyZi00ZDkxLTgzZDctNGNlZWZhYmNmM2QyJywgYGhpdCByZWN1cnNpb24gbGltaXQ6ICR7dGhpcy51dGlsaXR5U2VydmljZS5leHRyYWN0RGJIb3N0KHZhbHVlKX1gKTtcblx0XHR9XG5cblx0XHR0aGlzLmhpc3RvcnkuYWRkKHZhbHVlKTtcblxuXHRcdGNvbnN0IGhvc3QgPSB0aGlzLnV0aWxpdHlTZXJ2aWNlLmV4dHJhY3REYkhvc3QodmFsdWUpO1xuXHRcdGlmICh0aGlzLnV0aWxpdHlTZXJ2aWNlLmlzU2VsZkhvc3QoaG9zdCkpIHtcblx0XHRcdHJldHVybiBhd2FpdCB0aGlzLnJlc29sdmVMb2NhbCh2YWx1ZSk7XG5cdFx0fVxuXG5cdFx0aWYgKCF0aGlzLnV0aWxpdHlTZXJ2aWNlLmlzRmVkZXJhdGlvbkFsbG93ZWRIb3N0KGhvc3QpKSB7XG5cdFx0XHR0aHJvdyBuZXcgSWRlbnRpZmlhYmxlRXJyb3IoJzA5ZDc5ZjllLTY0ZjEtNDMxNi05Y2ZhLWU3NWM0ZDA5MTU3NCcsICdJbnN0YW5jZSBpcyBibG9ja2VkJyk7XG5cdFx0fVxuXG5cdFx0aWYgKHRoaXMubWV0YS5zaWduVG9BY3Rpdml0eVB1YkdldCAmJiAhdGhpcy51c2VyKSB7XG5cdFx0XHR0aGlzLnVzZXIgPSBhd2FpdCB0aGlzLnN5c3RlbUFjY291bnRTZXJ2aWNlLmZldGNoKCdhY3RvcicpO1xuXHRcdH1cblxuXHRcdGNvbnN0IG9iamVjdCA9ICh0aGlzLnVzZXJcblx0XHRcdD8gYXdhaXQgdGhpcy5hcFJlcXVlc3RTZXJ2aWNlLnNpZ25lZEdldCh2YWx1ZSwgdGhpcy51c2VyLCBhbGxvd1NvZnRmYWlsKSBhcyBJT2JqZWN0XG5cdFx0XHQ6IGF3YWl0IHRoaXMuaHR0cFJlcXVlc3RTZXJ2aWNlLmdldEFjdGl2aXR5SnNvbih2YWx1ZSwgdW5kZWZpbmVkLCBhbGxvd1NvZnRmYWlsKSkgYXMgSU9iamVjdDtcblxuXHRcdGlmIChcblx0XHRcdEFycmF5LmlzQXJyYXkob2JqZWN0WydAY29udGV4dCddKSA/XG5cdFx0XHRcdCEob2JqZWN0WydAY29udGV4dCddIGFzIHVua25vd25bXSkuaW5jbHVkZXMoJ2h0dHBzOi8vd3d3LnczLm9yZy9ucy9hY3Rpdml0eXN0cmVhbXMnKSA6XG5cdFx0XHRcdG9iamVjdFsnQGNvbnRleHQnXSAhPT0gJ2h0dHBzOi8vd3d3LnczLm9yZy9ucy9hY3Rpdml0eXN0cmVhbXMnXG5cdFx0KSB7XG5cdFx0XHR0aHJvdyBuZXcgSWRlbnRpZmlhYmxlRXJyb3IoJzcyMTgwNDA5LTc5M2MtNDk3My04NjhlLTVhMTE4ZWI1NTE5YicsICdpbnZhbGlkIHJlc3BvbnNlJyk7XG5cdFx0fVxuXG5cdFx0cmV0dXJuIG9iamVjdDtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwcml2YXRlIHJlc29sdmVMb2NhbCh1cmw6IHN0cmluZyk6IFByb21pc2U8SU9iamVjdD4ge1xuXHRcdGNvbnN0IHBhcnNlZCA9IHRoaXMuYXBEYlJlc29sdmVyU2VydmljZS5wYXJzZVVyaSh1cmwpO1xuXHRcdGlmICghcGFyc2VkLmxvY2FsKSB0aHJvdyBuZXcgSWRlbnRpZmlhYmxlRXJyb3IoJzAyYjQwY2QwLWZhOTItNGIwYy1hY2M5LWZiMmFkYTk1MmFiOCcsICdyZXNvbHZlTG9jYWw6IG5vdCBsb2NhbCcpO1xuXG5cdFx0c3dpdGNoIChwYXJzZWQudHlwZSkge1xuXHRcdFx0Y2FzZSAnbm90ZXMnOlxuXHRcdFx0XHRyZXR1cm4gdGhpcy5ub3Rlc1JlcG9zaXRvcnkuZmluZE9uZUJ5T3JGYWlsKHsgaWQ6IHBhcnNlZC5pZCB9KVxuXHRcdFx0XHRcdC50aGVuKGFzeW5jIG5vdGUgPT4ge1xuXHRcdFx0XHRcdFx0aWYgKHBhcnNlZC5yZXN0ID09PSAnYWN0aXZpdHknKSB7XG5cdFx0XHRcdFx0XHRcdC8vIHRoaXMgcmVmZXJzIHRvIHRoZSBjcmVhdGUgYWN0aXZpdHkgYW5kIG5vdCB0aGUgbm90ZSBpdHNlbGZcblx0XHRcdFx0XHRcdFx0cmV0dXJuIHRoaXMuYXBSZW5kZXJlclNlcnZpY2UuYWRkQ29udGV4dCh0aGlzLmFwUmVuZGVyZXJTZXJ2aWNlLnJlbmRlckNyZWF0ZShhd2FpdCB0aGlzLmFwUmVuZGVyZXJTZXJ2aWNlLnJlbmRlck5vdGUobm90ZSksIG5vdGUpKTtcblx0XHRcdFx0XHRcdH0gZWxzZSB7XG5cdFx0XHRcdFx0XHRcdHJldHVybiB0aGlzLmFwUmVuZGVyZXJTZXJ2aWNlLnJlbmRlck5vdGUobm90ZSk7XG5cdFx0XHRcdFx0XHR9XG5cdFx0XHRcdFx0fSk7XG5cdFx0XHRjYXNlICd1c2Vycyc6XG5cdFx0XHRcdHJldHVybiB0aGlzLnVzZXJzUmVwb3NpdG9yeS5maW5kT25lQnlPckZhaWwoeyBpZDogcGFyc2VkLmlkIH0pXG5cdFx0XHRcdFx0LnRoZW4odXNlciA9PiB0aGlzLmFwUmVuZGVyZXJTZXJ2aWNlLnJlbmRlclBlcnNvbih1c2VyIGFzIE1pTG9jYWxVc2VyKSk7XG5cdFx0XHRjYXNlICdxdWVzdGlvbnMnOlxuXHRcdFx0XHQvLyBQb2xscyBhcmUgaW5kZXhlZCBieSB0aGUgbm90ZSB0aGV5IGFyZSBhdHRhY2hlZCB0by5cblx0XHRcdFx0cmV0dXJuIFByb21pc2UuYWxsKFtcblx0XHRcdFx0XHR0aGlzLm5vdGVzUmVwb3NpdG9yeS5maW5kT25lQnlPckZhaWwoeyBpZDogcGFyc2VkLmlkIH0pLFxuXHRcdFx0XHRcdHRoaXMucG9sbHNSZXBvc2l0b3J5LmZpbmRPbmVCeU9yRmFpbCh7IG5vdGVJZDogcGFyc2VkLmlkIH0pLFxuXHRcdFx0XHRdKVxuXHRcdFx0XHRcdC50aGVuKChbbm90ZSwgcG9sbF0pID0+IHRoaXMuYXBSZW5kZXJlclNlcnZpY2UucmVuZGVyUXVlc3Rpb24oeyBpZDogbm90ZS51c2VySWQgfSwgbm90ZSwgcG9sbCkpO1xuXHRcdFx0Y2FzZSAnbGlrZXMnOlxuXHRcdFx0XHRyZXR1cm4gdGhpcy5ub3RlUmVhY3Rpb25zUmVwb3NpdG9yeS5maW5kT25lQnlPckZhaWwoeyBpZDogcGFyc2VkLmlkIH0pLnRoZW4oYXN5bmMgcmVhY3Rpb24gPT5cblx0XHRcdFx0XHR0aGlzLmFwUmVuZGVyZXJTZXJ2aWNlLmFkZENvbnRleHQoYXdhaXQgdGhpcy5hcFJlbmRlcmVyU2VydmljZS5yZW5kZXJMaWtlKHJlYWN0aW9uLCB7IHVyaTogbnVsbCB9KSkpO1xuXHRcdFx0Y2FzZSAnZm9sbG93cyc6XG5cdFx0XHRcdHJldHVybiB0aGlzLmZvbGxvd1JlcXVlc3RzUmVwb3NpdG9yeS5maW5kT25lQnkoeyBpZDogcGFyc2VkLmlkIH0pXG5cdFx0XHRcdFx0LnRoZW4oYXN5bmMgZm9sbG93UmVxdWVzdCA9PiB7XG5cdFx0XHRcdFx0XHRpZiAoZm9sbG93UmVxdWVzdCA9PSBudWxsKSB0aHJvdyBuZXcgSWRlbnRpZmlhYmxlRXJyb3IoJ2E5ZDk0NmU1LWQyNzYtNDdmOC05NWZiLWYwNDIzMDI4OWJiMCcsICdyZXNvbHZlTG9jYWw6IGludmFsaWQgZm9sbG93IHJlcXVlc3QgSUQnKTtcblx0XHRcdFx0XHRcdGNvbnN0IFtmb2xsb3dlciwgZm9sbG93ZWVdID0gYXdhaXQgUHJvbWlzZS5hbGwoW1xuXHRcdFx0XHRcdFx0XHR0aGlzLnVzZXJzUmVwb3NpdG9yeS5maW5kT25lQnkoe1xuXHRcdFx0XHRcdFx0XHRcdGlkOiBmb2xsb3dSZXF1ZXN0LmZvbGxvd2VySWQsXG5cdFx0XHRcdFx0XHRcdFx0aG9zdDogSXNOdWxsKCksXG5cdFx0XHRcdFx0XHRcdH0pLFxuXHRcdFx0XHRcdFx0XHR0aGlzLnVzZXJzUmVwb3NpdG9yeS5maW5kT25lQnkoe1xuXHRcdFx0XHRcdFx0XHRcdGlkOiBmb2xsb3dSZXF1ZXN0LmZvbGxvd2VlSWQsXG5cdFx0XHRcdFx0XHRcdFx0aG9zdDogTm90KElzTnVsbCgpKSxcblx0XHRcdFx0XHRcdFx0fSksXG5cdFx0XHRcdFx0XHRdKTtcblx0XHRcdFx0XHRcdGlmIChmb2xsb3dlciA9PSBudWxsIHx8IGZvbGxvd2VlID09IG51bGwpIHtcblx0XHRcdFx0XHRcdFx0dGhyb3cgbmV3IElkZW50aWZpYWJsZUVycm9yKCcwNmFlMzE3MC0xNzk2LTRkOTMtYTY5Ny0yNjExZWE2ZDgzYjYnLCAncmVzb2x2ZUxvY2FsOiBmb2xsb3dlciBvciBmb2xsb3dlZSBkb2VzIG5vdCBleGlzdCcpO1xuXHRcdFx0XHRcdFx0fVxuXHRcdFx0XHRcdFx0cmV0dXJuIHRoaXMuYXBSZW5kZXJlclNlcnZpY2UuYWRkQ29udGV4dCh0aGlzLmFwUmVuZGVyZXJTZXJ2aWNlLnJlbmRlckZvbGxvdyhmb2xsb3dlciBhcyBNaUxvY2FsVXNlciB8IE1pUmVtb3RlVXNlciwgZm9sbG93ZWUgYXMgTWlMb2NhbFVzZXIgfCBNaVJlbW90ZVVzZXIsIHVybCkpO1xuXHRcdFx0XHRcdH0pO1xuXHRcdFx0ZGVmYXVsdDpcblx0XHRcdFx0dGhyb3cgbmV3IElkZW50aWZpYWJsZUVycm9yKCc3YTVkMmZjMC05NGJjLTRkYjYtYjhiOC0xYmYyNGEyZTIzZDAnLCBgcmVzb2x2ZUxvY2FsOiB0eXBlICR7cGFyc2VkLnR5cGV9IHVuaGFuZGxlZGApO1xuXHRcdH1cblx0fVxufVxuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgY2xhc3MgQXBSZXNvbHZlclNlcnZpY2Uge1xuXHRjb25zdHJ1Y3Rvcihcblx0XHRwcml2YXRlIG1vZHVsZVJlZjogTW9kdWxlUmVmLFxuXHQpIHtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgY3JlYXRlUmVzb2x2ZXIoKTogUHJvbWlzZTxSZXNvbHZlcj4ge1xuXHRcdHJldHVybiBhd2FpdCB0aGlzLm1vZHVsZVJlZi5jcmVhdGUoUmVzb2x2ZXIpO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIlNjb3BlIiwiSXNOdWxsIiwiTm90IiwiSHR0cFJlcXVlc3RTZXJ2aWNlIiwiREkiLCJVdGlsaXR5U2VydmljZSIsImJpbmRUaGlzIiwiTG9nZ2VyU2VydmljZSIsIlN5c3RlbUFjY291bnRTZXJ2aWNlIiwiSWRlbnRpZmlhYmxlRXJyb3IiLCJpc0NvbGxlY3Rpb25Pck9yZGVyZWRDb2xsZWN0aW9uIiwiQXBEYlJlc29sdmVyU2VydmljZSIsIkFwUmVuZGVyZXJTZXJ2aWNlIiwiQXBSZXF1ZXN0U2VydmljZSIsIkZldGNoQWxsb3dTb2Z0RmFpbE1hc2siLCJNb2R1bGVSZWYiLCJSZXNvbHZlciIsImhpc3RvcnkiLCJ1c2VyIiwibG9nZ2VyIiwicmVjdXJzaW9uTGltaXQiLCJjb25maWciLCJtZXRhIiwidXNlcnNSZXBvc2l0b3J5Iiwibm90ZXNSZXBvc2l0b3J5IiwicG9sbHNSZXBvc2l0b3J5Iiwibm90ZVJlYWN0aW9uc1JlcG9zaXRvcnkiLCJmb2xsb3dSZXF1ZXN0c1JlcG9zaXRvcnkiLCJ1dGlsaXR5U2VydmljZSIsInN5c3RlbUFjY291bnRTZXJ2aWNlIiwiYXBSZXF1ZXN0U2VydmljZSIsImh0dHBSZXF1ZXN0U2VydmljZSIsImFwUmVuZGVyZXJTZXJ2aWNlIiwiYXBEYlJlc29sdmVyU2VydmljZSIsImxvZ2dlclNlcnZpY2UiLCJTZXQiLCJnZXRMb2dnZXIiLCJnZXRIaXN0b3J5IiwiQXJyYXkiLCJmcm9tIiwiZ2V0UmVjdXJzaW9uTGltaXQiLCJyZXNvbHZlQ29sbGVjdGlvbiIsInZhbHVlIiwiY29sbGVjdGlvbiIsInJlc29sdmUiLCJ0eXBlIiwiYWxsb3dTb2Z0ZmFpbCIsIlN0cmljdCIsImluY2x1ZGVzIiwiaGFzIiwic2l6ZSIsImV4dHJhY3REYkhvc3QiLCJhZGQiLCJob3N0IiwiaXNTZWxmSG9zdCIsInJlc29sdmVMb2NhbCIsImlzRmVkZXJhdGlvbkFsbG93ZWRIb3N0Iiwic2lnblRvQWN0aXZpdHlQdWJHZXQiLCJmZXRjaCIsIm9iamVjdCIsInNpZ25lZEdldCIsImdldEFjdGl2aXR5SnNvbiIsInVuZGVmaW5lZCIsImlzQXJyYXkiLCJ1cmwiLCJwYXJzZWQiLCJwYXJzZVVyaSIsImxvY2FsIiwiZmluZE9uZUJ5T3JGYWlsIiwiaWQiLCJ0aGVuIiwibm90ZSIsInJlc3QiLCJhZGRDb250ZXh0IiwicmVuZGVyQ3JlYXRlIiwicmVuZGVyTm90ZSIsInJlbmRlclBlcnNvbiIsIlByb21pc2UiLCJhbGwiLCJub3RlSWQiLCJwb2xsIiwicmVuZGVyUXVlc3Rpb24iLCJ1c2VySWQiLCJyZWFjdGlvbiIsInJlbmRlckxpa2UiLCJ1cmkiLCJmaW5kT25lQnkiLCJmb2xsb3dSZXF1ZXN0IiwiZm9sbG93ZXIiLCJmb2xsb3dlZSIsImZvbGxvd2VySWQiLCJmb2xsb3dlZUlkIiwicmVuZGVyRm9sbG93Iiwic2NvcGUiLCJUUkFOU0lFTlQiLCJBcFJlc29sdmVyU2VydmljZSIsIm1vZHVsZVJlZiIsImNyZWF0ZVJlc29sdmVyIiwiY3JlYXRlIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsVUFBVSxFQUFFQyxLQUFLLFFBQVEsaUJBQWlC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