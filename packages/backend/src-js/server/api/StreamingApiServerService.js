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
 */ import { EventEmitter } from "events";
import { Inject, Injectable } from "@nestjs/common";
import * as Redis from "ioredis";
import * as WebSocket from "ws";
import { DI } from "../../di-symbols.js";
import { bindThis } from "../../decorators.js";
import { UserService } from "../../core/UserService.js";
import { AuthenticateService, AuthenticationError } from "./AuthenticateService.js";
import MainStreamConnection from "./stream/Connection.js";
import { ContextIdFactory, ModuleRef } from "@nestjs/core";
export class StreamingApiServerService {
    redisForSub;
    moduleRef;
    authenticateService;
    usersService;
    #wss;
    #connections = new Map();
    #cleanConnectionsIntervalId = null;
    constructor(redisForSub, moduleRef, authenticateService, usersService){
        this.redisForSub = redisForSub;
        this.moduleRef = moduleRef;
        this.authenticateService = authenticateService;
        this.usersService = usersService;
    }
    attach(server) {
        this.#wss = new WebSocket.WebSocketServer({
            noServer: true
        });
        server.on('upgrade', async (request, socket, head)=>{
            if (request.url == null) {
                socket.write('HTTP/1.1 400 Bad Request\r\n\r\n');
                socket.destroy();
                return;
            }
            const q = new URL(request.url, `http://${request.headers.host}`).searchParams;
            let user = null;
            let app = null;
            // https://datatracker.ietf.org/doc/html/rfc6750.html#section-2.1
            // Note that the standard WHATWG WebSocket API does not support setting any headers,
            // but non-browser apps may still be able to set it.
            const token = request.headers.authorization?.startsWith('Bearer ') ? request.headers.authorization.slice(7) : q.get('i');
            try {
                [user, app] = await this.authenticateService.authenticate(token);
                if (app !== null && !app.permission.some((p)=>p === 'read:account')) {
                    throw new AuthenticationError('Your app does not have necessary permissions to use websocket API.');
                }
            } catch (e) {
                if (e instanceof AuthenticationError) {
                    socket.write([
                        'HTTP/1.1 401 Unauthorized',
                        'WWW-Authenticate: Bearer realm="Misskey", error="invalid_token", error_description="Failed to authenticate"'
                    ].join('\r\n') + '\r\n\r\n');
                } else {
                    socket.write('HTTP/1.1 500 Internal Server Error\r\n\r\n');
                }
                socket.destroy();
                return;
            }
            if (user?.isSuspended) {
                socket.write('HTTP/1.1 403 Forbidden\r\n\r\n');
                socket.destroy();
                return;
            }
            const contextId = ContextIdFactory.create();
            this.moduleRef.registerRequestByContextId({
                user,
                token: app
            }, contextId);
            const stream = await this.moduleRef.create(MainStreamConnection, contextId);
            await stream.init();
            this.#wss.handleUpgrade(request, socket, head, (ws)=>{
                this.#wss.emit('connection', ws, request, {
                    stream,
                    user,
                    app
                });
            });
        });
        const globalEv = new EventEmitter();
        this.redisForSub.on('message', (_, data)=>{
            const parsed = JSON.parse(data);
            globalEv.emit('message', parsed);
        });
        this.#wss.on('connection', async (connection, request, ctx)=>{
            const { stream, user } = ctx;
            const ev = new EventEmitter();
            function onRedisMessage(data) {
                ev.emit(data.channel, data.message);
            }
            globalEv.on('message', onRedisMessage);
            await stream.listen(ev, connection);
            this.#connections.set(connection, Date.now());
            const userUpdateIntervalId = user ? setInterval(()=>{
                this.usersService.updateLastActiveDate(user);
            }, 1000 * 60 * 5) : null;
            if (user) {
                this.usersService.updateLastActiveDate(user);
            }
            connection.once('close', ()=>{
                ev.removeAllListeners();
                stream.dispose();
                globalEv.off('message', onRedisMessage);
                this.#connections.delete(connection);
                if (userUpdateIntervalId) clearInterval(userUpdateIntervalId);
            });
            connection.on('pong', ()=>{
                this.#connections.set(connection, Date.now());
            });
        });
        // 一定期間通信が無いコネクションは実際には切断されている可能性があるため定期的にterminateする
        this.#cleanConnectionsIntervalId = setInterval(()=>{
            const now = Date.now();
            for (const [connection, lastActive] of this.#connections.entries()){
                if (now - lastActive > 1000 * 60 * 2) {
                    connection.terminate();
                    this.#connections.delete(connection);
                } else {
                    connection.ping();
                }
            }
        }, 1000 * 60);
    }
    detach() {
        if (this.#cleanConnectionsIntervalId) {
            clearInterval(this.#cleanConnectionsIntervalId);
            this.#cleanConnectionsIntervalId = null;
        }
        return new Promise((resolve)=>{
            this.#wss.close(()=>resolve());
        });
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof http === "undefined" || typeof http.Server === "undefined" ? Object : http.Server
    ]),
    _ts_metadata("design:returntype", void 0)
], StreamingApiServerService.prototype, "attach", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", typeof Promise === "undefined" ? Object : Promise)
], StreamingApiServerService.prototype, "detach", null);
StreamingApiServerService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.redisForSub)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Redis === "undefined" || typeof Redis.Redis === "undefined" ? Object : Redis.Redis,
        typeof ModuleRef === "undefined" ? Object : ModuleRef,
        typeof AuthenticateService === "undefined" ? Object : AuthenticateService,
        typeof UserService === "undefined" ? Object : UserService
    ])
], StreamingApiServerService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL1N0cmVhbWluZ0FwaVNlcnZlclNlcnZpY2UudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEV2ZW50RW1pdHRlciB9IGZyb20gJ2V2ZW50cyc7XG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgKiBhcyBSZWRpcyBmcm9tICdpb3JlZGlzJztcbmltcG9ydCAqIGFzIFdlYlNvY2tldCBmcm9tICd3cyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgdHlwZSB7IE1pQWNjZXNzVG9rZW4gfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB7IGJpbmRUaGlzIH0gZnJvbSAnQC9kZWNvcmF0b3JzLmpzJztcbmltcG9ydCB7IE1pTG9jYWxVc2VyIH0gZnJvbSAnQC9tb2RlbHMvVXNlci5qcyc7XG5pbXBvcnQgeyBVc2VyU2VydmljZSB9IGZyb20gJ0AvY29yZS9Vc2VyU2VydmljZS5qcyc7XG5pbXBvcnQgeyBBdXRoZW50aWNhdGVTZXJ2aWNlLCBBdXRoZW50aWNhdGlvbkVycm9yIH0gZnJvbSAnLi9BdXRoZW50aWNhdGVTZXJ2aWNlLmpzJztcbmltcG9ydCBNYWluU3RyZWFtQ29ubmVjdGlvbiwgeyBDb25uZWN0aW9uUmVxdWVzdCB9IGZyb20gJy4vc3RyZWFtL0Nvbm5lY3Rpb24uanMnO1xuaW1wb3J0IHR5cGUgKiBhcyBodHRwIGZyb20gJ25vZGU6aHR0cCc7XG5pbXBvcnQgeyBDb250ZXh0SWRGYWN0b3J5LCBNb2R1bGVSZWYgfSBmcm9tICdAbmVzdGpzL2NvcmUnO1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgY2xhc3MgU3RyZWFtaW5nQXBpU2VydmVyU2VydmljZSB7XG5cdCN3c3M6IFdlYlNvY2tldC5XZWJTb2NrZXRTZXJ2ZXI7XG5cdCNjb25uZWN0aW9ucyA9IG5ldyBNYXA8V2ViU29ja2V0LldlYlNvY2tldCwgbnVtYmVyPigpO1xuXHQjY2xlYW5Db25uZWN0aW9uc0ludGVydmFsSWQ6IE5vZGVKUy5UaW1lb3V0IHwgbnVsbCA9IG51bGw7XG5cblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5yZWRpc0ZvclN1Yilcblx0XHRwcml2YXRlIHJlZGlzRm9yU3ViOiBSZWRpcy5SZWRpcyxcblxuXHRcdHByaXZhdGUgbW9kdWxlUmVmOiBNb2R1bGVSZWYsXG5cdFx0cHJpdmF0ZSBhdXRoZW50aWNhdGVTZXJ2aWNlOiBBdXRoZW50aWNhdGVTZXJ2aWNlLFxuXHRcdHByaXZhdGUgdXNlcnNTZXJ2aWNlOiBVc2VyU2VydmljZSxcblx0KSB7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGF0dGFjaChzZXJ2ZXI6IGh0dHAuU2VydmVyKTogdm9pZCB7XG5cdFx0dGhpcy4jd3NzID0gbmV3IFdlYlNvY2tldC5XZWJTb2NrZXRTZXJ2ZXIoe1xuXHRcdFx0bm9TZXJ2ZXI6IHRydWUsXG5cdFx0fSk7XG5cblx0XHRzZXJ2ZXIub24oJ3VwZ3JhZGUnLCBhc3luYyAocmVxdWVzdCwgc29ja2V0LCBoZWFkKSA9PiB7XG5cdFx0XHRpZiAocmVxdWVzdC51cmwgPT0gbnVsbCkge1xuXHRcdFx0XHRzb2NrZXQud3JpdGUoJ0hUVFAvMS4xIDQwMCBCYWQgUmVxdWVzdFxcclxcblxcclxcbicpO1xuXHRcdFx0XHRzb2NrZXQuZGVzdHJveSgpO1xuXHRcdFx0XHRyZXR1cm47XG5cdFx0XHR9XG5cblx0XHRcdGNvbnN0IHEgPSBuZXcgVVJMKHJlcXVlc3QudXJsLCBgaHR0cDovLyR7cmVxdWVzdC5oZWFkZXJzLmhvc3R9YCkuc2VhcmNoUGFyYW1zO1xuXG5cdFx0XHRsZXQgdXNlcjogTWlMb2NhbFVzZXIgfCBudWxsID0gbnVsbDtcblx0XHRcdGxldCBhcHA6IE1pQWNjZXNzVG9rZW4gfCBudWxsID0gbnVsbDtcblxuXHRcdFx0Ly8gaHR0cHM6Ly9kYXRhdHJhY2tlci5pZXRmLm9yZy9kb2MvaHRtbC9yZmM2NzUwLmh0bWwjc2VjdGlvbi0yLjFcblx0XHRcdC8vIE5vdGUgdGhhdCB0aGUgc3RhbmRhcmQgV0hBVFdHIFdlYlNvY2tldCBBUEkgZG9lcyBub3Qgc3VwcG9ydCBzZXR0aW5nIGFueSBoZWFkZXJzLFxuXHRcdFx0Ly8gYnV0IG5vbi1icm93c2VyIGFwcHMgbWF5IHN0aWxsIGJlIGFibGUgdG8gc2V0IGl0LlxuXHRcdFx0Y29uc3QgdG9rZW4gPSByZXF1ZXN0LmhlYWRlcnMuYXV0aG9yaXphdGlvbj8uc3RhcnRzV2l0aCgnQmVhcmVyICcpXG5cdFx0XHRcdD8gcmVxdWVzdC5oZWFkZXJzLmF1dGhvcml6YXRpb24uc2xpY2UoNylcblx0XHRcdFx0OiBxLmdldCgnaScpO1xuXG5cdFx0XHR0cnkge1xuXHRcdFx0XHRbdXNlciwgYXBwXSA9IGF3YWl0IHRoaXMuYXV0aGVudGljYXRlU2VydmljZS5hdXRoZW50aWNhdGUodG9rZW4pO1xuXG5cdFx0XHRcdGlmIChhcHAgIT09IG51bGwgJiYgIWFwcC5wZXJtaXNzaW9uLnNvbWUocCA9PiBwID09PSAncmVhZDphY2NvdW50JykpIHtcblx0XHRcdFx0XHR0aHJvdyBuZXcgQXV0aGVudGljYXRpb25FcnJvcignWW91ciBhcHAgZG9lcyBub3QgaGF2ZSBuZWNlc3NhcnkgcGVybWlzc2lvbnMgdG8gdXNlIHdlYnNvY2tldCBBUEkuJyk7XG5cdFx0XHRcdH1cblx0XHRcdH0gY2F0Y2ggKGUpIHtcblx0XHRcdFx0aWYgKGUgaW5zdGFuY2VvZiBBdXRoZW50aWNhdGlvbkVycm9yKSB7XG5cdFx0XHRcdFx0c29ja2V0LndyaXRlKFtcblx0XHRcdFx0XHRcdCdIVFRQLzEuMSA0MDEgVW5hdXRob3JpemVkJyxcblx0XHRcdFx0XHRcdCdXV1ctQXV0aGVudGljYXRlOiBCZWFyZXIgcmVhbG09XCJNaXNza2V5XCIsIGVycm9yPVwiaW52YWxpZF90b2tlblwiLCBlcnJvcl9kZXNjcmlwdGlvbj1cIkZhaWxlZCB0byBhdXRoZW50aWNhdGVcIicsXG5cdFx0XHRcdFx0XS5qb2luKCdcXHJcXG4nKSArICdcXHJcXG5cXHJcXG4nKTtcblx0XHRcdFx0fSBlbHNlIHtcblx0XHRcdFx0XHRzb2NrZXQud3JpdGUoJ0hUVFAvMS4xIDUwMCBJbnRlcm5hbCBTZXJ2ZXIgRXJyb3JcXHJcXG5cXHJcXG4nKTtcblx0XHRcdFx0fVxuXHRcdFx0XHRzb2NrZXQuZGVzdHJveSgpO1xuXHRcdFx0XHRyZXR1cm47XG5cdFx0XHR9XG5cblx0XHRcdGlmICh1c2VyPy5pc1N1c3BlbmRlZCkge1xuXHRcdFx0XHRzb2NrZXQud3JpdGUoJ0hUVFAvMS4xIDQwMyBGb3JiaWRkZW5cXHJcXG5cXHJcXG4nKTtcblx0XHRcdFx0c29ja2V0LmRlc3Ryb3koKTtcblx0XHRcdFx0cmV0dXJuO1xuXHRcdFx0fVxuXG5cdFx0XHRjb25zdCBjb250ZXh0SWQgPSBDb250ZXh0SWRGYWN0b3J5LmNyZWF0ZSgpO1xuXHRcdFx0dGhpcy5tb2R1bGVSZWYucmVnaXN0ZXJSZXF1ZXN0QnlDb250ZXh0SWQ8Q29ubmVjdGlvblJlcXVlc3Q+KHtcblx0XHRcdFx0dXNlcixcblx0XHRcdFx0dG9rZW46IGFwcCxcblx0XHRcdH0sIGNvbnRleHRJZCk7XG5cdFx0XHRjb25zdCBzdHJlYW0gPSBhd2FpdCB0aGlzLm1vZHVsZVJlZi5jcmVhdGUoTWFpblN0cmVhbUNvbm5lY3Rpb24sIGNvbnRleHRJZCk7XG5cblx0XHRcdGF3YWl0IHN0cmVhbS5pbml0KCk7XG5cblx0XHRcdHRoaXMuI3dzcy5oYW5kbGVVcGdyYWRlKHJlcXVlc3QsIHNvY2tldCwgaGVhZCwgKHdzKSA9PiB7XG5cdFx0XHRcdHRoaXMuI3dzcy5lbWl0KCdjb25uZWN0aW9uJywgd3MsIHJlcXVlc3QsIHtcblx0XHRcdFx0XHRzdHJlYW0sIHVzZXIsIGFwcCxcblx0XHRcdFx0fSk7XG5cdFx0XHR9KTtcblx0XHR9KTtcblxuXHRcdGNvbnN0IGdsb2JhbEV2ID0gbmV3IEV2ZW50RW1pdHRlcigpO1xuXG5cdFx0dGhpcy5yZWRpc0ZvclN1Yi5vbignbWVzc2FnZScsIChfOiBzdHJpbmcsIGRhdGE6IHN0cmluZykgPT4ge1xuXHRcdFx0Y29uc3QgcGFyc2VkID0gSlNPTi5wYXJzZShkYXRhKTtcblx0XHRcdGdsb2JhbEV2LmVtaXQoJ21lc3NhZ2UnLCBwYXJzZWQpO1xuXHRcdH0pO1xuXG5cdFx0dGhpcy4jd3NzLm9uKCdjb25uZWN0aW9uJywgYXN5bmMgKGNvbm5lY3Rpb246IFdlYlNvY2tldC5XZWJTb2NrZXQsIHJlcXVlc3Q6IGh0dHAuSW5jb21pbmdNZXNzYWdlLCBjdHg6IHtcblx0XHRcdHN0cmVhbTogTWFpblN0cmVhbUNvbm5lY3Rpb24sXG5cdFx0XHR1c2VyOiBNaUxvY2FsVXNlciB8IG51bGw7XG5cdFx0XHRhcHA6IE1pQWNjZXNzVG9rZW4gfCBudWxsXG5cdFx0fSkgPT4ge1xuXHRcdFx0Y29uc3QgeyBzdHJlYW0sIHVzZXIgfSA9IGN0eDtcblxuXHRcdFx0Y29uc3QgZXYgPSBuZXcgRXZlbnRFbWl0dGVyKCk7XG5cblx0XHRcdGZ1bmN0aW9uIG9uUmVkaXNNZXNzYWdlKGRhdGE6IGFueSk6IHZvaWQge1xuXHRcdFx0XHRldi5lbWl0KGRhdGEuY2hhbm5lbCwgZGF0YS5tZXNzYWdlKTtcblx0XHRcdH1cblxuXHRcdFx0Z2xvYmFsRXYub24oJ21lc3NhZ2UnLCBvblJlZGlzTWVzc2FnZSk7XG5cblx0XHRcdGF3YWl0IHN0cmVhbS5saXN0ZW4oZXYsIGNvbm5lY3Rpb24pO1xuXG5cdFx0XHR0aGlzLiNjb25uZWN0aW9ucy5zZXQoY29ubmVjdGlvbiwgRGF0ZS5ub3coKSk7XG5cblx0XHRcdGNvbnN0IHVzZXJVcGRhdGVJbnRlcnZhbElkID0gdXNlciA/IHNldEludGVydmFsKCgpID0+IHtcblx0XHRcdFx0dGhpcy51c2Vyc1NlcnZpY2UudXBkYXRlTGFzdEFjdGl2ZURhdGUodXNlcik7XG5cdFx0XHR9LCAxMDAwICogNjAgKiA1KSA6IG51bGw7XG5cdFx0XHRpZiAodXNlcikge1xuXHRcdFx0XHR0aGlzLnVzZXJzU2VydmljZS51cGRhdGVMYXN0QWN0aXZlRGF0ZSh1c2VyKTtcblx0XHRcdH1cblxuXHRcdFx0Y29ubmVjdGlvbi5vbmNlKCdjbG9zZScsICgpID0+IHtcblx0XHRcdFx0ZXYucmVtb3ZlQWxsTGlzdGVuZXJzKCk7XG5cdFx0XHRcdHN0cmVhbS5kaXNwb3NlKCk7XG5cdFx0XHRcdGdsb2JhbEV2Lm9mZignbWVzc2FnZScsIG9uUmVkaXNNZXNzYWdlKTtcblx0XHRcdFx0dGhpcy4jY29ubmVjdGlvbnMuZGVsZXRlKGNvbm5lY3Rpb24pO1xuXHRcdFx0XHRpZiAodXNlclVwZGF0ZUludGVydmFsSWQpIGNsZWFySW50ZXJ2YWwodXNlclVwZGF0ZUludGVydmFsSWQpO1xuXHRcdFx0fSk7XG5cblx0XHRcdGNvbm5lY3Rpb24ub24oJ3BvbmcnLCAoKSA9PiB7XG5cdFx0XHRcdHRoaXMuI2Nvbm5lY3Rpb25zLnNldChjb25uZWN0aW9uLCBEYXRlLm5vdygpKTtcblx0XHRcdH0pO1xuXHRcdH0pO1xuXG5cdFx0Ly8g5LiA5a6a5pyf6ZaT6YCa5L+h44GM54Sh44GE44Kz44ON44Kv44K344On44Oz44Gv5a6f6Zqb44Gr44Gv5YiH5pat44GV44KM44Gm44GE44KL5Y+v6IO95oCn44GM44GC44KL44Gf44KB5a6a5pyf55qE44GrdGVybWluYXRl44GZ44KLXG5cdFx0dGhpcy4jY2xlYW5Db25uZWN0aW9uc0ludGVydmFsSWQgPSBzZXRJbnRlcnZhbCgoKSA9PiB7XG5cdFx0XHRjb25zdCBub3cgPSBEYXRlLm5vdygpO1xuXHRcdFx0Zm9yIChjb25zdCBbY29ubmVjdGlvbiwgbGFzdEFjdGl2ZV0gb2YgdGhpcy4jY29ubmVjdGlvbnMuZW50cmllcygpKSB7XG5cdFx0XHRcdGlmIChub3cgLSBsYXN0QWN0aXZlID4gMTAwMCAqIDYwICogMikge1xuXHRcdFx0XHRcdGNvbm5lY3Rpb24udGVybWluYXRlKCk7XG5cdFx0XHRcdFx0dGhpcy4jY29ubmVjdGlvbnMuZGVsZXRlKGNvbm5lY3Rpb24pO1xuXHRcdFx0XHR9IGVsc2Uge1xuXHRcdFx0XHRcdGNvbm5lY3Rpb24ucGluZygpO1xuXHRcdFx0XHR9XG5cdFx0XHR9XG5cdFx0fSwgMTAwMCAqIDYwKTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgZGV0YWNoKCk6IFByb21pc2U8dm9pZD4ge1xuXHRcdGlmICh0aGlzLiNjbGVhbkNvbm5lY3Rpb25zSW50ZXJ2YWxJZCkge1xuXHRcdFx0Y2xlYXJJbnRlcnZhbCh0aGlzLiNjbGVhbkNvbm5lY3Rpb25zSW50ZXJ2YWxJZCk7XG5cdFx0XHR0aGlzLiNjbGVhbkNvbm5lY3Rpb25zSW50ZXJ2YWxJZCA9IG51bGw7XG5cdFx0fVxuXHRcdHJldHVybiBuZXcgUHJvbWlzZSgocmVzb2x2ZSkgPT4ge1xuXHRcdFx0dGhpcy4jd3NzLmNsb3NlKCgpID0+IHJlc29sdmUoKSk7XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJFdmVudEVtaXR0ZXIiLCJJbmplY3QiLCJJbmplY3RhYmxlIiwiUmVkaXMiLCJXZWJTb2NrZXQiLCJESSIsImJpbmRUaGlzIiwiVXNlclNlcnZpY2UiLCJBdXRoZW50aWNhdGVTZXJ2aWNlIiwiQXV0aGVudGljYXRpb25FcnJvciIsIk1haW5TdHJlYW1Db25uZWN0aW9uIiwiQ29udGV4dElkRmFjdG9yeSIsIk1vZHVsZVJlZiIsIlN0cmVhbWluZ0FwaVNlcnZlclNlcnZpY2UiLCJNYXAiLCJyZWRpc0ZvclN1YiIsIm1vZHVsZVJlZiIsImF1dGhlbnRpY2F0ZVNlcnZpY2UiLCJ1c2Vyc1NlcnZpY2UiLCJhdHRhY2giLCJzZXJ2ZXIiLCJXZWJTb2NrZXRTZXJ2ZXIiLCJub1NlcnZlciIsIm9uIiwicmVxdWVzdCIsInNvY2tldCIsImhlYWQiLCJ1cmwiLCJ3cml0ZSIsImRlc3Ryb3kiLCJxIiwiVVJMIiwiaGVhZGVycyIsImhvc3QiLCJzZWFyY2hQYXJhbXMiLCJ1c2VyIiwiYXBwIiwidG9rZW4iLCJhdXRob3JpemF0aW9uIiwic3RhcnRzV2l0aCIsInNsaWNlIiwiZ2V0IiwiYXV0aGVudGljYXRlIiwicGVybWlzc2lvbiIsInNvbWUiLCJwIiwiZSIsImpvaW4iLCJpc1N1c3BlbmRlZCIsImNvbnRleHRJZCIsImNyZWF0ZSIsInJlZ2lzdGVyUmVxdWVzdEJ5Q29udGV4dElkIiwic3RyZWFtIiwiaW5pdCIsImhhbmRsZVVwZ3JhZGUiLCJ3cyIsImVtaXQiLCJnbG9iYWxFdiIsIl8iLCJkYXRhIiwicGFyc2VkIiwiSlNPTiIsInBhcnNlIiwiY29ubmVjdGlvbiIsImN0eCIsImV2Iiwib25SZWRpc01lc3NhZ2UiLCJjaGFubmVsIiwibWVzc2FnZSIsImxpc3RlbiIsInNldCIsIkRhdGUiLCJub3ciLCJ1c2VyVXBkYXRlSW50ZXJ2YWxJZCIsInNldEludGVydmFsIiwidXBkYXRlTGFzdEFjdGl2ZURhdGUiLCJvbmNlIiwicmVtb3ZlQWxsTGlzdGVuZXJzIiwiZGlzcG9zZSIsIm9mZiIsImRlbGV0ZSIsImNsZWFySW50ZXJ2YWwiLCJsYXN0QWN0aXZlIiwiZW50cmllcyIsInRlcm1pbmF0ZSIsInBpbmciLCJkZXRhY2giLCJQcm9taXNlIiwicmVzb2x2ZSIsImNsb3NlIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLFlBQVksUUFBUSxTQUFTO0FBQ3RDLFNBQVNDLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUNwRCxZQUFZQyxXQUFXLFVBQVU7QUFDakMsWUFBWUMsZUFBZSxLQUFLO0FBQ2hDLFNBQVNDLEVBQUUsUUFBUSxzQkFBa0I7QUFFckMsU0FBU0MsUUFBUSxRQUFRLHNCQUFrQjtBQUUzQyxTQUFTQyxXQUFXLFFBQVEsNEJBQXdCO0FBQ3BELFNBQVNDLG1CQUFtQixFQUFFQyxtQkFBbUIsUUFBUSwyQkFBMkI7QUFDcEYsT0FBT0MsMEJBQWlELHlCQUF5QjtBQUVqRixTQUFTQyxnQkFBZ0IsRUFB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