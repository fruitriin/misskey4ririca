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
 */ import { randomUUID } from "node:crypto";
import { Inject, Injectable } from "@nestjs/common";
import { DataSource, IsNull } from "typeorm";
import * as Redis from "ioredis";
import bcrypt from "bcryptjs";
import { MiUser } from "../models/User.js";
import { MiSystemAccount, MiUsedUsername, MiUserKeypair, MiUserProfile } from "../models/_.js";
import { MemoryKVCache } from "../misc/cache.js";
import { DI } from "../di-symbols.js";
import { bindThis } from "../decorators.js";
import { generateNativeUserToken } from "../misc/token.js";
import { IdService } from "./IdService.js";
import { genRsaKeyPair } from "../misc/gen-key-pair.js";
export const SYSTEM_ACCOUNT_TYPES = [
    'actor',
    'relay',
    'proxy'
];
export class SystemAccountService {
    redisForSub;
    db;
    meta;
    systemAccountsRepository;
    usersRepository;
    userProfilesRepository;
    idService;
    cache;
    constructor(redisForSub, db, meta, systemAccountsRepository, usersRepository, userProfilesRepository, idService){
        this.redisForSub = redisForSub;
        this.db = db;
        this.meta = meta;
        this.systemAccountsRepository = systemAccountsRepository;
        this.usersRepository = usersRepository;
        this.userProfilesRepository = userProfilesRepository;
        this.idService = idService;
        this.cache = new MemoryKVCache(1000 * 60 * 10); // 10m
        this.redisForSub.on('message', this.onMessage);
    }
    async onMessage(_, data) {
        const obj = JSON.parse(data);
        if (obj.channel === 'internal') {
            const { type, body } = obj.message;
            switch(type){
                case 'metaUpdated':
                    {
                        if (body.before != null && body.before.name !== body.after.name) {
                            for (const account of SYSTEM_ACCOUNT_TYPES){
                                await this.updateCorrespondingUserProfile(account, {
                                    name: body.after.name
                                });
                            }
                        }
                        break;
                    }
                default:
                    break;
            }
        }
    }
    async list() {
        const accounts = await this.systemAccountsRepository.findBy({});
        return accounts;
    }
    async fetch(type) {
        const cached = this.cache.get(type);
        if (cached) return cached;
        const systemAccount = await this.systemAccountsRepository.findOne({
            where: {
                type: type
            },
            relations: [
                'user'
            ]
        });
        if (systemAccount) {
            this.cache.set(type, systemAccount.user);
            return systemAccount.user;
        } else {
            const created = await this.createCorrespondingUser(type, {
                username: `system.${type}`,
                name: this.meta.name
            });
            this.cache.set(type, created);
            return created;
        }
    }
    async createCorrespondingUser(type, extra) {
        const password = randomUUID();
        // Generate hash of password
        const salt = await bcrypt.genSalt(8);
        const hash = await bcrypt.hash(password, salt);
        // Generate secret
        const secret = generateNativeUserToken();
        const keyPair = await genRsaKeyPair();
        let account;
        // Start transaction
        await this.db.transaction(async (transactionalEntityManager)=>{
            const exist = await transactionalEntityManager.findOneBy(MiUser, {
                usernameLower: extra.username.toLowerCase(),
                host: IsNull()
            });
            if (exist) {
                account = exist;
                return;
            }
            account = await transactionalEntityManager.insert(MiUser, {
                id: this.idService.gen(),
                username: extra.username,
                usernameLower: extra.username.toLowerCase(),
                host: null,
                token: secret,
                isLocked: true,
                isExplorable: false,
                isBot: true,
                name: extra.name
            }).then((x)=>transactionalEntityManager.findOneByOrFail(MiUser, x.identifiers[0]));
            await transactionalEntityManager.insert(MiUserKeypair, {
                publicKey: keyPair.publicKey,
                privateKey: keyPair.privateKey,
                userId: account.id
            });
            await transactionalEntityManager.insert(MiUserProfile, {
                userId: account.id,
                autoAcceptFollowed: false,
                password: hash
            });
            await transactionalEntityManager.insert(MiUsedUsername, {
                createdAt: new Date(),
                username: extra.username.toLowerCase()
            });
            await transactionalEntityManager.insert(MiSystemAccount, {
                id: this.idService.gen(),
                userId: account.id,
                type: type
            });
        });
        return account;
    }
    async updateCorrespondingUserProfile(type, extra) {
        const user = await this.fetch(type);
        const updates = {};
        if (extra.name !== undefined) updates.name = extra.name;
        if (Object.keys(updates).length > 0) {
            await this.usersRepository.update(user.id, updates);
        }
        const profileUpdates = {};
        if (extra.description !== undefined) profileUpdates.description = extra.description;
        if (Object.keys(profileUpdates).length > 0) {
            await this.userProfilesRepository.update(user.id, profileUpdates);
        }
        const updated = await this.usersRepository.findOneByOrFail({
            id: user.id
        });
        this.cache.set(type, updated);
        return updated;
    }
    dispose() {
        this.redisForSub.off('message', this.onMessage);
        this.cache.dispose();
    }
    onApplicationShutdown(signal) {
        this.dispose();
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String,
        String
    ]),
    _ts_metadata("design:returntype", Promise)
], SystemAccountService.prototype, "onMessage", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", Promise)
], SystemAccountService.prototype, "list", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], SystemAccountService.prototype, "fetch", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], SystemAccountService.prototype, "createCorrespondingUser", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], SystemAccountService.prototype, "updateCorrespondingUserProfile", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", void 0)
], SystemAccountService.prototype, "dispose", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String
    ]),
    _ts_metadata("design:returntype", void 0)
], SystemAccountService.prototype, "onApplicationShutdown", null);
SystemAccountService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.redisForSub)),
    _ts_param(1, Inject(DI.db)),
    _ts_param(2, Inject(DI.meta)),
    _ts_param(3, Inject(DI.systemAccountsRepository)),
    _ts_param(4, Inject(DI.usersRepository)),
    _ts_param(5, Inject(DI.userProfilesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Redis === "undefined" || typeof Redis.Redis === "undefined" ? Object : Redis.Redis,
        typeof DataSource === "undefined" ? Object : DataSource,
        typeof MiMeta === "undefined" ? Object : MiMeta,
        typeof SystemAccountsRepository === "undefined" ? Object : SystemAccountsRepository,
        typeof UsersRepository === "undefined" ? Object : UsersRepository,
        typeof UserProfilesRepository === "undefined" ? Object : UserProfilesRepository,
        typeof IdService === "undefined" ? Object : IdService
    ])
], SystemAccountService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9jb3JlL1N5c3RlbUFjY291bnRTZXJ2aWNlLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyByYW5kb21VVUlEIH0gZnJvbSAnbm9kZTpjcnlwdG8nO1xuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHR5cGUgeyBPbkFwcGxpY2F0aW9uU2h1dGRvd24gfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBEYXRhU291cmNlLCBJc051bGwgfSBmcm9tICd0eXBlb3JtJztcbmltcG9ydCAqIGFzIFJlZGlzIGZyb20gJ2lvcmVkaXMnO1xuaW1wb3J0IGJjcnlwdCBmcm9tICdiY3J5cHRqcyc7XG5pbXBvcnQgeyBNaUxvY2FsVXNlciwgTWlVc2VyIH0gZnJvbSAnQC9tb2RlbHMvVXNlci5qcyc7XG5pbXBvcnQgeyBNaVN5c3RlbUFjY291bnQsIE1pVXNlZFVzZXJuYW1lLCBNaVVzZXJLZXlwYWlyLCBNaVVzZXJQcm9maWxlLCB0eXBlIFVzZXJzUmVwb3NpdG9yeSwgdHlwZSBTeXN0ZW1BY2NvdW50c1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB0eXBlIHsgTWlNZXRhLCBVc2VyUHJvZmlsZXNSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgdHlwZSB7IEdsb2JhbEV2ZW50cyB9IGZyb20gJ0AvY29yZS9HbG9iYWxFdmVudFNlcnZpY2UuanMnO1xuaW1wb3J0IHsgTWVtb3J5S1ZDYWNoZSB9IGZyb20gJ0AvbWlzYy9jYWNoZS5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgeyBiaW5kVGhpcyB9IGZyb20gJ0AvZGVjb3JhdG9ycy5qcyc7XG5pbXBvcnQgeyBnZW5lcmF0ZU5hdGl2ZVVzZXJUb2tlbiB9IGZyb20gJ0AvbWlzYy90b2tlbi5qcyc7XG5pbXBvcnQgeyBJZFNlcnZpY2UgfSBmcm9tICdAL2NvcmUvSWRTZXJ2aWNlLmpzJztcbmltcG9ydCB7IGdlblJzYUtleVBhaXIgfSBmcm9tICdAL21pc2MvZ2VuLWtleS1wYWlyLmpzJztcblxuZXhwb3J0IGNvbnN0IFNZU1RFTV9BQ0NPVU5UX1RZUEVTID0gWydhY3RvcicsICdyZWxheScsICdwcm94eSddIGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgY2xhc3MgU3lzdGVtQWNjb3VudFNlcnZpY2UgaW1wbGVtZW50cyBPbkFwcGxpY2F0aW9uU2h1dGRvd24ge1xuXHRwcml2YXRlIGNhY2hlOiBNZW1vcnlLVkNhY2hlPE1pTG9jYWxVc2VyPjtcblxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLnJlZGlzRm9yU3ViKVxuXHRcdHByaXZhdGUgcmVkaXNGb3JTdWI6IFJlZGlzLlJlZGlzLFxuXG5cdFx0QEluamVjdChESS5kYilcblx0XHRwcml2YXRlIGRiOiBEYXRhU291cmNlLFxuXG5cdFx0QEluamVjdChESS5tZXRhKVxuXHRcdHByaXZhdGUgbWV0YTogTWlNZXRhLFxuXG5cdFx0QEluamVjdChESS5zeXN0ZW1BY2NvdW50c1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBzeXN0ZW1BY2NvdW50c1JlcG9zaXRvcnk6IFN5c3RlbUFjY291bnRzUmVwb3NpdG9yeSxcblxuXHRcdEBJbmplY3QoREkudXNlcnNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgdXNlcnNSZXBvc2l0b3J5OiBVc2Vyc1JlcG9zaXRvcnksXG5cblx0XHRASW5qZWN0KERJLnVzZXJQcm9maWxlc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSB1c2VyUHJvZmlsZXNSZXBvc2l0b3J5OiBVc2VyUHJvZmlsZXNSZXBvc2l0b3J5LFxuXG5cdFx0cHJpdmF0ZSBpZFNlcnZpY2U6IElkU2VydmljZSxcblx0KSB7XG5cdFx0dGhpcy5jYWNoZSA9IG5ldyBNZW1vcnlLVkNhY2hlPE1pTG9jYWxVc2VyPigxMDAwICogNjAgKiAxMCk7IC8vIDEwbVxuXG5cdFx0dGhpcy5yZWRpc0ZvclN1Yi5vbignbWVzc2FnZScsIHRoaXMub25NZXNzYWdlKTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwcml2YXRlIGFzeW5jIG9uTWVzc2FnZShfOiBzdHJpbmcsIGRhdGE6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuXHRcdGNvbnN0IG9iaiA9IEpTT04ucGFyc2UoZGF0YSk7XG5cblx0XHRpZiAob2JqLmNoYW5uZWwgPT09ICdpbnRlcm5hbCcpIHtcblx0XHRcdGNvbnN0IHsgdHlwZSwgYm9keSB9ID0gb2JqLm1lc3NhZ2UgYXMgR2xvYmFsRXZlbnRzWydpbnRlcm5hbCddWydwYXlsb2FkJ107XG5cdFx0XHRzd2l0Y2ggKHR5cGUpIHtcblx0XHRcdFx0Y2FzZSAnbWV0YVVwZGF0ZWQnOiB7XG5cdFx0XHRcdFx0aWYgKGJvZHkuYmVmb3JlICE9IG51bGwgJiYgYm9keS5iZWZvcmUubmFtZSAhPT0gYm9keS5hZnRlci5uYW1lKSB7XG5cdFx0XHRcdFx0XHRmb3IgKGNvbnN0IGFjY291bnQgb2YgU1lTVEVNX0FDQ09VTlRfVFlQRVMpIHtcblx0XHRcdFx0XHRcdFx0YXdhaXQgdGhpcy51cGRhdGVDb3JyZXNwb25kaW5nVXNlclByb2ZpbGUoYWNjb3VudCwge1xuXHRcdFx0XHRcdFx0XHRcdG5hbWU6IGJvZHkuYWZ0ZXIubmFtZSxcblx0XHRcdFx0XHRcdFx0fSk7XG5cdFx0XHRcdFx0XHR9XG5cdFx0XHRcdFx0fVxuXHRcdFx0XHRcdGJyZWFrO1xuXHRcdFx0XHR9XG5cdFx0XHRcdGRlZmF1bHQ6XG5cdFx0XHRcdFx0YnJlYWs7XG5cdFx0XHR9XG5cdFx0fVxuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBsaXN0KCk6IFByb21pc2U8TWlTeXN0ZW1BY2NvdW50W10+IHtcblx0XHRjb25zdCBhY2NvdW50cyA9IGF3YWl0IHRoaXMuc3lzdGVtQWNjb3VudHNSZXBvc2l0b3J5LmZpbmRCeSh7fSk7XG5cblx0XHRyZXR1cm4gYWNjb3VudHM7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIGZldGNoKHR5cGU6IHR5cGVvZiBTWVNURU1fQUNDT1VOVF9UWVBFU1tudW1iZXJdKTogUHJvbWlzZTxNaUxvY2FsVXNlcj4ge1xuXHRcdGNvbnN0IGNhY2hlZCA9IHRoaXMuY2FjaGUuZ2V0KHR5cGUpO1xuXHRcdGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG5cblx0XHRjb25zdCBzeXN0ZW1BY2NvdW50ID0gYXdhaXQgdGhpcy5zeXN0ZW1BY2NvdW50c1JlcG9zaXRvcnkuZmluZE9uZSh7XG5cdFx0XHR3aGVyZTogeyB0eXBlOiB0eXBlIH0sXG5cdFx0XHRyZWxhdGlvbnM6IFsndXNlciddLFxuXHRcdH0pO1xuXG5cdFx0aWYgKHN5c3RlbUFjY291bnQpIHtcblx0XHRcdHRoaXMuY2FjaGUuc2V0KHR5cGUsIHN5c3RlbUFjY291bnQudXNlciBhcyBNaUxvY2FsVXNlcik7XG5cdFx0XHRyZXR1cm4gc3lzdGVtQWNjb3VudC51c2VyIGFzIE1pTG9jYWxVc2VyO1xuXHRcdH0gZWxzZSB7XG5cdFx0XHRjb25zdCBjcmVhdGVkID0gYXdhaXQgdGhpcy5jcmVhdGVDb3JyZXNwb25kaW5nVXNlcih0eXBlLCB7XG5cdFx0XHRcdHVzZXJuYW1lOiBgc3lzdGVtLiR7dHlwZX1gLCAvLyBOT1RFOiAo44Gn44GN44KM44Gw6YG/44GR44Gf44GE44GMKSAuIOOBjOWQq+OBvuOCjOOCi+OBi+OBqeOBhuOBi+OBp+OCt+OCueODhuODoOOCouOCq+OCpuODs+ODiOOBi+OBqeOBhuOBi+OCkuWIpOWumuOBl+OBpuOBhOOCi+WHpueQhuOCguOBguOCi+OBruOBp+WkieOBiOOBquOBhOOCiOOBhuOBq1xuXHRcdFx0XHRuYW1lOiB0aGlzLm1ldGEubmFtZSxcblx0XHRcdH0pO1xuXHRcdFx0dGhpcy5jYWNoZS5zZXQodHlwZSwgY3JlYXRlZCk7XG5cdFx0XHRyZXR1cm4gY3JlYXRlZDtcblx0XHR9XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHJpdmF0ZSBhc3luYyBjcmVhdGVDb3JyZXNwb25kaW5nVXNlcih0eXBlOiB0eXBlb2YgU1lTVEVNX0FDQ09VTlRfVFlQRVNbbnVtYmVyXSwgZXh0cmE6IHtcblx0XHR1c2VybmFtZTogTWlVc2VyWyd1c2VybmFtZSddO1xuXHRcdG5hbWU/OiBNaVVzZXJbJ25hbWUnXTtcblx0fSk6IFByb21pc2U8TWlMb2NhbFVzZXI+IHtcblx0XHRjb25zdCBwYXNzd29yZCA9IHJhbmRvbVVVSUQoKTtcblxuXHRcdC8vIEdlbmVyYXRlIGhhc2ggb2YgcGFzc3dvcmRcblx0XHRjb25zdCBzYWx0ID0gYXdhaXQgYmNyeXB0LmdlblNhbHQoOCk7XG5cdFx0Y29uc3QgaGFzaCA9IGF3YWl0IGJjcnlwdC5oYXNoKHBhc3N3b3JkLCBzYWx0KTtcblxuXHRcdC8vIEdlbmVyYXRlIHNlY3JldFxuXHRcdGNvbnN0IHNlY3JldCA9IGdlbmVyYXRlTmF0aXZlVXNlclRva2VuKCk7XG5cblx0XHRjb25zdCBrZXlQYWlyID0gYXdhaXQgZ2VuUnNhS2V5UGFpcigpO1xuXG5cdFx0bGV0IGFjY291bnQhOiBNaVVzZXI7XG5cblx0XHQvLyBTdGFydCB0cmFuc2FjdGlvblxuXHRcdGF3YWl0IHRoaXMuZGIudHJhbnNhY3Rpb24oYXN5bmMgdHJhbnNhY3Rpb25hbEVudGl0eU1hbmFnZXIgPT4ge1xuXHRcdFx0Y29uc3QgZXhpc3QgPSBhd2FpdCB0cmFuc2FjdGlvbmFsRW50aXR5TWFuYWdlci5maW5kT25lQnkoTWlVc2VyLCB7XG5cdFx0XHRcdHVzZXJuYW1lTG93ZXI6IGV4dHJhLnVzZXJuYW1lLnRvTG93ZXJDYXNlKCksXG5cdFx0XHRcdGhvc3Q6IElzTnVsbCgpLFxuXHRcdFx0fSk7XG5cblx0XHRcdGlmIChleGlzdCkge1xuXHRcdFx0XHRhY2NvdW50ID0gZXhpc3Q7XG5cdFx0XHRcdHJldHVybjtcblx0XHRcdH1cblxuXHRcdFx0YWNjb3VudCA9IGF3YWl0IHRyYW5zYWN0aW9uYWxFbnRpdHlNYW5hZ2VyLmluc2VydChNaVVzZXIsIHtcblx0XHRcdFx0aWQ6IHRoaXMuaWRTZXJ2aWNlLmdlbigpLFxuXHRcdFx0XHR1c2VybmFtZTogZXh0cmEudXNlcm5hbWUsXG5cdFx0XHRcdHVzZXJuYW1lTG93ZXI6IGV4dHJhLnVzZXJuYW1lLnRvTG93ZXJDYXNlKCksXG5cdFx0XHRcdGhvc3Q6IG51bGwsXG5cdFx0XHRcdHRva2VuOiBzZWNyZXQsXG5cdFx0XHRcdGlzTG9ja2VkOiB0cnVlLFxuXHRcdFx0XHRpc0V4cGxvcmFibGU6IGZhbHNlLFxuXHRcdFx0XHRpc0JvdDogdHJ1ZSxcblx0XHRcdFx0bmFtZTogZXh0cmEubmFtZSxcblx0XHRcdH0pLnRoZW4oeCA9PiB0cmFuc2FjdGlvbmFsRW50aXR5TWFuYWdlci5maW5kT25lQnlPckZhaWwoTWlVc2VyLCB4LmlkZW50aWZpZXJzWzBdKSk7XG5cblx0XHRcdGF3YWl0IHRyYW5zYWN0aW9uYWxFbnRpdHlNYW5hZ2VyLmluc2VydChNaVVzZXJLZXlwYWlyLCB7XG5cdFx0XHRcdHB1YmxpY0tleToga2V5UGFpci5wdWJsaWNLZXksXG5cdFx0XHRcdHByaXZhdGVLZXk6IGtleVBhaXIucHJpdmF0ZUtleSxcblx0XHRcdFx0dXNlcklkOiBhY2NvdW50LmlkLFxuXHRcdFx0fSk7XG5cblx0XHRcdGF3YWl0IHRyYW5zYWN0aW9uYWxFbnRpdHlNYW5hZ2VyLmluc2VydChNaVVzZXJQcm9maWxlLCB7XG5cdFx0XHRcdHVzZXJJZDogYWNjb3VudC5pZCxcblx0XHRcdFx0YXV0b0FjY2VwdEZvbGxvd2VkOiBmYWxzZSxcblx0XHRcdFx0cGFzc3dvcmQ6IGhhc2gsXG5cdFx0XHR9KTtcblxuXHRcdFx0YXdhaXQgdHJhbnNhY3Rpb25hbEVudGl0eU1hbmFnZXIuaW5zZXJ0KE1pVXNlZFVzZXJuYW1lLCB7XG5cdFx0XHRcdGNyZWF0ZWRBdDogbmV3IERhdGUoKSxcblx0XHRcdFx0dXNlcm5hbWU6IGV4dHJhLnVzZXJuYW1lLnRvTG93ZXJDYXNlKCksXG5cdFx0XHR9KTtcblxuXHRcdFx0YXdhaXQgdHJhbnNhY3Rpb25hbEVudGl0eU1hbmFnZXIuaW5zZXJ0KE1pU3lzdGVtQWNjb3VudCwge1xuXHRcdFx0XHRpZDogdGhpcy5pZFNlcnZpY2UuZ2VuKCksXG5cdFx0XHRcdHVzZXJJZDogYWNjb3VudC5pZCxcblx0XHRcdFx0dHlwZTogdHlwZSxcblx0XHRcdH0pO1xuXHRcdH0pO1xuXG5cdFx0cmV0dXJuIGFjY291bnQgYXMgTWlMb2NhbFVzZXI7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIHVwZGF0ZUNvcnJlc3BvbmRpbmdVc2VyUHJvZmlsZSh0eXBlOiB0eXBlb2YgU1lTVEVNX0FDQ09VTlRfVFlQRVNbbnVtYmVyXSwgZXh0cmE6IHtcblx0XHRuYW1lPzogc3RyaW5nIHwgbnVsbDtcblx0XHRkZXNjcmlwdGlvbj86IE1pVXNlclByb2ZpbGVbJ2Rlc2NyaXB0aW9uJ107XG5cdH0pOiBQcm9taXNlPE1pTG9jYWxVc2VyPiB7XG5cdFx0Y29uc3QgdXNlciA9IGF3YWl0IHRoaXMuZmV0Y2godHlwZSk7XG5cblx0XHRjb25zdCB1cGRhdGVzID0ge30gYXMgUGFydGlhbDxNaVVzZXI+O1xuXHRcdGlmIChleHRyYS5uYW1lICE9PSB1bmRlZmluZWQpIHVwZGF0ZXMubmFtZSA9IGV4dHJhLm5hbWU7XG5cblx0XHRpZiAoT2JqZWN0LmtleXModXBkYXRlcykubGVuZ3RoID4gMCkge1xuXHRcdFx0YXdhaXQgdGhpcy51c2Vyc1JlcG9zaXRvcnkudXBkYXRlKHVzZXIuaWQsIHVwZGF0ZXMpO1xuXHRcdH1cblxuXHRcdGNvbnN0IHByb2ZpbGVVcGRhdGVzID0ge30gYXMgUGFydGlhbDxNaVVzZXJQcm9maWxlPjtcblx0XHRpZiAoZXh0cmEuZGVzY3JpcHRpb24gIT09IHVuZGVmaW5lZCkgcHJvZmlsZVVwZGF0ZXMuZGVzY3JpcHRpb24gPSBleHRyYS5kZXNjcmlwdGlvbjtcblxuXHRcdGlmIChPYmplY3Qua2V5cyhwcm9maWxlVXBkYXRlcykubGVuZ3RoID4gMCkge1xuXHRcdFx0YXdhaXQgdGhpcy51c2VyUHJvZmlsZXNSZXBvc2l0b3J5LnVwZGF0ZSh1c2VyLmlkLCBwcm9maWxlVXBkYXRlcyk7XG5cdFx0fVxuXG5cdFx0Y29uc3QgdXBkYXRlZCA9IGF3YWl0IHRoaXMudXNlcnNSZXBvc2l0b3J5LmZpbmRPbmVCeU9yRmFpbCh7IGlkOiB1c2VyLmlkIH0pIGFzIE1pTG9jYWxVc2VyO1xuXHRcdHRoaXMuY2FjaGUuc2V0KHR5cGUsIHVwZGF0ZWQpO1xuXG5cdFx0cmV0dXJuIHVwZGF0ZWQ7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGRpc3Bvc2UoKTogdm9pZCB7XG5cdFx0dGhpcy5yZWRpc0ZvclN1Yi5vZmYoJ21lc3NhZ2UnLCB0aGlzLm9uTWVzc2FnZSk7XG5cdFx0dGhpcy5jYWNoZS5kaXNwb3NlKCk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIG9uQXBwbGljYXRpb25TaHV0ZG93bihzaWduYWw/OiBzdHJpbmcpOiB2b2lkIHtcblx0XHR0aGlzLmRpc3Bvc2UoKTtcblx0fVxufVxuIl0sIm5hbWVzIjpbInJhbmRvbVVVSUQiLCJJbmplY3QiLCJJbmplY3RhYmxlIiwiRGF0YVNvdXJjZSIsIklzTnVsbCIsIlJlZGlzIiwiYmNyeXB0IiwiTWlVc2VyIiwiTWlTeXN0ZW1BY2NvdW50IiwiTWlVc2VkVXNlcm5hbWUiLCJNaVVzZXJLZXlwYWlyIiwiTWlVc2VyUHJvZmlsZSIsIk1lbW9yeUtWQ2FjaGUiLCJESSIsImJpbmRUaGlzIiwiZ2VuZXJhdGVOYXRpdmVVc2VyVG9rZW4iLCJJZFNlcnZpY2UiLCJnZW5Sc2FLZXlQYWlyIiwiU1lTVEVNX0FDQ09VTlRfVFlQRVMiLCJTeXN0ZW1BY2NvdW50U2VydmljZSIsImNhY2hlIiwicmVkaXNGb3JTdWIiLCJkYiIsIm1ldGEiLCJzeXN0ZW1BY2NvdW50c1JlcG9zaXRvcnkiLCJ1c2Vyc1JlcG9zaXRvcnkiLCJ1c2VyUHJvZmlsZXNSZXBvc2l0b3J5IiwiaWRTZXJ2aWNlIiwib24iLCJvbk1lc3NhZ2UiLCJfIiwiZGF0YSIsIm9iaiIsIkpTT04iLCJwYXJzZSIsImNoYW5uZWwiLCJ0eXBlIiwiYm9keSIsIm1lc3NhZ2UiLCJiZWZvcmUiLCJuYW1lIiwiYWZ0ZXIiLCJhY2NvdW50IiwidXBkYXRlQ29ycmVzcG9uZGluZ1VzZXJQcm9maWxlIiwibGlzdCIsImFjY291bnRzIiwiZmluZEJ5IiwiZmV0Y2giLCJjYWNoZWQiLCJnZXQiLCJzeXN0ZW1BY2NvdW50IiwiZmluZE9uZSIsIndoZXJlIiwicmVsYXRpb25zIiwic2V0IiwidXNlciIsImNyZWF0ZWQiLCJjcmVhdGVDb3JyZXNwb25kaW5nVXNlciIsInVzZXJuYW1lIiwiZXh0cmEiLCJwYXNzd29yZCIsInNhbHQiLCJnZW5TYWx0IiwiaGFzaCIsInNlY3JldCIsImtleVBhaXIiLCJ0cmFuc2FjdGlvbiIsInRyYW5zYWN0aW9uYWxFbnRpdHlNYW5hZ2VyIiwiZXhpc3QiLCJmaW5kT25lQnkiLCJ1c2VybmFtZUxvd2VyIiwidG9Mb3dlckNhc2UiLCJob3N0IiwiaW5zZXJ0IiwiaWQiLCJnZW4iLCJ0b2tlbiIsImlzTG9ja2VkIiwiaXNFeHBsb3JhYmxlIiwiaXNCb3QiLCJ0aGVuIiwieCIsImZpbmRPbmVCeU9yRmFpbCIsImlkZW50aWZpZXJzIiwicHVibGljS2V5IiwicHJpdmF0ZUtleSIsInVzZXJJZCIsImF1dG9BY2NlcHRGb2xsb3dlZCIsImNyZWF0ZWRBdCIsIkRhdGUiLCJ1cGRhdGVzIiwidW5kZWZpbmVkIiwiT2JqZWN0Iiwia2V5cyIsImxlbmd0aCIsInVwZGF0ZSIsInByb2ZpbGVVcGRhdGVzIiwiZGVzY3JpcHRpb24iLCJ1cGRhdGVkIiwiZGlzcG9zZSIsIm9mZiIsIm9uQXBwbGljYXRpb25TaHV0ZG93biIsInNpZ25hbCJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxVQUFVLFFBQVEsY0FBYztBQUN6QyxTQUFTQyxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFFcEQsU0FBU0MsVUFBVSxFQUFFQyxNQUFNLFFBQVEsVUFBVTtBQUM3QyxZQUFZQyxXQUFXLFVBQVU7QUFDakMsT0FBT0MsWUFBWSxXQUFXO0FBQzlCLFNBQXNCQyxNQUFNLFFBQVEsb0JBQW1CO0FBQ3ZELFNBQVNDLGVBQWUsRUFBRUMsY0FBYyxFQUFFQyxhQUFhLEVBQUVDLGFBQWEsUUFBNkQsaUJBQWdCO0FBR25KLFNBQVNDLGFBQWEsUUFBUSxtQkFBa0I7QUFDaEQsU0FBU0MsRUFBRSxRQUFRLG1CQUFrQjtBQUNyQyxTQUFTQyxRQUFRLFFBQVEsbUJBQWtCO0FBQzNDLFNBQVNDLHVCQUF1QixRQUFRLG1CQUFrQjtBQUMxRCxTQUFTQyxTQUFTLFFBQVEsaUJBQXNCO0FBQ2hELFNBQVNDLGFBQWEsUUFBUSwwQkFBeUI7QUFFdkQsT0FBTyxNQUFNQyx1QkFBdUI7SUFBQztJQUFTO0lBQVM7Q0FBUSxDQUFVO0FBR3pFLE9BQU8sTUFBTUM7Ozs7Ozs7O0lBQ0pDLE1BQWtDO0lBRTFDLFlBQ0MsQUFDUUMsV0FBd0IsRUFFaEMsQUFDUUMsRUFBYyxFQUV0QixBQUNRQyxJQUFZLEVBRXBCLEFBQ1FDLHdCQUFrRCxFQUUxRCxBQUNRQyxlQUFnQyxFQUV4QyxBQUNRQyxzQkFBOEMsRUFFdEQsQUFBUUMsU0FBb0IsQ0FDM0I7YUFsQk9OLGNBQUFBO2FBR0FDLEtBQUFBO2FBR0FDLE9BQUFBO2FBR0FDLDJCQUFBQTthQUdBQyxrQkFBQUE7YUFHQUMseUJBQUFBO2FBRUFDLFlBQUFBO1FBRVIsSUFBSSxDQUFDUCxLQUFLLEdBQUcsSUFBSVIsY0FBMkIsT0FBTyxLQUFLLEtBQUssTUFBTTtRQUVuRSxJQUFJLENBQUNTLFdBQVcsQ0FBQ08sRUFBRSxDQUFDLFdBQVcsSUFBSSxDQUFDQyxTQUFTO0lBQzlDO0lBRUEsTUFDY0EsVUFBVUMsQ0FBUyxFQUFFQyxJQUFZLEVBQWlCO1FBQy9ELE1BQU1DLE1BQU1DLEtBQUtDLEtBQUssQ0FBQ0g7UUFFdkIsSUFBSUMsSUFBSUcsT0FBTyxLQUFLLFlBQVk7WUFDL0IsTUFBTSxFQUFFQyxJQUFJLEVBQUVDLElBQUksRUFBRSxHQUFHTCxJQUFJTSxPQUFPO1lBQ2xDLE9BQVFGO2dCQUNQLEtBQUs7b0JBQWU7d0JBQ25CLElBQUlDLEtBQUtFLE1BQU0sSUFBSSxRQUFRRixLQUFLRSxNQUFNLENBQUNDLElBQUksS0FBS0gsS0FBS0ksS0FBSyxDQUFDRCxJQUFJLEVBQUU7NEJBQ2hFLEtBQUssTUFBTUUsV0FBV3hCLHFCQUFzQjtnQ0FDM0MsTUFBTSxJQUFJLENBQUN5Qiw4QkFBOEIsQ0FBQ0QsU0FBUztvQ0FDbERGLE1BQU1ILEtBQUtJLEtBQUssQ0FBQ0QsSUFBSTtnQ0FDdEI7NEJBQ0Q7d0JBQ0Q7d0JBQ0E7b0JBQ0Q7Z0JBQ0E7b0JBQ0M7WUFDRjtRQUNEO0lBQ0Q7SUFFQSxNQUNhSSxPQUFtQztRQUMvQyxNQUFNQyxXQUFXLE1BQU0sSUFBSSxDQUFDckIsd0JBQXdCLENBQUNzQixNQUFNLENBQUMsQ0FBQztRQUU3RCxPQUFPRDtJQUNSO0lBRUEsTUFDYUUsTUFBTVgsSUFBeUMsRUFBd0I7UUFDbkYsTUFBTVksU0FBUyxJQUFJLENBQUM1QixLQUFLLENBQUM2QixHQUFHLENBQUNiO1FBQzlCLElBQUlZLFFBQVEsT0FBT0E7UUFFbkIsTUFBTUUsZ0JBQWdCLE1BQU0sSUFBSSxDQUFDMUIsd0JBQXdCLENBQUMyQixPQUFPLENBQUM7WUFDakVDLE9BQU87Z0JBQUVoQixNQUFNQTtZQUFLO1lBQ3BCaUIsV0FBVztnQkFBQzthQUFPO1FBQ3BCO1FBRUEsSUFBSUgsZUFBZTtZQUNsQixJQUFJLENBQUM5QixLQUFLLENBQUNrQyxHQUFHLENBQUNsQixNQUFNYyxjQUFjSyxJQUFJO1lBQ3ZDLE9BQU9MLGNBQWNLLElBQUk7UUFDMUIsT0FBTztZQUNOLE1BQU1DLFVBQVUsTUFBTSxJQUFJLENBQUNDLHVCQUF1QixDQUFDckIsTUFBTTtnQkFDeERzQixVQUFVLENBQUMsT0FBTyxFQUFFdEIsTUFBTTtnQkFDMUJJLE1BQU0sSUFBSSxDQUFDakIsSUFBSSxDQUFDaUIsSUFBSTtZQUNyQjtZQUNBLElBQUksQ0FBQ3BCLEtBQUssQ0FBQ2tDLEdBQUcsQ0FBQ2xCLE1BQU1vQjtZQUNyQixPQUFPQTtRQUNSO0lBQ0Q7SUFFQSxNQUNjQyx3QkFBd0JyQixJQUF5QyxFQUFFdUIsS0FHaEYsRUFBd0I7UUFDeEIsTUFBTUMsV0FBVzVEO1FBRWpCLDRCQUE0QjtRQUM1QixNQUFNNkQsT0FBTyxNQUFNdkQsT0FBT3dELE9BQU8sQ0FBQztRQUNsQyxNQUFNQyxPQUFPLE1BQU16RCxPQUFPeUQsSUFBSSxDQUFDSCxVQUFVQztRQUV6QyxrQkFBa0I7UUFDbEIsTUFBTUcsU0FBU2pEO1FBRWYsTUFBTWtELFVBQVUsTUFBTWhEO1FBRXRCLElBQUl5QjtRQUVKLG9CQUFvQjtRQUNwQixNQUFNLElBQUksQ0FBQ3BCLEVBQUUsQ0FBQzRDLFdBQVcsQ0FBQyxPQUFNQztZQUMvQixNQUFNQyxRQUFRLE1BQU1ELDJCQUEyQkUsU0FBUyxDQUFDOUQsUUFBUTtnQkFDaEUrRCxlQUFlWCxNQUFNRCxRQUFRLENBQUNhLFdBQVc7Z0JBQ3pDQyxNQUFNcEU7WUFDUDtZQUVBLElBQUlnRSxPQUFPO2dCQUNWMUIsVUFBVTBCO2dCQUNWO1lBQ0Q7WUFFQTFCLFVBQVUsTUFBTXlCLDJCQUEyQk0sTUFBTSxDQUFDbEUsUUFBUTtnQkFDekRtRSxJQUFJLElBQUksQ0FBQy9DLFNBQVMsQ0FBQ2dELEdBQUc7Z0JBQ3RCakIsVUFBVUMsTUFBTUQsUUFBUTtnQkFDeEJZLGVBQWVYLE1BQU1ELFFBQVEsQ0FBQ2EsV0FBVztnQkFDekNDLE1BQU07Z0JBQ05JLE9BQU9aO2dCQUNQYSxVQUFVO2dCQUNWQyxjQUFjO2dCQUNkQyxPQUFPO2dCQUNQdkMsTUFBTW1CLE1BQU1uQixJQUFJO1lBQ2pCLEdBQUd3QyxJQUFJLENBQUNDLENBQUFBLElBQUtkLDJCQUEyQmUsZUFBZSxDQUFDM0UsUUFBUTBFLEVBQUVFLFdBQVcsQ0FBQyxFQUFFO1lBRWhGLE1BQU1oQiwyQkFBMkJNLE1BQU0sQ0FBQy9ELGVBQWU7Z0JBQ3REMEUsV0FBV25CLFFBQVFtQixTQUFTO2dCQUM1QkMsWUFBWXBCLFFBQVFvQixVQUFVO2dCQUM5QkMsUUFBUTVDLFFBQVFnQyxFQUFFO1lBQ25CO1lBRUEsTUFBTVAsMkJBQTJCTSxNQUFNLENBQUM5RCxlQUFlO2dCQUN0RDJFLFFBQVE1QyxRQUFRZ0MsRUFBRTtnQkFDbEJhLG9CQUFvQjtnQkFDcEIzQixVQUFVRztZQUNYO1lBRUEsTUFBTUksMkJBQTJCTSxNQUFNLENBQUNoRSxnQkFBZ0I7Z0JBQ3ZEK0UsV0FBVyxJQUFJQztnQkFDZi9CLFVBQVVDLE1BQU1ELFFBQVEsQ0FBQ2EsV0FBVztZQUNyQztZQUVBLE1BQU1KLDJCQUEyQk0sTUFBTSxDQUFDakUsaUJBQWlCO2dCQUN4RGtFLElBQUksSUFBSSxDQUFDL0MsU0FBUyxDQUFDZ0QsR0FBRztnQkFDdEJXLFFBQVE1QyxRQUFRZ0MsRUFBRTtnQkFDbEJ0QyxNQUFNQTtZQUNQO1FBQ0Q7UUFFQSxPQUFPTTtJQUNSO0lBRUEsTUFDYUMsK0JBQStCUCxJQUF5QyxFQUFFdUIsS0FHdEYsRUFBd0I7UUFDeEIsTUFBTUosT0FBTyxNQUFNLElBQUksQ0FBQ1IsS0FBSyxDQUFDWDtRQUU5QixNQUFNc0QsVUFBVSxDQUFDO1FBQ2pCLElBQUkvQixNQUFNbkIsSUFBSSxLQUFLbUQsV0FBV0QsUUFBUWxELElBQUksR0FBR21CLE1BQU1uQixJQUFJO1FBRXZELElBQUlvRCxPQUFPQyxJQUFJLENBQUNILFNBQVNJLE1BQU0sR0FBRyxHQUFHO1lBQ3BDLE1BQU0sSUFBSSxDQUFDckUsZUFBZSxDQUFDc0UsTUFBTSxDQUFDeEMsS0FBS21CLEVBQUUsRUFBRWdCO1FBQzVDO1FBRUEsTUFBTU0saUJBQWlCLENBQUM7UUFDeEIsSUFBSXJDLE1BQU1zQyxXQUFXLEtBQUtOLFdBQVdLLGVBQWVDLFdBQVcsR0FBR3RDLE1BQU1zQyxXQUFXO1FBRW5GLElBQUlMLE9BQU9DLElBQUksQ0FBQ0csZ0JBQWdCRixNQUFNLEdBQUcsR0FBRztZQUMzQyxNQUFNLElBQUksQ0FBQ3BFLHNCQUFzQixDQUFDcUUsTUFBTSxDQUFDeEMsS0FBS21CLEVBQUUsRUFBRXNCO1FBQ25EO1FBRUEsTUFBTUUsVUFBVSxNQUFNLElBQUksQ0FBQ3pFLGVBQWUsQ0FBQ3lELGVBQWUsQ0FBQztZQUFFUixJQUFJbkIsS0FBS21CLEVBQUU7UUFBQztRQUN6RSxJQUFJLENBQUN0RCxLQUFLLENBQUNrQyxHQUFHLENBQUNsQixNQUFNOEQ7UUFFckIsT0FBT0E7SUFDUjtJQUdPQyxVQUFnQjtRQUN0QixJQUFJLENBQUM5RSxXQUFXLENBQUMrRSxHQUFHLENBQUMsV0FBVyxJQUFJLENBQUN2RSxTQUFTO1FBQzlDLElBQUksQ0FBQ1QsS0FBSyxDQUFDK0UsT0FBTztJQUNuQjtJQUdPRSxzQkFBc0JDLE1BQWUsRUFBUTtRQUNuRCxJQUFJLENBQUNILE9BQU87SUFDYjtBQUNEOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OzJDQVRtQjs7Ozs7Ozs7MkNBTTZCOzs7OzJCQXJMbkM5RTsyQkFHQUM7MkJBR0FDOzJCQUdBQzsyQkFHQUM7MkJBR0FDOzs7cURBZGdCLHVDQUFBIn0=