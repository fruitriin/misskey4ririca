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
import * as Redis from "ioredis";
import { generateAuthenticationOptions, generateRegistrationOptions, verifyAuthenticationResponse, verifyRegistrationResponse } from "@simplewebauthn/server";
import { isoCBOR, isoUint8Array } from "@simplewebauthn/server/helpers";
import { DI } from "../di-symbols.js";
import { bindThis } from "../decorators.js";
import { IdentifiableError } from "../misc/identifiable-error.js";
export class WebAuthnService {
    config;
    meta;
    redisClient;
    userSecurityKeysRepository;
    constructor(config, meta, redisClient, userSecurityKeysRepository){
        this.config = config;
        this.meta = meta;
        this.redisClient = redisClient;
        this.userSecurityKeysRepository = userSecurityKeysRepository;
    }
    getRelyingParty() {
        return {
            origin: this.config.url,
            rpId: this.config.hostname,
            rpName: this.meta.name ?? this.config.host,
            rpIcon: this.meta.iconUrl ?? undefined
        };
    }
    async initiateRegistration(userId, userName, userDisplayName) {
        const relyingParty = this.getRelyingParty();
        const keys = await this.userSecurityKeysRepository.findBy({
            userId: userId
        });
        const registrationOptions = await generateRegistrationOptions({
            rpName: relyingParty.rpName,
            rpID: relyingParty.rpId,
            userID: isoUint8Array.fromUTF8String(userId),
            userName: userName,
            userDisplayName: userDisplayName,
            excludeCredentials: keys.map((key)=>({
                    id: key.id,
                    transports: key.transports ?? undefined
                })),
            authenticatorSelection: {
                residentKey: 'required',
                userVerification: 'preferred'
            }
        });
        await this.redisClient.setex(`webauthn:challenge:${userId}`, 90, registrationOptions.challenge);
        return registrationOptions;
    }
    async verifyRegistration(userId, response) {
        const challenge = await this.redisClient.get(`webauthn:challenge:${userId}`);
        if (!challenge) {
            throw new IdentifiableError('7dbfb66c-9216-4e2b-9c27-cef2ac8efb84', 'challenge not found');
        }
        await this.redisClient.del(`webauthn:challenge:${userId}`);
        const relyingParty = this.getRelyingParty();
        let verification;
        try {
            verification = await verifyRegistrationResponse({
                response: response,
                expectedChallenge: challenge,
                expectedOrigin: relyingParty.origin,
                expectedRPID: relyingParty.rpId,
                requireUserVerification: true
            });
        } catch (error) {
            console.error(error);
            throw new IdentifiableError('5c1446f8-8ca7-4d31-9f39-656afe9c5d87', 'verification failed');
        }
        const { verified } = verification;
        if (!verified || !verification.registrationInfo) {
            throw new IdentifiableError('bb333667-3832-4a80-8bb5-c505be7d710d', 'verification failed');
        }
        const { registrationInfo } = verification;
        return {
            credentialID: registrationInfo.credential.id,
            credentialPublicKey: registrationInfo.credential.publicKey,
            attestationObject: registrationInfo.attestationObject,
            fmt: registrationInfo.fmt,
            counter: registrationInfo.credential.counter,
            userVerified: registrationInfo.userVerified,
            credentialDeviceType: registrationInfo.credentialDeviceType,
            credentialBackedUp: registrationInfo.credentialBackedUp,
            transports: response.response.transports
        };
    }
    async initiateAuthentication(userId) {
        const relyingParty = this.getRelyingParty();
        const keys = await this.userSecurityKeysRepository.findBy({
            userId: userId
        });
        if (keys.length === 0) {
            throw new IdentifiableError('f27fd449-9af4-4841-9249-1f989b9fa4a4', 'no keys found');
        }
        const authenticationOptions = await generateAuthenticationOptions({
            rpID: relyingParty.rpId,
            allowCredentials: keys.map((key)=>({
                    id: key.id,
                    transports: key.transports ?? undefined
                })),
            userVerification: 'preferred'
        });
        await this.redisClient.setex(`webauthn:challenge:${userId}`, 90, authenticationOptions.challenge);
        return authenticationOptions;
    }
    /**
	 * Initiate Passkey Auth (Without specifying user)
	 * @returns authenticationOptions
	 */ async initiateSignInWithPasskeyAuthentication(context) {
        const relyingParty = await this.getRelyingParty();
        const authenticationOptions = await generateAuthenticationOptions({
            rpID: relyingParty.rpId,
            userVerification: 'preferred'
        });
        await this.redisClient.setex(`webauthn:challenge:${context}`, 90, authenticationOptions.challenge);
        return authenticationOptions;
    }
    /**
	 * Verify Webauthn AuthenticationCredential
	 * @throws IdentifiableError
	 * @returns If the challenge is successful, return the user ID. Otherwise, return null.
	 */ async verifySignInWithPasskeyAuthentication(context, response) {
        const challenge = await this.redisClient.getdel(`webauthn:challenge:${context}`);
        if (!challenge) {
            throw new IdentifiableError('2d16e51c-007b-4edd-afd2-f7dd02c947f6', `challenge '${context}' not found`);
        }
        const key = await this.userSecurityKeysRepository.findOneBy({
            id: response.id
        });
        if (!key) {
            throw new IdentifiableError('36b96a7d-b547-412d-aeed-2d611cdc8cdc', 'Unknown Webauthn key');
        }
        const relyingParty = await this.getRelyingParty();
        let verification;
        try {
            verification = await verifyAuthenticationResponse({
                response: response,
                expectedChallenge: challenge,
                expectedOrigin: relyingParty.origin,
                expectedRPID: relyingParty.rpId,
                credential: {
                    id: key.id,
                    publicKey: Buffer.from(key.publicKey, 'base64url'),
                    counter: key.counter,
                    transports: key.transports ? key.transports : undefined
                },
                requireUserVerification: true
            });
        } catch (error) {
            throw new IdentifiableError('b18c89a7-5b5e-4cec-bb5b-0419f332d430', `verification failed: ${error}`);
        }
        const { verified, authenticationInfo } = verification;
        if (!verified) {
            return null;
        }
        await this.userSecurityKeysRepository.update({
            id: response.id
        }, {
            lastUsed: new Date(),
            counter: authenticationInfo.newCounter,
            credentialDeviceType: authenticationInfo.credentialDeviceType,
            credentialBackedUp: authenticationInfo.credentialBackedUp
        });
        return key.userId;
    }
    async verifyAuthentication(userId, response) {
        const challenge = await this.redisClient.getdel(`webauthn:challenge:${userId}`);
        if (!challenge) {
            throw new IdentifiableError('2d16e51c-007b-4edd-afd2-f7dd02c947f6', 'challenge not found');
        }
        const key = await this.userSecurityKeysRepository.findOneBy({
            id: response.id,
            userId: userId
        });
        if (!key) {
            throw new IdentifiableError('36b96a7d-b547-412d-aeed-2d611cdc8cdc', 'unknown key');
        }
        // マイグレーション
        if (key.counter === 0 && key.publicKey.length === 87) {
            const cert = new Uint8Array(Buffer.from(key.publicKey, 'base64url'));
            if (cert[0] === 0x04) {
                const halfLength = (cert.length - 1) / 2;
                const cborMap = new Map();
                cborMap.set(1, 2); // kty, EC2
                cborMap.set(3, -7); // alg, ES256
                cborMap.set(-1, 1); // crv, P256
                cborMap.set(-2, cert.slice(1, halfLength + 1)); // x
                cborMap.set(-3, cert.slice(halfLength + 1)); // y
                const cborPubKey = Buffer.from(isoCBOR.encode(cborMap)).toString('base64url');
                await this.userSecurityKeysRepository.update({
                    id: response.id,
                    userId: userId
                }, {
                    publicKey: cborPubKey
                });
                key.publicKey = cborPubKey;
            }
        }
        const relyingParty = this.getRelyingParty();
        let verification;
        try {
            verification = await verifyAuthenticationResponse({
                response: response,
                expectedChallenge: challenge,
                expectedOrigin: relyingParty.origin,
                expectedRPID: relyingParty.rpId,
                credential: {
                    id: key.id,
                    publicKey: Buffer.from(key.publicKey, 'base64url'),
                    counter: key.counter,
                    transports: key.transports ? key.transports : undefined
                },
                requireUserVerification: true
            });
        } catch (error) {
            console.error(error);
            throw new IdentifiableError('b18c89a7-5b5e-4cec-bb5b-0419f332d430', 'verification failed');
        }
        const { verified, authenticationInfo } = verification;
        if (!verified) {
            return false;
        }
        await this.userSecurityKeysRepository.update({
            id: response.id,
            userId: userId
        }, {
            lastUsed: new Date(),
            counter: authenticationInfo.newCounter,
            credentialDeviceType: authenticationInfo.credentialDeviceType,
            credentialBackedUp: authenticationInfo.credentialBackedUp
        });
        return verified;
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", Object)
], WebAuthnService.prototype, "getRelyingParty", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        String,
        String
    ]),
    _ts_metadata("design:returntype", Promise)
], WebAuthnService.prototype, "initiateRegistration", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        typeof RegistrationResponseJSON === "undefined" ? Object : RegistrationResponseJSON
    ]),
    _ts_metadata("design:returntype", Promise)
], WebAuthnService.prototype, "verifyRegistration", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], WebAuthnService.prototype, "initiateAuthentication", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String
    ]),
    _ts_metadata("design:returntype", Promise)
], WebAuthnService.prototype, "initiateSignInWithPasskeyAuthentication", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String,
        typeof AuthenticationResponseJSON === "undefined" ? Object : AuthenticationResponseJSON
    ]),
    _ts_metadata("design:returntype", Promise)
], WebAuthnService.prototype, "verifySignInWithPasskeyAuthentication", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        typeof AuthenticationResponseJSON === "undefined" ? Object : AuthenticationResponseJSON
    ]),
    _ts_metadata("design:returntype", Promise)
], WebAuthnService.prototype, "verifyAuthentication", null);
WebAuthnService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.config)),
    _ts_param(1, Inject(DI.meta)),
    _ts_param(2, Inject(DI.redis)),
    _ts_param(3, Inject(DI.userSecurityKeysRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Config === "undefined" ? Object : Config,
        typeof MiMeta === "undefined" ? Object : MiMeta,
        typeof Redis === "undefined" || typeof Redis.Redis === "undefined" ? Object : Redis.Redis,
        typeof UserSecurityKeysRepository === "undefined" ? Object : UserSecurityKeysRepository
    ])
], WebAuthnService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9jb3JlL1dlYkF1dGhuU2VydmljZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0ICogYXMgUmVkaXMgZnJvbSAnaW9yZWRpcyc7XG5pbXBvcnQge1xuXHRnZW5lcmF0ZUF1dGhlbnRpY2F0aW9uT3B0aW9ucyxcblx0Z2VuZXJhdGVSZWdpc3RyYXRpb25PcHRpb25zLCB2ZXJpZnlBdXRoZW50aWNhdGlvblJlc3BvbnNlLFxuXHR2ZXJpZnlSZWdpc3RyYXRpb25SZXNwb25zZSxcbn0gZnJvbSAnQHNpbXBsZXdlYmF1dGhuL3NlcnZlcic7XG5pbXBvcnQgeyBBdHRlc3RhdGlvbkZvcm1hdCwgaXNvQ0JPUiwgaXNvVWludDhBcnJheSB9IGZyb20gJ0BzaW1wbGV3ZWJhdXRobi9zZXJ2ZXIvaGVscGVycyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgdHlwZSB7IE1pTWV0YSwgVXNlclNlY3VyaXR5S2V5c1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB0eXBlIHsgQ29uZmlnIH0gZnJvbSAnQC9jb25maWcuanMnO1xuaW1wb3J0IHsgYmluZFRoaXMgfSBmcm9tICdAL2RlY29yYXRvcnMuanMnO1xuaW1wb3J0IHsgTWlVc2VyIH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgeyBJZGVudGlmaWFibGVFcnJvciB9IGZyb20gJ0AvbWlzYy9pZGVudGlmaWFibGUtZXJyb3IuanMnO1xuaW1wb3J0IHR5cGUge1xuXHRBdXRoZW50aWNhdGlvblJlc3BvbnNlSlNPTixcblx0QXV0aGVudGljYXRvclRyYW5zcG9ydEZ1dHVyZSxcblx0Q3JlZGVudGlhbERldmljZVR5cGUsXG5cdFB1YmxpY0tleUNyZWRlbnRpYWxDcmVhdGlvbk9wdGlvbnNKU09OLFxuXHRQdWJsaWNLZXlDcmVkZW50aWFsUmVxdWVzdE9wdGlvbnNKU09OLFxuXHRSZWdpc3RyYXRpb25SZXNwb25zZUpTT04sXG59IGZyb20gJ0BzaW1wbGV3ZWJhdXRobi90eXBlcyc7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBjbGFzcyBXZWJBdXRoblNlcnZpY2Uge1xuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLmNvbmZpZylcblx0XHRwcml2YXRlIGNvbmZpZzogQ29uZmlnLFxuXG5cdFx0QEluamVjdChESS5tZXRhKVxuXHRcdHByaXZhdGUgbWV0YTogTWlNZXRhLFxuXG5cdFx0QEluamVjdChESS5yZWRpcylcblx0XHRwcml2YXRlIHJlZGlzQ2xpZW50OiBSZWRpcy5SZWRpcyxcblxuXHRcdEBJbmplY3QoREkudXNlclNlY3VyaXR5S2V5c1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSB1c2VyU2VjdXJpdHlLZXlzUmVwb3NpdG9yeTogVXNlclNlY3VyaXR5S2V5c1JlcG9zaXRvcnksXG5cdCkge1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBnZXRSZWx5aW5nUGFydHkoKTogeyBvcmlnaW46IHN0cmluZzsgcnBJZDogc3RyaW5nOyBycE5hbWU6IHN0cmluZzsgcnBJY29uPzogc3RyaW5nOyB9IHtcblx0XHRyZXR1cm4ge1xuXHRcdFx0b3JpZ2luOiB0aGlzLmNvbmZpZy51cmwsXG5cdFx0XHRycElkOiB0aGlzLmNvbmZpZy5ob3N0bmFtZSxcblx0XHRcdHJwTmFtZTogdGhpcy5tZXRhLm5hbWUgPz8gdGhpcy5jb25maWcuaG9zdCxcblx0XHRcdHJwSWNvbjogdGhpcy5tZXRhLmljb25VcmwgPz8gdW5kZWZpbmVkLFxuXHRcdH07XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIGluaXRpYXRlUmVnaXN0cmF0aW9uKHVzZXJJZDogTWlVc2VyWydpZCddLCB1c2VyTmFtZTogc3RyaW5nLCB1c2VyRGlzcGxheU5hbWU/OiBzdHJpbmcpOiBQcm9taXNlPFB1YmxpY0tleUNyZWRlbnRpYWxDcmVhdGlvbk9wdGlvbnNKU09OPiB7XG5cdFx0Y29uc3QgcmVseWluZ1BhcnR5ID0gdGhpcy5nZXRSZWx5aW5nUGFydHkoKTtcblx0XHRjb25zdCBrZXlzID0gYXdhaXQgdGhpcy51c2VyU2VjdXJpdHlLZXlzUmVwb3NpdG9yeS5maW5kQnkoe1xuXHRcdFx0dXNlcklkOiB1c2VySWQsXG5cdFx0fSk7XG5cblx0XHRjb25zdCByZWdpc3RyYXRpb25PcHRpb25zID0gYXdhaXQgZ2VuZXJhdGVSZWdpc3RyYXRpb25PcHRpb25zKHtcblx0XHRcdHJwTmFtZTogcmVseWluZ1BhcnR5LnJwTmFtZSxcblx0XHRcdHJwSUQ6IHJlbHlpbmdQYXJ0eS5ycElkLFxuXHRcdFx0dXNlcklEOiBpc29VaW50OEFycmF5LmZyb21VVEY4U3RyaW5nKHVzZXJJZCksXG5cdFx0XHR1c2VyTmFtZTogdXNlck5hbWUsXG5cdFx0XHR1c2VyRGlzcGxheU5hbWU6IHVzZXJEaXNwbGF5TmFtZSxcblx0XHRcdGV4Y2x1ZGVDcmVkZW50aWFsczoga2V5cy5tYXAoa2V5ID0+ICg8eyBpZDogc3RyaW5nOyB0cmFuc3BvcnRzPzogQXV0aGVudGljYXRvclRyYW5zcG9ydEZ1dHVyZVtdOyB9Pntcblx0XHRcdFx0aWQ6IGtleS5pZCxcblx0XHRcdFx0dHJhbnNwb3J0czoga2V5LnRyYW5zcG9ydHMgPz8gdW5kZWZpbmVkLFxuXHRcdFx0fSkpLFxuXHRcdFx0YXV0aGVudGljYXRvclNlbGVjdGlvbjoge1xuXHRcdFx0XHRyZXNpZGVudEtleTogJ3JlcXVpcmVkJyxcblx0XHRcdFx0dXNlclZlcmlmaWNhdGlvbjogJ3ByZWZlcnJlZCcsXG5cdFx0XHR9LFxuXHRcdH0pO1xuXG5cdFx0YXdhaXQgdGhpcy5yZWRpc0NsaWVudC5zZXRleChgd2ViYXV0aG46Y2hhbGxlbmdlOiR7dXNlcklkfWAsIDkwLCByZWdpc3RyYXRpb25PcHRpb25zLmNoYWxsZW5nZSk7XG5cblx0XHRyZXR1cm4gcmVnaXN0cmF0aW9uT3B0aW9ucztcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgdmVyaWZ5UmVnaXN0cmF0aW9uKHVzZXJJZDogTWlVc2VyWydpZCddLCByZXNwb25zZTogUmVnaXN0cmF0aW9uUmVzcG9uc2VKU09OKTogUHJvbWlzZTx7XG5cdFx0Y3JlZGVudGlhbElEOiBzdHJpbmc7XG5cdFx0Y3JlZGVudGlhbFB1YmxpY0tleTogVWludDhBcnJheTtcblx0XHRhdHRlc3RhdGlvbk9iamVjdDogVWludDhBcnJheTtcblx0XHRmbXQ6IEF0dGVzdGF0aW9uRm9ybWF0O1xuXHRcdGNvdW50ZXI6IG51bWJlcjtcblx0XHR1c2VyVmVyaWZpZWQ6IGJvb2xlYW47XG5cdFx0Y3JlZGVudGlhbERldmljZVR5cGU6IENyZWRlbnRpYWxEZXZpY2VUeXBlO1xuXHRcdGNyZWRlbnRpYWxCYWNrZWRVcDogYm9vbGVhbjtcblx0XHR0cmFuc3BvcnRzPzogQXV0aGVudGljYXRvclRyYW5zcG9ydEZ1dHVyZVtdO1xuXHR9PiB7XG5cdFx0Y29uc3QgY2hhbGxlbmdlID0gYXdhaXQgdGhpcy5yZWRpc0NsaWVudC5nZXQoYHdlYmF1dGhuOmNoYWxsZW5nZToke3VzZXJJZH1gKTtcblxuXHRcdGlmICghY2hhbGxlbmdlKSB7XG5cdFx0XHR0aHJvdyBuZXcgSWRlbnRpZmlhYmxlRXJyb3IoJzdkYmZiNjZjLTkyMTYtNGUyYi05YzI3LWNlZjJhYzhlZmI4NCcsICdjaGFsbGVuZ2Ugbm90IGZvdW5kJyk7XG5cdFx0fVxuXG5cdFx0YXdhaXQgdGhpcy5yZWRpc0NsaWVudC5kZWwoYHdlYmF1dGhuOmNoYWxsZW5nZToke3VzZXJJZH1gKTtcblxuXHRcdGNvbnN0IHJlbHlpbmdQYXJ0eSA9IHRoaXMuZ2V0UmVseWluZ1BhcnR5KCk7XG5cblx0XHRsZXQgdmVyaWZpY2F0aW9uO1xuXHRcdHRyeSB7XG5cdFx0XHR2ZXJpZmljYXRpb24gPSBhd2FpdCB2ZXJpZnlSZWdpc3RyYXRpb25SZXNwb25zZSh7XG5cdFx0XHRcdHJlc3BvbnNlOiByZXNwb25zZSxcblx0XHRcdFx0ZXhwZWN0ZWRDaGFsbGVuZ2U6IGNoYWxsZW5nZSxcblx0XHRcdFx0ZXhwZWN0ZWRPcmlnaW46IHJlbHlpbmdQYXJ0eS5vcmlnaW4sXG5cdFx0XHRcdGV4cGVjdGVkUlBJRDogcmVseWluZ1BhcnR5LnJwSWQsXG5cdFx0XHRcdHJlcXVpcmVVc2VyVmVyaWZpY2F0aW9uOiB0cnVlLFxuXHRcdFx0fSk7XG5cdFx0fSBjYXRjaCAoZXJyb3IpIHtcblx0XHRcdGNvbnNvbGUuZXJyb3IoZXJyb3IpO1xuXHRcdFx0dGhyb3cgbmV3IElkZW50aWZpYWJsZUVycm9yKCc1YzE0NDZmOC04Y2E3LTRkMzEtOWYzOS02NTZhZmU5YzVkODcnLCAndmVyaWZpY2F0aW9uIGZhaWxlZCcpO1xuXHRcdH1cblxuXHRcdGNvbnN0IHsgdmVyaWZpZWQgfSA9IHZlcmlmaWNhdGlvbjtcblxuXHRcdGlmICghdmVyaWZpZWQgfHwgIXZlcmlmaWNhdGlvbi5yZWdpc3RyYXRpb25JbmZvKSB7XG5cdFx0XHR0aHJvdyBuZXcgSWRlbnRpZmlhYmxlRXJyb3IoJ2JiMzMzNjY3LTM4MzItNGE4MC04YmI1LWM1MDViZTdkNzEwZCcsICd2ZXJpZmljYXRpb24gZmFpbGVkJyk7XG5cdFx0fVxuXG5cdFx0Y29uc3QgeyByZWdpc3RyYXRpb25JbmZvIH0gPSB2ZXJpZmljYXRpb247XG5cblx0XHRyZXR1cm4ge1xuXHRcdFx0Y3JlZGVudGlhbElEOiByZWdpc3RyYXRpb25JbmZvLmNyZWRlbnRpYWwuaWQsXG5cdFx0XHRjcmVkZW50aWFsUHVibGljS2V5OiByZWdpc3RyYXRpb25JbmZvLmNyZWRlbnRpYWwucHVibGljS2V5LFxuXHRcdFx0YXR0ZXN0YXRpb25PYmplY3Q6IHJlZ2lzdHJhdGlvbkluZm8uYXR0ZXN0YXRpb25PYmplY3QsXG5cdFx0XHRmbXQ6IHJlZ2lzdHJhdGlvbkluZm8uZm10LFxuXHRcdFx0Y291bnRlcjogcmVnaXN0cmF0aW9uSW5mby5jcmVkZW50aWFsLmNvdW50ZXIsXG5cdFx0XHR1c2VyVmVyaWZpZWQ6IHJlZ2lzdHJhdGlvbkluZm8udXNlclZlcmlmaWVkLFxuXHRcdFx0Y3JlZGVudGlhbERldmljZVR5cGU6IHJlZ2lzdHJhdGlvbkluZm8uY3JlZGVudGlhbERldmljZVR5cGUsXG5cdFx0XHRjcmVkZW50aWFsQmFja2VkVXA6IHJlZ2lzdHJhdGlvbkluZm8uY3JlZGVudGlhbEJhY2tlZFVwLFxuXHRcdFx0dHJhbnNwb3J0czogcmVzcG9uc2UucmVzcG9uc2UudHJhbnNwb3J0cyxcblx0XHR9O1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBpbml0aWF0ZUF1dGhlbnRpY2F0aW9uKHVzZXJJZDogTWlVc2VyWydpZCddKTogUHJvbWlzZTxQdWJsaWNLZXlDcmVkZW50aWFsUmVxdWVzdE9wdGlvbnNKU09OPiB7XG5cdFx0Y29uc3QgcmVseWluZ1BhcnR5ID0gdGhpcy5nZXRSZWx5aW5nUGFydHkoKTtcblx0XHRjb25zdCBrZXlzID0gYXdhaXQgdGhpcy51c2VyU2VjdXJpdHlLZXlzUmVwb3NpdG9yeS5maW5kQnkoe1xuXHRcdFx0dXNlcklkOiB1c2VySWQsXG5cdFx0fSk7XG5cblx0XHRpZiAoa2V5cy5sZW5ndGggPT09IDApIHtcblx0XHRcdHRocm93IG5ldyBJZGVudGlmaWFibGVFcnJvcignZjI3ZmQ0NDktOWFmNC00ODQxLTkyNDktMWY5ODliOWZhNGE0JywgJ25vIGtleXMgZm91bmQnKTtcblx0XHR9XG5cblx0XHRjb25zdCBhdXRoZW50aWNhdGlvbk9wdGlvbnMgPSBhd2FpdCBnZW5lcmF0ZUF1dGhlbnRpY2F0aW9uT3B0aW9ucyh7XG5cdFx0XHRycElEOiByZWx5aW5nUGFydHkucnBJZCxcblx0XHRcdGFsbG93Q3JlZGVudGlhbHM6IGtleXMubWFwKGtleSA9PiAoPHsgaWQ6IHN0cmluZzsgdHJhbnNwb3J0cz86IEF1dGhlbnRpY2F0b3JUcmFuc3BvcnRGdXR1cmVbXTsgfT57XG5cdFx0XHRcdGlkOiBrZXkuaWQsXG5cdFx0XHRcdHRyYW5zcG9ydHM6IGtleS50cmFuc3BvcnRzID8/IHVuZGVmaW5lZCxcblx0XHRcdH0pKSxcblx0XHRcdHVzZXJWZXJpZmljYXRpb246ICdwcmVmZXJyZWQnLFxuXHRcdH0pO1xuXG5cdFx0YXdhaXQgdGhpcy5yZWRpc0NsaWVudC5zZXRleChgd2ViYXV0aG46Y2hhbGxlbmdlOiR7dXNlcklkfWAsIDkwLCBhdXRoZW50aWNhdGlvbk9wdGlvbnMuY2hhbGxlbmdlKTtcblxuXHRcdHJldHVybiBhdXRoZW50aWNhdGlvbk9wdGlvbnM7XG5cdH1cblxuXHQvKipcblx0ICogSW5pdGlhdGUgUGFzc2tleSBBdXRoIChXaXRob3V0IHNwZWNpZnlpbmcgdXNlcilcblx0ICogQHJldHVybnMgYXV0aGVudGljYXRpb25PcHRpb25zXG5cdCAqL1xuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIGluaXRpYXRlU2lnbkluV2l0aFBhc3NrZXlBdXRoZW50aWNhdGlvbihjb250ZXh0OiBzdHJpbmcpOiBQcm9taXNlPFB1YmxpY0tleUNyZWRlbnRpYWxSZXF1ZXN0T3B0aW9uc0pTT04+IHtcblx0XHRjb25zdCByZWx5aW5nUGFydHkgPSBhd2FpdCB0aGlzLmdldFJlbHlpbmdQYXJ0eSgpO1xuXG5cdFx0Y29uc3QgYXV0aGVudGljYXRpb25PcHRpb25zID0gYXdhaXQgZ2VuZXJhdGVBdXRoZW50aWNhdGlvbk9wdGlvbnMoe1xuXHRcdFx0cnBJRDogcmVseWluZ1BhcnR5LnJwSWQsXG5cdFx0XHR1c2VyVmVyaWZpY2F0aW9uOiAncHJlZmVycmVkJyxcblx0XHR9KTtcblxuXHRcdGF3YWl0IHRoaXMucmVkaXNDbGllbnQuc2V0ZXgoYHdlYmF1dGhuOmNoYWxsZW5nZToke2NvbnRleHR9YCwgOTAsIGF1dGhlbnRpY2F0aW9uT3B0aW9ucy5jaGFsbGVuZ2UpO1xuXG5cdFx0cmV0dXJuIGF1dGhlbnRpY2F0aW9uT3B0aW9ucztcblx0fVxuXG5cdC8qKlxuXHQgKiBWZXJpZnkgV2ViYXV0aG4gQXV0aGVudGljYXRpb25DcmVkZW50aWFsXG5cdCAqIEB0aHJvd3MgSWRlbnRpZmlhYmxlRXJyb3Jcblx0ICogQHJldHVybnMgSWYgdGhlIGNoYWxsZW5nZSBpcyBzdWNjZXNzZnVsLCByZXR1cm4gdGhlIHVzZXIgSUQuIE90aGVyd2lzZSwgcmV0dXJuIG51bGwuXG5cdCAqL1xuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIHZlcmlmeVNpZ25JbldpdGhQYXNza2V5QXV0aGVudGljYXRpb24oY29udGV4dDogc3RyaW5nLCByZXNwb25zZTogQXV0aGVudGljYXRpb25SZXNwb25zZUpTT04pOiBQcm9taXNlPE1pVXNlclsnaWQnXSB8IG51bGw+IHtcblx0XHRjb25zdCBjaGFsbGVuZ2UgPSBhd2FpdCB0aGlzLnJlZGlzQ2xpZW50LmdldGRlbChgd2ViYXV0aG46Y2hhbGxlbmdlOiR7Y29udGV4dH1gKTtcblxuXHRcdGlmICghY2hhbGxlbmdlKSB7XG5cdFx0XHR0aHJvdyBuZXcgSWRlbnRpZmlhYmxlRXJyb3IoJzJkMTZlNTFjLTAwN2ItNGVkZC1hZmQyLWY3ZGQwMmM5NDdmNicsIGBjaGFsbGVuZ2UgJyR7Y29udGV4dH0nIG5vdCBmb3VuZGApO1xuXHRcdH1cblxuXHRcdGNvbnN0IGtleSA9IGF3YWl0IHRoaXMudXNlclNlY3VyaXR5S2V5c1JlcG9zaXRvcnkuZmluZE9uZUJ5KHtcblx0XHRcdGlkOiByZXNwb25zZS5pZCxcblx0XHR9KTtcblxuXHRcdGlmICgha2V5KSB7XG5cdFx0XHR0aHJvdyBuZXcgSWRlbnRpZmlhYmxlRXJyb3IoJzM2Yjk2YTdkLWI1NDctNDEyZC1hZWVkLTJkNjExY2RjOGNkYycsICdVbmtub3duIFdlYmF1dGhuIGtleScpO1xuXHRcdH1cblxuXHRcdGNvbnN0IHJlbHlpbmdQYXJ0eSA9IGF3YWl0IHRoaXMuZ2V0UmVseWluZ1BhcnR5KCk7XG5cblx0XHRsZXQgdmVyaWZpY2F0aW9uO1xuXHRcdHRyeSB7XG5cdFx0XHR2ZXJpZmljYXRpb24gPSBhd2FpdCB2ZXJpZnlBdXRoZW50aWNhdGlvblJlc3BvbnNlKHtcblx0XHRcdFx0cmVzcG9uc2U6IHJlc3BvbnNlLFxuXHRcdFx0XHRleHBlY3RlZENoYWxsZW5nZTogY2hhbGxlbmdlLFxuXHRcdFx0XHRleHBlY3RlZE9yaWdpbjogcmVseWluZ1BhcnR5Lm9yaWdpbixcblx0XHRcdFx0ZXhwZWN0ZWRSUElEOiByZWx5aW5nUGFydHkucnBJZCxcblx0XHRcdFx0Y3JlZGVudGlhbDoge1xuXHRcdFx0XHRcdGlkOiBrZXkuaWQsXG5cdFx0XHRcdFx0cHVibGljS2V5OiBCdWZmZXIuZnJvbShrZXkucHVibGljS2V5LCAnYmFzZTY0dXJsJyksXG5cdFx0XHRcdFx0Y291bnRlcjoga2V5LmNvdW50ZXIsXG5cdFx0XHRcdFx0dHJhbnNwb3J0czoga2V5LnRyYW5zcG9ydHMgPyBrZXkudHJhbnNwb3J0cyBhcyBBdXRoZW50aWNhdG9yVHJhbnNwb3J0RnV0dXJlW10gOiB1bmRlZmluZWQsXG5cdFx0XHRcdH0sXG5cdFx0XHRcdHJlcXVpcmVVc2VyVmVyaWZpY2F0aW9uOiB0cnVlLFxuXHRcdFx0fSk7XG5cdFx0fSBjYXRjaCAoZXJyb3IpIHtcblx0XHRcdHRocm93IG5ldyBJZGVudGlmaWFibGVFcnJvcignYjE4Yzg5YTctNWI1ZS00Y2VjLWJiNWItMDQxOWYzMzJkNDMwJywgYHZlcmlmaWNhdGlvbiBmYWlsZWQ6ICR7ZXJyb3J9YCk7XG5cdFx0fVxuXG5cdFx0Y29uc3QgeyB2ZXJpZmllZCwgYXV0aGVudGljYXRpb25JbmZvIH0gPSB2ZXJpZmljYXRpb247XG5cblx0XHRpZiAoIXZlcmlmaWVkKSB7XG5cdFx0XHRyZXR1cm4gbnVsbDtcblx0XHR9XG5cblx0XHRhd2FpdCB0aGlzLnVzZXJTZWN1cml0eUtleXNSZXBvc2l0b3J5LnVwZGF0ZSh7XG5cdFx0XHRpZDogcmVzcG9uc2UuaWQsXG5cdFx0fSwge1xuXHRcdFx0bGFzdFVzZWQ6IG5ldyBEYXRlKCksXG5cdFx0XHRjb3VudGVyOiBhdXRoZW50aWNhdGlvbkluZm8ubmV3Q291bnRlcixcblx0XHRcdGNyZWRlbnRpYWxEZXZpY2VUeXBlOiBhdXRoZW50aWNhdGlvbkluZm8uY3JlZGVudGlhbERldmljZVR5cGUsXG5cdFx0XHRjcmVkZW50aWFsQmFja2VkVXA6IGF1dGhlbnRpY2F0aW9uSW5mby5jcmVkZW50aWFsQmFja2VkVXAsXG5cdFx0fSk7XG5cblx0XHRyZXR1cm4ga2V5LnVzZXJJZDtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgdmVyaWZ5QXV0aGVudGljYXRpb24odXNlcklkOiBNaVVzZXJbJ2lkJ10sIHJlc3BvbnNlOiBBdXRoZW50aWNhdGlvblJlc3BvbnNlSlNPTik6IFByb21pc2U8Ym9vbGVhbj4ge1xuXHRcdGNvbnN0IGNoYWxsZW5nZSA9IGF3YWl0IHRoaXMucmVkaXNDbGllbnQuZ2V0ZGVsKGB3ZWJhdXRobjpjaGFsbGVuZ2U6JHt1c2VySWR9YCk7XG5cblx0XHRpZiAoIWNoYWxsZW5nZSkge1xuXHRcdFx0dGhyb3cgbmV3IElkZW50aWZpYWJsZUVycm9yKCcyZDE2ZTUxYy0wMDdiLTRlZGQtYWZkMi1mN2RkMDJjOTQ3ZjYnLCAnY2hhbGxlbmdlIG5vdCBmb3VuZCcpO1xuXHRcdH1cblxuXHRcdGNvbnN0IGtleSA9IGF3YWl0IHRoaXMudXNlclNlY3VyaXR5S2V5c1JlcG9zaXRvcnkuZmluZE9uZUJ5KHtcblx0XHRcdGlkOiByZXNwb25zZS5pZCxcblx0XHRcdHVzZXJJZDogdXNlcklkLFxuXHRcdH0pO1xuXG5cdFx0aWYgKCFrZXkpIHtcblx0XHRcdHRocm93IG5ldyBJZGVudGlmaWFibGVFcnJvcignMzZiOTZhN2QtYjU0Ny00MTJkLWFlZWQtMmQ2MTFjZGM4Y2RjJywgJ3Vua25vd24ga2V5Jyk7XG5cdFx0fVxuXG5cdFx0Ly8g44Oe44Kk44Kw44Os44O844K344On44OzXG5cdFx0aWYgKGtleS5jb3VudGVyID09PSAwICYmIGtleS5wdWJsaWNLZXkubGVuZ3RoID09PSA4Nykge1xuXHRcdFx0Y29uc3QgY2VydCA9IG5ldyBVaW50OEFycmF5KEJ1ZmZlci5mcm9tKGtleS5wdWJsaWNLZXksICdiYXNlNjR1cmwnKSk7XG5cdFx0XHRpZiAoY2VydFswXSA9PT0gMHgwNCkgeyAvLyDliY3jga7lrp/oo4Xjgafjga/jgYTjgaTjgoIgMHgwNCDjgaflp4vjgb7jgaPjgabjgYTjgZ9cblx0XHRcdFx0Y29uc3QgaGFsZkxlbmd0aCA9IChjZXJ0Lmxlbmd0aCAtIDEpIC8gMjtcblxuXHRcdFx0XHRjb25zdCBjYm9yTWFwID0gbmV3IE1hcDxudW1iZXIsIG51bWJlciB8IFVpbnQ4QXJyYXk+KCk7XG5cdFx0XHRcdGNib3JNYXAuc2V0KDEsIDIpOyAvLyBrdHksIEVDMlxuXHRcdFx0XHRjYm9yTWFwLnNldCgzLCAtNyk7IC8vIGFsZywgRVMyNTZcblx0XHRcdFx0Y2Jvck1hcC5zZXQoLTEsIDEpOyAvLyBjcnYsIFAyNTZcblx0XHRcdFx0Y2Jvck1hcC5zZXQoLTIsIGNlcnQuc2xpY2UoMSwgaGFsZkxlbmd0aCArIDEpKTsgLy8geFxuXHRcdFx0XHRjYm9yTWFwLnNldCgtMywgY2VydC5zbGljZShoYWxmTGVuZ3RoICsgMSkpOyAvLyB5XG5cblx0XHRcdFx0Y29uc3QgY2JvclB1YktleSA9IEJ1ZmZlci5mcm9tKGlzb0NCT1IuZW5jb2RlKGNib3JNYXApKS50b1N0cmluZygnYmFzZTY0dXJsJyk7XG5cdFx0XHRcdGF3YWl0IHRoaXMudXNlclNlY3VyaXR5S2V5c1JlcG9zaXRvcnkudXBkYXRlKHtcblx0XHRcdFx0XHRpZDogcmVzcG9uc2UuaWQsXG5cdFx0XHRcdFx0dXNlcklkOiB1c2VySWQsXG5cdFx0XHRcdH0sIHtcblx0XHRcdFx0XHRwdWJsaWNLZXk6IGNib3JQdWJLZXksXG5cdFx0XHRcdH0pO1xuXHRcdFx0XHRrZXkucHVibGljS2V5ID0gY2JvclB1YktleTtcblx0XHRcdH1cblx0XHR9XG5cblx0XHRjb25zdCByZWx5aW5nUGFydHkgPSB0aGlzLmdldFJlbHlpbmdQYXJ0eSgpO1xuXG5cdFx0bGV0IHZlcmlmaWNhdGlvbjtcblx0XHR0cnkge1xuXHRcdFx0dmVyaWZpY2F0aW9uID0gYXdhaXQgdmVyaWZ5QXV0aGVudGljYXRpb25SZXNwb25zZSh7XG5cdFx0XHRcdHJlc3BvbnNlOiByZXNwb25zZSxcblx0XHRcdFx0ZXhwZWN0ZWRDaGFsbGVuZ2U6IGNoYWxsZW5nZSxcblx0XHRcdFx0ZXhwZWN0ZWRPcmlnaW46IHJlbHlpbmdQYXJ0eS5vcmlnaW4sXG5cdFx0XHRcdGV4cGVjdGVkUlBJRDogcmVseWluZ1BhcnR5LnJwSWQsXG5cdFx0XHRcdGNyZWRlbnRpYWw6IHtcblx0XHRcdFx0XHRpZDoga2V5LmlkLFxuXHRcdFx0XHRcdHB1YmxpY0tleTogQnVmZmVyLmZyb20oa2V5LnB1YmxpY0tleSwgJ2Jhc2U2NHVybCcpLFxuXHRcdFx0XHRcdGNvdW50ZXI6IGtleS5jb3VudGVyLFxuXHRcdFx0XHRcdHRyYW5zcG9ydHM6IGtleS50cmFuc3BvcnRzID8ga2V5LnRyYW5zcG9ydHMgYXMgQXV0aGVudGljYXRvclRyYW5zcG9ydEZ1dHVyZVtdIDogdW5kZWZpbmVkLFxuXHRcdFx0XHR9LFxuXHRcdFx0XHRyZXF1aXJlVXNlclZlcmlmaWNhdGlvbjogdHJ1ZSxcblx0XHRcdH0pO1xuXHRcdH0gY2F0Y2ggKGVycm9yKSB7XG5cdFx0XHRjb25zb2xlLmVycm9yKGVycm9yKTtcblx0XHRcdHRocm93IG5ldyBJZGVudGlmaWFibGVFcnJvcignYjE4Yzg5YTctNWI1ZS00Y2VjLWJiNWItMDQxOWYzMzJkNDMwJywgJ3ZlcmlmaWNhdGlvbiBmYWlsZWQnKTtcblx0XHR9XG5cblx0XHRjb25zdCB7IHZlcmlmaWVkLCBhdXRoZW50aWNhdGlvbkluZm8gfSA9IHZlcmlmaWNhdGlvbjtcblxuXHRcdGlmICghdmVyaWZpZWQpIHtcblx0XHRcdHJldHVybiBmYWxzZTtcblx0XHR9XG5cblx0XHRhd2FpdCB0aGlzLnVzZXJTZWN1cml0eUtleXNSZXBvc2l0b3J5LnVwZGF0ZSh7XG5cdFx0XHRpZDogcmVzcG9uc2UuaWQsXG5cdFx0XHR1c2VySWQ6IHVzZXJJZCxcblx0XHR9LCB7XG5cdFx0XHRsYXN0VXNlZDogbmV3IERhdGUoKSxcblx0XHRcdGNvdW50ZXI6IGF1dGhlbnRpY2F0aW9uSW5mby5uZXdDb3VudGVyLFxuXHRcdFx0Y3JlZGVudGlhbERldmljZVR5cGU6IGF1dGhlbnRpY2F0aW9uSW5mby5jcmVkZW50aWFsRGV2aWNlVHlwZSxcblx0XHRcdGNyZWRlbnRpYWxCYWNrZWRVcDogYXV0aGVudGljYXRpb25JbmZvLmNyZWRlbnRpYWxCYWNrZWRVcCxcblx0XHR9KTtcblxuXHRcdHJldHVybiB2ZXJpZmllZDtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdCIsIkluamVjdGFibGUiLCJSZWRpcyIsImdlbmVyYXRlQXV0aGVudGljYXRpb25PcHRpb25zIiwiZ2VuZXJhdGVSZWdpc3RyYXRpb25PcHRpb25zIiwidmVyaWZ5QXV0aGVudGljYXRpb25SZXNwb25zZSIsInZlcmlmeVJlZ2lzdHJhdGlvblJlc3BvbnNlIiwiaXNvQ0JPUiIsImlzb1VpbnQ4QXJyYXkiLCJESSIsImJpbmRUaGlzIiwiSWRlbnRpZmlhYmxlRXJyb3IiLCJXZWJBdXRoblNlcnZpY2UiLCJjb25maWciLCJtZXRhIiwicmVkaXNDbGllbnQiLCJ1c2VyU2VjdXJpdHlLZXlzUmVwb3NpdG9yeSIsImdldFJlbHlpbmdQYXJ0eSIsIm9yaWdpbiIsInVybCIsInJwSWQiLCJob3N0bmFtZSIsInJwTmFtZSIsIm5hbWUiLCJob3N0IiwicnBJY29uIiwiaWNvblVybCIsInVuZGVmaW5lZCIsImluaXRpYXRlUmVnaXN0cmF0aW9uIiwidXNlcklkIiwidXNlck5hbWUiLCJ1c2VyRGlzcGxheU5hbWUiLCJyZWx5aW5nUGFydHkiLCJrZXlzIiwiZmluZEJ5IiwicmVnaXN0cmF0aW9uT3B0aW9ucyIsInJwSUQiLCJ1c2VySUQiLCJmcm9tVVRGOFN0cmluZyIsImV4Y2x1ZGVDcmVkZW50aWFscyIsIm1hcCIsImtleSIsImlkIiwidHJhbnNwb3J0cyIsImF1dGhlbnRpY2F0b3JTZWxlY3Rpb24iLCJyZXNpZGVudEtleSIsInVzZXJWZXJpZmljYXRpb24iLCJzZXRleCIsImNoYWxsZW5nZSIsInZlcmlmeVJlZ2lzdHJhdGlvbiIsInJlc3BvbnNlIiwiZ2V0IiwiZGVsIiwidmVyaWZpY2F0aW9uIiwiZXhwZWN0ZWRDaGFsbGVuZ2UiLCJleHBlY3RlZE9yaWdpbiIsImV4cGVjdGVkUlBJRCIsInJlcXVpcmVVc2VyVmVyaWZpY2F0aW9uIiwiZXJyb3IiLCJjb25zb2xlIiwidmVyaWZpZWQiLCJyZWdpc3RyYXRpb25JbmZvIiwiY3JlZGVudGlhbElEIiwiY3JlZGVudGlhbCIsImNyZWRlbnRpYWxQdWJsaWNLZXkiLCJwdWJsaWNLZXkiLCJhdHRlc3RhdGlvbk9iamVjdCIsImZtdCIsImNvdW50ZXIiLCJ1c2VyVmVyaWZpZWQiLCJjcmVkZW50aWFsRGV2aWNlVHlwZSIsImNyZWRlbnRpYWxCYWNrZWRVcCIsImluaXRpYXRlQXV0aGVudGljYXRpb24iLCJsZW5ndGgiLCJhdXRoZW50aWNhdGlvbk9wdGlvbnMiLCJhbGxvd0NyZWRlbnRpYWxzIiwiaW5pdGlhdGVTaWduSW5XaXRoUGFzc2tleUF1dGhlbnRpY2F0aW9uIiwiY29udGV4dCIsInZlcmlmeVNpZ25JbldpdGhQYXNza2V5QXV0aGVudGljYXRpb24iLCJnZXRkZWwiLCJmaW5kT25lQnkiLCJCdWZmZXIiLCJmcm9tIiwiYXV0aGVudGljYXRpb25JbmZvIiwidXBkYXRlIiwibGFzdFVzZWQiLCJEYXRlIiwibmV3Q291bnRlciIsInZlcmlmeUF1dGhlbnRpY2F0aW9uIiwiY2VydCIsIlVpbnQ4QXJyYXkiLCJoYWxmTGVuZ3RoIiwiY2Jvck1hcCIsIk1hcCIsInNldCIsInNsaWNlIiwiY2JvclB1YktleSIsImVuY29kZSIsInRvU3RyaW5nIiwicmVkaXMiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsTUFBTSxFQUFFQyxVQUFVLFFBQVEsaUJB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