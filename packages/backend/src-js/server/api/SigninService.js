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
import { DI } from "../../di-symbols.js";
import { IdService } from "../../core/IdService.js";
import { GlobalEventService } from "../../core/GlobalEventService.js";
import { SigninEntityService } from "../../core/entities/SigninEntityService.js";
import { bindThis } from "../../decorators.js";
import { EmailService } from "../../core/EmailService.js";
import { NotificationService } from "../../core/NotificationService.js";
export class SigninService {
    signinsRepository;
    userProfilesRepository;
    signinEntityService;
    emailService;
    notificationService;
    idService;
    globalEventService;
    constructor(signinsRepository, userProfilesRepository, signinEntityService, emailService, notificationService, idService, globalEventService){
        this.signinsRepository = signinsRepository;
        this.userProfilesRepository = userProfilesRepository;
        this.signinEntityService = signinEntityService;
        this.emailService = emailService;
        this.notificationService = notificationService;
        this.idService = idService;
        this.globalEventService = globalEventService;
    }
    signin(request, reply, user) {
        setImmediate(async ()=>{
            this.notificationService.createNotification(user.id, 'login', {});
            const record = await this.signinsRepository.insertOne({
                id: this.idService.gen(),
                userId: user.id,
                ip: request.ip,
                headers: request.headers,
                success: true
            });
            this.globalEventService.publishMainStream(user.id, 'signin', await this.signinEntityService.pack(record));
            const profile = await this.userProfilesRepository.findOneByOrFail({
                userId: user.id
            });
            if (profile.email && profile.emailVerified) {
                this.emailService.sendEmail(profile.email, 'New login / ログインがありました', 'There is a new login. If you do not recognize this login, update the security status of your account, including changing your password. / 新しいログインがありました。このログインに心当たりがない場合は、パスワードを変更するなど、アカウントのセキュリティ状態を更新してください。', 'There is a new login. If you do not recognize this login, update the security status of your account, including changing your password. / 新しいログインがありました。このログインに心当たりがない場合は、パスワードを変更するなど、アカウントのセキュリティ状態を更新してください。');
            }
        });
        reply.code(200);
        return {
            finished: true,
            id: user.id,
            i: user.token
        };
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof FastifyRequest === "undefined" ? Object : FastifyRequest,
        typeof FastifyReply === "undefined" ? Object : FastifyReply,
        typeof MiLocalUser === "undefined" ? Object : MiLocalUser
    ]),
    _ts_metadata("design:returntype", void 0)
], SigninService.prototype, "signin", null);
SigninService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.signinsRepository)),
    _ts_param(1, Inject(DI.userProfilesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof SigninsRepository === "undefined" ? Object : SigninsRepository,
        typeof UserProfilesRepository === "undefined" ? Object : UserProfilesRepository,
        typeof SigninEntityService === "undefined" ? Object : SigninEntityService,
        typeof EmailService === "undefined" ? Object : EmailService,
        typeof NotificationService === "undefined" ? Object : NotificationService,
        typeof IdService === "undefined" ? Object : IdService,
        typeof GlobalEventService === "undefined" ? Object : GlobalEventService
    ])
], SigninService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL1NpZ25pblNlcnZpY2UudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCAqIGFzIE1pc3NrZXkgZnJvbSAnbWlzc2tleS1qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgdHlwZSB7IFNpZ25pbnNSZXBvc2l0b3J5LCBVc2VyUHJvZmlsZXNSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgeyBJZFNlcnZpY2UgfSBmcm9tICdAL2NvcmUvSWRTZXJ2aWNlLmpzJztcbmltcG9ydCB0eXBlIHsgTWlMb2NhbFVzZXIgfSBmcm9tICdAL21vZGVscy9Vc2VyLmpzJztcbmltcG9ydCB7IEdsb2JhbEV2ZW50U2VydmljZSB9IGZyb20gJ0AvY29yZS9HbG9iYWxFdmVudFNlcnZpY2UuanMnO1xuaW1wb3J0IHsgU2lnbmluRW50aXR5U2VydmljZSB9IGZyb20gJ0AvY29yZS9lbnRpdGllcy9TaWduaW5FbnRpdHlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IGJpbmRUaGlzIH0gZnJvbSAnQC9kZWNvcmF0b3JzLmpzJztcbmltcG9ydCB7IEVtYWlsU2VydmljZSB9IGZyb20gJ0AvY29yZS9FbWFpbFNlcnZpY2UuanMnO1xuaW1wb3J0IHsgTm90aWZpY2F0aW9uU2VydmljZSB9IGZyb20gJ0AvY29yZS9Ob3RpZmljYXRpb25TZXJ2aWNlLmpzJztcbmltcG9ydCB0eXBlIHsgRmFzdGlmeVJlcXVlc3QsIEZhc3RpZnlSZXBseSB9IGZyb20gJ2Zhc3RpZnknO1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgY2xhc3MgU2lnbmluU2VydmljZSB7XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkuc2lnbmluc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBzaWduaW5zUmVwb3NpdG9yeTogU2lnbmluc1JlcG9zaXRvcnksXG5cblx0XHRASW5qZWN0KERJLnVzZXJQcm9maWxlc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSB1c2VyUHJvZmlsZXNSZXBvc2l0b3J5OiBVc2VyUHJvZmlsZXNSZXBvc2l0b3J5LFxuXG5cdFx0cHJpdmF0ZSBzaWduaW5FbnRpdHlTZXJ2aWNlOiBTaWduaW5FbnRpdHlTZXJ2aWNlLFxuXHRcdHByaXZhdGUgZW1haWxTZXJ2aWNlOiBFbWFpbFNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBub3RpZmljYXRpb25TZXJ2aWNlOiBOb3RpZmljYXRpb25TZXJ2aWNlLFxuXHRcdHByaXZhdGUgaWRTZXJ2aWNlOiBJZFNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBnbG9iYWxFdmVudFNlcnZpY2U6IEdsb2JhbEV2ZW50U2VydmljZSxcblx0KSB7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIHNpZ25pbihyZXF1ZXN0OiBGYXN0aWZ5UmVxdWVzdCwgcmVwbHk6IEZhc3RpZnlSZXBseSwgdXNlcjogTWlMb2NhbFVzZXIpIHtcblx0XHRzZXRJbW1lZGlhdGUoYXN5bmMgKCkgPT4ge1xuXHRcdFx0dGhpcy5ub3RpZmljYXRpb25TZXJ2aWNlLmNyZWF0ZU5vdGlmaWNhdGlvbih1c2VyLmlkLCAnbG9naW4nLCB7fSk7XG5cblx0XHRcdGNvbnN0IHJlY29yZCA9IGF3YWl0IHRoaXMuc2lnbmluc1JlcG9zaXRvcnkuaW5zZXJ0T25lKHtcblx0XHRcdFx0aWQ6IHRoaXMuaWRTZXJ2aWNlLmdlbigpLFxuXHRcdFx0XHR1c2VySWQ6IHVzZXIuaWQsXG5cdFx0XHRcdGlwOiByZXF1ZXN0LmlwLFxuXHRcdFx0XHRoZWFkZXJzOiByZXF1ZXN0LmhlYWRlcnMgYXMgYW55LFxuXHRcdFx0XHRzdWNjZXNzOiB0cnVlLFxuXHRcdFx0fSk7XG5cblx0XHRcdHRoaXMuZ2xvYmFsRXZlbnRTZXJ2aWNlLnB1Ymxpc2hNYWluU3RyZWFtKHVzZXIuaWQsICdzaWduaW4nLCBhd2FpdCB0aGlzLnNpZ25pbkVudGl0eVNlcnZpY2UucGFjayhyZWNvcmQpKTtcblxuXHRcdFx0Y29uc3QgcHJvZmlsZSA9IGF3YWl0IHRoaXMudXNlclByb2ZpbGVzUmVwb3NpdG9yeS5maW5kT25lQnlPckZhaWwoeyB1c2VySWQ6IHVzZXIuaWQgfSk7XG5cdFx0XHRpZiAocHJvZmlsZS5lbWFpbCAmJiBwcm9maWxlLmVtYWlsVmVyaWZpZWQpIHtcblx0XHRcdFx0dGhpcy5lbWFpbFNlcnZpY2Uuc2VuZEVtYWlsKHByb2ZpbGUuZW1haWwsICdOZXcgbG9naW4gLyDjg63jgrDjgqTjg7PjgYzjgYLjgorjgb7jgZfjgZ8nLFxuXHRcdFx0XHRcdCdUaGVyZSBpcyBhIG5ldyBsb2dpbi4gSWYgeW91IGRvIG5vdCByZWNvZ25pemUgdGhpcyBsb2dpbiwgdXBkYXRlIHRoZSBzZWN1cml0eSBzdGF0dXMgb2YgeW91ciBhY2NvdW50LCBpbmNsdWRpbmcgY2hhbmdpbmcgeW91ciBwYXNzd29yZC4gLyDmlrDjgZfjgYTjg63jgrDjgqTjg7PjgYzjgYLjgorjgb7jgZfjgZ/jgILjgZPjga7jg63jgrDjgqTjg7Pjgavlv4PlvZPjgZ/jgorjgYzjgarjgYTloLTlkIjjga/jgIHjg5Hjgrnjg6/jg7zjg4njgpLlpInmm7TjgZnjgovjgarjganjgIHjgqLjgqvjgqbjg7Pjg4jjga7jgrvjgq3jg6Xjg6rjg4bjgqPnirbmhYvjgpLmm7TmlrDjgZfjgabjgY/jgaDjgZXjgYTjgIInLFxuXHRcdFx0XHRcdCdUaGVyZSBpcyBhIG5ldyBsb2dpbi4gSWYgeW91IGRvIG5vdCByZWNvZ25pemUgdGhpcyBsb2dpbiwgdXBkYXRlIHRoZSBzZWN1cml0eSBzdGF0dXMgb2YgeW91ciBhY2NvdW50LCBpbmNsdWRpbmcgY2hhbmdpbmcgeW91ciBwYXNzd29yZC4gLyDmlrDjgZfjgYTjg63jgrDjgqTjg7PjgYzjgYLjgorjgb7jgZfjgZ/jgILjgZPjga7jg63jgrDjgqTjg7Pjgavlv4PlvZPjgZ/jgorjgYzjgarjgYTloLTlkIjjga/jgIHjg5Hjgrnjg6/jg7zjg4njgpLlpInmm7TjgZnjgovjgarjganjgIHjgqLjgqvjgqbjg7Pjg4jjga7jgrvjgq3jg6Xjg6rjg4bjgqPnirbmhYvjgpLmm7TmlrDjgZfjgabjgY/jgaDjgZXjgYTjgIInKTtcblx0XHRcdH1cblx0XHR9KTtcblxuXHRcdHJlcGx5LmNvZGUoMjAwKTtcblx0XHRyZXR1cm4ge1xuXHRcdFx0ZmluaXNoZWQ6IHRydWUsXG5cdFx0XHRpZDogdXNlci5pZCxcblx0XHRcdGk6IHVzZXIudG9rZW4hLFxuXHRcdH0gc2F0aXNmaWVzIE1pc3NrZXkuZW50aXRpZXMuU2lnbmluRmxvd1Jlc3BvbnNlO1xuXHR9XG59XG5cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwiREkiLCJJZFNlcnZpY2UiLCJHbG9iYWxFdmVudFNlcnZpY2UiLCJTaWduaW5FbnRpdHlTZXJ2aWNlIiwiYmluZFRoaXMiLCJFbWFpbFNlcnZpY2UiLCJOb3RpZmljYXRpb25TZXJ2aWNlIiwiU2lnbmluU2VydmljZSIsInNpZ25pbnNSZXBvc2l0b3J5IiwidXNlclByb2ZpbGVzUmVwb3NpdG9yeSIsInNpZ25pbkVudGl0eVNlcnZpY2UiLCJlbWFpbFNlcnZpY2UiLCJub3RpZmljYXRpb25TZXJ2aWNlIiwiaWRTZXJ2aWNlIiwiZ2xvYmFsRXZlbnRTZXJ2aWNlIiwic2lnbmluIiwicmVxdWVzdCIsInJlcGx5IiwidXNlciIsInNldEltbWVkaWF0ZSIsImNyZWF0ZU5vdGlmaWNhdGlvbiIsImlkIiwicmVjb3JkIiwiaW5zZXJ0T25lIiwiZ2VuIiwidXNlcklkIiwiaXAiLCJoZWFkZXJzIiwic3VjY2VzcyIsInB1Ymxpc2hNYWluU3RyZWFtIiwicGFjayIsInByb2ZpbGUiLCJmaW5kT25lQnlPckZhaWwiLCJlbWFpbCIsImVtYWlsVmVyaWZpZWQiLCJzZW5kRW1haWwiLCJjb2RlIiwiZmluaXNoZWQiLCJpIiwidG9rZW4iXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsTUFBTSxFQUFFQyxVQUFVLFFBQVEsaUJBQWlCO0FBRXBELFNBQVNDLEVBQUUsUUFBUSxzQkFBa0I7QUFFckMsU0FBU0MsU0FBUyxRQUFRLDBCQUFzQjtBQUVoRCxTQUFTQyxrQkFBa0IsUUFBUSxtQ0FBK0I7QUFDbEUsU0FBU0MsbUJBQW1CLFFBQVEsNkNBQXlDO0FBQzdFLFNBQVNDLFFBQVEsUUFBUSxzQkFBa0I7QUFDM0MsU0FBU0MsWUFBWSxRQUFRLDZCQUF5QjtBQUN0RCxTQUFTQyxtQkFBbUIsUUFBUSxvQ0FBZ0M7QUFJcEUsT0FBTyxNQUFNQzs7Ozs7Ozs7SUFDWixZQUNDLEFBQ1FDLGlCQUFvQyxFQUU1QyxBQUNRQyxzQkFBOEMsRUFFdEQsQUFBUUMsbUJBQXdDLEVBQ2hELEFBQVFDLFlBQTBCLEVBQ2xDLEFBQVFDLG1CQUF3QyxFQUNoRCxBQUFRQyxTQUFvQixFQUM1QixBQUFRQyxrQkFBc0MsQ0FDN0M7YUFWT04sb0JBQUFBO2FBR0FDLHlCQUFBQTthQUVBQyxzQkFBQUE7YUFDQUMsZUFBQUE7YUFDQUMsc0JBQUFBO2FBQ0FDLFlBQUFBO2FBQ0FDLHFCQUFBQTtJQUVUO0lBR09DLE9BQU9DLE9BQXVCLEVBQUVDLEtBQW1CLEVBQUVDLElBQWlCLEVBQUU7UUFDOUVDLGFBQWE7WUFDWixJQUFJLENBQUNQLG1CQUFtQixDQUFDUSxrQkFBa0IsQ0FBQ0YsS0FBS0csRUFBRSxFQUFFLFNBQVMsQ0FBQztZQUUvRCxNQUFNQyxTQUFTLE1BQU0sSUFBSSxDQUFDZCxpQkFBaUIsQ0FBQ2UsU0FBUyxDQUFDO2dCQUNyREYsSUFBSSxJQUFJLENBQUNSLFNBQVMsQ0FBQ1csR0FBRztnQkFDdEJDLFFBQVFQLEtBQUtHLEVBQUU7Z0JBQ2ZLLElBQUlWLFFBQVFVLEVBQUU7Z0JBQ2RDLFNBQVNYLFFBQVFXLE9BQU87Z0JBQ3hCQyxTQUFTO1lBQ1Y7WUFFQSxJQUFJLENBQUNkLGtCQUFrQixDQUFDZSxpQkFBaUIsQ0FBQ1gsS0FBS0csRUFBRSxFQUFFLFVBQVUsTUFBTSxJQUFJLENBQUNYLG1CQUFtQixDQUFDb0IsSUFBSSxDQUFDUjtZQUVqRyxNQUFNUyxVQUFVLE1BQU0sSUFBSSxDQUFDdEIsc0JBQXNCLENBQUN1QixlQUFlLENBQUM7Z0JBQUVQLFFBQVFQLEtBQUtHLEVBQUU7WUFBQztZQUNwRixJQUFJVSxRQUFRRSxLQUFLLElBQUlGLFFBQVFHLGFBQWEsRUFBRTtnQkFDM0MsSUFBSSxDQUFDdkIsWUFBWSxDQUFDd0IsU0FBUyxDQUFDSixRQUFRRSxLQUFLLEVBQUUsMEJBQzFDLG1OQUNBO1lBQ0Y7UUFDRDtRQUVBaEIsTUFBTW1CLElBQUksQ0FBQztRQUNYLE9BQU87WUFDTkMsVUFBVTtZQUNWaEIsSUFBSUgsS0FBS0csRUFBRTtZQUNYaUIsR0FBR3BCLEtBQUtxQixLQUFLO1FBQ2Q7SUFDRDtBQUNEOzs7Ozs7Ozs7Ozs7OzJCQTVDYS9COzJCQUdBQyJ9