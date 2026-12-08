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
 */ import { Injectable, Inject } from "@nestjs/common";
import _Ajv from "ajv";
import { IdService } from "../../core/IdService.js";
import { GlobalEventService } from "../../core/GlobalEventService.js";
import { DI } from "../../di-symbols.js";
import { bindThis } from "../../decorators.js";
import { QueueLoggerService } from "../QueueLoggerService.js";
const Ajv = _Ajv.default;
const exportedAntennaSchema = {
    type: 'object',
    properties: {
        name: {
            type: 'string',
            minLength: 1,
            maxLength: 100
        },
        src: {
            type: 'string',
            enum: [
                'home',
                'all',
                'users',
                'list',
                'users_blacklist'
            ]
        },
        userListAccts: {
            type: 'array',
            items: {
                type: 'string'
            },
            nullable: true
        },
        keywords: {
            type: 'array',
            items: {
                type: 'array',
                items: {
                    type: 'string'
                }
            }
        },
        excludeKeywords: {
            type: 'array',
            items: {
                type: 'array',
                items: {
                    type: 'string'
                }
            }
        },
        users: {
            type: 'array',
            items: {
                type: 'string'
            }
        },
        caseSensitive: {
            type: 'boolean'
        },
        localOnly: {
            type: 'boolean'
        },
        excludeBots: {
            type: 'boolean'
        },
        withReplies: {
            type: 'boolean'
        },
        withFile: {
            type: 'boolean'
        },
        excludeNotesInSensitiveChannel: {
            type: 'boolean'
        }
    },
    required: [
        'name',
        'src',
        'keywords',
        'excludeKeywords',
        'users',
        'caseSensitive',
        'withReplies',
        'withFile'
    ]
};
const validate = new Ajv().compile(exportedAntennaSchema);
export class ImportAntennasProcessorService {
    antennasRepository;
    queueLoggerService;
    idService;
    globalEventService;
    logger;
    constructor(antennasRepository, queueLoggerService, idService, globalEventService){
        this.antennasRepository = antennasRepository;
        this.queueLoggerService = queueLoggerService;
        this.idService = idService;
        this.globalEventService = globalEventService;
        this.logger = this.queueLoggerService.logger.createSubLogger('import-antennas');
    }
    async process(job) {
        const now = new Date();
        try {
            for (const antenna of job.data.antenna){
                if (antenna.keywords.length === 0 || antenna.keywords[0].every((x)=>x === '')) continue;
                if (!validate(antenna)) {
                    this.logger.warn('Validation Failed');
                    continue;
                }
                const result = await this.antennasRepository.insertOne({
                    id: this.idService.gen(now.getTime()),
                    lastUsedAt: now,
                    userId: job.data.user.id,
                    name: antenna.name,
                    src: antenna.src === 'list' && antenna.userListAccts ? 'users' : antenna.src,
                    userListId: null,
                    keywords: antenna.keywords,
                    excludeKeywords: antenna.excludeKeywords,
                    users: (antenna.src === 'list' && antenna.userListAccts !== null ? antenna.userListAccts : antenna.users).filter(Boolean),
                    caseSensitive: antenna.caseSensitive,
                    localOnly: antenna.localOnly,
                    excludeBots: antenna.excludeBots,
                    withReplies: antenna.withReplies,
                    withFile: antenna.withFile,
                    excludeNotesInSensitiveChannel: antenna.excludeNotesInSensitiveChannel
                });
                this.logger.succ('Antenna created: ' + result.id);
                this.globalEventService.publishInternalEvent('antennaCreated', result);
            }
        } catch (err) {
            this.logger.error(err);
        }
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Bull === "undefined" || typeof Bull.Job === "undefined" ? Object : Bull.Job
    ]),
    _ts_metadata("design:returntype", Promise)
], ImportAntennasProcessorService.prototype, "process", null);
ImportAntennasProcessorService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.antennasRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof AntennasRepository === "undefined" ? Object : AntennasRepository,
        typeof QueueLoggerService === "undefined" ? Object : QueueLoggerService,
        typeof IdService === "undefined" ? Object : IdService,
        typeof GlobalEventService === "undefined" ? Object : GlobalEventService
    ])
], ImportAntennasProcessorService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9xdWV1ZS9wcm9jZXNzb3JzL0ltcG9ydEFudGVubmFzUHJvY2Vzc29yU2VydmljZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0YWJsZSwgSW5qZWN0IH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IF9BanYgZnJvbSAnYWp2JztcbmltcG9ydCB7IElkU2VydmljZSB9IGZyb20gJ0AvY29yZS9JZFNlcnZpY2UuanMnO1xuaW1wb3J0IHsgR2xvYmFsRXZlbnRTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0dsb2JhbEV2ZW50U2VydmljZS5qcyc7XG5pbXBvcnQgTG9nZ2VyIGZyb20gJ0AvbG9nZ2VyLmpzJztcbmltcG9ydCB0eXBlIHsgQW50ZW5uYXNSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgeyBiaW5kVGhpcyB9IGZyb20gJ0AvZGVjb3JhdG9ycy5qcyc7XG5pbXBvcnQgeyBTY2hlbWEsIFNjaGVtYVR5cGUgfSBmcm9tICdAL21pc2MvanNvbi1zY2hlbWEuanMnO1xuaW1wb3J0IHsgUXVldWVMb2dnZXJTZXJ2aWNlIH0gZnJvbSAnLi4vUXVldWVMb2dnZXJTZXJ2aWNlLmpzJztcbmltcG9ydCB7IERCQW50ZW5uYUltcG9ydEpvYkRhdGEgfSBmcm9tICcuLi90eXBlcy5qcyc7XG5pbXBvcnQgdHlwZSAqIGFzIEJ1bGwgZnJvbSAnYnVsbG1xJztcblxuY29uc3QgQWp2ID0gX0Fqdi5kZWZhdWx0O1xuXG5jb25zdCBleHBvcnRlZEFudGVubmFTY2hlbWEgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0bmFtZTogeyB0eXBlOiAnc3RyaW5nJywgbWluTGVuZ3RoOiAxLCBtYXhMZW5ndGg6IDEwMCB9LFxuXHRcdHNyYzogeyB0eXBlOiAnc3RyaW5nJywgZW51bTogWydob21lJywgJ2FsbCcsICd1c2VycycsICdsaXN0JywgJ3VzZXJzX2JsYWNrbGlzdCddIH0sXG5cdFx0dXNlckxpc3RBY2N0czoge1xuXHRcdFx0dHlwZTogJ2FycmF5Jyxcblx0XHRcdGl0ZW1zOiB7XG5cdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0fSxcblx0XHRcdG51bGxhYmxlOiB0cnVlLFxuXHRcdH0sXG5cdFx0a2V5d29yZHM6IHsgdHlwZTogJ2FycmF5JywgaXRlbXM6IHtcblx0XHRcdHR5cGU6ICdhcnJheScsIGl0ZW1zOiB7XG5cdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0fSxcblx0XHR9IH0sXG5cdFx0ZXhjbHVkZUtleXdvcmRzOiB7IHR5cGU6ICdhcnJheScsIGl0ZW1zOiB7XG5cdFx0XHR0eXBlOiAnYXJyYXknLCBpdGVtczoge1xuXHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdH0sXG5cdFx0fSB9LFxuXHRcdHVzZXJzOiB7IHR5cGU6ICdhcnJheScsIGl0ZW1zOiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHR9IH0sXG5cdFx0Y2FzZVNlbnNpdGl2ZTogeyB0eXBlOiAnYm9vbGVhbicgfSxcblx0XHRsb2NhbE9ubHk6IHsgdHlwZTogJ2Jvb2xlYW4nIH0sXG5cdFx0ZXhjbHVkZUJvdHM6IHsgdHlwZTogJ2Jvb2xlYW4nIH0sXG5cdFx0d2l0aFJlcGxpZXM6IHsgdHlwZTogJ2Jvb2xlYW4nIH0sXG5cdFx0d2l0aEZpbGU6IHsgdHlwZTogJ2Jvb2xlYW4nIH0sXG5cdFx0ZXhjbHVkZU5vdGVzSW5TZW5zaXRpdmVDaGFubmVsOiB7IHR5cGU6ICdib29sZWFuJyB9LFxuXHR9LFxuXHRyZXF1aXJlZDogWyduYW1lJywgJ3NyYycsICdrZXl3b3JkcycsICdleGNsdWRlS2V5d29yZHMnLCAndXNlcnMnLCAnY2FzZVNlbnNpdGl2ZScsICd3aXRoUmVwbGllcycsICd3aXRoRmlsZSddLFxufSBhcyBjb25zdCBzYXRpc2ZpZXMgU2NoZW1hO1xuXG5leHBvcnQgdHlwZSBFeHBvcnRlZEFudGVubmEgPSBTY2hlbWFUeXBlPHR5cGVvZiBleHBvcnRlZEFudGVubmFTY2hlbWE+O1xuXG5jb25zdCB2YWxpZGF0ZSA9IG5ldyBBanYoKS5jb21waWxlPEV4cG9ydGVkQW50ZW5uYT4oZXhwb3J0ZWRBbnRlbm5hU2NoZW1hKTtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGNsYXNzIEltcG9ydEFudGVubmFzUHJvY2Vzc29yU2VydmljZSB7XG5cdHByaXZhdGUgbG9nZ2VyOiBMb2dnZXI7XG5cblx0Y29uc3RydWN0b3IgKFxuXHRcdEBJbmplY3QoREkuYW50ZW5uYXNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgYW50ZW5uYXNSZXBvc2l0b3J5OiBBbnRlbm5hc1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIHF1ZXVlTG9nZ2VyU2VydmljZTogUXVldWVMb2dnZXJTZXJ2aWNlLFxuXHRcdHByaXZhdGUgaWRTZXJ2aWNlOiBJZFNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBnbG9iYWxFdmVudFNlcnZpY2U6IEdsb2JhbEV2ZW50U2VydmljZSxcblx0KSB7XG5cdFx0dGhpcy5sb2dnZXIgPSB0aGlzLnF1ZXVlTG9nZ2VyU2VydmljZS5sb2dnZXIuY3JlYXRlU3ViTG9nZ2VyKCdpbXBvcnQtYW50ZW5uYXMnKTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgcHJvY2Vzcyhqb2I6IEJ1bGwuSm9iPERCQW50ZW5uYUltcG9ydEpvYkRhdGE+KTogUHJvbWlzZTx2b2lkPiB7XG5cdFx0Y29uc3Qgbm93ID0gbmV3IERhdGUoKTtcblx0XHR0cnkge1xuXHRcdFx0Zm9yIChjb25zdCBhbnRlbm5hIG9mIGpvYi5kYXRhLmFudGVubmEpIHtcblx0XHRcdFx0aWYgKGFudGVubmEua2V5d29yZHMubGVuZ3RoID09PSAwIHx8IGFudGVubmEua2V5d29yZHNbMF0uZXZlcnkoeCA9PiB4ID09PSAnJykpIGNvbnRpbnVlO1xuXHRcdFx0XHRpZiAoIXZhbGlkYXRlKGFudGVubmEpKSB7XG5cdFx0XHRcdFx0dGhpcy5sb2dnZXIud2FybignVmFsaWRhdGlvbiBGYWlsZWQnKTtcblx0XHRcdFx0XHRjb250aW51ZTtcblx0XHRcdFx0fVxuXHRcdFx0XHRjb25zdCByZXN1bHQgPSBhd2FpdCB0aGlzLmFudGVubmFzUmVwb3NpdG9yeS5pbnNlcnRPbmUoe1xuXHRcdFx0XHRcdGlkOiB0aGlzLmlkU2VydmljZS5nZW4obm93LmdldFRpbWUoKSksXG5cdFx0XHRcdFx0bGFzdFVzZWRBdDogbm93LFxuXHRcdFx0XHRcdHVzZXJJZDogam9iLmRhdGEudXNlci5pZCxcblx0XHRcdFx0XHRuYW1lOiBhbnRlbm5hLm5hbWUsXG5cdFx0XHRcdFx0c3JjOiBhbnRlbm5hLnNyYyA9PT0gJ2xpc3QnICYmIGFudGVubmEudXNlckxpc3RBY2N0cyA/ICd1c2VycycgOiBhbnRlbm5hLnNyYyxcblx0XHRcdFx0XHR1c2VyTGlzdElkOiBudWxsLFxuXHRcdFx0XHRcdGtleXdvcmRzOiBhbnRlbm5hLmtleXdvcmRzLFxuXHRcdFx0XHRcdGV4Y2x1ZGVLZXl3b3JkczogYW50ZW5uYS5leGNsdWRlS2V5d29yZHMsXG5cdFx0XHRcdFx0dXNlcnM6IChhbnRlbm5hLnNyYyA9PT0gJ2xpc3QnICYmIGFudGVubmEudXNlckxpc3RBY2N0cyAhPT0gbnVsbCA/IGFudGVubmEudXNlckxpc3RBY2N0cyA6IGFudGVubmEudXNlcnMpLmZpbHRlcihCb29sZWFuKSxcblx0XHRcdFx0XHRjYXNlU2Vuc2l0aXZlOiBhbnRlbm5hLmNhc2VTZW5zaXRpdmUsXG5cdFx0XHRcdFx0bG9jYWxPbmx5OiBhbnRlbm5hLmxvY2FsT25seSxcblx0XHRcdFx0XHRleGNsdWRlQm90czogYW50ZW5uYS5leGNsdWRlQm90cyxcblx0XHRcdFx0XHR3aXRoUmVwbGllczogYW50ZW5uYS53aXRoUmVwbGllcyxcblx0XHRcdFx0XHR3aXRoRmlsZTogYW50ZW5uYS53aXRoRmlsZSxcblx0XHRcdFx0XHRleGNsdWRlTm90ZXNJblNlbnNpdGl2ZUNoYW5uZWw6IGFudGVubmEuZXhjbHVkZU5vdGVzSW5TZW5zaXRpdmVDaGFubmVsLFxuXHRcdFx0XHR9KTtcblx0XHRcdFx0dGhpcy5sb2dnZXIuc3VjYygnQW50ZW5uYSBjcmVhdGVkOiAnICsgcmVzdWx0LmlkKTtcblx0XHRcdFx0dGhpcy5nbG9iYWxFdmVudFNlcnZpY2UucHVibGlzaEludGVybmFsRXZlbnQoJ2FudGVubmFDcmVhdGVkJywgcmVzdWx0KTtcblx0XHRcdH1cblx0XHR9IGNhdGNoIChlcnI6IGFueSkge1xuXHRcdFx0dGhpcy5sb2dnZXIuZXJyb3IoZXJyKTtcblx0XHR9XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3RhYmxlIiwiSW5qZWN0IiwiX0FqdiIsIklkU2VydmljZSIsIkdsb2JhbEV2ZW50U2VydmljZSIsIkRJIiwiYmluZFRoaXMiLCJRdWV1ZUxvZ2dlclNlcnZpY2UiLCJBanYiLCJkZWZhdWx0IiwiZXhwb3J0ZWRBbnRlbm5hU2NoZW1hIiwidHlwZSIsInByb3BlcnRpZXMiLCJuYW1lIiwibWluTGVuZ3RoIiwibWF4TGVuZ3RoIiwic3JjIiwiZW51bSIsInVzZXJMaXN0QWNjdHMiLCJpdGVtcyIsIm51bGxhYmxlIiwia2V5d29yZHMiLCJleGNsdWRlS2V5d29yZHMiLCJ1c2VycyIsImNhc2VTZW5zaXRpdmUiLCJsb2NhbE9ubHkiLCJleGNsdWRlQm90cyIsIndpdGhSZXBsaWVzIiwid2l0aEZpbGUiLCJleGNsdWRlTm90ZXNJblNlbnNpdGl2ZUNoYW5uZWwiLCJyZXF1aXJlZCIsInZhbGlkYXRlIiwiY29tcGlsZSIsIkltcG9ydEFudGVubmFzUHJvY2Vzc29yU2VydmljZSIsImxvZ2dlciIsImFudGVubmFzUmVwb3NpdG9yeSIsInF1ZXVlTG9nZ2VyU2VydmljZSIsImlkU2VydmljZSIsImdsb2JhbEV2ZW50U2VydmljZSIsImNyZWF0ZVN1YkxvZ2dlciIsInByb2Nlc3MiLCJqb2IiLCJub3ciLCJEYXRlIiwiYW50ZW5uYSIsImRhdGEiLCJsZW5ndGgiLCJldmVyeSIsIngiLCJ3YXJuIiwicmVzdWx0IiwiaW5zZXJ0T25lIiwiaWQiLCJnZW4iLCJnZXRUaW1lIiwibGFzdFVzZWRBdCIsInVzZXJJZCIsInVzZXIiLCJ1c2VyTGlzdElkIiwiZmlsdGVyIiwiQm9vbGVhbiIsInN1Y2MiLCJwdWJsaXNoSW50ZXJuYWxFdmVudCIsImVyciIsImVycm9yIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLFVBQVUsRUFBRUMsTUFBTSxRQUFRLGlCQUFpQjtBQUNwRCxPQUFPQyxVQUFVLE1BQU07QUFDdkIsU0FBU0MsU0FBUyxRQUFRLDBCQUFzQjtBQUNoRCxTQUFTQyxrQkFBa0IsUUFBUSxtQ0FBK0I7QUFHbEUsU0FBU0MsRUFBRSxRQUFRLHNCQUFrQjtBQUNyQyxTQUFTQyxRQUFRLFFBQVEsc0JBQWtCO0FBRTNDLFNBQVNDLGtCQUFrQixRQUFRLDJCQUEyQjtBQUk5RCxNQUFNQyxNQUFNTixLQUFLTyxPQUFPO0FBRXhCLE1BQU1DLHdCQUF3QjtJQUM3QkMsTUFBTTtJQUNOQyxZQUFZO1FBQ1hDLE1BQU07WUFBRUYsTUFBTTtZQUFVRyxXQUFXO1lBQUdDLFdBQVc7UUFBSTtRQUNyREMsS0FBSztZQUFFTCxNQUFNO1lBQVVNLE1BQU07Z0JBQUM7Z0JBQVE7Z0JBQU87Z0JBQVM7Z0JBQVE7YUFBa0I7UUFBQztRQUNqRkMsZUFBZTtZQUNkUCxNQUFNO1lBQ05RLE9BQU87Z0JBQ05SLE1BQU07WUFDUDtZQUNBUyxVQUFVO1FBQ1g7UUFDQUMsVUFBVTtZQUFFVixNQUFNO1lBQVNRLE9BQU87Z0JBQ2pDUixNQUFNO2dCQUFTUSxPQUFPO29CQUNyQlIsTUFBTTtnQkFDUDtZQUNEO1FBQUU7UUFDRlcsaUJBQWlCO1lBQUVYLE1BQU07WUFBU1EsT0FBTztnQkFDeENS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