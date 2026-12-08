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
 */ import { URL } from "node:url";
import { Inject, Injectable } from "@nestjs/common";
import chalk from "chalk";
import { IsNull } from "typeorm";
import { DI } from "../di-symbols.js";
import { UtilityService } from "./UtilityService.js";
import { WebfingerService } from "./WebfingerService.js";
import { RemoteLoggerService } from "./RemoteLoggerService.js";
import { ApDbResolverService } from "./activitypub/ApDbResolverService.js";
import { ApPersonService } from "./activitypub/models/ApPersonService.js";
import { bindThis } from "../decorators.js";
export class RemoteUserResolveService {
    config;
    usersRepository;
    utilityService;
    webfingerService;
    remoteLoggerService;
    apDbResolverService;
    apPersonService;
    logger;
    constructor(config, usersRepository, utilityService, webfingerService, remoteLoggerService, apDbResolverService, apPersonService){
        this.config = config;
        this.usersRepository = usersRepository;
        this.utilityService = utilityService;
        this.webfingerService = webfingerService;
        this.remoteLoggerService = remoteLoggerService;
        this.apDbResolverService = apDbResolverService;
        this.apPersonService = apPersonService;
        this.logger = this.remoteLoggerService.logger.createSubLogger('resolve-user');
    }
    async resolveUser(username, host) {
        const usernameLower = username.toLowerCase();
        if (host == null) {
            this.logger.info(`return local user: ${usernameLower}`);
            return await this.usersRepository.findOneBy({
                usernameLower,
                host: IsNull()
            }).then((u)=>{
                if (u == null) {
                    throw new Error('user not found');
                } else {
                    return u;
                }
            });
        }
        host = this.utilityService.toPuny(host);
        if (host === this.utilityService.toPuny(this.config.host)) {
            this.logger.info(`return local user: ${usernameLower}`);
            return await this.usersRepository.findOneBy({
                usernameLower,
                host: IsNull()
            }).then((u)=>{
                if (u == null) {
                    throw new Error('user not found');
                } else {
                    return u;
                }
            });
        }
        const user = await this.usersRepository.findOneBy({
            usernameLower,
            host
        });
        const acctLower = `${usernameLower}@${host}`;
        if (user == null) {
            const self = await this.resolveSelf(acctLower);
            if (this.utilityService.isUriLocal(self.href)) {
                const local = this.apDbResolverService.parseUri(self.href);
                if (local.local && local.type === 'users') {
                    // the LR points to local
                    return await this.apDbResolverService.getUserFromApId(self.href).then((u)=>{
                        if (u == null) {
                            throw new Error('local user not found');
                        } else {
                            return u;
                        }
                    });
                }
            }
            this.logger.succ(`return new remote user: ${chalk.magenta(acctLower)}`);
            return await this.apPersonService.createPerson(self.href);
        }
        // ユーザー情報が古い場合は、WebFingerからやりなおして返す
        if (user.lastFetchedAt == null || Date.now() - user.lastFetchedAt.getTime() > 1000 * 60 * 60 * 24) {
            // 繋がらないインスタンスに何回も試行するのを防ぐ, 後続の同様処理の連続試行を防ぐ ため 試行前にも更新する
            await this.usersRepository.update(user.id, {
                lastFetchedAt: new Date()
            });
            this.logger.info(`try resync: ${acctLower}`);
            const self = await this.resolveSelf(acctLower);
            if (user.uri !== self.href) {
                // if uri mismatch, Fix (user@host <=> AP's Person id(RemoteUser.uri)) mapping.
                this.logger.info(`uri missmatch: ${acctLower}`);
                this.logger.info(`recovery missmatch uri for (username=${username}, host=${host}) from ${user.uri} to ${self.href}`);
                // validate uri
                const uri = new URL(self.href);
                if (uri.hostname !== host) {
                    throw new Error('Invalid uri');
                }
                await this.usersRepository.update({
                    usernameLower,
                    host: host
                }, {
                    uri: self.href
                });
            } else {
                this.logger.info(`uri is fine: ${acctLower}`);
            }
            await this.apPersonService.updatePerson(self.href);
            this.logger.info(`return resynced remote user: ${acctLower}`);
            return await this.usersRepository.findOneBy({
                uri: self.href
            }).then((u)=>{
                if (u == null) {
                    throw new Error('user not found');
                } else {
                    return u;
                }
            });
        }
        this.logger.info(`return existing remote user: ${acctLower}`);
        return user;
    }
    async resolveSelf(acctLower) {
        this.logger.info(`WebFinger for ${chalk.yellow(acctLower)}`);
        const finger = await this.webfingerService.webfinger(acctLower).catch((err)=>{
            this.logger.error(`Failed to WebFinger for ${chalk.yellow(acctLower)}: ${err.statusCode ?? err.message}`);
            throw new Error(`Failed to WebFinger for ${acctLower}: ${err.statusCode ?? err.message}`);
        });
        const self = finger.links.find((link)=>link.rel != null && link.rel.toLowerCase() === 'self');
        if (!self) {
            this.logger.error(`Failed to WebFinger for ${chalk.yellow(acctLower)}: self link not found`);
            throw new Error('self link not found');
        }
        return self;
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], RemoteUserResolveService.prototype, "resolveUser", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String
    ]),
    _ts_metadata("design:returntype", Promise)
], RemoteUserResolveService.prototype, "resolveSelf", null);
RemoteUserResolveService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.config)),
    _ts_param(1, Inject(DI.usersRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Config === "undefined" ? Object : Config,
        typeof UsersRepository === "undefined" ? Object : UsersRepository,
        typeof UtilityService === "undefined" ? Object : UtilityService,
        typeof WebfingerService === "undefined" ? Object : WebfingerService,
        typeof RemoteLoggerService === "undefined" ? Object : RemoteLoggerService,
        typeof ApDbResolverService === "undefined" ? Object : ApDbResolverService,
        typeof ApPersonService === "undefined" ? Object : ApPersonService
    ])
], RemoteUserResolveService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9jb3JlL1JlbW90ZVVzZXJSZXNvbHZlU2VydmljZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgVVJMIH0gZnJvbSAnbm9kZTp1cmwnO1xuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IGNoYWxrIGZyb20gJ2NoYWxrJztcbmltcG9ydCB7IElzTnVsbCB9IGZyb20gJ3R5cGVvcm0nO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHR5cGUgeyBVc2Vyc1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB0eXBlIHsgTWlMb2NhbFVzZXIsIE1pUmVtb3RlVXNlciB9IGZyb20gJ0AvbW9kZWxzL1VzZXIuanMnO1xuaW1wb3J0IHR5cGUgeyBDb25maWcgfSBmcm9tICdAL2NvbmZpZy5qcyc7XG5pbXBvcnQgdHlwZSBMb2dnZXIgZnJvbSAnQC9sb2dnZXIuanMnO1xuaW1wb3J0IHsgVXRpbGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvVXRpbGl0eVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgSUxpbmssIFdlYmZpbmdlclNlcnZpY2UgfSBmcm9tICdAL2NvcmUvV2ViZmluZ2VyU2VydmljZS5qcyc7XG5pbXBvcnQgeyBSZW1vdGVMb2dnZXJTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1JlbW90ZUxvZ2dlclNlcnZpY2UuanMnO1xuaW1wb3J0IHsgQXBEYlJlc29sdmVyU2VydmljZSB9IGZyb20gJ0AvY29yZS9hY3Rpdml0eXB1Yi9BcERiUmVzb2x2ZXJTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEFwUGVyc29uU2VydmljZSB9IGZyb20gJ0AvY29yZS9hY3Rpdml0eXB1Yi9tb2RlbHMvQXBQZXJzb25TZXJ2aWNlLmpzJztcbmltcG9ydCB7IGJpbmRUaGlzIH0gZnJvbSAnQC9kZWNvcmF0b3JzLmpzJztcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGNsYXNzIFJlbW90ZVVzZXJSZXNvbHZlU2VydmljZSB7XG5cdHByaXZhdGUgbG9nZ2VyOiBMb2dnZXI7XG5cblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5jb25maWcpXG5cdFx0cHJpdmF0ZSBjb25maWc6IENvbmZpZyxcblxuXHRcdEBJbmplY3QoREkudXNlcnNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgdXNlcnNSZXBvc2l0b3J5OiBVc2Vyc1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIHV0aWxpdHlTZXJ2aWNlOiBVdGlsaXR5U2VydmljZSxcblx0XHRwcml2YXRlIHdlYmZpbmdlclNlcnZpY2U6IFdlYmZpbmdlclNlcnZpY2UsXG5cdFx0cHJpdmF0ZSByZW1vdGVMb2dnZXJTZXJ2aWNlOiBSZW1vdGVMb2dnZXJTZXJ2aWNlLFxuXHRcdHByaXZhdGUgYXBEYlJlc29sdmVyU2VydmljZTogQXBEYlJlc29sdmVyU2VydmljZSxcblx0XHRwcml2YXRlIGFwUGVyc29uU2VydmljZTogQXBQZXJzb25TZXJ2aWNlLFxuXHQpIHtcblx0XHR0aGlzLmxvZ2dlciA9IHRoaXMucmVtb3RlTG9nZ2VyU2VydmljZS5sb2dnZXIuY3JlYXRlU3ViTG9nZ2VyKCdyZXNvbHZlLXVzZXInKTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgcmVzb2x2ZVVzZXIodXNlcm5hbWU6IHN0cmluZywgaG9zdDogc3RyaW5nIHwgbnVsbCk6IFByb21pc2U8TWlMb2NhbFVzZXIgfCBNaVJlbW90ZVVzZXI+IHtcblx0XHRjb25zdCB1c2VybmFtZUxvd2VyID0gdXNlcm5hbWUudG9Mb3dlckNhc2UoKTtcblxuXHRcdGlmIChob3N0ID09IG51bGwpIHtcblx0XHRcdHRoaXMubG9nZ2VyLmluZm8oYHJldHVybiBsb2NhbCB1c2VyOiAke3VzZXJuYW1lTG93ZXJ9YCk7XG5cdFx0XHRyZXR1cm4gYXdhaXQgdGhpcy51c2Vyc1JlcG9zaXRvcnkuZmluZE9uZUJ5KHsgdXNlcm5hbWVMb3dlciwgaG9zdDogSXNOdWxsKCkgfSkudGhlbih1ID0+IHtcblx0XHRcdFx0aWYgKHUgPT0gbnVsbCkge1xuXHRcdFx0XHRcdHRocm93IG5ldyBFcnJvcigndXNlciBub3QgZm91bmQnKTtcblx0XHRcdFx0fSBlbHNlIHtcblx0XHRcdFx0XHRyZXR1cm4gdTtcblx0XHRcdFx0fVxuXHRcdFx0fSkgYXMgTWlMb2NhbFVzZXI7XG5cdFx0fVxuXG5cdFx0aG9zdCA9IHRoaXMudXRpbGl0eVNlcnZpY2UudG9QdW55KGhvc3QpO1xuXG5cdFx0aWYgKGhvc3QgPT09IHRoaXMudXRpbGl0eVNlcnZpY2UudG9QdW55KHRoaXMuY29uZmlnLmhvc3QpKSB7XG5cdFx0XHR0aGlzLmxvZ2dlci5pbmZvKGByZXR1cm4gbG9jYWwgdXNlcjogJHt1c2VybmFtZUxvd2VyfWApO1xuXHRcdFx0cmV0dXJuIGF3YWl0IHRoaXMudXNlcnNSZXBvc2l0b3J5LmZpbmRPbmVCeSh7IHVzZXJuYW1lTG93ZXIsIGhvc3Q6IElzTnVsbCgpIH0pLnRoZW4odSA9PiB7XG5cdFx0XHRcdGlmICh1ID09IG51bGwpIHtcblx0XHRcdFx0XHR0aHJvdyBuZXcgRXJyb3IoJ3VzZXIgbm90IGZvdW5kJyk7XG5cdFx0XHRcdH0gZWxzZSB7XG5cdFx0XHRcdFx0cmV0dXJuIHU7XG5cdFx0XHRcdH1cblx0XHRcdH0pIGFzIE1pTG9jYWxVc2VyO1xuXHRcdH1cblxuXHRcdGNvbnN0IHVzZXIgPSBhd2FpdCB0aGlzLnVzZXJzUmVwb3NpdG9yeS5maW5kT25lQnkoeyB1c2VybmFtZUxvd2VyLCBob3N0IH0pIGFzIE1pUmVtb3RlVXNlciB8IG51bGw7XG5cblx0XHRjb25zdCBhY2N0TG93ZXIgPSBgJHt1c2VybmFtZUxvd2VyfUAke2hvc3R9YDtcblxuXHRcdGlmICh1c2VyID09IG51bGwpIHtcblx0XHRcdGNvbnN0IHNlbGYgPSBhd2FpdCB0aGlzLnJlc29sdmVTZWxmKGFjY3RMb3dlcik7XG5cblx0XHRcdGlmICh0aGlzLnV0aWxpdHlTZXJ2aWNlLmlzVXJpTG9jYWwoc2VsZi5ocmVmKSkge1xuXHRcdFx0XHRjb25zdCBsb2NhbCA9IHRoaXMuYXBEYlJlc29sdmVyU2VydmljZS5wYXJzZVVyaShzZWxmLmhyZWYpO1xuXHRcdFx0XHRpZiAobG9jYWwubG9jYWwgJiYgbG9jYWwudHlwZSA9PT0gJ3VzZXJzJykge1xuXHRcdFx0XHRcdC8vIHRoZSBMUiBwb2ludHMgdG8gbG9jYWxcblx0XHRcdFx0XHRyZXR1cm4gKGF3YWl0IHRoaXMuYXBEYlJlc29sdmVyU2VydmljZVxuXHRcdFx0XHRcdFx0LmdldFVzZXJGcm9tQXBJZChzZWxmLmhyZWYpXG5cdFx0XHRcdFx0XHQudGhlbigodSkgPT4ge1xuXHRcdFx0XHRcdFx0XHRpZiAodSA9PSBudWxsKSB7XG5cdFx0XHRcdFx0XHRcdFx0dGhyb3cgbmV3IEVycm9yKCdsb2NhbCB1c2VyIG5vdCBmb3VuZCcpO1xuXHRcdFx0XHRcdFx0XHR9IGVsc2Uge1xuXHRcdFx0XHRcdFx0XHRcdHJldHVybiB1O1xuXHRcdFx0XHRcdFx0XHR9XG5cdFx0XHRcdFx0XHR9KSkgYXMgTWlMb2NhbFVzZXI7XG5cdFx0XHRcdH1cblx0XHRcdH1cblxuXHRcdFx0dGhpcy5sb2dnZXIuc3VjYyhgcmV0dXJuIG5ldyByZW1vdGUgdXNlcjogJHtjaGFsay5tYWdlbnRhKGFjY3RMb3dlcil9YCk7XG5cdFx0XHRyZXR1cm4gYXdhaXQgdGhpcy5hcFBlcnNvblNlcnZpY2UuY3JlYXRlUGVyc29uKHNlbGYuaHJlZik7XG5cdFx0fVxuXG5cdFx0Ly8g44Om44O844K244O85oOF5aCx44GM5Y+k44GE5aC05ZCI44Gv44CBV2ViRmluZ2Vy44GL44KJ44KE44KK44Gq44GK44GX44Gm6L+U44GZXG5cdFx0aWYgKHVzZXIubGFzdEZldGNoZWRBdCA9PSBudWxsIHx8IERhdGUubm93KCkgLSB1c2VyLmxhc3RGZXRjaGVkQXQuZ2V0VGltZSgpID4gMTAwMCAqIDYwICogNjAgKiAyNCkge1xuXHRcdFx0Ly8g57mL44GM44KJ44Gq44GE44Kk44Oz44K544K/44Oz44K544Gr5L2V5Zue44KC6Kmm6KGM44GZ44KL44Gu44KS6Ziy44GQLCDlvozntprjga7lkIzmp5jlh6bnkIbjga7pgKPntproqabooYzjgpLpmLLjgZAg44Gf44KBIOippuihjOWJjeOBq+OCguabtOaWsOOBmeOCi1xuXHRcdFx0YXdhaXQgdGhpcy51c2Vyc1JlcG9zaXRvcnkudXBkYXRlKHVzZXIuaWQsIHtcblx0XHRcdFx0bGFzdEZldGNoZWRBdDogbmV3IERhdGUoKSxcblx0XHRcdH0pO1xuXG5cdFx0XHR0aGlzLmxvZ2dlci5pbmZvKGB0cnkgcmVzeW5jOiAke2FjY3RMb3dlcn1gKTtcblx0XHRcdGNvbnN0IHNlbGYgPSBhd2FpdCB0aGlzLnJlc29sdmVTZWxmKGFjY3RMb3dlcik7XG5cblx0XHRcdGlmICh1c2VyLnVyaSAhPT0gc2VsZi5ocmVmKSB7XG5cdFx0XHRcdC8vIGlmIHVyaSBtaXNtYXRjaCwgRml4ICh1c2VyQGhvc3QgPD0+IEFQJ3MgUGVyc29uIGlkKFJlbW90ZVVzZXIudXJpKSkgbWFwcGluZy5cblx0XHRcdFx0dGhpcy5sb2dnZXIuaW5mbyhgdXJpIG1pc3NtYXRjaDogJHthY2N0TG93ZXJ9YCk7XG5cdFx0XHRcdHRoaXMubG9nZ2VyLmluZm8oYHJlY292ZXJ5IG1pc3NtYXRjaCB1cmkgZm9yICh1c2VybmFtZT0ke3VzZXJuYW1lfSwgaG9zdD0ke2hvc3R9KSBmcm9tICR7dXNlci51cml9IHRvICR7c2VsZi5ocmVmfWApO1xuXG5cdFx0XHRcdC8vIHZhbGlkYXRlIHVyaVxuXHRcdFx0XHRjb25zdCB1cmkgPSBuZXcgVVJMKHNlbGYuaHJlZik7XG5cdFx0XHRcdGlmICh1cmkuaG9zdG5hbWUgIT09IGhvc3QpIHtcblx0XHRcdFx0XHR0aHJvdyBuZXcgRXJyb3IoJ0ludmFsaWQgdXJpJyk7XG5cdFx0XHRcdH1cblxuXHRcdFx0XHRhd2FpdCB0aGlzLnVzZXJzUmVwb3NpdG9yeS51cGRhdGUoe1xuXHRcdFx0XHRcdHVzZXJuYW1lTG93ZXIsXG5cdFx0XHRcdFx0aG9zdDogaG9zdCxcblx0XHRcdFx0fSwge1xuXHRcdFx0XHRcdHVyaTogc2VsZi5ocmVmLFxuXHRcdFx0XHR9KTtcblx0XHRcdH0gZWxzZSB7XG5cdFx0XHRcdHRoaXMubG9nZ2VyLmluZm8oYHVyaSBpcyBmaW5lOiAke2FjY3RMb3dlcn1gKTtcblx0XHRcdH1cblxuXHRcdFx0YXdhaXQgdGhpcy5hcFBlcnNvblNlcnZpY2UudXBkYXRlUGVyc29uKHNlbGYuaHJlZik7XG5cblx0XHRcdHRoaXMubG9nZ2VyLmluZm8oYHJldHVybiByZXN5bmNlZCByZW1vdGUgdXNlcjogJHthY2N0TG93ZXJ9YCk7XG5cdFx0XHRyZXR1cm4gYXdhaXQgdGhpcy51c2Vyc1JlcG9zaXRvcnkuZmluZE9uZUJ5KHsgdXJpOiBzZWxmLmhyZWYgfSkudGhlbih1ID0+IHtcblx0XHRcdFx0aWYgKHUgPT0gbnVsbCkge1xuXHRcdFx0XHRcdHRocm93IG5ldyBFcnJvcigndXNlciBub3QgZm91bmQnKTtcblx0XHRcdFx0fSBlbHNlIHtcblx0XHRcdFx0XHRyZXR1cm4gdSBhcyBNaUxvY2FsVXNlciB8IE1pUmVtb3RlVXNlcjtcblx0XHRcdFx0fVxuXHRcdFx0fSk7XG5cdFx0fVxuXG5cdFx0dGhpcy5sb2dnZXIuaW5mbyhgcmV0dXJuIGV4aXN0aW5nIHJlbW90ZSB1c2VyOiAke2FjY3RMb3dlcn1gKTtcblx0XHRyZXR1cm4gdXNlcjtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwcml2YXRlIGFzeW5jIHJlc29sdmVTZWxmKGFjY3RMb3dlcjogc3RyaW5nKTogUHJvbWlzZTxJTGluaz4ge1xuXHRcdHRoaXMubG9nZ2VyLmluZm8oYFdlYkZpbmdlciBmb3IgJHtjaGFsay55ZWxsb3coYWNjdExvd2VyKX1gKTtcblx0XHRjb25zdCBmaW5nZXIgPSBhd2FpdCB0aGlzLndlYmZpbmdlclNlcnZpY2Uud2ViZmluZ2VyKGFjY3RMb3dlcikuY2F0Y2goZXJyID0+IHtcblx0XHRcdHRoaXMubG9nZ2VyLmVycm9yKGBGYWlsZWQgdG8gV2ViRmluZ2VyIGZvciAke2NoYWxrLnllbGxvdyhhY2N0TG93ZXIpfTogJHsgZXJyLnN0YXR1c0NvZGUgPz8gZXJyLm1lc3NhZ2UgfWApO1xuXHRcdFx0dGhyb3cgbmV3IEVycm9yKGBGYWlsZWQgdG8gV2ViRmluZ2VyIGZvciAke2FjY3RMb3dlcn06ICR7IGVyci5zdGF0dXNDb2RlID8/IGVyci5tZXNzYWdlIH1gKTtcblx0XHR9KTtcblx0XHRjb25zdCBzZWxmID0gZmluZ2VyLmxpbmtzLmZpbmQobGluayA9PiBsaW5rLnJlbCAhPSBudWxsICYmIGxpbmsucmVsLnRvTG93ZXJDYXNlKCkgPT09ICdzZWxmJyk7XG5cdFx0aWYgKCFzZWxmKSB7XG5cdFx0XHR0aGlzLmxvZ2dlci5lcnJvcihgRmFpbGVkIHRvIFdlYkZpbmdlciBmb3IgJHtjaGFsay55ZWxsb3coYWNjdExvd2VyKX06IHNlbGYgbGluayBub3QgZm91bmRgKTtcblx0XHRcdHRocm93IG5ldyBFcnJvcignc2VsZiBsaW5rIG5vdCBmb3VuZCcpO1xuXHRcdH1cblx0XHRyZXR1cm4gc2VsZjtcblx0fVxufVxuIl0sIm5hbWVzIjpbIlVSTCIsIkluamVjdCIsIkluamVjdGFibGUiLCJjaGFsayIsIklzTnVsbCIsIkRJIiwiVXRpbGl0eVNlcnZpY2UiLCJXZWJmaW5nZXJTZXJ2aWNlIiwiUmVtb3RlTG9nZ2VyU2VydmljZSIsIkFwRGJSZXNvbHZlclNlcnZpY2UiLCJBcFBlcnNvblNlcnZpY2UiLCJiaW5kVGhpcyIsIlJlbW90ZVVzZXJSZXNvbHZlU2VydmljZSIsImxvZ2dlciIsImNvbmZpZyIsInVzZXJzUmVwb3NpdG9yeSIsInV0aWxpdHlTZXJ2aWNlIiwid2ViZmluZ2VyU2VydmljZSIsInJlbW90ZUxvZ2dlclNlcnZpY2UiLCJhcERiUmVzb2x2ZXJTZXJ2aWNlIiwiYXBQZXJzb25TZXJ2aWNlIiwiY3JlYXRlU3ViTG9nZ2VyIiwicmVzb2x2ZVVzZXIiLCJ1c2VybmFtZSIsImhvc3QiLCJ1c2VybmFtZUxvd2VyIiwidG9Mb3dlckNhc2UiLCJpbmZvIiwiZmluZE9uZUJ5IiwidGhlbiIsInUiLCJFcnJvciIsInRvUHVueSIsInVzZXIiLCJhY2N0TG93ZXIiLCJzZWxmIiwicmVzb2x2ZVNlbGYiLCJpc1VyaUxvY2FsIiwiaHJlZiIsImxvY2FsIiwicGFyc2VVcmkiLCJ0eXBlIiwiZ2V0VXNlckZyb21BcElkIiwic3VjYyIsIm1hZ2VudGEiLCJjcmVhdGVQZXJzb24iLCJsYXN0RmV0Y2hlZEF0IiwiRGF0ZSIsIm5vdyIsImdldFRpbWUiLCJ1cGRhdGUiLCJpZCIsInVyaSIsImhvc3RuYW1lIiwidXBkYXRlUGVyc29uIiwieWVsbG93IiwiZmluZ2VyIiwid2ViZmluZ2VyIiwiY2F0Y2giLCJlcnIiLCJlcnJvciIsInN0YXR1c0NvZGUiLCJtZXNzYWdlIiwibGlua3MiLCJmaW5kIiwibGluayIsInJlbCJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxHQUFHLFFBQVEsV0FBVztBQUMvQixTQUFTQyxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsT0FBT0MsV0FBVyxRQUFRO0FBQzFCLFNBQVNDLE1BQU0sUUFBUSxVQUFVO0FBQ2pDLFNBQVNDLEVBQUUsUUFBUSxtQkFBa0I7QUFLckMsU0FBU0MsY0FBYyxRQUFRLHNCQUEyQjtBQUMxRCxTQUFnQkMsZ0JBQWdCLFFBQVEsd0JBQTZCO0FBQ3JFLFNBQVNDLG1CQUFtQixRQUFRLDJCQUFnQztBQUNwRSxTQUFTQyxtQkFBbUIsUUFBUSx1Q0FBNEM7QUFDaEYsU0FBU0MsZUFBZSxRQUFRLDBDQUErQztBQUMvRSxTQUFTQyxRQUFRLFFBQVEsbUJBQWtCO0FBRzNDLE9BQU8sTUFBTUM7Ozs7Ozs7O0lBQ0pDLE9BQWU7SUFFdkIsWUFDQyxBQUNRQyxNQUFjLEVBRXRCLEFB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