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
import { Endpoint } from "../../../endpoint-base.js";
import { SignupService } from "../../../../../core/SignupService.js";
import { UserEntityService } from "../../../../../core/entities/UserEntityService.js";
import { localUsernameSchema, passwordSchema } from "../../../../../models/User.js";
import { DI } from "../../../../../di-symbols.js";
import { ApiError } from "../../../error.js";
export const meta = {
    tags: [
        'admin'
    ],
    errors: {
        accessDenied: {
            message: 'Access denied.',
            code: 'ACCESS_DENIED',
            id: '1fb7cb09-d46a-4fff-b8df-057708cce513'
        },
        wrongInitialPassword: {
            message: 'Initial password is incorrect.',
            code: 'INCORRECT_INITIAL_PASSWORD',
            id: '97147c55-1ae1-4f6f-91d6-e1c3e0e76d62'
        }
    },
    res: {
        type: 'object',
        optional: false,
        nullable: false,
        allOf: [
            {
                type: 'object',
                ref: 'MeDetailed'
            },
            {
                type: 'object',
                optional: false,
                nullable: false,
                properties: {
                    token: {
                        type: 'string',
                        optional: false,
                        nullable: false
                    }
                }
            }
        ]
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        username: localUsernameSchema,
        password: passwordSchema,
        setupPassword: {
            type: 'string',
            nullable: true
        }
    },
    required: [
        'username',
        'password'
    ]
};
export default class _class extends Endpoint {
    config;
    serverSettings;
    usersRepository;
    userEntityService;
    signupService;
    constructor(config, serverSettings, usersRepository, userEntityService, signupService){
        super(meta, paramDef, async (ps, _me, token)=>{
            const me = _me ? await this.usersRepository.findOneByOrFail({
                id: _me.id
            }) : null;
            if (this.serverSettings.rootUserId == null && me == null && token == null) {
                // 初回セットアップの場合
                if (this.config.setupPassword != null) {
                    // 初期パスワードが設定されている場合
                    if (ps.setupPassword !== this.config.setupPassword) {
                        // 初期パスワードが違う場合
                        throw new ApiError(meta.errors.wrongInitialPassword);
                    }
                } else if (ps.setupPassword != null && ps.setupPassword.trim() !== '') {
                    // 初期パスワードが設定されていないのに初期パスワードが入力された場合
                    throw new ApiError(meta.errors.wrongInitialPassword);
                }
            } else if (this.serverSettings.rootUserId != null && this.serverSettings.rootUserId !== me?.id || token !== null) {
                // 初回セットアップではなく、管理者でない場合 or 外部トークンを使用している場合
                throw new ApiError(meta.errors.accessDenied);
            }
            const { account, secret } = await this.signupService.signup({
                username: ps.username,
                password: ps.password,
                ignorePreservedUsernames: true
            });
            const res = await this.userEntityService.pack(account, account, {
                schema: 'MeDetailed',
                includeSecrets: true
            });
            res.token = secret;
            return res;
        }), this.config = config, this.serverSettings = serverSettings, this.usersRepository = usersRepository, this.userEntityService = userEntityService, this.signupService = signupService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.config)),
    _ts_param(1, Inject(DI.meta)),
    _ts_param(2, Inject(DI.usersRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Config === "undefined" ? Object : Config,
        typeof MiMeta === "undefined" ? Object : MiMeta,
        typeof UsersRepository === "undefined" ? Object : UsersRepository,
        typeof UserEntityService === "undefined" ? Object : UserEntityService,
        typeof SignupService === "undefined" ? Object : SignupService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9hZG1pbi9hY2NvdW50cy9jcmVhdGUudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHR5cGUgeyBNaU1ldGEsIFVzZXJzUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHsgU2lnbnVwU2VydmljZSB9IGZyb20gJ0AvY29yZS9TaWdudXBTZXJ2aWNlLmpzJztcbmltcG9ydCB7IFVzZXJFbnRpdHlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL2VudGl0aWVzL1VzZXJFbnRpdHlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IGxvY2FsVXNlcm5hbWVTY2hlbWEsIHBhc3N3b3JkU2NoZW1hIH0gZnJvbSAnQC9tb2RlbHMvVXNlci5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgdHlwZSB7IENvbmZpZyB9IGZyb20gJ0AvY29uZmlnLmpzJztcbmltcG9ydCB7IEFwaUVycm9yIH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2Vycm9yLmpzJztcbmltcG9ydCB7IFBhY2tlZCB9IGZyb20gJ0AvbWlzYy9qc29uLXNjaGVtYS5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ2FkbWluJ10sXG5cblx0ZXJyb3JzOiB7XG5cdFx0YWNjZXNzRGVuaWVkOiB7XG5cdFx0XHRtZXNzYWdlOiAnQWNjZXNzIGRlbmllZC4nLFxuXHRcdFx0Y29kZTogJ0FDQ0VTU19ERU5JRUQnLFxuXHRcdFx0aWQ6ICcxZmI3Y2IwOS1kNDZhLTRmZmYtYjhkZi0wNTc3MDhjY2U1MTMnLFxuXHRcdH0sXG5cblx0XHR3cm9uZ0luaXRpYWxQYXNzd29yZDoge1xuXHRcdFx0bWVzc2FnZTogJ0luaXRpYWwgcGFzc3dvcmQgaXMgaW5jb3JyZWN0LicsXG5cdFx0XHRjb2RlOiAnSU5DT1JSRUNUX0lOSVRJQUxfUEFTU1dPUkQnLFxuXHRcdFx0aWQ6ICc5NzE0N2M1NS0xYWUxLTRmNmYtOTFkNi1lMWMzZTBlNzZkNjInLFxuXHRcdH0sXG5cdH0sXG5cblx0cmVzOiB7XG5cdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0YWxsT2Y6IFtcblx0XHRcdHtcblx0XHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRcdHJlZjogJ01lRGV0YWlsZWQnLFxuXHRcdFx0fSxcblx0XHRcdHtcblx0XHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0XHRwcm9wZXJ0aWVzOiB7XG5cdFx0XHRcdFx0dG9rZW46IHtcblx0XHRcdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdFx0fSxcblx0XHRcdFx0fSxcblx0XHRcdH1cblx0XHRdLFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdHVzZXJuYW1lOiBsb2NhbFVzZXJuYW1lU2NoZW1hLFxuXHRcdHBhc3N3b3JkOiBwYXNzd29yZFNjaGVtYSxcblx0XHRzZXR1cFBhc3N3b3JkOiB7IHR5cGU6ICdzdHJpbmcnLCBudWxsYWJsZTogdHJ1ZSB9LFxuXHR9LFxuXHRyZXF1aXJlZDogWyd1c2VybmFtZScsICdwYXNzd29yZCddLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkuY29uZmlnKVxuXHRcdHByaXZhdGUgY29uZmlnOiBDb25maWcsXG5cblx0XHRASW5qZWN0KERJLm1ldGEpXG5cdFx0cHJpdmF0ZSBzZXJ2ZXJTZXR0aW5nczogTWlNZXRhLFxuXG5cdFx0QEluamVjdChESS51c2Vyc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSB1c2Vyc1JlcG9zaXRvcnk6IFVzZXJzUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgdXNlckVudGl0eVNlcnZpY2U6IFVzZXJFbnRpdHlTZXJ2aWNlLFxuXHRcdHByaXZhdGUgc2lnbnVwU2VydmljZTogU2lnbnVwU2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgX21lLCB0b2tlbikgPT4ge1xuXHRcdFx0Y29uc3QgbWUgPSBfbWUgPyBhd2FpdCB0aGlzLnVzZXJzUmVwb3NpdG9yeS5maW5kT25lQnlPckZhaWwoeyBpZDogX21lLmlkIH0pIDogbnVsbDtcblxuXHRcdFx0aWYgKHRoaXMuc2VydmVyU2V0dGluZ3Mucm9vdFVzZXJJZCA9PSBudWxsICYmIG1lID09IG51bGwgJiYgdG9rZW4gPT0gbnVsbCkge1xuXHRcdFx0XHQvLyDliJ3lm57jgrvjg4Pjg4jjgqLjg4Pjg5fjga7loLTlkIhcblx0XHRcdFx0aWYgKHRoaXMuY29uZmlnLnNldHVwUGFzc3dvcmQgIT0gbnVsbCkge1xuXHRcdFx0XHRcdC8vIOWIneacn+ODkeOCueODr+ODvOODieOBjOioreWumuOBleOCjOOBpuOBhOOCi+WgtOWQiFxuXHRcdFx0XHRcdGlmIChwcy5zZXR1cFBhc3N3b3JkICE9PSB0aGlzLmNvbmZpZy5zZXR1cFBhc3N3b3JkKSB7XG5cdFx0XHRcdFx0XHQvLyDliJ3mnJ/jg5Hjgrnjg6/jg7zjg4njgYzpgZXjgYbloLTlkIhcblx0XHRcdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy53cm9uZ0luaXRpYWxQYXNzd29yZCk7XG5cdFx0XHRcdFx0fVxuXHRcdFx0XHR9IGVsc2UgaWYgKHBzLnNldHVwUGFzc3dvcmQgIT0gbnVsbCAmJiBwcy5zZXR1cFBhc3N3b3JkLnRyaW0oKSAhPT0gJycpIHtcblx0XHRcdFx0XHQvLyDliJ3mnJ/jg5Hjgrnjg6/jg7zjg4njgYzoqK3lrprjgZXjgozjgabjgYTjgarjgYTjga7jgavliJ3mnJ/jg5Hjgrnjg6/jg7zjg4njgYzlhaXlipvjgZXjgozjgZ/loLTlkIhcblx0XHRcdFx0XHR0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMud3JvbmdJbml0aWFsUGFzc3dvcmQpO1xuXHRcdFx0XHR9XG5cdFx0XHR9IGVsc2UgaWYgKCh0aGlzLnNlcnZlclNldHRpbmdzLnJvb3RVc2VySWQgIT0gbnVsbCAmJiAodGhpcy5zZXJ2ZXJTZXR0aW5ncy5yb290VXNlcklkICE9PSBtZT8uaWQpKSB8fCB0b2tlbiAhPT0gbnVsbCkge1xuXHRcdFx0XHQvLyDliJ3lm57jgrvjg4Pjg4jjgqLjg4Pjg5fjgafjga/jgarjgY/jgIHnrqHnkIbogIXjgafjgarjgYTloLTlkIggb3Ig5aSW6YOo44OI44O844Kv44Oz44KS5L2/55So44GX44Gm44GE44KL5aC05ZCIXG5cdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5hY2Nlc3NEZW5pZWQpO1xuXHRcdFx0fVxuXG5cdFx0XHRjb25zdCB7IGFjY291bnQsIHNlY3JldCB9ID0gYXdhaXQgdGhpcy5zaWdudXBTZXJ2aWNlLnNpZ251cCh7XG5cdFx0XHRcdHVzZXJuYW1lOiBwcy51c2VybmFtZSxcblx0XHRcdFx0cGFzc3dvcmQ6IHBzLnBhc3N3b3JkLFxuXHRcdFx0XHRpZ25vcmVQcmVzZXJ2ZWRVc2VybmFtZXM6IHRydWUsXG5cdFx0XHR9KTtcblxuXHRcdFx0Y29uc3QgcmVzID0gYXdhaXQgdGhpcy51c2VyRW50aXR5U2VydmljZS5wYWNrKGFjY291bnQsIGFjY291bnQsIHtcblx0XHRcdFx0c2NoZW1hOiAnTWVEZXRhaWxlZCcsXG5cdFx0XHRcdGluY2x1ZGVTZWNyZXRzOiB0cnVlLFxuXHRcdFx0fSkgYXMgUGFja2VkPCdNZURldGFpbGVkJz4gJiB7IHRva2VuOiBzdHJpbmcgfTtcblxuXHRcdFx0cmVzLnRva2VuID0gc2VjcmV0O1xuXG5cdFx0XHRyZXR1cm4gcmVzO1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIkVuZHBvaW50IiwiU2lnbnVwU2VydmljZSIsIlVzZXJFbnRpdHlTZXJ2aWNlIiwibG9jYWxVc2VybmFtZVNjaGVtYSIsInBhc3N3b3JkU2NoZW1hIiwiREkiLCJBcGlFcnJvciIsIm1ldGEiLCJ0YWdzIiwiZXJyb3JzIiwiYWNjZXNzRGVuaWVkIiwibWVzc2FnZSIsImNvZGUiLCJpZCIsIndyb25nSW5pdGlhbFBhc3N3b3JkIiwicmVzIiwidHlwZSIsIm9wdGlvbmFsIiwibnVsbGFibGUiLCJhbGxPZiIsInJlZiIsInByb3BlcnRpZXMiLCJ0b2tlbiIsInBhcmFtRGVmIiwidXNlcm5hbWUiLCJwYXNzd29yZCIsInNldHVwUGFzc3dvcmQiLCJyZXF1aXJlZCIsImNvbmZpZyIsInNlcnZlclNldHRpbmdzIiwidXNlcnNSZXBvc2l0b3J5IiwidXNlckVudGl0eVNlcnZpY2UiLCJzaWdudXBTZXJ2aWNlIiwicHMiLCJfbWUiLCJtZSIsImZpbmRPbmVCeU9yRmFpbCIsInJvb3RVc2VySWQiLCJ0cmltIiwiYWNjb3VudCIsInNlY3JldCIsInNpZ251cCIsImlnbm9yZVByZXNlcnZlZFVzZXJuYW1lcyIsInBhY2siLCJzY2hlbWEiLCJpbmNsdWRlU2VjcmV0cyJdLCJtYXBwaW5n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