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
import { DataSource } from "typeorm";
import * as Redis from "ioredis";
import { LoggerService } from "../../../core/LoggerService.js";
import { Endpoint } from "../endpoint-base.js";
import { DI } from "../../../di-symbols.js";
import { resetDb } from "../../../misc/reset-db.js";
import { MetaService } from "../../../core/MetaService.js";
import { GlobalEventService } from "../../../core/GlobalEventService.js";
export const meta = {
    tags: [
        'non-productive'
    ],
    requireCredential: false,
    description: 'Only available when running with <code>NODE_ENV=testing</code>. Reset the database and flush Redis.',
    errors: {}
};
export const paramDef = {
    type: 'object',
    properties: {},
    required: []
};
export default class _class extends Endpoint {
    db;
    redisClient;
    loggerService;
    metaService;
    globalEventService;
    constructor(db, redisClient, loggerService, metaService, globalEventService){
        super(meta, paramDef, async (ps, me)=>{
            if (process.env.NODE_ENV !== 'test') throw new Error('NODE_ENV is not a test');
            const logger = this.loggerService.getLogger('reset-db');
            logger.info('---- Resetting database...');
            await this.redisClient.flushdb();
            await resetDb(this.db);
            // DIコンテナで管理しているmetaのインスタンスには上記のリセット処理が届かないため、
            // 初期値を流して明示的にリフレッシュする
            const meta = await this.metaService.fetch(true);
            this.globalEventService.publishInternalEvent('metaUpdated', {
                after: meta
            });
            logger.info('---- Database reset complete.');
            await new Promise((resolve)=>setTimeout(resolve, 1000));
        }), this.db = db, this.redisClient = redisClient, this.loggerService = loggerService, this.metaService = metaService, this.globalEventService = globalEventService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.db)),
    _ts_param(1, Inject(DI.redis)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof DataSource === "undefined" ? Object : DataSource,
        typeof Redis === "undefined" || typeof Redis.Redis === "undefined" ? Object : Redis.Redis,
        typeof LoggerService === "undefined" ? Object : LoggerService,
        typeof MetaService === "undefined" ? Object : MetaService,
        typeof GlobalEventService === "undefined" ? Object : GlobalEventService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9yZXNldC1kYi50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgRGF0YVNvdXJjZSB9IGZyb20gJ3R5cGVvcm0nO1xuaW1wb3J0ICogYXMgUmVkaXMgZnJvbSAnaW9yZWRpcyc7XG5pbXBvcnQgeyBMb2dnZXJTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0xvZ2dlclNlcnZpY2UuanMnO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgeyByZXNldERiIH0gZnJvbSAnQC9taXNjL3Jlc2V0LWRiLmpzJztcbmltcG9ydCB7IE1ldGFTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL01ldGFTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEdsb2JhbEV2ZW50U2VydmljZSB9IGZyb20gJ0AvY29yZS9HbG9iYWxFdmVudFNlcnZpY2UuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0dGFnczogWydub24tcHJvZHVjdGl2ZSddLFxuXG5cdHJlcXVpcmVDcmVkZW50aWFsOiBmYWxzZSxcblxuXHRkZXNjcmlwdGlvbjogJ09ubHkgYXZhaWxhYmxlIHdoZW4gcnVubmluZyB3aXRoIDxjb2RlPk5PREVfRU5WPXRlc3Rpbmc8L2NvZGU+LiBSZXNldCB0aGUgZGF0YWJhc2UgYW5kIGZsdXNoIFJlZGlzLicsXG5cblx0ZXJyb3JzOiB7XG5cblx0fSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHt9LFxuXHRyZXF1aXJlZDogW10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5kYilcblx0XHRwcml2YXRlIGRiOiBEYXRhU291cmNlLFxuXG5cdFx0QEluamVjdChESS5yZWRpcylcblx0XHRwcml2YXRlIHJlZGlzQ2xpZW50OiBSZWRpcy5SZWRpcyxcblxuXHRcdHByaXZhdGUgbG9nZ2VyU2VydmljZTogTG9nZ2VyU2VydmljZSxcblx0XHRwcml2YXRlIG1ldGFTZXJ2aWNlOiBNZXRhU2VydmljZSxcblx0XHRwcml2YXRlIGdsb2JhbEV2ZW50U2VydmljZTogR2xvYmFsRXZlbnRTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzLCBtZSkgPT4ge1xuXHRcdFx0aWYgKHByb2Nlc3MuZW52Lk5PREVfRU5WICE9PSAndGVzdCcpIHRocm93IG5ldyBFcnJvcignTk9ERV9FTlYgaXMgbm90IGEgdGVzdCcpO1xuXG5cdFx0XHRjb25zdCBsb2dnZXIgPSB0aGlzLmxvZ2dlclNlcnZpY2UuZ2V0TG9nZ2VyKCdyZXNldC1kYicpO1xuXHRcdFx0bG9nZ2VyLmluZm8oJy0tLS0gUmVzZXR0aW5nIGRhdGFiYXNlLi4uJyk7XG5cblx0XHRcdGF3YWl0IHRoaXMucmVkaXNDbGllbnQuZmx1c2hkYigpO1xuXHRcdFx0YXdhaXQgcmVzZXREYih0aGlzLmRiKTtcblxuXHRcdFx0Ly8gREnjgrPjg7Pjg4bjg4rjgafnrqHnkIbjgZfjgabjgYTjgottZXRh44Gu44Kk44Oz44K544K/44Oz44K544Gr44Gv5LiK6KiY44Gu44Oq44K744OD44OI5Yem55CG44GM5bGK44GL44Gq44GE44Gf44KB44CBXG5cdFx0XHQvLyDliJ3mnJ/lgKTjgpLmtYHjgZfjgabmmI7npLrnmoTjgavjg6rjg5Xjg6zjg4Pjgrfjg6XjgZnjgotcblx0XHRcdGNvbnN0IG1ldGEgPSBhd2FpdCB0aGlzLm1ldGFTZXJ2aWNlLmZldGNoKHRydWUpO1xuXHRcdFx0dGhpcy5nbG9iYWxFdmVudFNlcnZpY2UucHVibGlzaEludGVybmFsRXZlbnQoJ21ldGFVcGRhdGVkJywgeyBhZnRlcjogbWV0YSB9KTtcblxuXHRcdFx0bG9nZ2VyLmluZm8oJy0tLS0gRGF0YWJhc2UgcmVzZXQgY29tcGxldGUuJyk7XG5cblx0XHRcdGF3YWl0IG5ldyBQcm9taXNlKHJlc29sdmUgPT4gc2V0VGltZW91dChyZXNvbHZlLCAxMDAwKSk7XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwiRGF0YVNvdXJjZSIsIlJlZGlzIiwiTG9nZ2VyU2VydmljZSIsIkVuZHBvaW50IiwiREkiLCJyZXNldERiIiwiTWV0YVNlcnZpY2UiLCJHbG9iYWxFdmVudFNlcnZpY2UiLCJtZXRhIiwidGFncyIsInJlcXVpcmVDcmVkZW50aWFsIiwiZGVzY3JpcHRpb24iLCJlcnJvcnMiLCJwYXJhbURlZiIsInR5cGUiLCJwcm9wZXJ0aWVzIiwicmVxdWlyZWQiLCJkYiIsInJlZGlzQ2xpZW50IiwibG9nZ2VyU2VydmljZSIsIm1ldGFTZXJ2aWNlIiwiZ2xvYmFsRXZlbnRTZXJ2aWNlIiwicHMiLCJtZSIsInByb2Nlc3MiLCJlbnYiLCJOT0RFX0VOViIsIkVycm9yIiwibG9nZ2VyIiwiZ2V0TG9nZ2VyIiwiaW5mbyIsImZsdXNoZGIiLCJmZXRjaCIsInB1Ymxpc2hJbnRlcm5hbEV2ZW50IiwiYWZ0ZXIiLCJQcm9taXNlIiwicmVzb2x2ZSIsInNldFRpbWVvdXQiLCJyZWRpcyJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsU0FBU0MsVUFBVSxRQUFRLFVBQVU7QUFDckMsWUFBWUMsV0FBVyxVQUFVO0FBQ2pDLFNBQVNDLGFBQWEsUUFBUSxpQ0FBMEI7QUFDeEQsU0FBU0MsUUFBUSxRQUFRLHNCQUFnQztBQUN6RCxTQUFTQyxFQUFFLFFBQVEseUJBQWtCO0FBQ3JDLFNBQVNDLE9BQU8sUUFBUSw0QkFBcUI7QUFDN0MsU0FBU0MsV0FBVyxRQUFRLCtCQUF3QjtBQUNwRCxTQUFTQyxrQkFBa0IsUUFBUSxzQ0FBK0I7QUFFbEUsT0FBTyxNQUFNQyxPQUFPO0lBQ25CQyxNQUFNO1FBQUM7S0FBaUI7SUFFeEJDLG1CQUFtQjtJQUVuQkMsYUFBYTtJQUViQyxRQUFRLENBRVI7QUFDRCxFQUFXO0FBRVgsT0FBTyxNQUFNQyxXQUFXO0lBQ3ZCQyxNQUFNO0lBQ05DLFlBQVksQ0FBQztJQUNiQyxVQUFVLEVBQUU7QUFDYixFQUFXO0FBR1gsZUFBZSxxQkFBY2I7Ozs7OztJQUM1QixZQUNDLEFBQ1FjLEVBQWMsRUFFdEIsQUFDUUMsV0FBd0IsRUFFaEMsQUFBUUMsYUFBNEIsRUFDcEMsQUFBUUMsV0FBd0IsRUFDaEMsQUFBUUMsa0JBQXNDLENBQzdDO1FBQ0QsS0FBSyxDQUFDYixNQUFNSyxVQUFVLE9BQU9TLElBQUlDO1lBQ2hDLElBQUlDLFFBQVFDLEdBQUcsQ0FBQ0MsUUFBUSxLQUFLLFFBQVEsTUFBTSxJQUFJQyxNQUFNO1lBRXJELE1BQU1DLFNBQVMsSUFBSSxDQUFDVCxhQUFhLENBQUNVLFNBQVMsQ0FBQztZQUM1Q0QsT0FBT0UsSUFBSSxDQUFDO1lBRVosTUFBTSxJQUFJLENBQUNaLFdBQVcsQ0FBQ2EsT0FBTztZQUM5QixNQUFNMUIsUUFBUSxJQUFJLENBQUNZLEVBQUU7WUFFckIsOENBQThDO1lBQzlDLHNCQUFzQjtZQUN0QixNQUFNVCxPQUFPLE1BQU0sSUFBSSxDQUFDWSxXQUFXLENBQUNZLEtBQUssQ0FBQztZQUMxQyxJQUFJLENBQUNYLGtCQUFrQixDQUFDWSxvQkFBb0IsQ0FBQyxlQUFlO2dCQUFFQyxPQUFPMUI7WUFBSztZQUUxRW9CLE9BQU9FLElBQUksQ0FBQztZQUVaLE1BQU0sSUFBSUssUUFBUUMsQ0FBQUEsVUFBV0MsV0FBV0QsU0FBUztRQUNsRCxTQTFCUW5CLEtBQUFBLFNBR0FDLGNBQUFBLGtCQUVBQyxnQkFBQUEsb0JBQ0FDLGNBQUFBLGtCQUNBQyxxQkFBQUE7SUFvQlQ7QUFDRDs7OzJCQTdCYUo7MkJBR0FxQjs7OztxREFDZ0IsdUNBQUEifQ==