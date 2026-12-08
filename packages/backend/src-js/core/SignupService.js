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
 */ import { generateKeyPair } from "node:crypto";
import { Inject, Injectable } from "@nestjs/common";
import bcrypt from "bcryptjs";
import { DataSource, IsNull } from "typeorm";
import { DI } from "../di-symbols.js";
import { MiUser } from "../models/User.js";
import { MiUserProfile } from "../models/UserProfile.js";
import { IdService } from "./IdService.js";
import { MiUserKeypair } from "../models/UserKeypair.js";
import { MiUsedUsername } from "../models/UsedUsername.js";
import { generateNativeUserToken } from "../misc/token.js";
import { UserEntityService } from "./entities/UserEntityService.js";
import { bindThis } from "../decorators.js";
import UsersChart from "./chart/charts/users.js";
import { UtilityService } from "./UtilityService.js";
import { UserService } from "./UserService.js";
import { SystemAccountService } from "./SystemAccountService.js";
import { MetaService } from "./MetaService.js";
export class SignupService {
    db;
    meta;
    usersRepository;
    usedUsernamesRepository;
    utilityService;
    userService;
    userEntityService;
    idService;
    systemAccountService;
    metaService;
    usersChart;
    constructor(db, meta, usersRepository, usedUsernamesRepository, utilityService, userService, userEntityService, idService, systemAccountService, metaService, usersChart){
        this.db = db;
        this.meta = meta;
        this.usersRepository = usersRepository;
        this.usedUsernamesRepository = usedUsernamesRepository;
        this.utilityService = utilityService;
        this.userService = userService;
        this.userEntityService = userEntityService;
        this.idService = idService;
        this.systemAccountService = systemAccountService;
        this.metaService = metaService;
        this.usersChart = usersChart;
    }
    async signup(opts) {
        const { username, password, passwordHash, host } = opts;
        let hash = passwordHash;
        // Validate username
        if (!this.userEntityService.validateLocalUsername(username)) {
            throw new Error('INVALID_USERNAME');
        }
        if (password != null && passwordHash == null) {
            // Validate password
            if (!this.userEntityService.validatePassword(password)) {
                throw new Error('INVALID_PASSWORD');
            }
            // Generate hash of password
            const salt = await bcrypt.genSalt(8);
            hash = await bcrypt.hash(password, salt);
        }
        // Generate secret
        const secret = generateNativeUserToken();
        // Check username duplication
        if (await this.usersRepository.exists({
            where: {
                usernameLower: username.toLowerCase(),
                host: IsNull()
            }
        })) {
            throw new Error('DUPLICATED_USERNAME');
        }
        // Check deleted username duplication
        if (await this.usedUsernamesRepository.exists({
            where: {
                username: username.toLowerCase()
            }
        })) {
            throw new Error('USED_USERNAME');
        }
        if (!opts.ignorePreservedUsernames && this.meta.rootUserId != null) {
            const isPreserved = this.meta.preservedUsernames.map((x)=>x.toLowerCase()).includes(username.toLowerCase());
            if (isPreserved) {
                throw new Error('USED_USERNAME');
            }
            const hasProhibitedWords = this.utilityService.isKeyWordIncluded(username.toLowerCase(), this.meta.prohibitedWordsForNameOfUser);
            if (hasProhibitedWords) {
                throw new Error('USED_USERNAME');
            }
        }
        const keyPair = await new Promise((res, rej)=>generateKeyPair('rsa', {
                modulusLength: 2048,
                publicKeyEncoding: {
                    type: 'spki',
                    format: 'pem'
                },
                privateKeyEncoding: {
                    type: 'pkcs8',
                    format: 'pem',
                    cipher: undefined,
                    passphrase: undefined
                }
            }, (err, publicKey, privateKey)=>err ? rej(err) : res([
                    publicKey,
                    privateKey
                ])));
        let account;
        // Start transaction
        await this.db.transaction(async (transactionalEntityManager)=>{
            const exist = await transactionalEntityManager.findOneBy(MiUser, {
                usernameLower: username.toLowerCase(),
                host: IsNull()
            });
            if (exist) throw new Error(' the username is already used');
            account = await transactionalEntityManager.save(new MiUser({
                id: this.idService.gen(),
                username: username,
                usernameLower: username.toLowerCase(),
                host: this.utilityService.toPunyNullable(host),
                token: secret
            }));
            await transactionalEntityManager.save(new MiUserKeypair({
                publicKey: keyPair[0],
                privateKey: keyPair[1],
                userId: account.id
            }));
            await transactionalEntityManager.save(new MiUserProfile({
                userId: account.id,
                autoAcceptFollowed: true,
                password: hash
            }));
            await transactionalEntityManager.save(new MiUsedUsername({
                createdAt: new Date(),
                username: username.toLowerCase()
            }));
        });
        this.usersChart.update(account, true);
        this.userService.notifySystemWebhook(account, 'userCreated');
        if (this.meta.rootUserId == null) {
            await this.metaService.update({
                rootUserId: account.id
            });
        }
        return {
            account,
            secret
        };
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], SignupService.prototype, "signup", null);
SignupService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.db)),
    _ts_param(1, Inject(DI.meta)),
    _ts_param(2, Inject(DI.usersRepository)),
    _ts_param(3, Inject(DI.usedUsernamesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof DataSource === "undefined" ? Object : DataSource,
        typeof MiMeta === "undefined" ? Object : MiMeta,
        typeof UsersRepository === "undefined" ? Object : UsersRepository,
        typeof UsedUsernamesRepository === "undefined" ? Object : UsedUsernamesRepository,
        typeof UtilityService === "undefined" ? Object : UtilityService,
        typeof UserService === "undefined" ? Object : UserService,
        typeof UserEntityService === "undefined" ? Object : UserEntityService,
        typeof IdService === "undefined" ? Object : IdService,
        typeof SystemAccountService === "undefined" ? Object : SystemAccountService,
        typeof MetaService === "undefined" ? Object : MetaService,
        typeof UsersChart === "undefined" ? Object : UsersChart
    ])
], SignupService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9jb3JlL1NpZ251cFNlcnZpY2UudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IGdlbmVyYXRlS2V5UGFpciB9IGZyb20gJ25vZGU6Y3J5cHRvJztcbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCBiY3J5cHQgZnJvbSAnYmNyeXB0anMnO1xuaW1wb3J0IHsgRGF0YVNvdXJjZSwgSXNOdWxsIH0gZnJvbSAndHlwZW9ybSc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgdHlwZSB7IE1pTWV0YSwgVXNlZFVzZXJuYW1lc1JlcG9zaXRvcnksIFVzZXJzUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHsgTWlVc2VyIH0gZnJvbSAnQC9tb2RlbHMvVXNlci5qcyc7XG5pbXBvcnQgeyBNaVVzZXJQcm9maWxlIH0gZnJvbSAnQC9tb2RlbHMvVXNlclByb2ZpbGUuanMnO1xuaW1wb3J0IHsgSWRTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0lkU2VydmljZS5qcyc7XG5pbXBvcnQgeyBNaVVzZXJLZXlwYWlyIH0gZnJvbSAnQC9tb2RlbHMvVXNlcktleXBhaXIuanMnO1xuaW1wb3J0IHsgTWlVc2VkVXNlcm5hbWUgfSBmcm9tICdAL21vZGVscy9Vc2VkVXNlcm5hbWUuanMnO1xuaW1wb3J0IHsgZ2VuZXJhdGVOYXRpdmVVc2VyVG9rZW4gfSBmcm9tICdAL21pc2MvdG9rZW4uanMnO1xuaW1wb3J0IHsgVXNlckVudGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvZW50aXRpZXMvVXNlckVudGl0eVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgYmluZFRoaXMgfSBmcm9tICdAL2RlY29yYXRvcnMuanMnO1xuaW1wb3J0IFVzZXJzQ2hhcnQgZnJvbSAnQC9jb3JlL2NoYXJ0L2NoYXJ0cy91c2Vycy5qcyc7XG5pbXBvcnQgeyBVdGlsaXR5U2VydmljZSB9IGZyb20gJ0AvY29yZS9VdGlsaXR5U2VydmljZS5qcyc7XG5pbXBvcnQgeyBVc2VyU2VydmljZSB9IGZyb20gJ0AvY29yZS9Vc2VyU2VydmljZS5qcyc7XG5pbXBvcnQgeyBTeXN0ZW1BY2NvdW50U2VydmljZSB9IGZyb20gJ0AvY29yZS9TeXN0ZW1BY2NvdW50U2VydmljZS5qcyc7XG5pbXBvcnQgeyBNZXRhU2VydmljZSB9IGZyb20gJ0AvY29yZS9NZXRhU2VydmljZS5qcyc7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBjbGFzcyBTaWdudXBTZXJ2aWNlIHtcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5kYilcblx0XHRwcml2YXRlIGRiOiBEYXRhU291cmNlLFxuXG5cdFx0QEluamVjdChESS5tZXRhKVxuXHRcdHByaXZhdGUgbWV0YTogTWlNZXRhLFxuXG5cdFx0QEluamVjdChESS51c2Vyc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSB1c2Vyc1JlcG9zaXRvcnk6IFVzZXJzUmVwb3NpdG9yeSxcblxuXHRcdEBJbmplY3QoREkudXNlZFVzZXJuYW1lc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSB1c2VkVXNlcm5hbWVzUmVwb3NpdG9yeTogVXNlZFVzZXJuYW1lc1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIHV0aWxpdHlTZXJ2aWNlOiBVdGlsaXR5U2VydmljZSxcblx0XHRwcml2YXRlIHVzZXJTZXJ2aWNlOiBVc2VyU2VydmljZSxcblx0XHRwcml2YXRlIHVzZXJFbnRpdHlTZXJ2aWNlOiBVc2VyRW50aXR5U2VydmljZSxcblx0XHRwcml2YXRlIGlkU2VydmljZTogSWRTZXJ2aWNlLFxuXHRcdHByaXZhdGUgc3lzdGVtQWNjb3VudFNlcnZpY2U6IFN5c3RlbUFjY291bnRTZXJ2aWNlLFxuXHRcdHByaXZhdGUgbWV0YVNlcnZpY2U6IE1ldGFTZXJ2aWNlLFxuXHRcdHByaXZhdGUgdXNlcnNDaGFydDogVXNlcnNDaGFydCxcblx0KSB7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIHNpZ251cChvcHRzOiB7XG5cdFx0dXNlcm5hbWU6IE1pVXNlclsndXNlcm5hbWUnXTtcblx0XHRwYXNzd29yZD86IHN0cmluZyB8IG51bGw7XG5cdFx0cGFzc3dvcmRIYXNoPzogTWlVc2VyUHJvZmlsZVsncGFzc3dvcmQnXSB8IG51bGw7XG5cdFx0aG9zdD86IHN0cmluZyB8IG51bGw7XG5cdFx0aWdub3JlUHJlc2VydmVkVXNlcm5hbWVzPzogYm9vbGVhbjtcblx0fSkge1xuXHRcdGNvbnN0IHsgdXNlcm5hbWUsIHBhc3N3b3JkLCBwYXNzd29yZEhhc2gsIGhvc3QgfSA9IG9wdHM7XG5cdFx0bGV0IGhhc2ggPSBwYXNzd29yZEhhc2g7XG5cblx0XHQvLyBWYWxpZGF0ZSB1c2VybmFtZVxuXHRcdGlmICghdGhpcy51c2VyRW50aXR5U2VydmljZS52YWxpZGF0ZUxvY2FsVXNlcm5hbWUodXNlcm5hbWUpKSB7XG5cdFx0XHR0aHJvdyBuZXcgRXJyb3IoJ0lOVkFMSURfVVNFUk5BTUUnKTtcblx0XHR9XG5cblx0XHRpZiAocGFzc3dvcmQgIT0gbnVsbCAmJiBwYXNzd29yZEhhc2ggPT0gbnVsbCkge1xuXHRcdFx0Ly8gVmFsaWRhdGUgcGFzc3dvcmRcblx0XHRcdGlmICghdGhpcy51c2VyRW50aXR5U2VydmljZS52YWxpZGF0ZVBhc3N3b3JkKHBhc3N3b3JkKSkge1xuXHRcdFx0XHR0aHJvdyBuZXcgRXJyb3IoJ0lOVkFMSURfUEFTU1dPUkQnKTtcblx0XHRcdH1cblxuXHRcdFx0Ly8gR2VuZXJhdGUgaGFzaCBvZiBwYXNzd29yZFxuXHRcdFx0Y29uc3Qgc2FsdCA9IGF3YWl0IGJjcnlwdC5nZW5TYWx0KDgpO1xuXHRcdFx0aGFzaCA9IGF3YWl0IGJjcnlwdC5oYXNoKHBhc3N3b3JkLCBzYWx0KTtcblx0XHR9XG5cblx0XHQvLyBHZW5lcmF0ZSBzZWNyZXRcblx0XHRjb25zdCBzZWNyZXQgPSBnZW5lcmF0ZU5hdGl2ZVVzZXJUb2tlbigpO1xuXG5cdFx0Ly8gQ2hlY2sgdXNlcm5hbWUgZHVwbGljYXRpb25cblx0XHRpZiAoYXdhaXQgdGhpcy51c2Vyc1JlcG9zaXRvcnkuZXhpc3RzKHsgd2hlcmU6IHsgdXNlcm5hbWVMb3dlcjogdXNlcm5hbWUudG9Mb3dlckNhc2UoKSwgaG9zdDogSXNOdWxsKCkgfSB9KSkge1xuXHRcdFx0dGhyb3cgbmV3IEVycm9yKCdEVVBMSUNBVEVEX1VTRVJOQU1FJyk7XG5cdFx0fVxuXG5cdFx0Ly8gQ2hlY2sgZGVsZXRlZCB1c2VybmFtZSBkdXBsaWNhdGlvblxuXHRcdGlmIChhd2FpdCB0aGlzLnVzZWRVc2VybmFtZXNSZXBvc2l0b3J5LmV4aXN0cyh7IHdoZXJlOiB7IHVzZXJuYW1lOiB1c2VybmFtZS50b0xvd2VyQ2FzZSgpIH0gfSkpIHtcblx0XHRcdHRocm93IG5ldyBFcnJvcignVVNFRF9VU0VSTkFNRScpO1xuXHRcdH1cblxuXHRcdGlmICghb3B0cy5pZ25vcmVQcmVzZXJ2ZWRVc2VybmFtZXMgJiYgdGhpcy5tZXRhLnJvb3RVc2VySWQgIT0gbnVsbCkge1xuXHRcdFx0Y29uc3QgaXNQcmVzZXJ2ZWQgPSB0aGlzLm1ldGEucHJlc2VydmVkVXNlcm5hbWVzLm1hcCh4ID0+IHgudG9Mb3dlckNhc2UoKSkuaW5jbHVkZXModXNlcm5hbWUudG9Mb3dlckNhc2UoKSk7XG5cdFx0XHRpZiAoaXNQcmVzZXJ2ZWQpIHtcblx0XHRcdFx0dGhyb3cgbmV3IEVycm9yKCdVU0VEX1VTRVJOQU1FJyk7XG5cdFx0XHR9XG5cblx0XHRcdGNvbnN0IGhhc1Byb2hpYml0ZWRXb3JkcyA9IHRoaXMudXRpbGl0eVNlcnZpY2UuaXNLZXlXb3JkSW5jbHVkZWQodXNlcm5hbWUudG9Mb3dlckNhc2UoKSwgdGhpcy5tZXRhLnByb2hpYml0ZWRXb3Jkc0Zvck5hbWVPZlVzZXIpO1xuXHRcdFx0aWYgKGhhc1Byb2hpYml0ZWRXb3Jkcykge1xuXHRcdFx0XHR0aHJvdyBuZXcgRXJyb3IoJ1VTRURfVVNFUk5BTUUnKTtcblx0XHRcdH1cblx0XHR9XG5cblx0XHRjb25zdCBrZXlQYWlyID0gYXdhaXQgbmV3IFByb21pc2U8c3RyaW5nW10+KChyZXMsIHJlaikgPT5cblx0XHRcdGdlbmVyYXRlS2V5UGFpcigncnNhJywge1xuXHRcdFx0XHRtb2R1bHVzTGVuZ3RoOiAyMDQ4LFxuXHRcdFx0XHRwdWJsaWNLZXlFbmNvZGluZzoge1xuXHRcdFx0XHRcdHR5cGU6ICdzcGtpJyxcblx0XHRcdFx0XHRmb3JtYXQ6ICdwZW0nLFxuXHRcdFx0XHR9LFxuXHRcdFx0XHRwcml2YXRlS2V5RW5jb2Rpbmc6IHtcblx0XHRcdFx0XHR0eXBlOiAncGtjczgnLFxuXHRcdFx0XHRcdGZvcm1hdDogJ3BlbScsXG5cdFx0XHRcdFx0Y2lwaGVyOiB1bmRlZmluZWQsXG5cdFx0XHRcdFx0cGFzc3BocmFzZTogdW5kZWZpbmVkLFxuXHRcdFx0XHR9LFxuXHRcdFx0fSwgKGVyciwgcHVibGljS2V5LCBwcml2YXRlS2V5KSA9PlxuXHRcdFx0XHRlcnIgPyByZWooZXJyKSA6IHJlcyhbcHVibGljS2V5LCBwcml2YXRlS2V5XSksXG5cdFx0XHQpKTtcblxuXHRcdGxldCBhY2NvdW50ITogTWlVc2VyO1xuXG5cdFx0Ly8gU3RhcnQgdHJhbnNhY3Rpb25cblx0XHRhd2FpdCB0aGlzLmRiLnRyYW5zYWN0aW9uKGFzeW5jIHRyYW5zYWN0aW9uYWxFbnRpdHlNYW5hZ2VyID0+IHtcblx0XHRcdGNvbnN0IGV4aXN0ID0gYXdhaXQgdHJhbnNhY3Rpb25hbEVudGl0eU1hbmFnZXIuZmluZE9uZUJ5KE1pVXNlciwge1xuXHRcdFx0XHR1c2VybmFtZUxvd2VyOiB1c2VybmFtZS50b0xvd2VyQ2FzZSgpLFxuXHRcdFx0XHRob3N0OiBJc051bGwoKSxcblx0XHRcdH0pO1xuXG5cdFx0XHRpZiAoZXhpc3QpIHRocm93IG5ldyBFcnJvcignIHRoZSB1c2VybmFtZSBpcyBhbHJlYWR5IHVzZWQnKTtcblxuXHRcdFx0YWNjb3VudCA9IGF3YWl0IHRyYW5zYWN0aW9uYWxFbnRpdHlNYW5hZ2VyLnNhdmUobmV3IE1pVXNlcih7XG5cdFx0XHRcdGlkOiB0aGlzLmlkU2VydmljZS5nZW4oKSxcblx0XHRcdFx0dXNlcm5hbWU6IHVzZXJuYW1lLFxuXHRcdFx0XHR1c2VybmFtZUxvd2VyOiB1c2VybmFtZS50b0xvd2VyQ2FzZSgpLFxuXHRcdFx0XHRob3N0OiB0aGlzLnV0aWxpdHlTZXJ2aWNlLnRvUHVueU51bGxhYmxlKGhvc3QpLFxuXHRcdFx0XHR0b2tlbjogc2VjcmV0LFxuXHRcdFx0fSkpO1xuXG5cdFx0XHRhd2FpdCB0cmFuc2FjdGlvbmFsRW50aXR5TWFuYWdlci5zYXZlKG5ldyBNaVVzZXJLZXlwYWlyKHtcblx0XHRcdFx0cHVibGljS2V5OiBrZXlQYWlyWzBdLFxuXHRcdFx0XHRwcml2YXRlS2V5OiBrZXlQYWlyWzFdLFxuXHRcdFx0XHR1c2VySWQ6IGFjY291bnQuaWQsXG5cdFx0XHR9KSk7XG5cblx0XHRcdGF3YWl0IHRyYW5zYWN0aW9uYWxFbnRpdHlNYW5hZ2VyLnNhdmUobmV3IE1pVXNlclByb2ZpbGUoe1xuXHRcdFx0XHR1c2VySWQ6IGFjY291bnQuaWQsXG5cdFx0XHRcdGF1dG9BY2NlcHRGb2xsb3dlZDogdHJ1ZSxcblx0XHRcdFx0cGFzc3dvcmQ6IGhhc2gsXG5cdFx0XHR9KSk7XG5cblx0XHRcdGF3YWl0IHRyYW5zYWN0aW9uYWxFbnRpdHlNYW5hZ2VyLnNhdmUobmV3IE1pVXNlZFVzZXJuYW1lKHtcblx0XHRcdFx0Y3JlYXRlZEF0OiBuZXcgRGF0ZSgpLFxuXHRcdFx0XHR1c2VybmFtZTogdXNlcm5hbWUudG9Mb3dlckNhc2UoKSxcblx0XHRcdH0pKTtcblx0XHR9KTtcblxuXHRcdHRoaXMudXNlcnNDaGFydC51cGRhdGUoYWNjb3VudCwgdHJ1ZSk7XG5cdFx0dGhpcy51c2VyU2VydmljZS5ub3RpZnlTeXN0ZW1XZWJob29rKGFjY291bnQsICd1c2VyQ3JlYXRlZCcpO1xuXG5cdFx0aWYgKHRoaXMubWV0YS5yb290VXNlcklkID09IG51bGwpIHtcblx0XHRcdGF3YWl0IHRoaXMubWV0YVNlcnZpY2UudXBkYXRlKHsgcm9vdFVzZXJJZDogYWNjb3VudC5pZCB9KTtcblx0XHR9XG5cblx0XHRyZXR1cm4geyBhY2NvdW50LCBzZWNyZXQgfTtcblx0fVxufVxuXG4iXSwibmFtZXMiOlsiZ2VuZXJhdGVLZXlQYWlyIiwiSW5qZWN0IiwiSW5qZWN0YWJsZSIsImJjcnlwdCIsIkRhdGFTb3VyY2UiLCJJc051bGwiLCJESSIsIk1pVXNlciIsIk1pVXNlclByb2ZpbGUiLCJJZFNlcnZpY2UiLCJNaVVzZXJLZXlwYWlyIiwiTWlVc2VkVXNlcm5hbWUiLCJnZW5lcmF0ZU5hdGl2ZVVzZXJUb2tlbiIsIlVzZXJFbnRpdHlTZXJ2aWNlIiwiYmluZFRoaXMiLCJVc2Vyc0NoYXJ0IiwiVXRpbGl0eVNlcnZpY2UiLCJVc2VyU2VydmljZSIsIlN5c3RlbUFjY291bnRTZXJ2aWNlIiwiTWV0YVNlcnZpY2UiLCJTaWdudXBTZXJ2aWNlIiwiZGIiLCJtZXRhIiwidXNlcnNSZXBvc2l0b3J5IiwidXNlZFVzZXJuYW1lc1JlcG9zaXRvcnkiLCJ1dGlsaXR5U2VydmljZSIsInVzZXJTZXJ2aWNlIiwidXNlckVudGl0eVNlcnZpY2UiLCJpZFNlcnZpY2UiLCJzeXN0ZW1BY2NvdW50U2VydmljZSIsIm1ldGFTZXJ2aWNlIiwidXNlcnNDaGFydCIsInNpZ251cCIsIm9wdHMiLCJ1c2VybmFtZSIsInBhc3N3b3JkIiwicGFzc3dvcmRIYXNoIiwiaG9zdCIsImhhc2giLCJ2YWxpZGF0ZUxvY2FsVXNlcm5hbWUiLCJFcnJvciIsInZhbGlkYXRlUGFzc3dvcmQiLCJzYWx0IiwiZ2VuU2FsdCIsInNlY3JldCIsImV4aXN0cyIsIndoZXJlIiwidXNlcm5hbWVMb3dlciIsInRvTG93ZXJDYXNlIiwiaWdub3JlUHJlc2VydmVkVXNlcm5hbWVzIiwicm9vdFVzZXJJZCIsImlzUHJlc2VydmVkIiwicHJlc2VydmVkVXNlcm5hbWVzIiwibWFwIiwieCIsImluY2x1ZGVzIiwiaGFzUHJvaGliaXRlZFdvcmRzIiwiaXNLZXlXb3JkSW5jbHVkZWQiLCJwcm9oaWJpdGVkV29yZHNGb3JOYW1lT2ZVc2VyIiwia2V5UGFpciIsIlByb21pc2UiLCJyZXMiLCJyZWoiLCJtb2R1bHVzTGVuZ3RoIiwicHVibGljS2V5RW5jb2RpbmciLCJ0eXBlIiwiZm9ybWF0IiwicHJpdmF0ZUtleUVuY29kaW5nIiwiY2lwaGVyIiwidW5kZWZpbmVkIiwicGFzc3BocmFzZSIsImVyciIsInB1YmxpY0tleSIsInByaXZhdGVLZXkiLCJhY2NvdW50IiwidHJhbnNhY3Rpb24iLCJ0cmFuc2FjdGlvbmFsRW50aXR5TWFuYWdlciIsImV4aXN0IiwiZmluZE9uZUJ5Iiwic2F2ZSIsImlkIiwiZ2VuIiwidG9QdW55TnVsbGFibGUiLCJ0b2tlbiIsInVzZXJJZCIsImF1dG9BY2NlcHRGb2xsb3dlZCIsImNyZWF0ZWRBdCIsIkRhdGUiLCJ1cGRhdGUiLCJub3RpZnlTeXN0ZW1XZWJob29rIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLGVBQWUsUUFBUSxjQUFjO0FBQzlDLFNBQVNDLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUNwRCxPQUFPQyxZQUFZLFdBQVc7QUFDOUIsU0FBU0MsVUFBVSxFQUFFQyxNQUFNLFFBQVEsVUFBVTtBQUM3QyxTQUFTQyxFQUFFLFFBQVEsbUJBQWtCO0FBRXJDLFNBQVNDLE1BQU0sUUFBUSxvQkFBbUI7QUFDMUMsU0FBU0MsYUFBYSxRQUFRLDJCQUEwQjtBQUN4RCxTQUFTQyxTQUFTLFFBQVEsaUJBQXNCO0FBQ2hELFNBQVNDLGFBQWEsUUFBUSwyQkFBMEI7QUFDeEQsU0FBU0MsY0FBYyxRQUFRLDRCQUEyQjtBQUMxRCxTQUFTQyx1QkFBdUIsUUFBUSxtQkFBa0I7QUFDMUQsU0FBU0MsaUJBQWlCLFFBQVEsa0NBQXVDO0FBQ3pFLFNBQVNDLFFBQVEsUUFBUSxtQkFBa0I7QUFDM0MsT0FBT0MsZ0JBQWdCLDBCQUErQjtBQUN0RCxTQUFTQyxjQUFjLFFBQVEsc0JBQTJCO0FBQzFELFNBQVNDLFdBQVcsUUFBUSxtQkFBd0I7QUFDcEQsU0FBU0Msb0JBQW9CLFFBQVEsNEJBQWlDO0FBQ3RFLFNBQVNDLFdBQVcsUUFBUSxtQkFBd0I7QUFHcEQsT0FBTyxNQUFNQzs7Ozs7Ozs7Ozs7O0lBQ1osWUFDQyxBQUNRQyxFQUFjLEVBRXRCLEFBQ1FDLElBQVksRUFFcEIsQUFDUUMsZUFBZ0MsRUFFeEMsQUFDUUMsdUJBQWdELEVBRXhELEFBQVFDLGNBQThCLEVBQ3RDLEFBQVFDLFdBQXdCLEVBQ2hDLEFBQVFDLGlCQUFvQyxFQUM1QyxBQUFRQyxTQUFvQixFQUM1QixBQUFRQyxvQkFBMEMsRUFDbEQsQUFBUUMsV0FBd0IsRUFDaEMsQUFBUUMsVUFBc0IsQ0FDN0I7YUFsQk9WLEtBQUFBO2FBR0FDLE9BQUFBO2FBR0FDLGtCQUFBQTthQUdBQywwQkFBQUE7YUFFQUMsaUJBQUFBO2FBQ0FDLGNBQUFBO2FBQ0FDLG9CQUFBQTthQUNBQyxZQUFBQTthQUNBQyx1QkFBQUE7YUFDQUMsY0FBQUE7YUFDQUMsYUFBQUE7SUFFVDtJQUVBLE1BQ2FDLE9BQU9DLElBTW5CLEVBQUU7UUFDRixNQUFNLEVBQUVDLFFBQVEsRUFBRUMsUUFBUSxFQUFFQyxZQUFZLEVBQUVDLElBQUksRUFBRSxHQUFHSjtRQUNuRCxJQUFJSyxPQUFPRjtRQUVYLG9CQUFvQjtRQUNwQixJQUFJLENBQUMsSUFBSSxDQUFDVCxpQkFBaUIsQ0FBQ1kscUJBQXFCLENBQUNMLFdBQVc7WUFDNUQsTUFBTSxJQUFJTSxNQUFNO1FBQ2pCO1FBRUEsSUFBSUwsWUFBWSxRQUFRQyxnQkFBZ0IsTUFBTTtZQUM3QyxvQkFBb0I7WUFDcEIsSUFBSSxDQUFDLElBQUksQ0FBQ1QsaUJBQWlCLENBQUNjLGdCQUFnQixDQUFDTixXQUFXO2dCQUN2RCxNQUFNLElBQUlLLE1BQU07WUFDakI7WUFFQSw0QkFBNEI7WUFDNUIsTUFBTUUsT0FBTyxNQUFNdkMsT0FBT3dDLE9BQU8sQ0FBQztZQUNsQ0wsT0FBTyxNQUFNbkMsT0FBT21DLElBQUksQ0FBQ0gsVUFBVU87UUFDcEM7UUFFQSxrQkFBa0I7UUFDbEIsTUFBTUUsU0FBU2hDO1FBRWYsNkJBQTZCO1FBQzdCLElBQUksTUFBTSxJQUFJLENBQUNXLGVBQWUsQ0FBQ3NCLE1BQU0sQ0FBQztZQUFFQyxPQUFPO2dCQUFFQyxlQUFlYixTQUFTYyxXQUFXO2dCQUFJWCxNQUFNaEM7WUFBUztRQUFFLElBQUk7WUFDNUcsTUFBTSxJQUFJbUMsTUFBTTtRQUNqQjtRQUVBLHFDQUFxQztRQUNyQyxJQUFJLE1BQU0sSUFBSSxDQUFDaEIsdUJBQXVCLENBQUNxQixNQUFNLENBQUM7WUFBRUMsT0FBTztnQkFBRVosVUFBVUEsU0FBU2MsV0FBVztZQUFHO1FBQUUsSUFBSTtZQUMvRixNQUFNLElBQUlSLE1BQU07UUFDakI7UUFFQSxJQUFJLENBQUNQLEtBQUtnQix3QkFBd0IsSUFBSSxJQUFJLENBQUMzQixJQUFJLENBQUM0QixVQUFVLElBQUksTUFBTTtZQUNuRSxNQUFNQyxjQUFjLElBQUksQ0FBQzdCLElBQUksQ0FBQzhCLGtCQUFrQixDQUFDQyxHQUFHLENBQUNDLENBQUFBLElBQUtBLEVBQUVOLFdBQVcsSUFBSU8sUUFBUSxDQUFDckIsU0FBU2MsV0FBVztZQUN4RyxJQUFJRyxhQUFhO2dCQUNoQixNQUFNLElBQUlYLE1BQU07WUFDakI7WUFFQSxNQUFNZ0IscUJBQXFCLElBQUksQ0FBQy9CLGNBQWMsQ0FBQ2dDLGlCQUFpQixDQUFDdkIsU0FBU2MsV0FBVyxJQUFJLElBQUksQ0FBQzFCLElBQUksQ0FBQ29DLDRCQUE0QjtZQUMvSCxJQUFJRixvQkFBb0I7Z0JBQ3ZCLE1BQU0sSUFBSWhCLE1BQU07WUFDakI7UUFDRDtRQUVBLE1BQU1tQixVQUFVLE1BQU0sSUFBSUMsUUFBa0IsQ0FBQ0MsS0FBS0MsTUFDakQ5RCxnQkFBZ0IsT0FBTztnQkFDdEIrRCxlQUFlO2dCQUNmQyxtQkFBbUI7b0JBQ2xCQyxNQUFNO29CQUNOQyxRQUFRO2dCQUNUO2dCQUNBQyxvQkFBb0I7b0JBQ25CRixNQUFNO29CQUNOQyxRQUFRO29CQUNSRSxRQUFRQztvQkFDUkMsWUFBWUQ7Z0JBQ2I7WUFDRCxHQUFHLENBQUNFLEtBQUtDLFdBQVdDLGFBQ25CRixNQUFNVCxJQUFJUyxPQUFPVixJQUFJO29CQUFDVztvQkFBV0M7aUJBQVc7UUFHOUMsSUFBSUM7UUFFSixvQkFBb0I7UUFDcEIsTUFBTSxJQUFJLENBQUNyRCxFQUFFLENBQUNzRCxXQUFXLENBQUMsT0FBTUM7WUFDL0IsTUFBTUMsUUFBUSxNQUFNRCwyQkFBMkJFLFNBQVMsQ0FBQ3ZFLFFBQVE7Z0JBQ2hFd0MsZUFBZWIsU0FBU2MsV0FBVztnQkFDbkNYLE1BQU1oQztZQUNQO1lBRUEsSUFBSXdFLE9BQU8sTUFBTSxJQUFJckMsTUFBTTtZQUUzQmtDLFVBQVUsTUFBTUUsMkJBQTJCRyxJQUFJLENBQUMsSUFBSXhFLE9BQU87Z0JBQzFEeUUsSUFBSSxJQUFJLENBQUNwRCxTQUFTLENBQUNxRCxHQUFHO2dCQUN0Qi9DLFVBQVVBO2dCQUNWYSxlQUFlYixTQUFTYyxXQUFXO2dCQUNuQ1gsTUFBTSxJQUFJLENBQUNaLGNBQWMsQ0FBQ3lELGNBQWMsQ0FBQzdDO2dCQUN6QzhDLE9BQU92QztZQUNSO1lBRUEsTUFBTWdDLDJCQUEyQkcsSUFBSSxDQUFDLElBQUlyRSxjQUFjO2dCQUN2RDhELFdBQVdiLE9BQU8sQ0FBQyxFQUFFO2dCQUNyQmMsWUFBWWQsT0FBTyxDQUFDLEVBQUU7Z0JBQ3RCeUIsUUFBUVYsUUFBUU0sRUFBRTtZQUNuQjtZQUVBLE1BQU1KLDJCQUEyQkcsSUFBSSxDQUFDLElBQUl2RSxjQUFjO2dCQUN2RDRFLFFBQVFWLFFBQVFNLEVBQUU7Z0JBQ2xCSyxvQkFBb0I7Z0JBQ3BCbEQsVUFBVUc7WUFDWDtZQUVBLE1BQU1zQywyQkFBMkJHLElBQUksQ0FBQyxJQUFJcEUsZUFBZTtnQkFDeEQyRSxXQUFXLElBQUlDO2dCQUNmckQsVUFBVUEsU0FBU2MsV0FBVztZQUMvQjtRQUNEO1FBRUEsSUFBSSxDQUFDakIsVUFBVSxDQUFDeUQsTUFBTSxDQUFDZCxTQUFTO1FBQ2hDLElBQUksQ0FBQ2hELFdBQVcsQ0FBQytELG1CQUFtQixDQUFDZixTQUFTO1FBRTlDLElBQUksSUFBSSxDQUFDcEQsSUFBSSxDQUFDNEIsVUFBVSxJQUFJLE1BQU07WUFDakMsTUFBTSxJQUFJLENBQUNwQixXQUFXLENBQUMwRCxNQUFNLENBQUM7Z0JBQUV0QyxZQUFZd0IsUUFBUU0sRUFBRTtZQUFDO1FBQ3hEO1FBRUEsT0FBTztZQUFFTjtZQUFTOUI7UUFBTztJQUMxQjtBQUNEOzs7Ozs7Ozs7OzsyQkF6SWF2QjsyQkFHQUM7MkJBR0FDOzJCQUdBQyJ9