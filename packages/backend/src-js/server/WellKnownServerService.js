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
import { IsNull } from "typeorm";
import vary from "vary";
import fastifyAccepts from "@fastify/accepts";
import { DI } from "../di-symbols.js";
import { escapeAttribute, escapeValue } from "../misc/prelude/xml.js";
import * as Acct from "../misc/acct.js";
import { UserEntityService } from "../core/entities/UserEntityService.js";
import { bindThis } from "../decorators.js";
import { NodeinfoServerService } from "./NodeinfoServerService.js";
import { OAuth2ProviderService } from "./oauth/OAuth2ProviderService.js";
export class WellKnownServerService {
    config;
    meta;
    usersRepository;
    nodeinfoServerService;
    userEntityService;
    oauth2ProviderService;
    constructor(config, meta, usersRepository, nodeinfoServerService, userEntityService, oauth2ProviderService){
        this.config = config;
        this.meta = meta;
        this.usersRepository = usersRepository;
        this.nodeinfoServerService = nodeinfoServerService;
        this.userEntityService = userEntityService;
        this.oauth2ProviderService = oauth2ProviderService;
    //this.createServer = this.createServer.bind(this);
    }
    createServer(fastify, options, done) {
        const XRD = (...x)=>`<?xml version="1.0" encoding="UTF-8"?><XRD xmlns="http://docs.oasis-open.org/ns/xri/xrd-1.0">${x.map(({ element, value, attributes })=>`<${Object.entries(typeof attributes === 'object' && attributes || {}).reduce((a, [k, v])=>`${a} ${k}="${escapeAttribute(v)}"`, element)}${typeof value === 'string' ? `>${escapeValue(value)}</${element}` : '/'}>`).reduce((a, c)=>a + c, '')}</XRD>`;
        const allPath = '/.well-known/*';
        const webFingerPath = '/.well-known/webfinger';
        const jrd = 'application/jrd+json';
        const xrd = 'application/xrd+xml';
        fastify.register(fastifyAccepts);
        fastify.addHook('onRequest', (request, reply, done)=>{
            reply.header('Access-Control-Allow-Headers', 'Accept');
            reply.header('Access-Control-Allow-Methods', 'GET, OPTIONS');
            reply.header('Access-Control-Allow-Origin', '*');
            reply.header('Access-Control-Expose-Headers', 'Vary');
            done();
        });
        fastify.options(allPath, async (request, reply)=>{
            reply.code(204);
        });
        fastify.get('/.well-known/host-meta', async (request, reply)=>{
            if (this.meta.federation === 'none') {
                reply.code(403);
                return;
            }
            reply.header('Content-Type', xrd);
            return XRD({
                element: 'Link',
                attributes: {
                    rel: 'lrdd',
                    type: xrd,
                    template: `${this.config.url}${webFingerPath}?resource={uri}`
                }
            });
        });
        fastify.get('/.well-known/host-meta.json', async (request, reply)=>{
            if (this.meta.federation === 'none') {
                reply.code(403);
                return;
            }
            reply.header('Content-Type', 'application/json');
            return {
                links: [
                    {
                        rel: 'lrdd',
                        type: jrd,
                        template: `${this.config.url}${webFingerPath}?resource={uri}`
                    }
                ]
            };
        });
        fastify.get('/.well-known/nodeinfo', async (request, reply)=>{
            if (this.meta.federation === 'none') {
                reply.code(403);
                return;
            }
            return {
                links: this.nodeinfoServerService.getLinks()
            };
        });
        fastify.get('/.well-known/oauth-authorization-server', async ()=>{
            return this.oauth2ProviderService.generateRFC8414();
        });
        /* TODO
fastify.get('/.well-known/change-password', async (request, reply) => {
});
*/ fastify.get(webFingerPath, async (request, reply)=>{
            if (this.meta.federation === 'none') {
                reply.code(403);
                return;
            }
            const fromId = (id)=>({
                    id,
                    host: IsNull(),
                    isSuspended: false
                });
            const generateQuery = (resource)=>resource.startsWith(`${this.config.url.toLowerCase()}/users/`) ? fromId(resource.split('/').pop()) : fromAcct(Acct.parse(resource.startsWith(`${this.config.url.toLowerCase()}/@`) ? resource.split('/').pop() : resource.startsWith('acct:') ? resource.slice('acct:'.length) : resource));
            const fromAcct = (acct)=>!acct.host || acct.host === this.config.host.toLowerCase() ? {
                    usernameLower: acct.username.toLowerCase(),
                    host: IsNull(),
                    isSuspended: false
                } : 422;
            if (typeof request.query.resource !== 'string') {
                reply.code(400);
                return;
            }
            const query = generateQuery(request.query.resource.toLowerCase());
            if (typeof query === 'number') {
                reply.code(query);
                return;
            }
            const user = await this.usersRepository.findOneBy(query);
            if (user == null) {
                reply.code(404);
                return;
            }
            const subject = `acct:${user.username}@${this.config.host}`;
            const self = {
                rel: 'self',
                type: 'application/activity+json',
                href: this.userEntityService.genLocalUserUri(user.id)
            };
            const profilePage = {
                rel: 'http://webfinger.net/rel/profile-page',
                type: 'text/html',
                href: `${this.config.url}/@${user.username}`
            };
            const subscribe = {
                rel: 'http://ostatus.org/schema/1.0/subscribe',
                template: `${this.config.url}/authorize-follow?acct={uri}`
            };
            vary(reply.raw, 'Accept');
            reply.header('Cache-Control', 'public, max-age=180');
            if (request.accepts().type([
                jrd,
                xrd
            ]) === xrd) {
                reply.type(xrd);
                return XRD({
                    element: 'Subject',
                    value: subject
                }, {
                    element: 'Link',
                    attributes: self
                }, {
                    element: 'Link',
                    attributes: profilePage
                }, {
                    element: 'Link',
                    attributes: subscribe
                });
            } else {
                reply.type(jrd);
                return {
                    subject,
                    links: [
                        self,
                        profilePage,
                        subscribe
                    ]
                };
            }
        });
        done();
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof FastifyInstance === "undefined" ? Object : FastifyInstance,
        typeof FastifyPluginOptions === "undefined" ? Object : FastifyPluginOptions,
        Function
    ]),
    _ts_metadata("design:returntype", void 0)
], WellKnownServerService.prototype, "createServer", null);
WellKnownServerService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.config)),
    _ts_param(1, Inject(DI.meta)),
    _ts_param(2, Inject(DI.usersRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Config === "undefined" ? Object : Config,
        typeof MiMeta === "undefined" ? Object : MiMeta,
        typeof UsersRepository === "undefined" ? Object : UsersRepository,
        typeof NodeinfoServerService === "undefined" ? Object : NodeinfoServerService,
        typeof UserEntityService === "undefined" ? Object : UserEntityService,
        typeof OAuth2ProviderService === "undefined" ? Object : OAuth2ProviderService
    ])
], WellKnownServerService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9zZXJ2ZXIvV2VsbEtub3duU2VydmVyU2VydmljZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgSXNOdWxsIH0gZnJvbSAndHlwZW9ybSc7XG5pbXBvcnQgdmFyeSBmcm9tICd2YXJ5JztcbmltcG9ydCBmYXN0aWZ5QWNjZXB0cyBmcm9tICdAZmFzdGlmeS9hY2NlcHRzJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcbmltcG9ydCB0eXBlIHsgTWlNZXRhLCBVc2Vyc1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB0eXBlIHsgQ29uZmlnIH0gZnJvbSAnQC9jb25maWcuanMnO1xuaW1wb3J0IHsgZXNjYXBlQXR0cmlidXRlLCBlc2NhcGVWYWx1ZSB9IGZyb20gJ0AvbWlzYy9wcmVsdWRlL3htbC5qcyc7XG5pbXBvcnQgdHlwZSB7IE1pVXNlciB9IGZyb20gJ0AvbW9kZWxzL1VzZXIuanMnO1xuaW1wb3J0ICogYXMgQWNjdCBmcm9tICdAL21pc2MvYWNjdC5qcyc7XG5pbXBvcnQgeyBVc2VyRW50aXR5U2VydmljZSB9IGZyb20gJ0AvY29yZS9lbnRpdGllcy9Vc2VyRW50aXR5U2VydmljZS5qcyc7XG5pbXBvcnQgeyBiaW5kVGhpcyB9IGZyb20gJ0AvZGVjb3JhdG9ycy5qcyc7XG5pbXBvcnQgeyBOb2RlaW5mb1NlcnZlclNlcnZpY2UgfSBmcm9tICcuL05vZGVpbmZvU2VydmVyU2VydmljZS5qcyc7XG5pbXBvcnQgeyBPQXV0aDJQcm92aWRlclNlcnZpY2UgfSBmcm9tICcuL29hdXRoL09BdXRoMlByb3ZpZGVyU2VydmljZS5qcyc7XG5pbXBvcnQgdHlwZSB7IEZpbmRPcHRpb25zV2hlcmUgfSBmcm9tICd0eXBlb3JtJztcbmltcG9ydCB0eXBlIHsgRmFzdGlmeUluc3RhbmNlLCBGYXN0aWZ5UGx1Z2luT3B0aW9ucyB9IGZyb20gJ2Zhc3RpZnknO1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgY2xhc3MgV2VsbEtub3duU2VydmVyU2VydmljZSB7XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkuY29uZmlnKVxuXHRcdHByaXZhdGUgY29uZmlnOiBDb25maWcsXG5cblx0XHRASW5qZWN0KERJLm1ldGEpXG5cdFx0cHJpdmF0ZSBtZXRhOiBNaU1ldGEsXG5cblx0XHRASW5qZWN0KERJLnVzZXJzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIHVzZXJzUmVwb3NpdG9yeTogVXNlcnNSZXBvc2l0b3J5LFxuXG5cdFx0cHJpdmF0ZSBub2RlaW5mb1NlcnZlclNlcnZpY2U6IE5vZGVpbmZvU2VydmVyU2VydmljZSxcblx0XHRwcml2YXRlIHVzZXJFbnRpdHlTZXJ2aWNlOiBVc2VyRW50aXR5U2VydmljZSxcblx0XHRwcml2YXRlIG9hdXRoMlByb3ZpZGVyU2VydmljZTogT0F1dGgyUHJvdmlkZXJTZXJ2aWNlLFxuXHQpIHtcblx0XHQvL3RoaXMuY3JlYXRlU2VydmVyID0gdGhpcy5jcmVhdGVTZXJ2ZXIuYmluZCh0aGlzKTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgY3JlYXRlU2VydmVyKGZhc3RpZnk6IEZhc3RpZnlJbnN0YW5jZSwgb3B0aW9uczogRmFzdGlmeVBsdWdpbk9wdGlvbnMsIGRvbmU6IChlcnI/OiBFcnJvcikgPT4gdm9pZCkge1xuXHRcdGNvbnN0IFhSRCA9ICguLi54OiB7IGVsZW1lbnQ6IHN0cmluZywgdmFsdWU/OiBzdHJpbmcsIGF0dHJpYnV0ZXM/OiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmc+IH1bXSkgPT5cblx0XHRcdGA8P3htbCB2ZXJzaW9uPVwiMS4wXCIgZW5jb2Rpbmc9XCJVVEYtOFwiPz48WFJEIHhtbG5zPVwiaHR0cDovL2RvY3Mub2FzaXMtb3Blbi5vcmcvbnMveHJpL3hyZC0xLjBcIj4ke3gubWFwKCh7IGVsZW1lbnQsIHZhbHVlLCBhdHRyaWJ1dGVzIH0pID0+XG5cdFx0XHRcdGA8JHtcblx0XHRcdFx0XHRPYmplY3QuZW50cmllcyh0eXBlb2YgYXR0cmlidXRlcyA9PT0gJ29iamVjdCcgJiYgYXR0cmlidXRlcyB8fCB7fSkucmVkdWNlKChhLCBbaywgdl0pID0+IGAke2F9ICR7a309XCIke2VzY2FwZUF0dHJpYnV0ZSh2KX1cImAsIGVsZW1lbnQpXG5cdFx0XHRcdH0ke1xuXHRcdFx0XHRcdHR5cGVvZiB2YWx1ZSA9PT0gJ3N0cmluZycgPyBgPiR7ZXNjYXBlVmFsdWUodmFsdWUpfTwvJHtlbGVtZW50fWAgOiAnLydcblx0XHRcdFx0fT5gKS5yZWR1Y2UoKGEsIGMpID0+IGEgKyBjLCAnJyl9PC9YUkQ+YDtcblxuXHRcdGNvbnN0IGFsbFBhdGggPSAnLy53ZWxsLWtub3duLyonO1xuXHRcdGNvbnN0IHdlYkZpbmdlclBhdGggPSAnLy53ZWxsLWtub3duL3dlYmZpbmdlcic7XG5cdFx0Y29uc3QganJkID0gJ2FwcGxpY2F0aW9uL2pyZCtqc29uJztcblx0XHRjb25zdCB4cmQgPSAnYXBwbGljYXRpb24veHJkK3htbCc7XG5cblx0XHRmYXN0aWZ5LnJlZ2lzdGVyKGZhc3RpZnlBY2NlcHRzKTtcblxuXHRcdGZhc3RpZnkuYWRkSG9vaygnb25SZXF1ZXN0JywgKHJlcXVlc3QsIHJlcGx5LCBkb25lKSA9PiB7XG5cdFx0XHRyZXBseS5oZWFkZXIoJ0FjY2Vzcy1Db250cm9sLUFsbG93LUhlYWRlcnMnLCAnQWNjZXB0Jyk7XG5cdFx0XHRyZXBseS5oZWFkZXIoJ0FjY2Vzcy1Db250cm9sLUFsbG93LU1ldGhvZHMnLCAnR0VULCBPUFRJT05TJyk7XG5cdFx0XHRyZXBseS5oZWFkZXIoJ0FjY2Vzcy1Db250cm9sLUFsbG93LU9yaWdpbicsICcqJyk7XG5cdFx0XHRyZXBseS5oZWFkZXIoJ0FjY2Vzcy1Db250cm9sLUV4cG9zZS1IZWFkZXJzJywgJ1ZhcnknKTtcblx0XHRcdGRvbmUoKTtcblx0XHR9KTtcblxuXHRcdGZhc3RpZnkub3B0aW9ucyhhbGxQYXRoLCBhc3luYyAocmVxdWVzdCwgcmVwbHkpID0+IHtcblx0XHRcdHJlcGx5LmNvZGUoMjA0KTtcblx0XHR9KTtcblxuXHRcdGZhc3RpZnkuZ2V0KCcvLndlbGwta25vd24vaG9zdC1tZXRhJywgYXN5bmMgKHJlcXVlc3QsIHJlcGx5KSA9PiB7XG5cdFx0XHRpZiAodGhpcy5tZXRhLmZlZGVyYXRpb24gPT09ICdub25lJykge1xuXHRcdFx0XHRyZXBseS5jb2RlKDQwMyk7XG5cdFx0XHRcdHJldHVybjtcblx0XHRcdH1cblxuXHRcdFx0cmVwbHkuaGVhZGVyKCdDb250ZW50LVR5cGUnLCB4cmQpO1xuXHRcdFx0cmV0dXJuIFhSRCh7IGVsZW1lbnQ6ICdMaW5rJywgYXR0cmlidXRlczoge1xuXHRcdFx0XHRyZWw6ICdscmRkJyxcblx0XHRcdFx0dHlwZTogeHJkLFxuXHRcdFx0XHR0ZW1wbGF0ZTogYCR7dGhpcy5jb25maWcudXJsfSR7d2ViRmluZ2VyUGF0aH0/cmVzb3VyY2U9e3VyaX1gLFxuXHRcdFx0fSB9KTtcblx0XHR9KTtcblxuXHRcdGZhc3RpZnkuZ2V0KCcvLndlbGwta25vd24vaG9zdC1tZXRhLmpzb24nLCBhc3luYyAocmVxdWVzdCwgcmVwbHkpID0+IHtcblx0XHRcdGlmICh0aGlzLm1ldGEuZmVkZXJhdGlvbiA9PT0gJ25vbmUnKSB7XG5cdFx0XHRcdHJlcGx5LmNvZGUoNDAzKTtcblx0XHRcdFx0cmV0dXJuO1xuXHRcdFx0fVxuXG5cdFx0XHRyZXBseS5oZWFkZXIoJ0NvbnRlbnQtVHlwZScsICdhcHBsaWNhdGlvbi9qc29uJyk7XG5cdFx0XHRyZXR1cm4ge1xuXHRcdFx0XHRsaW5rczogW3tcblx0XHRcdFx0XHRyZWw6ICdscmRkJyxcblx0XHRcdFx0XHR0eXBlOiBqcmQsXG5cdFx0XHRcdFx0dGVtcGxhdGU6IGAke3RoaXMuY29uZmlnLnVybH0ke3dlYkZpbmdlclBhdGh9P3Jlc291cmNlPXt1cml9YCxcblx0XHRcdFx0fV0sXG5cdFx0XHR9O1xuXHRcdH0pO1xuXG5cdFx0ZmFzdGlmeS5nZXQoJy8ud2VsbC1rbm93bi9ub2RlaW5mbycsIGFzeW5jIChyZXF1ZXN0LCByZXBseSkgPT4ge1xuXHRcdFx0aWYgKHRoaXMubWV0YS5mZWRlcmF0aW9uID09PSAnbm9uZScpIHtcblx0XHRcdFx0cmVwbHkuY29kZSg0MDMpO1xuXHRcdFx0XHRyZXR1cm47XG5cdFx0XHR9XG5cblx0XHRcdHJldHVybiB7IGxpbmtzOiB0aGlzLm5vZGVpbmZvU2VydmVyU2VydmljZS5nZXRMaW5rcygpIH07XG5cdFx0fSk7XG5cblx0XHRmYXN0aWZ5LmdldCgnLy53ZWxsLWtub3duL29hdXRoLWF1dGhvcml6YXRpb24tc2VydmVyJywgYXN5bmMgKCkgPT4ge1xuXHRcdFx0cmV0dXJuIHRoaXMub2F1dGgyUHJvdmlkZXJTZXJ2aWNlLmdlbmVyYXRlUkZDODQxNCgpO1xuXHRcdH0pO1xuXG5cdFx0LyogVE9ET1xuZmFzdGlmeS5nZXQoJy8ud2VsbC1rbm93bi9jaGFuZ2UtcGFzc3dvcmQnLCBhc3luYyAocmVxdWVzdCwgcmVwbHkpID0+IHtcbn0pO1xuKi9cblxuXHRcdGZhc3RpZnkuZ2V0PHsgUXVlcnlzdHJpbmc6IHsgcmVzb3VyY2U6IHN0cmluZyB9IH0+KHdlYkZpbmdlclBhdGgsIGFzeW5jIChyZXF1ZXN0LCByZXBseSkgPT4ge1xuXHRcdFx0aWYgKHRoaXMubWV0YS5mZWRlcmF0aW9uID09PSAnbm9uZScpIHtcblx0XHRcdFx0cmVwbHkuY29kZSg0MDMpO1xuXHRcdFx0XHRyZXR1cm47XG5cdFx0XHR9XG5cblx0XHRcdGNvbnN0IGZyb21JZCA9IChpZDogTWlVc2VyWydpZCddKTogRmluZE9wdGlvbnNXaGVyZTxNaVVzZXI+ID0+ICh7XG5cdFx0XHRcdGlkLFxuXHRcdFx0XHRob3N0OiBJc051bGwoKSxcblx0XHRcdFx0aXNTdXNwZW5kZWQ6IGZhbHNlLFxuXHRcdFx0fSk7XG5cblx0XHRcdGNvbnN0IGdlbmVyYXRlUXVlcnkgPSAocmVzb3VyY2U6IHN0cmluZyk6IEZpbmRPcHRpb25zV2hlcmU8TWlVc2VyPiB8IG51bWJlciA9PlxuXHRcdFx0XHRyZXNvdXJjZS5zdGFydHNXaXRoKGAke3RoaXMuY29uZmlnLnVybC50b0xvd2VyQ2FzZSgpfS91c2Vycy9gKSA/XG5cdFx0XHRcdFx0ZnJvbUlkKHJlc291cmNlLnNwbGl0KCcvJykucG9wKCkhKSA6XG5cdFx0XHRcdFx0ZnJvbUFjY3QoQWNjdC5wYXJzZShcblx0XHRcdFx0XHRcdHJlc291cmNlLnN0YXJ0c1dpdGgoYCR7dGhpcy5jb25maWcudXJsLnRvTG93ZXJDYXNlKCl9L0BgKSA/IHJlc291cmNlLnNwbGl0KCcvJykucG9wKCkhIDpcblx0XHRcdFx0XHRcdHJlc291cmNlLnN0YXJ0c1dpdGgoJ2FjY3Q6JykgPyByZXNvdXJjZS5zbGljZSgnYWNjdDonLmxlbmd0aCkgOlxuXHRcdFx0XHRcdFx0cmVzb3VyY2UpKTtcblxuXHRcdFx0Y29uc3QgZnJvbUFjY3QgPSAoYWNjdDogQWNjdC5BY2N0KTogRmluZE9wdGlvbnNXaGVyZTxNaVVzZXI+IHwgbnVtYmVyID0+XG5cdFx0XHRcdCFhY2N0Lmhvc3QgfHwgYWNjdC5ob3N0ID09PSB0aGlzLmNvbmZpZy5ob3N0LnRvTG93ZXJDYXNlKCkgPyB7XG5cdFx0XHRcdFx0dXNlcm5hbWVMb3dlcjogYWNjdC51c2VybmFtZS50b0xvd2VyQ2FzZSgpLFxuXHRcdFx0XHRcdGhvc3Q6IElzTnVsbCgpLFxuXHRcdFx0XHRcdGlzU3VzcGVuZGVkOiBmYWxzZSxcblx0XHRcdFx0fSA6IDQyMjtcblxuXHRcdFx0aWYgKHR5cGVvZiByZXF1ZXN0LnF1ZXJ5LnJlc291cmNlICE9PSAnc3RyaW5nJykge1xuXHRcdFx0XHRyZXBseS5jb2RlKDQwMCk7XG5cdFx0XHRcdHJldHVybjtcblx0XHRcdH1cblxuXHRcdFx0Y29uc3QgcXVlcnkgPSBnZW5lcmF0ZVF1ZXJ5KHJlcXVlc3QucXVlcnkucmVzb3VyY2UudG9Mb3dlckNhc2UoKSk7XG5cblx0XHRcdGlmICh0eXBlb2YgcXVlcnkgPT09ICdudW1iZXInKSB7XG5cdFx0XHRcdHJlcGx5LmNvZGUocXVlcnkpO1xuXHRcdFx0XHRyZXR1cm47XG5cdFx0XHR9XG5cblx0XHRcdGNvbnN0IHVzZXIgPSBhd2FpdCB0aGlzLnVzZXJzUmVwb3NpdG9yeS5maW5kT25lQnkocXVlcnkpO1xuXG5cdFx0XHRpZiAodXNlciA9PSBudWxsKSB7XG5cdFx0XHRcdHJlcGx5LmNvZGUoNDA0KTtcblx0XHRcdFx0cmV0dXJuO1xuXHRcdFx0fVxuXG5cdFx0XHRjb25zdCBzdWJqZWN0ID0gYGFjY3Q6JHt1c2VyLnVzZXJuYW1lfUAke3RoaXMuY29uZmlnLmhvc3R9YDtcblx0XHRcdGNvbnN0IHNlbGYgPSB7XG5cdFx0XHRcdHJlbDogJ3NlbGYnLFxuXHRcdFx0XHR0eXBlOiAnYXBwbGljYXRpb24vYWN0aXZpdHkranNvbicsXG5cdFx0XHRcdGhyZWY6IHRoaXMudXNlckVudGl0eVNlcnZpY2UuZ2VuTG9jYWxVc2VyVXJpKHVzZXIuaWQpLFxuXHRcdFx0fTtcblx0XHRcdGNvbnN0IHByb2ZpbGVQYWdlID0ge1xuXHRcdFx0XHRyZWw6ICdodHRwOi8vd2ViZmluZ2VyLm5ldC9yZWwvcHJvZmlsZS1wYWdlJyxcblx0XHRcdFx0dHlwZTogJ3RleHQvaHRtbCcsXG5cdFx0XHRcdGhyZWY6IGAke3RoaXMuY29uZmlnLnVybH0vQCR7dXNlci51c2VybmFtZX1gLFxuXHRcdFx0fTtcblx0XHRcdGNvbnN0IHN1YnNjcmliZSA9IHtcblx0XHRcdFx0cmVsOiAnaHR0cDovL29zdGF0dXMub3JnL3NjaGVtYS8xLjAvc3Vic2NyaWJlJyxcblx0XHRcdFx0dGVtcGxhdGU6IGAke3RoaXMuY29uZmlnLnVybH0vYXV0aG9yaXplLWZvbGxvdz9hY2N0PXt1cml9YCxcblx0XHRcdH07XG5cblx0XHRcdHZhcnkocmVwbHkucmF3LCAnQWNjZXB0Jyk7XG5cdFx0XHRyZXBseS5oZWFkZXIoJ0NhY2hlLUNvbnRyb2wnLCAncHVibGljLCBtYXgtYWdlPTE4MCcpO1xuXG5cdFx0XHRpZiAocmVxdWVzdC5hY2NlcHRzKCkudHlwZShbanJkLCB4cmRdKSA9PT0geHJkKSB7XG5cdFx0XHRcdHJlcGx5LnR5cGUoeHJkKTtcblx0XHRcdFx0cmV0dXJuIFhSRChcblx0XHRcdFx0XHR7IGVsZW1lbnQ6ICdTdWJqZWN0JywgdmFsdWU6IHN1YmplY3QgfSxcblx0XHRcdFx0XHR7IGVsZW1lbnQ6ICdMaW5rJywgYXR0cmlidXRlczogc2VsZiB9LFxuXHRcdFx0XHRcdHsgZWxlbWVudDogJ0xpbmsnLCBhdHRyaWJ1dGVzOiBwcm9maWxlUGFnZSB9LFxuXHRcdFx0XHRcdHsgZWxlbWVudDogJ0xpbmsnLCBhdHRyaWJ1dGVzOiBzdWJzY3JpYmUgfSk7XG5cdFx0XHR9IGVsc2Uge1xuXHRcdFx0XHRyZXBseS50eXBlKGpyZCk7XG5cdFx0XHRcdHJldHVybiB7XG5cdFx0XHRcdFx0c3ViamVjdCxcblx0XHRcdFx0XHRsaW5rczogW3NlbGYsIHByb2ZpbGVQYWdlLCBzdWJzY3JpYmVdLFxuXHRcdFx0XHR9O1xuXHRcdFx0fVxuXHRcdH0pO1xuXG5cdFx0ZG9uZSgpO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIklzTnVsbCIsInZhcnkiLCJmYXN0aWZ5QWNjZXB0cyIsIkRJIiwiZXNjYXBlQXR0cmlidXRlIiwiZXNjYXBlVmFsdWUiLCJBY2N0IiwiVXNlckVudGl0eVNlcnZpY2UiLCJiaW5kVGhpcyIsIk5vZGVpbmZvU2VydmVyU2VydmljZSIsIk9BdXRoMlByb3ZpZGVyU2VydmljZSIsIldlbGxLbm93blNlcnZlclNlcnZpY2UiLCJjb25maWciLCJtZXRhIiwidXNlcnNSZXBvc2l0b3J5Iiwibm9kZWluZm9TZXJ2ZXJTZXJ2aWNlIiwidXNlckVudGl0eVNlcnZpY2UiLCJvYXV0aDJQcm92aWRlclNlcnZpY2UiLCJjcmVhdGVTZXJ2ZXIiLCJmYXN0aWZ5Iiwib3B0aW9ucyIsImRvbmUiLCJYUkQiLCJ4IiwibWFwIiwiZWxlbWVudCIsInZhbHVlIiwiYXR0cmlidXRlcyIsIk9iamVjdCIsImVudHJpZXMiLCJyZWR1Y2UiLCJhIiwiayIsInYiLCJjIiwiYWxsUGF0aCIsIndlYkZpbmdlclBhdGgiLCJqcmQiLCJ4cmQiLCJyZWdpc3RlciIsImFkZEhvb2siLCJyZXF1ZXN0IiwicmVwbHkiLCJoZWFkZXIiLCJjb2RlIiwiZ2V0IiwiZmVkZXJhdGlvbiIsInJlbCIsInR5cGUiLCJ0ZW1wbGF0ZSIsInVybCIsImxpbmtzIiwiZ2V0TGlua3MiLCJnZW5lcmF0ZVJGQzg0MTQiLCJmcm9tSWQiLCJpZCIsImhvc3QiLCJpc1N1c3BlbmRlZCIsImdlbmVyYXRlUXVlcnkiLCJyZXNvdXJjZSIsInN0YXJ0c1dpdGgiLCJ0b0xvd2VyQ2FzZSIsInNwbGl0IiwicG9wIiwiZnJvbUFjY3QiLCJwYXJzZSIsInNsaWNlIiwibGVuZ3RoIiwiYWNjdCIsInVzZXJuYW1lTG93ZXIiLCJ1c2VybmFtZSIsInF1ZXJ5IiwidXNlciIsImZpbmRPbmVCeSIsInN1YmplY3QiLCJzZWxmIiwiaHJlZiIsImdlbkxvY2FsVXNlclVyaSIsInByb2ZpbGVQYWdlIiwic3Vic2NyaWJlIiwicmF3IiwiYWNjZXB0cyJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsU0FBU0MsTUFBTSxRQUFRLFVBQVU7QUFDakMsT0FBT0MsVUFBVSxPQUFPO0FBQ3hCLE9BQU9DLG9CQUFvQixtQkFBbUI7QUFDOUMsU0FBU0MsRUFBRSxRQUFRLG1CQUFrQjtBQUdyQyxTQUFTQyxlQUFlLEVBQUVDLFdBQVcsUUFBUSx5QkFBd0I7QUFFckUsWUFBWUMsVUFBVSxrQkFBaUI7QUFDdkMsU0FBU0MsaUJBQWlCLFFBQVEsd0NBQXVDO0FBQ3pFLFNBQVNDLFFBQVEsUUFBUSxtQkFBa0I7QUFDM0MsU0FBU0MscUJBQXFCLFFBQVEsNkJBQTZCO0FBQ25FLFNBQVNDLHFCQUFxQixRQUFRLG1DQUFtQztBQUt6RSxPQUFPLE1BQU1DOzs7Ozs7O0lBQ1osWUFDQyxBQUNRQyxNQUFjLEVBRXRCLEFBQ1FDLElBQVksRUFFcEIsQUFDUUMsZUFBZ0MsRUFFeEMsQUFBUUMscUJBQTRDLEVBQ3BELEFBQVFDLGlCQUFvQyxFQUM1QyxBQUFRQyxxQkFBNEMsQ0FDbkQ7YUFYT0wsU0FBQUE7YUFHQUMsT0FBQUE7YUFHQUMsa0JBQUFBO2FBRUFDLHdCQUFBQTthQUNBQyxvQkFBQUE7YUFDQUMsd0JBQUFBO0lBRVIsbURBQW1EO0lBQ3BEO0lBR09DLGFBQWFDLE9BQXdCLEVBQUVDLE9BQTZCLEVBQUVDLElBQTJCLEVBQUU7UUFDekcsTUFBTUMsTUFBTSxDQUFDLEdBQUdDLElBQ2YsQ0FBQyw2RkFBNkYsRUFBRUEsRUFBRUMsR0FBRyxDQUFDLENBQUMsRUFBRUMsT0FBTyxFQUFFQyxLQUFLLEVBQUVDLFVBQVUsRUFBRSxHQUNwSSxDQUFDLENBQUMsRUFDREMsT0FBT0MsT0FBTyxDQUFDLE9BQU9GLGVBQWUsWUFBWUEsY0FBYyxDQUFDLEdBQUdHLE1BQU0sQ0FBQyxDQUFDQyxHQUFHLENBQUNDLEdBQUdDLEVBQUUsR0FBSyxHQUFHRixFQUFFLENBQUMsRUFBRUMsRUFBRSxFQUFFLEVBQUU1QixnQkFBZ0I2QixHQUFHLENBQUMsQ0FBQyxFQUFFUixXQUU5SCxPQUFPQyxVQUFVLFdBQVcsQ0FBQyxDQUFDLEVBQUVyQixZQUFZcUIsT0FBTyxFQUFFLEVBQUVELFNBQVMsR0FBRyxJQUNuRSxDQUFDLENBQUMsRUFBRUssTUFBTSxDQUFDLENBQUNDLEdBQUdHLElBQU1ILElBQUlHLEdBQUcsSUFBSSxNQUFNLENBQUM7UUFFMUMsTUFBTUMsVUFBVTtRQUNoQixNQUFNQyxnQkFBZ0I7UUFDdEIsTUFBTUMsTUFBTTtRQUNaLE1BQU1DLE1BQU07UUFFWm5CLFFBQVFvQixRQUFRLENBQUNyQztRQUVqQmlCLFFBQVFxQixPQUFPLENBQUMsYUFBYSxDQUFDQyxTQUFTQyxPQUFPckI7WUFDN0NxQixNQUFNQyxNQUFNLENBQUMsZ0NBQWdDO1lBQzdDRCxNQUFNQyxNQUFNLENBQUMsZ0NBQWdDO1lBQzdDRCxNQUFNQyxNQUFNLENBQUMsK0JBQStCO1lBQzVDRCxNQUFNQyxNQUFNLENBQUMsaUNBQWlDO1lBQzlDdEI7UUFDRDtRQUVBRixRQUFRQyxPQUFPLENBQUNlLFNBQVMsT0FBT00sU0FBU0M7WUFDeENBLE1BQU1FLElBQUksQ0FBQztRQUNaO1FBRUF6QixRQUFRMEIsR0FBRyxDQUFDLDBCQUEwQixPQUFPSixTQUFTQztZQUNyRCxJQUFJLElBQUksQ0FBQzdCLElBQUksQ0FBQ2lDLFVBQVUsS0FBSyxRQUFRO2dCQUNwQ0osTUFBTUUsSUFBSSxDQUFDO2dCQUNYO1lBQ0Q7WUFFQUYsTUFBTUMsTUFBTSxDQUFDLGdCQUFnQkw7WUFDN0IsT0FBT2hCLElBQUk7Z0JBQUVHLFNBQVM7Z0JBQVFFLFlBQVk7b0JBQ3pDb0IsS0FBSztvQkFDTEMsTUFBTVY7b0JBQ05XLFVBQVUsR0FBRyxJQUFJLENBQUNyQyxNQUFNLENBQUNzQyxHQUFHLEdBQUdkLGNBQWMsZUFBZSxDQUFDO2dCQUM5RDtZQUFFO1FBQ0g7UUFFQWpCLFFBQVEwQixHQUFHLENBQUMsK0JBQStCLE9BQU9KLFNBQVNDO1lBQzFELElBQUksSUFBSSxDQUFDN0IsSUFBSSxDQUFDaUMsVUFBVSxLQUFLLFFBQVE7Z0JBQ3BDSixNQUFNRSxJQUFJLENBQUM7Z0JBQ1g7WUFDRDtZQUVBRixNQUFNQyxNQUFNLENBQUMsZ0JBQWdCO1lBQzdCLE9BQU87Z0JBQ05RLE9BQU87b0JBQUM7d0JBQ1BKLEtBQUs7d0JBQ0xDLE1BQU1YO3dCQUNOWSxVQUFVLEdBQUcsSUFBSSxDQUFDckMsTUFBTSxDQUFDc0MsR0FBRyxHQUFHZCxjQUFjLGVBQWUsQ0FBQztvQkFDOUQ7aUJBQUU7WUFDSDtRQUNEO1FBRUFqQixRQUFRMEIsR0FBRyxDQUFDLHlCQUF5QixPQUFPSixTQUFTQztZQUNwRCxJQUFJLElBQUksQ0FBQzdCLElBQUksQ0FBQ2lDLFVBQVUsS0FBSyxRQUFRO2dCQUNwQ0osTUFBTUUsSUFBSSxDQUFDO2dCQUNYO1lBQ0Q7WUFFQSxPQUFPO2dCQUFFTyxPQUFPLElBQUksQ0FBQ3BDLHFCQUFxQixDQUFDcUMsUUFBUTtZQUFHO1FBQ3ZEO1FBRUFqQyxRQUFRMEIsR0FBRyxDQUFDLDJDQUEyQztZQUN0RCxPQUFPLElBQUksQ0FBQzVCLHFCQUFxQixDQUFDb0MsZUFBZTtRQUNsRDtRQUVBOzs7QUFHRixHQUVFbEMsUUFBUTBCLEdBQUcsQ0FBd0NULGVBQWUsT0FBT0ssU0FBU0M7WUFDakYsSUFBSSxJQUFJLENBQUM3QixJQUFJLENBQUNpQyxVQUFVLEtBQUssUUFBUTtnQkFDcENKLE1BQU1FLElBQUksQ0FBQztnQkFDWDtZQUNEO1lBRUEsTUFBTVUsU0FBUyxDQUFDQyxLQUFnRCxDQUFBO29CQUMvREE7b0JBQ0FDLE1BQU14RDtvQkFDTnlELGFBQWE7Z0JBQ2QsQ0FBQTtZQUVBLE1BQU1DLGdCQUFnQixDQUFDQyxXQUN0QkEsU0FBU0MsVUFBVSxDQUFDLEdBQUcsSUFBSSxDQUFDaEQsTUFBTSxDQUFDc0MsR0FBRyxDQUFDVyxXQUFXLEdBQUcsT0FBTyxDQUFDLElBQzVEUCxPQUFPSyxTQUFTRyxLQUFLLENBQUMsS0FBS0MsR0FBRyxNQUM5QkMsU0FBUzFELEtBQUsyRCxLQUFLLENBQ2xCTixTQUFTQyxVQUFVLENBQUMsR0FBRyxJQUFJLENBQUNoRCxNQUFNLENBQUNzQyxHQUFHLENBQUNXLFdBQVcsR0FBRyxFQUFFLENBQUMsSUFBSUYsU0FBU0csS0FBSyxDQUFDLEtBQUtDLEdBQUcsS0FDbkZKLFNBQVNDLFVBQVUsQ0FBQyxXQUFXRCxTQUFTTyxLQUFLLENBQUMsUUFBUUMsTUFBTSxJQUM1RFI7WUFFSCxNQUFNSyxXQUFXLENBQUNJLE9BQ2pCLENBQUNBLEtBQUtaLElBQUksSUFBSVksS0FBS1osSUFBSSxLQUFLLElBQUksQ0FBQzVDLE1BQU0sQ0FBQzRDLElBQUksQ0FBQ0ssV0FBVyxLQUFLO29CQUM1RFEsZUFBZUQsS0FBS0UsUUFBUSxDQUFDVCxXQUFXO29CQUN4Q0wsTUFBTXhEO29CQUNOeUQsYUFBYTtnQkFDZCxJQUFJO1lBRUwsSUFBSSxPQUFPaEIsUUFBUThCLEtBQUssQ0FBQ1osUUFBUSxLQUFLLFVBQVU7Z0JBQy9DakIsTUFBTUUsSUFBSSxDQUFDO2dCQUNYO1lBQ0Q7WUFFQSxNQUFNMkIsUUFBUWIsY0FBY2pCLFFBQVE4QixLQUFLLENBQUNaLFFBQVEsQ0FBQ0UsV0FBVztZQUU5RCxJQUFJLE9BQU9VLFVBQVUsVUFBVTtnQkFDOUI3QixNQUFNRSxJQUFJLENBQUMyQjtnQkFDWDtZQUNEO1lBRUEsTUFBTUMsT0FBTyxNQUFNLElBQUksQ0FBQzFELGVBQWUsQ0FBQzJELFNBQVMsQ0FBQ0Y7WUFFbEQsSUFBSUMsUUFBUSxNQUFNO2dCQUNqQjlCLE1BQU1FLElBQUksQ0FBQztnQkFDWDtZQUNEO1lBRUEsTUFBTThCLFVBQVUsQ0FBQyxLQUFLLEVBQUVGLEtBQUtGLFFBQVEsQ0FBQyxDQUFDLEVBQUUsSUFBSSxDQUFDMUQsTUFBTSxDQUFDNEMsSUFBSSxFQUFFO1lBQzNELE1BQU1tQixPQUFPO2dCQUNaNUIsS0FBSztnQkFDTEMsTUFBTTtnQkFDTjRCLE1BQU0sSUFBSSxDQUFDNUQsaUJBQWlCLENBQUM2RCxlQUFlLENBQUNMLEtBQUtqQixFQUFFO1lBQ3JEO1lBQ0EsTUFBTXVCLGNBQWM7Z0JBQ25CL0IsS0FBSztnQkFDTEMsTUFBTTtnQkFDTjRCLE1BQU0sR0FBRyxJQUFJLENBQUNoRSxNQUFNLENBQUNzQyxHQUFHLENBQUMsRUFBRSxFQUFFc0IsS0FBS0YsUUFBUSxFQUFFO1lBQzdDO1lBQ0EsTUFBTVMsWUFBWTtnQkFDakJoQyxLQUFLO2dCQUNMRSxVQUFVLEdBQUcsSUFBSSxDQUFDckMsTUFBTSxDQUFDc0MsR0FBRyxDQUFDLDRCQUE0QixDQUFDO1lBQzNEO1lBRUFqRCxLQUFLeUMsTUFBTXNDLEdBQUcsRUFBRTtZQUNoQnRDLE1BQU1DLE1BQU0sQ0FBQyxpQkFBaUI7WUFFOUIsSUFBSUYsUUFBUXdDLE9BQU8sR0FBR2pDLElBQUksQ0FBQztnQkFBQ1g7Z0JBQUtDO2FBQUksTUFBTUEsS0FBSztnQkFDL0NJLE1BQU1NLElBQUksQ0FBQ1Y7Z0JBQ1gsT0FBT2hCLElBQ047b0JBQUVHLFNBQVM7b0JBQVdDLE9BQU9nRDtnQkFBUSxHQUNyQztvQkFBRWpELFNBQVM7b0JBQVFFLFlBQVlnRDtnQkFBSyxHQUNwQztvQkFBRWxELFNBQVM7b0JBQVFFLFlBQVltRDtnQkFBWSxHQUMzQztvQkFBRXJELFNBQVM7b0JBQVFFLFlBQVlvRDtnQkFBVTtZQUMzQyxPQUFPO2dCQUNOckMsTUFBTU0sSUFBSSxDQUFDWDtnQkFDWCxPQUFPO29CQUNOcUM7b0JBQ0F2QixPQUFPO3dCQUFDd0I7d0JBQU1HO3dCQUFhQztxQkFBVTtnQkFDdEM7WUFDRDtRQUNEO1FBRUExRDtJQUNEO0FBQ0Q7Ozs7Ozs7Ozs7Ozs7MkJBaExhVDsyQkFHQUM7MkJBR0FDIn0=