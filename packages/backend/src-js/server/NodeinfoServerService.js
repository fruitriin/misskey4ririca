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
import { DI } from "../di-symbols.js";
import { MetaService } from "../core/MetaService.js";
import { MAX_NOTE_TEXT_LENGTH } from "../const.js";
import { MemorySingleCache } from "../misc/cache.js";
import { bindThis } from "../decorators.js";
import NotesChart from "../core/chart/charts/notes.js";
import UsersChart from "../core/chart/charts/users.js";
import { DEFAULT_POLICIES } from "../core/RoleService.js";
import { SystemAccountService } from "../core/SystemAccountService.js";
const nodeinfo2_1path = '/nodeinfo/2.1';
const nodeinfo2_0path = '/nodeinfo/2.0';
const nodeinfo_homepage = 'https://misskey-hub.net';
export class NodeinfoServerService {
    config;
    systemAccountService;
    metaService;
    notesChart;
    usersChart;
    constructor(config, systemAccountService, metaService, notesChart, usersChart){
        this.config = config;
        this.systemAccountService = systemAccountService;
        this.metaService = metaService;
        this.notesChart = notesChart;
        this.usersChart = usersChart;
    //this.createServer = this.createServer.bind(this);
    }
    getLinks() {
        return [
            {
                rel: 'http://nodeinfo.diaspora.software/ns/schema/2.1',
                href: this.config.url + nodeinfo2_1path
            },
            {
                rel: 'http://nodeinfo.diaspora.software/ns/schema/2.0',
                href: this.config.url + nodeinfo2_0path
            }
        ];
    }
    createServer(fastify, options, done) {
        const nodeinfo2 = async (version)=>{
            const notesChart = await this.notesChart.getChart('hour', 1, null);
            const localPosts = notesChart.local.total[0];
            const usersChart = await this.usersChart.getChart('hour', 1, null);
            const total = usersChart.local.total[0];
            const [meta] = await Promise.all([
                this.metaService.fetch(true)
            ]);
            const activeHalfyear = null;
            const activeMonth = null;
            const proxyAccount = await this.systemAccountService.fetch('proxy');
            const basePolicies = {
                ...DEFAULT_POLICIES,
                ...meta.policies
            };
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const document = {
                software: {
                    name: 'misskey',
                    version: this.config.version,
                    homepage: nodeinfo_homepage,
                    repository: meta.repositoryUrl
                },
                protocols: [
                    'activitypub'
                ],
                services: {
                    inbound: [],
                    outbound: [
                        'atom1.0',
                        'rss2.0'
                    ]
                },
                openRegistrations: !meta.disableRegistration,
                usage: {
                    users: {
                        total,
                        activeHalfyear,
                        activeMonth
                    },
                    localPosts,
                    localComments: 0
                },
                metadata: {
                    nodeName: meta.name,
                    nodeDescription: meta.description,
                    nodeAdmins: [
                        {
                            name: meta.maintainerName,
                            email: meta.maintainerEmail
                        }
                    ],
                    // deprecated
                    maintainer: {
                        name: meta.maintainerName,
                        email: meta.maintainerEmail
                    },
                    langs: meta.langs,
                    tosUrl: meta.termsOfServiceUrl,
                    privacyPolicyUrl: meta.privacyPolicyUrl,
                    inquiryUrl: meta.inquiryUrl,
                    impressumUrl: meta.impressumUrl,
                    repositoryUrl: meta.repositoryUrl,
                    feedbackUrl: meta.feedbackUrl,
                    disableRegistration: meta.disableRegistration,
                    disableLocalTimeline: !basePolicies.ltlAvailable,
                    disableGlobalTimeline: !basePolicies.gtlAvailable,
                    emailRequiredForSignup: meta.emailRequiredForSignup,
                    enableHcaptcha: meta.enableHcaptcha,
                    enableRecaptcha: meta.enableRecaptcha,
                    enableMcaptcha: meta.enableMcaptcha,
                    enableTurnstile: meta.enableTurnstile,
                    maxNoteTextLength: MAX_NOTE_TEXT_LENGTH,
                    enableEmail: meta.enableEmail,
                    enableServiceWorker: meta.enableServiceWorker,
                    proxyAccountName: proxyAccount.username,
                    themeColor: meta.themeColor ?? '#86b300'
                }
            };
            if (version >= 21) {
                document.software.repository = meta.repositoryUrl;
                document.software.homepage = meta.repositoryUrl;
            }
            return document;
        };
        const cache = new MemorySingleCache(1000 * 60 * 10); // 10m
        fastify.get(nodeinfo2_1path, async (request, reply)=>{
            const base = await cache.fetch(()=>nodeinfo2(21));
            reply.type('application/json; profile="http://nodeinfo.diaspora.software/ns/schema/2.1#"').header('Cache-Control', 'public, max-age=600').header('Access-Control-Allow-Headers', 'Accept').header('Access-Control-Allow-Methods', 'GET, OPTIONS').header('Access-Control-Allow-Origin', '*').header('Access-Control-Expose-Headers', 'Vary');
            return {
                version: '2.1',
                ...base
            };
        });
        fastify.get(nodeinfo2_0path, async (request, reply)=>{
            const base = await cache.fetch(()=>nodeinfo2(20));
            delete base.software.repository;
            reply.type('application/json; profile="http://nodeinfo.diaspora.software/ns/schema/2.0#"').header('Cache-Control', 'public, max-age=600').header('Access-Control-Allow-Headers', 'Accept').header('Access-Control-Allow-Methods', 'GET, OPTIONS').header('Access-Control-Allow-Origin', '*').header('Access-Control-Expose-Headers', 'Vary');
            return {
                version: '2.0',
                ...base
            };
        });
        done();
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", void 0)
], NodeinfoServerService.prototype, "getLinks", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof FastifyInstance === "undefined" ? Object : FastifyInstance,
        typeof FastifyPluginOptions === "undefined" ? Object : FastifyPluginOptions,
        Function
    ]),
    _ts_metadata("design:returntype", void 0)
], NodeinfoServerService.prototype, "createServer", null);
NodeinfoServerService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.config)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Config === "undefined" ? Object : Config,
        typeof SystemAccountService === "undefined" ? Object : SystemAccountService,
        typeof MetaService === "undefined" ? Object : MetaService,
        typeof NotesChart === "undefined" ? Object : NotesChart,
        typeof UsersChart === "undefined" ? Object : UsersChart
    ])
], NodeinfoServerService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9zZXJ2ZXIvTm9kZWluZm9TZXJ2ZXJTZXJ2aWNlLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgdHlwZSB7IENvbmZpZyB9IGZyb20gJ0AvY29uZmlnLmpzJztcbmltcG9ydCB7IE1ldGFTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL01ldGFTZXJ2aWNlLmpzJztcbmltcG9ydCB7IE1BWF9OT1RFX1RFWFRfTEVOR1RIIH0gZnJvbSAnQC9jb25zdC5qcyc7XG5pbXBvcnQgeyBNZW1vcnlTaW5nbGVDYWNoZSB9IGZyb20gJ0AvbWlzYy9jYWNoZS5qcyc7XG5pbXBvcnQgeyBiaW5kVGhpcyB9IGZyb20gJ0AvZGVjb3JhdG9ycy5qcyc7XG5pbXBvcnQgTm90ZXNDaGFydCBmcm9tICdAL2NvcmUvY2hhcnQvY2hhcnRzL25vdGVzLmpzJztcbmltcG9ydCBVc2Vyc0NoYXJ0IGZyb20gJ0AvY29yZS9jaGFydC9jaGFydHMvdXNlcnMuanMnO1xuaW1wb3J0IHsgREVGQVVMVF9QT0xJQ0lFUyB9IGZyb20gJ0AvY29yZS9Sb2xlU2VydmljZS5qcyc7XG5pbXBvcnQgeyBTeXN0ZW1BY2NvdW50U2VydmljZSB9IGZyb20gJ0AvY29yZS9TeXN0ZW1BY2NvdW50U2VydmljZS5qcyc7XG5pbXBvcnQgdHlwZSB7IEZhc3RpZnlJbnN0YW5jZSwgRmFzdGlmeVBsdWdpbk9wdGlvbnMgfSBmcm9tICdmYXN0aWZ5JztcblxuY29uc3Qgbm9kZWluZm8yXzFwYXRoID0gJy9ub2RlaW5mby8yLjEnO1xuY29uc3Qgbm9kZWluZm8yXzBwYXRoID0gJy9ub2RlaW5mby8yLjAnO1xuY29uc3Qgbm9kZWluZm9faG9tZXBhZ2UgPSAnaHR0cHM6Ly9taXNza2V5LWh1Yi5uZXQnO1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgY2xhc3MgTm9kZWluZm9TZXJ2ZXJTZXJ2aWNlIHtcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5jb25maWcpXG5cdFx0cHJpdmF0ZSBjb25maWc6IENvbmZpZyxcblxuXHRcdHByaXZhdGUgc3lzdGVtQWNjb3VudFNlcnZpY2U6IFN5c3RlbUFjY291bnRTZXJ2aWNlLFxuXHRcdHByaXZhdGUgbWV0YVNlcnZpY2U6IE1ldGFTZXJ2aWNlLFxuXHRcdHByaXZhdGUgbm90ZXNDaGFydDogTm90ZXNDaGFydCxcblx0XHRwcml2YXRlIHVzZXJzQ2hhcnQ6IFVzZXJzQ2hhcnQsXG5cdCkge1xuXHRcdC8vdGhpcy5jcmVhdGVTZXJ2ZXIgPSB0aGlzLmNyZWF0ZVNlcnZlci5iaW5kKHRoaXMpO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBnZXRMaW5rcygpIHtcblx0XHRyZXR1cm4gW3tcblx0XHRcdHJlbDogJ2h0dHA6Ly9ub2RlaW5mby5kaWFzcG9yYS5zb2Z0d2FyZS9ucy9zY2hlbWEvMi4xJyxcblx0XHRcdGhyZWY6IHRoaXMuY29uZmlnLnVybCArIG5vZGVpbmZvMl8xcGF0aCxcblx0XHR9LCB7XG5cdFx0XHRyZWw6ICdodHRwOi8vbm9kZWluZm8uZGlhc3BvcmEuc29mdHdhcmUvbnMvc2NoZW1hLzIuMCcsXG5cdFx0XHRocmVmOiB0aGlzLmNvbmZpZy51cmwgKyBub2RlaW5mbzJfMHBhdGgsXG5cdFx0fV07XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGNyZWF0ZVNlcnZlcihmYXN0aWZ5OiBGYXN0aWZ5SW5zdGFuY2UsIG9wdGlvbnM6IEZhc3RpZnlQbHVnaW5PcHRpb25zLCBkb25lOiAoZXJyPzogRXJyb3IpID0+IHZvaWQpIHtcblx0XHRjb25zdCBub2RlaW5mbzIgPSBhc3luYyAodmVyc2lvbjogbnVtYmVyKSA9PiB7XG5cdFx0XHRjb25zdCBub3Rlc0NoYXJ0ID0gYXdhaXQgdGhpcy5ub3Rlc0NoYXJ0LmdldENoYXJ0KCdob3VyJywgMSwgbnVsbCk7XG5cdFx0XHRjb25zdCBsb2NhbFBvc3RzID0gbm90ZXNDaGFydC5sb2NhbC50b3RhbFswXTtcblxuXHRcdFx0Y29uc3QgdXNlcnNDaGFydCA9IGF3YWl0IHRoaXMudXNlcnNDaGFydC5nZXRDaGFydCgnaG91cicsIDEsIG51bGwpO1xuXHRcdFx0Y29uc3QgdG90YWwgPSB1c2Vyc0NoYXJ0LmxvY2FsLnRvdGFsWzBdO1xuXG5cdFx0XHRjb25zdCBbXG5cdFx0XHRcdG1ldGEsXG5cdFx0XHRcdC8vYWN0aXZlSGFsZnllYXIsXG5cdFx0XHRcdC8vYWN0aXZlTW9udGgsXG5cdFx0XHRdID0gYXdhaXQgUHJvbWlzZS5hbGwoW1xuXHRcdFx0XHR0aGlzLm1ldGFTZXJ2aWNlLmZldGNoKHRydWUpLFxuXHRcdFx0XHQvLyDph43jgYRcblx0XHRcdFx0Ly90aGlzLnVzZXJzUmVwb3NpdG9yeS5jb3VudCh7IHdoZXJlOiB7IGhvc3Q6IElzTnVsbCgpLCBsYXN0QWN0aXZlRGF0ZTogTW9yZVRoYW4obmV3IERhdGUobm93IC0gMTU1NTIwMDAwMDApKSB9IH0pLFxuXHRcdFx0XHQvL3RoaXMudXNlcnNSZXBvc2l0b3J5LmNvdW50KHsgd2hlcmU6IHsgaG9zdDogSXNOdWxsKCksIGxhc3RBY3RpdmVEYXRlOiBNb3JlVGhhbihuZXcgRGF0ZShub3cgLSAyNTkyMDAwMDAwKSkgfSB9KSxcblx0XHRcdF0pO1xuXG5cdFx0XHRjb25zdCBhY3RpdmVIYWxmeWVhciA9IG51bGw7XG5cdFx0XHRjb25zdCBhY3RpdmVNb250aCA9IG51bGw7XG5cblx0XHRcdGNvbnN0IHByb3h5QWNjb3VudCA9IGF3YWl0IHRoaXMuc3lzdGVtQWNjb3VudFNlcnZpY2UuZmV0Y2goJ3Byb3h5Jyk7XG5cblx0XHRcdGNvbnN0IGJhc2VQb2xpY2llcyA9IHsgLi4uREVGQVVMVF9QT0xJQ0lFUywgLi4ubWV0YS5wb2xpY2llcyB9O1xuXG5cdFx0XHQvLyBlc2xpbnQtZGlzYWJsZS1uZXh0LWxpbmUgQHR5cGVzY3JpcHQtZXNsaW50L25vLWV4cGxpY2l0LWFueVxuXHRcdFx0Y29uc3QgZG9jdW1lbnQ6IGFueSA9IHtcblx0XHRcdFx0c29mdHdhcmU6IHtcblx0XHRcdFx0XHRuYW1lOiAnbWlzc2tleScsXG5cdFx0XHRcdFx0dmVyc2lvbjogdGhpcy5jb25maWcudmVyc2lvbixcblx0XHRcdFx0XHRob21lcGFnZTogbm9kZWluZm9faG9tZXBhZ2UsXG5cdFx0XHRcdFx0cmVwb3NpdG9yeTogbWV0YS5yZXBvc2l0b3J5VXJsLFxuXHRcdFx0XHR9LFxuXHRcdFx0XHRwcm90b2NvbHM6IFsnYWN0aXZpdHlwdWInXSxcblx0XHRcdFx0c2VydmljZXM6IHtcblx0XHRcdFx0XHRpbmJvdW5kOiBbXSBhcyBzdHJpbmdbXSxcblx0XHRcdFx0XHRvdXRib3VuZDogWydhdG9tMS4wJywgJ3JzczIuMCddLFxuXHRcdFx0XHR9LFxuXHRcdFx0XHRvcGVuUmVnaXN0cmF0aW9uczogIW1ldGEuZGlzYWJsZVJlZ2lzdHJhdGlvbixcblx0XHRcdFx0dXNhZ2U6IHtcblx0XHRcdFx0XHR1c2VyczogeyB0b3RhbCwgYWN0aXZlSGFsZnllYXIsIGFjdGl2ZU1vbnRoIH0sXG5cdFx0XHRcdFx0bG9jYWxQb3N0cyxcblx0XHRcdFx0XHRsb2NhbENvbW1lbnRzOiAwLFxuXHRcdFx0XHR9LFxuXHRcdFx0XHRtZXRhZGF0YToge1xuXHRcdFx0XHRcdG5vZGVOYW1lOiBtZXRhLm5hbWUsXG5cdFx0XHRcdFx0bm9kZURlc2NyaXB0aW9uOiBtZXRhLmRlc2NyaXB0aW9uLFxuXHRcdFx0XHRcdG5vZGVBZG1pbnM6IFt7XG5cdFx0XHRcdFx0XHRuYW1lOiBtZXRhLm1haW50YWluZXJOYW1lLFxuXHRcdFx0XHRcdFx0ZW1haWw6IG1ldGEubWFpbnRhaW5lckVtYWlsLFxuXHRcdFx0XHRcdH1dLFxuXHRcdFx0XHRcdC8vIGRlcHJlY2F0ZWRcblx0XHRcdFx0XHRtYWludGFpbmVyOiB7XG5cdFx0XHRcdFx0XHRuYW1lOiBtZXRhLm1haW50YWluZXJOYW1lLFxuXHRcdFx0XHRcdFx0ZW1haWw6IG1ldGEubWFpbnRhaW5lckVtYWlsLFxuXHRcdFx0XHRcdH0sXG5cdFx0XHRcdFx0bGFuZ3M6IG1ldGEubGFuZ3MsXG5cdFx0XHRcdFx0dG9zVXJsOiBtZXRhLnRlcm1zT2ZTZXJ2aWNlVXJsLFxuXHRcdFx0XHRcdHByaXZhY3lQb2xpY3lVcmw6IG1ldGEucHJpdmFjeVBvbGljeVVybCxcblx0XHRcdFx0XHRpbnF1aXJ5VXJsOiBtZXRhLmlucXVpcnlVcmwsXG5cdFx0XHRcdFx0aW1wcmVzc3VtVXJsOiBtZXRhLmltcHJlc3N1bVVybCxcblx0XHRcdFx0XHRyZXBvc2l0b3J5VXJsOiBtZXRhLnJlcG9zaXRvcnlVcmwsXG5cdFx0XHRcdFx0ZmVlZGJhY2tVcmw6IG1ldGEuZmVlZGJhY2tVcmwsXG5cdFx0XHRcdFx0ZGlzYWJsZVJlZ2lzdHJhdGlvbjogbWV0YS5kaXNhYmxlUmVnaXN0cmF0aW9uLFxuXHRcdFx0XHRcdGRpc2FibGVMb2NhbFRpbWVsaW5lOiAhYmFzZVBvbGljaWVzLmx0bEF2YWlsYWJsZSxcblx0XHRcdFx0XHRkaXNhYmxlR2xvYmFsVGltZWxpbmU6ICFiYXNlUG9saWNpZXMuZ3RsQXZhaWxhYmxlLFxuXHRcdFx0XHRcdGVtYWlsUmVxdWlyZWRGb3JTaWdudXA6IG1ldGEuZW1haWxSZXF1aXJlZEZvclNpZ251cCxcblx0XHRcdFx0XHRlbmFibGVIY2FwdGNoYTogbWV0YS5lbmFibGVIY2FwdGNoYSxcblx0XHRcdFx0XHRlbmFibGVSZWNhcHRjaGE6IG1ldGEuZW5hYmxlUmVjYXB0Y2hhLFxuXHRcdFx0XHRcdGVuYWJsZU1jYXB0Y2hhOiBtZXRhLmVuYWJsZU1jYXB0Y2hhLFxuXHRcdFx0XHRcdGVuYWJsZVR1cm5zdGlsZTogbWV0YS5lbmFibGVUdXJuc3RpbGUsXG5cdFx0XHRcdFx0bWF4Tm90ZVRleHRMZW5ndGg6IE1BWF9OT1RFX1RFWFRfTEVOR1RILFxuXHRcdFx0XHRcdGVuYWJsZUVtYWlsOiBtZXRhLmVuYWJsZUVtYWlsLFxuXHRcdFx0XHRcdGVuYWJsZVNlcnZpY2VXb3JrZXI6IG1ldGEuZW5hYmxlU2VydmljZVdvcmtlcixcblx0XHRcdFx0XHRwcm94eUFjY291bnROYW1lOiBwcm94eUFjY291bnQudXNlcm5hbWUsXG5cdFx0XHRcdFx0dGhlbWVDb2xvcjogbWV0YS50aGVtZUNvbG9yID8/ICcjODZiMzAwJyxcblx0XHRcdFx0fSxcblx0XHRcdH07XG5cdFx0XHRpZiAodmVyc2lvbiA+PSAyMSkge1xuXHRcdFx0XHRkb2N1bWVudC5zb2Z0d2FyZS5yZXBvc2l0b3J5ID0gbWV0YS5yZXBvc2l0b3J5VXJsO1xuXHRcdFx0XHRkb2N1bWVudC5zb2Z0d2FyZS5ob21lcGFnZSA9IG1ldGEucmVwb3NpdG9yeVVybDtcblx0XHRcdH1cblx0XHRcdHJldHVybiBkb2N1bWVudDtcblx0XHR9O1xuXG5cdFx0Y29uc3QgY2FjaGUgPSBuZXcgTWVtb3J5U2luZ2xlQ2FjaGU8QXdhaXRlZDxSZXR1cm5UeXBlPHR5cGVvZiBub2RlaW5mbzI+Pj4oMTAwMCAqIDYwICogMTApOyAvLyAxMG1cblxuXHRcdGZhc3RpZnkuZ2V0KG5vZGVpbmZvMl8xcGF0aCwgYXN5bmMgKHJlcXVlc3QsIHJlcGx5KSA9PiB7XG5cdFx0XHRjb25zdCBiYXNlID0gYXdhaXQgY2FjaGUuZmV0Y2goKCkgPT4gbm9kZWluZm8yKDIxKSk7XG5cblx0XHRcdHJlcGx5XG5cdFx0XHRcdC50eXBlKFxuXHRcdFx0XHRcdCdhcHBsaWNhdGlvbi9qc29uOyBwcm9maWxlPVwiaHR0cDovL25vZGVpbmZvLmRpYXNwb3JhLnNvZnR3YXJlL25zL3NjaGVtYS8yLjEjXCInLFxuXHRcdFx0XHQpXG5cdFx0XHRcdC5oZWFkZXIoJ0NhY2hlLUNvbnRyb2wnLCAncHVibGljLCBtYXgtYWdlPTYwMCcpXG5cdFx0XHRcdC5oZWFkZXIoJ0FjY2Vzcy1Db250cm9sLUFsbG93LUhlYWRlcnMnLCAnQWNjZXB0Jylcblx0XHRcdFx0LmhlYWRlcignQWNjZXNzLUNvbnRyb2wtQWxsb3ctTWV0aG9kcycsICdHRVQsIE9QVElPTlMnKVxuXHRcdFx0XHQuaGVhZGVyKCdBY2Nlc3MtQ29udHJvbC1BbGxvdy1PcmlnaW4nLCAnKicpXG5cdFx0XHRcdC5oZWFkZXIoJ0FjY2Vzcy1Db250cm9sLUV4cG9zZS1IZWFkZXJzJywgJ1ZhcnknKTtcblx0XHRcdHJldHVybiB7IHZlcnNpb246ICcyLjEnLCAuLi5iYXNlIH07XG5cdFx0fSk7XG5cblx0XHRmYXN0aWZ5LmdldChub2RlaW5mbzJfMHBhdGgsIGFzeW5jIChyZXF1ZXN0LCByZXBseSkgPT4ge1xuXHRcdFx0Y29uc3QgYmFzZSA9IGF3YWl0IGNhY2hlLmZldGNoKCgpID0+IG5vZGVpbmZvMigyMCkpO1xuXG5cdFx0XHRkZWxldGUgKGJhc2UgYXMgYW55KS5zb2Z0d2FyZS5yZXBvc2l0b3J5O1xuXG5cdFx0XHRyZXBseVxuXHRcdFx0XHQudHlwZShcblx0XHRcdFx0XHQnYXBwbGljYXRpb24vanNvbjsgcHJvZmlsZT1cImh0dHA6Ly9ub2RlaW5mby5kaWFzcG9yYS5zb2Z0d2FyZS9ucy9zY2hlbWEvMi4wI1wiJyxcblx0XHRcdFx0KVxuXHRcdFx0XHQuaGVhZGVyKCdDYWNoZS1Db250cm9sJywgJ3B1YmxpYywgbWF4LWFnZT02MDAnKVxuXHRcdFx0XHQuaGVhZGVyKCdBY2Nlc3MtQ29udHJvbC1BbGxvdy1IZWFkZXJzJywgJ0FjY2VwdCcpXG5cdFx0XHRcdC5oZWFkZXIoJ0FjY2Vzcy1Db250cm9sLUFsbG93LU1ldGhvZHMnLCAnR0VULCBPUFRJT05TJylcblx0XHRcdFx0LmhlYWRlcignQWNjZXNzLUNvbnRyb2wtQWxsb3ctT3JpZ2luJywgJyonKVxuXHRcdFx0XHQuaGVhZGVyKCdBY2Nlc3MtQ29udHJvbC1FeHBvc2UtSGVhZGVycycsICdWYXJ5Jyk7XG5cdFx0XHRyZXR1cm4geyB2ZXJzaW9uOiAnMi4wJywgLi4uYmFzZSB9O1xuXHRcdH0pO1xuXG5cdFx0ZG9uZSgpO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIkRJIiwiTWV0YVNlcnZpY2UiLCJNQVhfTk9URV9URVhUX0xFTkdUSCIsIk1lbW9yeVNpbmdsZUNhY2hlIiwiYmluZFRoaXMiLCJOb3Rlc0NoYXJ0IiwiVXNlcnNDaGFydCIsIkRFRkFVTFRfUE9MSUNJRVMiLCJTeXN0ZW1BY2NvdW50U2VydmljZSIsIm5vZGVpbmZvMl8xcGF0aCIsIm5vZGVpbmZvMl8wcGF0aCIsIm5vZGVpbmZvX2hvbWVwYWdlIiwiTm9kZWluZm9TZXJ2ZXJTZXJ2aWNlIiwiY29uZmlnIiwic3lzdGVtQWNjb3VudFNlcnZpY2UiLCJtZXRhU2VydmljZSIsIm5vdGVzQ2hhcnQiLCJ1c2Vyc0NoYXJ0IiwiZ2V0TGlua3MiLCJyZWwiLCJocmVmIiwidXJsIiwiY3JlYXRlU2VydmVyIiwiZmFzdGlmeSIsIm9wdGlvbnMiLCJkb25lIiwibm9kZWluZm8yIiwidmVyc2lvbiIsImdldENoYXJ0IiwibG9jYWxQb3N0cyIsImxvY2FsIiwidG90YWwiLCJtZXRhIiwiUHJvbWlzZSIsImFsbCIsImZldGNoIiwiYWN0aXZlSGFsZnllYXIiLCJhY3RpdmVNb250aCIsInByb3h5QWNjb3VudCIsImJhc2VQb2xpY2llcyIsInBvbGljaWVzIiwiZG9jdW1lbnQiLCJzb2Z0d2FyZSIsIm5hbWUiLCJob21lcGFnZSIsInJlcG9zaXRvcnkiLCJyZXBvc2l0b3J5VXJsIiwicHJvdG9jb2xzIiwic2VydmljZXMiLCJpbmJvdW5kIiwib3V0Ym91bmQiLCJvcGVuUmVnaXN0cmF0aW9ucyIsImRpc2FibGVSZWdpc3RyYXRpb24iLCJ1c2FnZSIsInVzZXJzIiwibG9jYWxDb21tZW50cyIsIm1ldGFkYXRhIiwibm9kZU5hbWUiLCJub2RlRGVzY3JpcHRpb24iLCJkZXNjcmlwdGlvbiIsIm5vZGVBZG1pbnMiLCJtYWludGFpbmVyTmFtZSIsImVtYWlsIiwibWFpbnRhaW5lckVtYWlsIiwibWFpbnRhaW5lciIsImxhbmdzIiwidG9zVXJsIiwidGVybXNPZlNlcnZpY2VVcmwiLCJwcml2YWN5UG9saWN5VXJsIiwiaW5xdWlyeVVybCIsImltcHJlc3N1bVVybCIsImZlZWRiYWNrVXJsIiwiZGlzYWJsZUxvY2FsVGltZWxpbmUiLCJsdGxBdmFpbGFibGUiLCJkaXNhYmxlR2xvYmFsVGltZWxpbmUiLCJndGxBdmFpbGFibGUiLCJlbWFpbFJlcXVpcmVkRm9yU2lnbnVwIiwiZW5hYmxlSGNhcHRjaGEiLCJlbmFibGVSZWNhcHRjaGEiLCJlbmFibGVNY2FwdGNoYSIsImVuYWJsZVR1cm5zdGlsZSIsIm1heE5vdGVUZXh0TGVuZ3RoIiwiZW5hYmxlRW1haWwiLCJlbmFibGVTZXJ2aWNlV29ya2VyIiwicHJveHlBY2NvdW50TmFtZSIsInVzZXJuYW1lIiwidGhlbWVDb2xvciIsImNhY2hlIiwiZ2V0IiwicmVxdWVzdCIsInJlcGx5IiwiYmFzZSIsInR5cGUiLCJoZWFkZXIiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsTUFBTSxFQUFFQyxVQUFVLFFBQVEsaUJBQWlCO0FBQ3BELFNBQVNDLEVBQUUsUUFBUSxtQkFBa0I7QUFFckMsU0FBU0MsV0FBVyxRQUFRLHlCQUF3QjtBQUNwRCxTQUFTQyxvQkFBb0IsUUFBUSxjQUFhO0FBQ2xELFNBQVNDLGlCQUFpQixRQUFRLG1CQUFrQjtBQUNwRCxTQUFTQyxRQUFRLFFBQVEsbUJBQWtCO0FBQzNDLE9BQU9DLGdCQUFnQixnQ0FBK0I7QUFDdEQsT0FBT0MsZ0JBQWdCLGdDQUErQjtBQUN0RCxTQUFTQyxnQkFBZ0IsUUFBUSx5QkFBd0I7QUFDekQsU0FBU0Msb0JBQW9CLFFBQVEsa0NBQWlDO0FBR3RFLE1BQU1DLGtCQUFrQjtBQUN4QixNQUFNQyxrQkFBa0I7QUFDeEIsTUFBTUMsb0JBQW9CO0FBRzFCLE9BQU8sTUFBTUM7Ozs7OztJQUNaLFlBQ0MsQUFDUUMsTUFBYyxFQUV0QixBQUFRQyxvQkFBMEMsRUFDbEQsQUFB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