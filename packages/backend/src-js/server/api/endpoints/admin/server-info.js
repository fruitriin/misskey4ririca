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
 */ import * as os from "node:os";
import { Inject, Injectable } from "@nestjs/common";
import { DataSource } from "typeorm";
import * as Redis from "ioredis";
import { Endpoint } from "../../endpoint-base.js";
import { DI } from "../../../../di-symbols.js";
export const meta = {
    requireCredential: true,
    requireModerator: true,
    kind: 'read:admin:server-info',
    tags: [
        'admin',
        'meta'
    ],
    res: {
        type: 'object',
        optional: false,
        nullable: false,
        properties: {
            machine: {
                type: 'string',
                optional: false,
                nullable: false
            },
            os: {
                type: 'string',
                optional: false,
                nullable: false,
                example: 'linux'
            },
            node: {
                type: 'string',
                optional: false,
                nullable: false
            },
            psql: {
                type: 'string',
                optional: false,
                nullable: false
            },
            cpu: {
                type: 'object',
                optional: false,
                nullable: false,
                properties: {
                    model: {
                        type: 'string',
                        optional: false,
                        nullable: false
                    },
                    cores: {
                        type: 'number',
                        optional: false,
                        nullable: false
                    }
                }
            },
            mem: {
                type: 'object',
                optional: false,
                nullable: false,
                properties: {
                    total: {
                        type: 'number',
                        optional: false,
                        nullable: false,
                        format: 'bytes'
                    }
                }
            },
            fs: {
                type: 'object',
                optional: false,
                nullable: false,
                properties: {
                    total: {
                        type: 'number',
                        optional: false,
                        nullable: false,
                        format: 'bytes'
                    },
                    used: {
                        type: 'number',
                        optional: false,
                        nullable: false,
                        format: 'bytes'
                    }
                }
            },
            net: {
                type: 'object',
                optional: false,
                nullable: false,
                properties: {
                    interface: {
                        type: 'string',
                        optional: false,
                        nullable: false,
                        example: 'eth0'
                    }
                }
            }
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {},
    required: []
};
export default class _class extends Endpoint {
    db;
    redisClient;
    constructor(db, redisClient){
        super(meta, paramDef, async ()=>{
            const si = await import("systeminformation");
            const memStats = await si.mem();
            const fsStats = await si.fsSize();
            const netInterface = await si.networkInterfaceDefault();
            const redisServerInfo = await this.redisClient.info('Server');
            const m = redisServerInfo.match(new RegExp('^redis_version:(.*)', 'm'));
            const redis_version = m?.[1];
            return {
                machine: os.hostname(),
                os: os.platform(),
                node: process.version,
                psql: await this.db.query('SHOW server_version').then((x)=>x[0].server_version),
                redis: redis_version,
                cpu: {
                    model: os.cpus()[0].model,
                    cores: os.cpus().length
                },
                mem: {
                    total: memStats.total
                },
                fs: {
                    total: fsStats[0].size,
                    used: fsStats[0].used
                },
                net: {
                    interface: netInterface
                }
            };
        }), this.db = db, this.redisClient = redisClient;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.db)),
    _ts_param(1, Inject(DI.redis)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof DataSource === "undefined" ? Object : DataSource,
        typeof Redis === "undefined" || typeof Redis.Redis === "undefined" ? Object : Redis.Redis
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9hZG1pbi9zZXJ2ZXItaW5mby50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0ICogYXMgb3MgZnJvbSAnbm9kZTpvcyc7XG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBEYXRhU291cmNlIH0gZnJvbSAndHlwZW9ybSc7XG5pbXBvcnQgKiBhcyBSZWRpcyBmcm9tICdpb3JlZGlzJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0cmVxdWlyZUNyZWRlbnRpYWw6IHRydWUsXG5cdHJlcXVpcmVNb2RlcmF0b3I6IHRydWUsXG5cdGtpbmQ6ICdyZWFkOmFkbWluOnNlcnZlci1pbmZvJyxcblxuXHR0YWdzOiBbJ2FkbWluJywgJ21ldGEnXSxcblxuXHRyZXM6IHtcblx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRwcm9wZXJ0aWVzOiB7XG5cdFx0XHRtYWNoaW5lOiB7XG5cdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdH0sXG5cdFx0XHRvczoge1xuXHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdGV4YW1wbGU6ICdsaW51eCcsXG5cdFx0XHR9LFxuXHRcdFx0bm9kZToge1xuXHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHR9LFxuXHRcdFx0cHNxbDoge1xuXHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHR9LFxuXHRcdFx0Y3B1OiB7XG5cdFx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdFx0cHJvcGVydGllczoge1xuXHRcdFx0XHRcdG1vZGVsOiB7XG5cdFx0XHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0XHRcdH0sXG5cdFx0XHRcdFx0Y29yZXM6IHtcblx0XHRcdFx0XHRcdHR5cGU6ICdudW1iZXInLFxuXHRcdFx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdFx0fSxcblx0XHRcdFx0fSxcblx0XHRcdH0sXG5cdFx0XHRtZW06IHtcblx0XHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0XHRwcm9wZXJ0aWVzOiB7XG5cdFx0XHRcdFx0dG90YWw6IHtcblx0XHRcdFx0XHRcdHR5cGU6ICdudW1iZXInLFxuXHRcdFx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdFx0XHRmb3JtYXQ6ICdieXRlcycsXG5cdFx0XHRcdFx0fSxcblx0XHRcdFx0fSxcblx0XHRcdH0sXG5cdFx0XHRmczoge1xuXHRcdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdHByb3BlcnRpZXM6IHtcblx0XHRcdFx0XHR0b3RhbDoge1xuXHRcdFx0XHRcdFx0dHlwZTogJ251bWJlcicsXG5cdFx0XHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdFx0XHRcdGZvcm1hdDogJ2J5dGVzJyxcblx0XHRcdFx0XHR9LFxuXHRcdFx0XHRcdHVzZWQ6IHtcblx0XHRcdFx0XHRcdHR5cGU6ICdudW1iZXInLFxuXHRcdFx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdFx0XHRmb3JtYXQ6ICdieXRlcycsXG5cdFx0XHRcdFx0fSxcblx0XHRcdFx0fSxcblx0XHRcdH0sXG5cdFx0XHRuZXQ6IHtcblx0XHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0XHRwcm9wZXJ0aWVzOiB7XG5cdFx0XHRcdFx0aW50ZXJmYWNlOiB7XG5cdFx0XHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0XHRcdFx0ZXhhbXBsZTogJ2V0aDAnLFxuXHRcdFx0XHRcdH0sXG5cdFx0XHRcdH0sXG5cdFx0XHR9LFxuXHRcdH0sXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7fSxcblx0cmVxdWlyZWQ6IFtdLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkuZGIpXG5cdFx0cHJpdmF0ZSBkYjogRGF0YVNvdXJjZSxcblxuXHRcdEBJbmplY3QoREkucmVkaXMpXG5cdFx0cHJpdmF0ZSByZWRpc0NsaWVudDogUmVkaXMuUmVkaXMsXG5cblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jICgpID0+IHtcblx0XHRcdGNvbnN0IHNpID0gYXdhaXQgaW1wb3J0KCdzeXN0ZW1pbmZvcm1hdGlvbicpO1xuXG5cdFx0XHRjb25zdCBtZW1TdGF0cyA9IGF3YWl0IHNpLm1lbSgpO1xuXHRcdFx0Y29uc3QgZnNTdGF0cyA9IGF3YWl0IHNpLmZzU2l6ZSgpO1xuXHRcdFx0Y29uc3QgbmV0SW50ZXJmYWNlID0gYXdhaXQgc2kubmV0d29ya0ludGVyZmFjZURlZmF1bHQoKTtcblxuXHRcdFx0Y29uc3QgcmVkaXNTZXJ2ZXJJbmZvID0gYXdhaXQgdGhpcy5yZWRpc0NsaWVudC5pbmZvKCdTZXJ2ZXInKTtcblx0XHRcdGNvbnN0IG0gPSByZWRpc1NlcnZlckluZm8ubWF0Y2gobmV3IFJlZ0V4cCgnXnJlZGlzX3ZlcnNpb246KC4qKScsICdtJykpO1xuXHRcdFx0Y29uc3QgcmVkaXNfdmVyc2lvbiA9IG0/LlsxXTtcblxuXHRcdFx0cmV0dXJuIHtcblx0XHRcdFx0bWFjaGluZTogb3MuaG9zdG5hbWUoKSxcblx0XHRcdFx0b3M6IG9zLnBsYXRmb3JtKCksXG5cdFx0XHRcdG5vZGU6IHByb2Nlc3MudmVyc2lvbixcblx0XHRcdFx0cHNxbDogYXdhaXQgdGhpcy5kYi5xdWVyeSgnU0hPVyBzZXJ2ZXJfdmVyc2lvbicpLnRoZW4oeCA9PiB4WzBdLnNlcnZlcl92ZXJzaW9uKSxcblx0XHRcdFx0cmVkaXM6IHJlZGlzX3ZlcnNpb24sXG5cdFx0XHRcdGNwdToge1xuXHRcdFx0XHRcdG1vZGVsOiBvcy5jcHVzKClbMF0ubW9kZWwsXG5cdFx0XHRcdFx0Y29yZXM6IG9zLmNwdXMoKS5sZW5ndGgsXG5cdFx0XHRcdH0sXG5cdFx0XHRcdG1lbToge1xuXHRcdFx0XHRcdHRvdGFsOiBtZW1TdGF0cy50b3RhbCxcblx0XHRcdFx0fSxcblx0XHRcdFx0ZnM6IHtcblx0XHRcdFx0XHR0b3RhbDogZnNTdGF0c1swXS5zaXplLFxuXHRcdFx0XHRcdHVzZWQ6IGZzU3RhdHNbMF0udXNlZCxcblx0XHRcdFx0fSxcblx0XHRcdFx0bmV0OiB7XG5cdFx0XHRcdFx0aW50ZXJmYWNlOiBuZXRJbnRlcmZhY2UsXG5cdFx0XHRcdH0sXG5cdFx0XHR9O1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsib3MiLCJJbmplY3QiLCJJbmplY3RhYmxlIiwiRGF0YVNvdXJjZSIsIlJlZGlzIiwiRW5kcG9pbnQiLCJESSIsIm1ldGEiLCJyZXF1aXJlQ3JlZGVudGlhbCIsInJlcXVpcmVNb2RlcmF0b3IiLCJraW5kIiwidGFncyIsInJlcyIsInR5cGUiLCJvcHRpb25hbCIsIm51bGxhYmxlIiwicHJvcGVydGllcyIsIm1hY2hpbmUiLCJleGFtcGxlIiwibm9kZSIsInBzcWwiLCJjcHUiLCJtb2RlbCIsImNvcmVzIiwibWVtIiwidG90YWwiLCJmb3JtYXQiLCJmcyIsInVzZWQiLCJuZXQiLCJpbnRlcmZhY2UiLCJwYXJhbURlZiIsInJlcXVpcmVkIiwiZGIiLCJyZWRpc0NsaWVudCIsInNpIiwibWVtU3RhdHMiLCJmc1N0YXRzIiwiZnNTaXplIiwibmV0SW50ZXJmYWNlIiwibmV0d29ya0ludGVyZmFjZURlZmF1bHQiLCJyZWRpc1NlcnZlckluZm8iLCJpbmZvIiwibSIsIm1hdGNoIiwiUmVnRXhwIiwicmVkaXNfdmVyc2lvbiIsImhvc3RuYW1lIiwicGxhdGZvcm0iLCJwcm9jZXNzIiwidmVyc2lvbiIsInF1ZXJ5IiwidGhlbiIsIngiLCJzZXJ2ZXJfdmVyc2lvbiIsInJlZGlzIiwiY3B1cyIsImxlbmd0aCIsInNpemUiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsWUFBWUEsUUFBUSxVQUFVO0FBQzlCLFNBQVNDLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUNwRCxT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