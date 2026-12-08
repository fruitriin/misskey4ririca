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
import { DI } from "../../../di-symbols.js";
import { bindThis } from "../../../decorators.js";
import { getOneApId, isQuestion } from "../type.js";
import { UtilityService } from "../../UtilityService.js";
import { ApLoggerService } from "../ApLoggerService.js";
import { ApResolverService } from "../ApResolverService.js";
export class ApQuestionService {
    config;
    usersRepository;
    notesRepository;
    pollsRepository;
    apResolverService;
    apLoggerService;
    utilityService;
    logger;
    constructor(config, usersRepository, notesRepository, pollsRepository, apResolverService, apLoggerService, utilityService){
        this.config = config;
        this.usersRepository = usersRepository;
        this.notesRepository = notesRepository;
        this.pollsRepository = pollsRepository;
        this.apResolverService = apResolverService;
        this.apLoggerService = apLoggerService;
        this.utilityService = utilityService;
        this.logger = this.apLoggerService.logger;
    }
    async extractPollFromQuestion(source, resolver) {
        // eslint-disable-next-line no-param-reassign
        if (resolver == null) resolver = await this.apResolverService.createResolver();
        const question = await resolver.resolve(source);
        if (!isQuestion(question)) throw new Error('invalid type');
        const multiple = question.oneOf === undefined;
        if (multiple && question.anyOf === undefined) throw new Error('invalid question');
        const expiresAt = question.endTime ? new Date(question.endTime) : question.closed ? new Date(question.closed) : null;
        const choices = question[multiple ? 'anyOf' : 'oneOf']?.map((x)=>x.name).filter((x)=>x != null) ?? [];
        const votes = question[multiple ? 'anyOf' : 'oneOf']?.map((x)=>x.replies?.totalItems ?? x._misskey_votes ?? 0);
        return {
            choices,
            votes,
            multiple,
            expiresAt
        };
    }
    /**
	 * Update votes of Question
	 * @param uri URI of AP Question object
	 * @returns true if updated
	 */ async updateQuestion(value, actor, resolver) {
        const uri = typeof value === 'string' ? value : value.id;
        if (uri == null) throw new Error('uri is null');
        // URIがこのサーバーを指しているならスキップ
        if (this.utilityService.isUriLocal(uri)) throw new Error('uri points local');
        //#region このサーバーに既に登録されているか
        const note = await this.notesRepository.findOneBy({
            uri
        });
        if (note == null) throw new Error('Question is not registered');
        const poll = await this.pollsRepository.findOneBy({
            noteId: note.id
        });
        if (poll == null) throw new Error('Question is not registered');
        const user = await this.usersRepository.findOneBy({
            id: poll.userId
        });
        if (user == null) throw new Error('Question is not registered');
        //#endregion
        // resolve new Question object
        // eslint-disable-next-line no-param-reassign
        if (resolver == null) resolver = await this.apResolverService.createResolver();
        const question = await resolver.resolve(value);
        this.logger.debug(`fetched question: ${JSON.stringify(question, null, 2)}`);
        if (!isQuestion(question)) throw new Error('object is not a Question');
        const attribution = question.attributedTo ? getOneApId(question.attributedTo) : user.uri;
        const attributionMatchesExisting = attribution === user.uri;
        const actorMatchesAttribution = actor ? attribution === actor.uri : true;
        if (!attributionMatchesExisting || !actorMatchesAttribution) {
            throw new Error('Refusing to ingest update for poll by different user');
        }
        const apChoices = question.oneOf ?? question.anyOf;
        if (apChoices == null) throw new Error('invalid apChoices: ' + apChoices);
        let changed = false;
        for (const choice of poll.choices){
            const oldCount = poll.votes[poll.choices.indexOf(choice)];
            const newCount = apChoices.filter((ap)=>ap.name === choice).at(0)?.replies?.totalItems;
            if (newCount == null || !(Number.isInteger(newCount) && newCount >= 0)) throw new Error('invalid newCount: ' + newCount);
            if (oldCount !== newCount) {
                changed = true;
                poll.votes[poll.choices.indexOf(choice)] = newCount;
            }
        }
        await this.pollsRepository.update({
            noteId: note.id
        }, {
            votes: poll.votes
        });
        return changed;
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
], ApQuestionService.prototype, "extractPollFromQuestion", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        typeof MiRemoteUser === "undefined" ? Object : MiRemoteUser,
        typeof Resolver === "undefined" ? Object : Resolver
    ]),
    _ts_metadata("design:returntype", Promise)
], ApQuestionService.prototype, "updateQuestion", null);
ApQuestionService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.config)),
    _ts_param(1, Inject(DI.usersRepository)),
    _ts_param(2, Inject(DI.notesRepository)),
    _ts_param(3, Inject(DI.pollsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Config === "undefined" ? Object : Config,
        typeof UsersRepository === "undefined" ? Object : UsersRepository,
        typeof NotesRepository === "undefined" ? Object : NotesRepository,
        typeof PollsRepository === "undefined" ? Object : PollsRepository,
        typeof ApResolverService === "undefined" ? Object : ApResolverService,
        typeof ApLoggerService === "undefined" ? Object : ApLoggerService,
        typeof UtilityService === "undefined" ? Object : UtilityService
    ])
], ApQuestionService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9jb3JlL2FjdGl2aXR5cHViL21vZGVscy9BcFF1ZXN0aW9uU2VydmljZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHR5cGUgeyBVc2Vyc1JlcG9zaXRvcnksIE5vdGVzUmVwb3NpdG9yeSwgUG9sbHNSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgdHlwZSB7IENvbmZpZyB9IGZyb20gJ0AvY29uZmlnLmpzJztcbmltcG9ydCB0eXBlIHsgSVBvbGwgfSBmcm9tICdAL21vZGVscy9Qb2xsLmpzJztcbmltcG9ydCB0eXBlIHsgTWlSZW1vdGVVc2VyIH0gZnJvbSAnQC9tb2RlbHMvVXNlci5qcyc7XG5pbXBvcnQgdHlwZSBMb2dnZXIgZnJvbSAnQC9sb2dnZXIuanMnO1xuaW1wb3J0IHsgYmluZFRoaXMgfSBmcm9tICdAL2RlY29yYXRvcnMuanMnO1xuaW1wb3J0IHsgZ2V0T25lQXBJZCwgaXNRdWVzdGlvbiB9IGZyb20gJy4uL3R5cGUuanMnO1xuaW1wb3J0IHsgVXRpbGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvVXRpbGl0eVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgQXBMb2dnZXJTZXJ2aWNlIH0gZnJvbSAnLi4vQXBMb2dnZXJTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEFwUmVzb2x2ZXJTZXJ2aWNlIH0gZnJvbSAnLi4vQXBSZXNvbHZlclNlcnZpY2UuanMnO1xuaW1wb3J0IHR5cGUgeyBSZXNvbHZlciB9IGZyb20gJy4uL0FwUmVzb2x2ZXJTZXJ2aWNlLmpzJztcbmltcG9ydCB0eXBlIHsgSU9iamVjdCB9IGZyb20gJy4uL3R5cGUuanMnO1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgY2xhc3MgQXBRdWVzdGlvblNlcnZpY2Uge1xuXHRwcml2YXRlIGxvZ2dlcjogTG9nZ2VyO1xuXG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkuY29uZmlnKVxuXHRcdHByaXZhdGUgY29uZmlnOiBDb25maWcsXG5cblx0XHRASW5qZWN0KERJLnVzZXJzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIHVzZXJzUmVwb3NpdG9yeTogVXNlcnNSZXBvc2l0b3J5LFxuXG5cdFx0QEluamVjdChESS5ub3Rlc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBub3Rlc1JlcG9zaXRvcnk6IE5vdGVzUmVwb3NpdG9yeSxcblxuXHRcdEBJbmplY3QoREkucG9sbHNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgcG9sbHNSZXBvc2l0b3J5OiBQb2xsc1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIGFwUmVzb2x2ZXJTZXJ2aWNlOiBBcFJlc29sdmVyU2VydmljZSxcblx0XHRwcml2YXRlIGFwTG9nZ2VyU2VydmljZTogQXBMb2dnZXJTZXJ2aWNlLFxuXHRcdHByaXZhdGUgdXRpbGl0eVNlcnZpY2U6IFV0aWxpdHlTZXJ2aWNlLFxuXHQpIHtcblx0XHR0aGlzLmxvZ2dlciA9IHRoaXMuYXBMb2dnZXJTZXJ2aWNlLmxvZ2dlcjtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgZXh0cmFjdFBvbGxGcm9tUXVlc3Rpb24oc291cmNlOiBzdHJpbmcgfCBJT2JqZWN0LCByZXNvbHZlcj86IFJlc29sdmVyKTogUHJvbWlzZTxJUG9sbD4ge1xuXHRcdC8vIGVzbGludC1kaXNhYmxlLW5leHQtbGluZSBuby1wYXJhbS1yZWFzc2lnblxuXHRcdGlmIChyZXNvbHZlciA9PSBudWxsKSByZXNvbHZlciA9IGF3YWl0IHRoaXMuYXBSZXNvbHZlclNlcnZpY2UuY3JlYXRlUmVzb2x2ZXIoKTtcblxuXHRcdGNvbnN0IHF1ZXN0aW9uID0gYXdhaXQgcmVzb2x2ZXIucmVzb2x2ZShzb3VyY2UpO1xuXHRcdGlmICghaXNRdWVzdGlvbihxdWVzdGlvbikpIHRocm93IG5ldyBFcnJvcignaW52YWxpZCB0eXBlJyk7XG5cblx0XHRjb25zdCBtdWx0aXBsZSA9IHF1ZXN0aW9uLm9uZU9mID09PSB1bmRlZmluZWQ7XG5cdFx0aWYgKG11bHRpcGxlICYmIHF1ZXN0aW9uLmFueU9mID09PSB1bmRlZmluZWQpIHRocm93IG5ldyBFcnJvcignaW52YWxpZCBxdWVzdGlvbicpO1xuXG5cdFx0Y29uc3QgZXhwaXJlc0F0ID0gcXVlc3Rpb24uZW5kVGltZSA/IG5ldyBEYXRlKHF1ZXN0aW9uLmVuZFRpbWUpIDogcXVlc3Rpb24uY2xvc2VkID8gbmV3IERhdGUocXVlc3Rpb24uY2xvc2VkKSA6IG51bGw7XG5cblx0XHRjb25zdCBjaG9pY2VzID0gcXVlc3Rpb25bbXVsdGlwbGUgPyAnYW55T2YnIDogJ29uZU9mJ11cblx0XHRcdD8ubWFwKCh4KSA9PiB4Lm5hbWUpXG5cdFx0XHQuZmlsdGVyKHggPT4geCAhPSBudWxsKVxuXHRcdFx0Pz8gW107XG5cblx0XHRjb25zdCB2b3RlcyA9IHF1ZXN0aW9uW211bHRpcGxlID8gJ2FueU9mJyA6ICdvbmVPZiddPy5tYXAoKHgpID0+IHgucmVwbGllcz8udG90YWxJdGVtcyA/PyB4Ll9taXNza2V5X3ZvdGVzID8/IDApO1xuXG5cdFx0cmV0dXJuIHsgY2hvaWNlcywgdm90ZXMsIG11bHRpcGxlLCBleHBpcmVzQXQgfTtcblx0fVxuXG5cdC8qKlxuXHQgKiBVcGRhdGUgdm90ZXMgb2YgUXVlc3Rpb25cblx0ICogQHBhcmFtIHVyaSBVUkkgb2YgQVAgUXVlc3Rpb24gb2JqZWN0XG5cdCAqIEByZXR1cm5zIHRydWUgaWYgdXBkYXRlZFxuXHQgKi9cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyB1cGRhdGVRdWVzdGlvbih2YWx1ZTogc3RyaW5nIHwgSU9iamVjdCwgYWN0b3I/OiBNaVJlbW90ZVVzZXIsIHJlc29sdmVyPzogUmVzb2x2ZXIpOiBQcm9taXNlPGJvb2xlYW4+IHtcblx0XHRjb25zdCB1cmkgPSB0eXBlb2YgdmFsdWUgPT09ICdzdHJpbmcnID8gdmFsdWUgOiB2YWx1ZS5pZDtcblx0XHRpZiAodXJpID09IG51bGwpIHRocm93IG5ldyBFcnJvcigndXJpIGlzIG51bGwnKTtcblxuXHRcdC8vIFVSSeOBjOOBk+OBruOCteODvOODkOODvOOCkuaMh+OBl+OBpuOBhOOCi+OBquOCieOCueOCreODg+ODl1xuXHRcdGlmICh0aGlzLnV0aWxpdHlTZXJ2aWNlLmlzVXJpTG9jYWwodXJpKSkgdGhyb3cgbmV3IEVycm9yKCd1cmkgcG9pbnRzIGxvY2FsJyk7XG5cblx0XHQvLyNyZWdpb24g44GT44Gu44K144O844OQ44O844Gr5pei44Gr55m76Yyy44GV44KM44Gm44GE44KL44GLXG5cdFx0Y29uc3Qgbm90ZSA9IGF3YWl0IHRoaXMubm90ZXNSZXBvc2l0b3J5LmZpbmRPbmVCeSh7IHVyaSB9KTtcblx0XHRpZiAobm90ZSA9PSBudWxsKSB0aHJvdyBuZXcgRXJyb3IoJ1F1ZXN0aW9uIGlzIG5vdCByZWdpc3RlcmVkJyk7XG5cblx0XHRjb25zdCBwb2xsID0gYXdhaXQgdGhpcy5wb2xsc1JlcG9zaXRvcnkuZmluZE9uZUJ5KHsgbm90ZUlkOiBub3RlLmlkIH0pO1xuXHRcdGlmIChwb2xsID09IG51bGwpIHRocm93IG5ldyBFcnJvcignUXVlc3Rpb24gaXMgbm90IHJlZ2lzdGVyZWQnKTtcblxuXHRcdGNvbnN0IHVzZXIgPSBhd2FpdCB0aGlzLnVzZXJzUmVwb3NpdG9yeS5maW5kT25lQnkoeyBpZDogcG9sbC51c2VySWQgfSk7XG5cdFx0aWYgKHVzZXIgPT0gbnVsbCkgdGhyb3cgbmV3IEVycm9yKCdRdWVzdGlvbiBpcyBub3QgcmVnaXN0ZXJlZCcpO1xuXHRcdC8vI2VuZHJlZ2lvblxuXG5cdFx0Ly8gcmVzb2x2ZSBuZXcgUXVlc3Rpb24gb2JqZWN0XG5cdFx0Ly8gZXNsaW50LWRpc2FibGUtbmV4dC1saW5lIG5vLXBhcmFtLXJlYXNzaWduXG5cdFx0aWYgKHJlc29sdmVyID09IG51bGwpIHJlc29sdmVyID0gYXdhaXQgdGhpcy5hcFJlc29sdmVyU2VydmljZS5jcmVhdGVSZXNvbHZlcigpO1xuXHRcdGNvbnN0IHF1ZXN0aW9uID0gYXdhaXQgcmVzb2x2ZXIucmVzb2x2ZSh2YWx1ZSk7XG5cdFx0dGhpcy5sb2dnZXIuZGVidWcoYGZldGNoZWQgcXVlc3Rpb246ICR7SlNPTi5zdHJpbmdpZnkocXVlc3Rpb24sIG51bGwsIDIpfWApO1xuXG5cdFx0aWYgKCFpc1F1ZXN0aW9uKHF1ZXN0aW9uKSkgdGhyb3cgbmV3IEVycm9yKCdvYmplY3QgaXMgbm90IGEgUXVlc3Rpb24nKTtcblxuXHRcdGNvbnN0IGF0dHJpYnV0aW9uID0gKHF1ZXN0aW9uLmF0dHJpYnV0ZWRUbykgPyBnZXRPbmVBcElkKHF1ZXN0aW9uLmF0dHJpYnV0ZWRUbykgOiB1c2VyLnVyaTtcblx0XHRjb25zdCBhdHRyaWJ1dGlvbk1hdGNoZXNFeGlzdGluZyA9IGF0dHJpYnV0aW9uID09PSB1c2VyLnVyaTtcblx0XHRjb25zdCBhY3Rvck1hdGNoZXNBdHRyaWJ1dGlvbiA9IChhY3RvcikgPyBhdHRyaWJ1dGlvbiA9PT0gYWN0b3IudXJpIDogdHJ1ZTtcblxuXHRcdGlmICghYXR0cmlidXRpb25NYXRjaGVzRXhpc3RpbmcgfHwgIWFjdG9yTWF0Y2hlc0F0dHJpYnV0aW9uKSB7XG5cdFx0XHR0aHJvdyBuZXcgRXJyb3IoJ1JlZnVzaW5nIHRvIGluZ2VzdCB1cGRhdGUgZm9yIHBvbGwgYnkgZGlmZmVyZW50IHVzZXInKTtcblx0XHR9XG5cblx0XHRjb25zdCBhcENob2ljZXMgPSBxdWVzdGlvbi5vbmVPZiA/PyBxdWVzdGlvbi5hbnlPZjtcblx0XHRpZiAoYXBDaG9pY2VzID09IG51bGwpIHRocm93IG5ldyBFcnJvcignaW52YWxpZCBhcENob2ljZXM6ICcgKyBhcENob2ljZXMpO1xuXG5cdFx0bGV0IGNoYW5nZWQgPSBmYWxzZTtcblxuXHRcdGZvciAoY29uc3QgY2hvaWNlIG9mIHBvbGwuY2hvaWNlcykge1xuXHRcdFx0Y29uc3Qgb2xkQ291bnQgPSBwb2xsLnZvdGVzW3BvbGwuY2hvaWNlcy5pbmRleE9mKGNob2ljZSldO1xuXHRcdFx0Y29uc3QgbmV3Q291bnQgPSBhcENob2ljZXMuZmlsdGVyKGFwID0+IGFwLm5hbWUgPT09IGNob2ljZSkuYXQoMCk/LnJlcGxpZXM/LnRvdGFsSXRlbXM7XG5cdFx0XHRpZiAobmV3Q291bnQgPT0gbnVsbCB8fCAhKE51bWJlci5pc0ludGVnZXIobmV3Q291bnQpICYmIG5ld0NvdW50ID49IDApKSB0aHJvdyBuZXcgRXJyb3IoJ2ludmFsaWQgbmV3Q291bnQ6ICcgKyBuZXdDb3VudCk7XG5cblx0XHRcdGlmIChvbGRDb3VudCAhPT0gbmV3Q291bnQpIHtcblx0XHRcdFx0Y2hhbmdlZCA9IHRydWU7XG5cdFx0XHRcdHBvbGwudm90ZXNbcG9sbC5jaG9pY2VzLmluZGV4T2YoY2hvaWNlKV0gPSBuZXdDb3VudDtcblx0XHRcdH1cblx0XHR9XG5cblx0XHRhd2FpdCB0aGlzLnBvbGxzUmVwb3NpdG9yeS51cGRhdGUoeyBub3RlSWQ6IG5vdGUuaWQgfSwgeyB2b3RlczogcG9sbC52b3RlcyB9KTtcblxuXHRcdHJldHVybiBjaGFuZ2VkO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIkRJIiwiYmluZFRoaXMiLCJnZXRPbmVBcElkIiwiaXNRdWVzdGlvbiIsIlV0aWxpdHlTZXJ2aWNlIiwiQXBMb2dnZXJTZXJ2aWNlIiwiQXBSZXNvbHZlclNlcnZpY2UiLCJBcFF1ZXN0aW9uU2VydmljZSIsImxvZ2dlciIsImNvbmZpZyIsInVzZXJzUmVwb3NpdG9yeSIsIm5vdGVzUmVwb3NpdG9yeSIsInBvbGxzUmVwb3NpdG9yeSIsImFwUmVzb2x2ZXJTZXJ2aWNlIiwiYXBMb2dnZXJTZXJ2aWNlIiwidXRpbGl0eVNlcnZpY2UiLCJleHRyYWN0UG9sbEZyb21RdWVzdGlvbiIsInNvdXJjZSIsInJlc29sdmVyIiwiY3JlYXRlUmVzb2x2ZXIiLCJxdWVzdGlvbiIsInJlc29sdmUiLCJFcnJvciIsIm11bHRpcGxlIiwib25lT2YiLCJ1bmRlZmluZWQiLCJhbnlPZiIsImV4cGlyZXNBdCIsImVuZFRpbWUiLCJEYXRlIiwiY2xvc2VkIiwiY2hvaWNlcyIsIm1hcCIsIngiLCJuYW1lIiwiZmlsdGVyIiwidm90ZXMiLCJyZXBsaWVzIiwidG90YWxJdGVtcyIsIl9taXNza2V5X3ZvdGVzIiwidXBkYXRlUXVlc3Rpb24iLCJ2YWx1ZSIsImFjdG9yIiwidXJpIiwiaWQiLCJpc1VyaUxvY2FsIiwibm90ZSIsImZpbmRPbmVCeSIsInBvbGwiLCJub3RlSWQiLCJ1c2VyIiwidXNlcklkIiwiZGVidWciLCJKU09OIiwic3RyaW5naWZ5IiwiYXR0cmlidXRpb24iLCJhdHRyaWJ1dGVkVG8iLCJhdHRyaWJ1dGlvbk1hdGNoZXNFeGlzdGluZyIsImFjdG9yTWF0Y2hlc0F0dHJpYnV0aW9uIiwiYXBDaG9pY2VzIiwiY2hhbmdlZCIsImNob2ljZSIsIm9sZENvdW50IiwiaW5kZXhPZiIsIm5ld0NvdW50IiwiYXAiLCJhdCIsIk51bWJlciIsImlzSW50ZWdlciIsInVwZGF0ZSJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsU0FBU0MsRUFBRSxRQUFRLHlCQUFrQjtBQU1yQyxTQUFTQyxRQUFRLFFBQVEseUJBQWtCO0FBQzNDLFNBQVNDLFVBQVUsRUFBRUMsVUFBVSxRQUFRLGFBQWE7QUFDcEQsU0FBU0MsY0FBYyxRQUFRLDBCQUEyQjtBQUMxRCxTQUFTQyxlQUFlLFFBQVEsd0JBQXdCO0FBQ3hELFNBQVNDLGlCQUFpQixRQUFRLDBCQUEwQjtBQUs1RCxPQUFPLE1BQU1DOzs7Ozs7OztJQUNKQyxPQUFlO0lBRXZCLFlBQ0MsQUFDUUMsTUFBYyxFQUV0QixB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