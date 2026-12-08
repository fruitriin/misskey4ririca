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
import { Endpoint } from "../endpoint-base.js";
import { MiMeta } from "../../../models/_.js";
import { DI } from "../../../di-symbols.js";
export const meta = {
    requireCredential: false,
    allowGet: true,
    cacheSec: 60 * 1,
    tags: [
        'meta'
    ],
    res: {
        type: 'object',
        optional: false,
        nullable: false,
        properties: {
            machine: {
                type: 'string',
                nullable: false
            },
            cpu: {
                type: 'object',
                nullable: false,
                properties: {
                    model: {
                        type: 'string',
                        nullable: false
                    },
                    cores: {
                        type: 'number',
                        nullable: false
                    }
                }
            },
            mem: {
                type: 'object',
                properties: {
                    total: {
                        type: 'number',
                        nullable: false
                    }
                }
            },
            fs: {
                type: 'object',
                nullable: false,
                properties: {
                    total: {
                        type: 'number',
                        nullable: false
                    },
                    used: {
                        type: 'number',
                        nullable: false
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
    serverSettings;
    constructor(serverSettings){
        super(meta, paramDef, async ()=>{
            if (!this.serverSettings.enableServerMachineStats) return {
                machine: '?',
                cpu: {
                    model: '?',
                    cores: 0
                },
                mem: {
                    total: 0
                },
                fs: {
                    total: 0,
                    used: 0
                }
            };
            const si = await import("systeminformation");
            const memStats = await si.mem();
            const fsStats = await si.fsSize();
            return {
                machine: os.hostname(),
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
                }
            };
        }), this.serverSettings = serverSettings;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.meta)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiMeta === "undefined" ? Object : MiMeta
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9zZXJ2ZXItaW5mby50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0ICogYXMgb3MgZnJvbSAnbm9kZTpvcyc7XG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBFbmRwb2ludCB9IGZyb20gJ0Avc2VydmVyL2FwaS9lbmRwb2ludC1iYXNlLmpzJztcbmltcG9ydCB7IE1pTWV0YSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0cmVxdWlyZUNyZWRlbnRpYWw6IGZhbHNlLFxuXHRhbGxvd0dldDogdHJ1ZSxcblx0Y2FjaGVTZWM6IDYwICogMSxcblxuXHR0YWdzOiBbJ21ldGEnXSxcblx0cmVzOiB7XG5cdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0cHJvcGVydGllczoge1xuXHRcdFx0bWFjaGluZToge1xuXHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0bnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0fSxcblx0XHRcdGNwdToge1xuXHRcdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdFx0bnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0XHRwcm9wZXJ0aWVzOiB7XG5cdFx0XHRcdFx0bW9kZWw6IHtcblx0XHRcdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRcdFx0bnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0XHRcdH0sXG5cdFx0XHRcdFx0Y29yZXM6IHtcblx0XHRcdFx0XHRcdHR5cGU6ICdudW1iZXInLFxuXHRcdFx0XHRcdFx0bnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0XHRcdH0sXG5cdFx0XHRcdH0sXG5cdFx0XHR9LFxuXHRcdFx0bWVtOiB7XG5cdFx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0XHRwcm9wZXJ0aWVzOiB7XG5cdFx0XHRcdFx0dG90YWw6IHtcblx0XHRcdFx0XHRcdHR5cGU6ICdudW1iZXInLFxuXHRcdFx0XHRcdFx0bnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0XHRcdH0sXG5cdFx0XHRcdH0sXG5cdFx0XHR9LFxuXHRcdFx0ZnM6IHtcblx0XHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRcdG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdFx0cHJvcGVydGllczoge1xuXHRcdFx0XHRcdHRvdGFsOiB7XG5cdFx0XHRcdFx0XHR0eXBlOiAnbnVtYmVyJyxcblx0XHRcdFx0XHRcdG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdFx0XHR9LFxuXHRcdFx0XHRcdHVzZWQ6IHtcblx0XHRcdFx0XHRcdHR5cGU6ICdudW1iZXInLFxuXHRcdFx0XHRcdFx0bnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0XHRcdH0sXG5cdFx0XHRcdH0sXG5cdFx0XHR9LFxuXHRcdH0sXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7fSxcblx0cmVxdWlyZWQ6IFtdLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkubWV0YSlcblx0XHRwcml2YXRlIHNlcnZlclNldHRpbmdzOiBNaU1ldGEsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAoKSA9PiB7XG5cdFx0XHRpZiAoIXRoaXMuc2VydmVyU2V0dGluZ3MuZW5hYmxlU2VydmVyTWFjaGluZVN0YXRzKSByZXR1cm4ge1xuXHRcdFx0XHRtYWNoaW5lOiAnPycsXG5cdFx0XHRcdGNwdToge1xuXHRcdFx0XHRcdG1vZGVsOiAnPycsXG5cdFx0XHRcdFx0Y29yZXM6IDAsXG5cdFx0XHRcdH0sXG5cdFx0XHRcdG1lbToge1xuXHRcdFx0XHRcdHRvdGFsOiAwLFxuXHRcdFx0XHR9LFxuXHRcdFx0XHRmczoge1xuXHRcdFx0XHRcdHRvdGFsOiAwLFxuXHRcdFx0XHRcdHVzZWQ6IDAsXG5cdFx0XHRcdH0sXG5cdFx0XHR9O1xuXG5cdFx0XHRjb25zdCBzaSA9IGF3YWl0IGltcG9ydCgnc3lzdGVtaW5mb3JtYXRpb24nKTtcblxuXHRcdFx0Y29uc3QgbWVtU3RhdHMgPSBhd2FpdCBzaS5tZW0oKTtcblx0XHRcdGNvbnN0IGZzU3RhdHMgPSBhd2FpdCBzaS5mc1NpemUoKTtcblxuXHRcdFx0cmV0dXJuIHtcblx0XHRcdFx0bWFjaGluZTogb3MuaG9zdG5hbWUoKSxcblx0XHRcdFx0Y3B1OiB7XG5cdFx0XHRcdFx0bW9kZWw6IG9zLmNwdXMoKVswXS5tb2RlbCxcblx0XHRcdFx0XHRjb3Jlczogb3MuY3B1cygpLmxlbmd0aCxcblx0XHRcdFx0fSxcblx0XHRcdFx0bWVtOiB7XG5cdFx0XHRcdFx0dG90YWw6IG1lbVN0YXRzLnRvdGFsLFxuXHRcdFx0XHR9LFxuXHRcdFx0XHRmczoge1xuXHRcdFx0XHRcdHRvdGFsOiBmc1N0YXRzWzBdLnNpemUsXG5cdFx0XHRcdFx0dXNlZDogZnNTdGF0c1swXS51c2VkLFxuXHRcdFx0XHR9LFxuXHRcdFx0fTtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIm9zIiwiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIkVuZHBvaW50IiwiTWlNZXRhIiwiREkiLCJtZXRhIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJhbGxvd0dldCIsImNhY2hlU2VjIiwidGFncyIsInJlcyIsInR5cGUiLCJvcHRpb25hbCIsIm51bGxhYmxlIiwicHJvcGVydGllcyIsIm1hY2hpbmUiLCJjcHUiLCJtb2RlbCIsImNvcmVzIiwibWVtIiwidG90YWwiLCJmcyIsInVzZWQiLCJwYXJhbURlZiIsInJlcXVpcmVkIiwic2VydmVyU2V0dGluZ3MiLCJlbmFibGVTZXJ2ZXJNYWNoaW5lU3RhdHMiLCJzaSIsIm1lbVN0YXRzIiwiZnNTdGF0cyIsImZzU2l6ZSIsImhvc3RuYW1lIiwiY3B1cyIsImxlbmd0aCIsInNpemUiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsWUFBWUEsUUFBUSxVQUFVO0FBQzlCLFNBQVNDLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUNwRCxTQUFTQyxRQUFRLFFBQVEsc0JBQWdDO0FBQ3pELFNBQVNDLE1BQU0sUUFBUSx1QkFBZ0I7QUFDdkMsU0FBU0MsRUFBRSxRQUFRLHlCQUFrQjtBQUVyQyxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLG1CQUFtQjtJQUNuQkMsVUFBVTtJQUNWQyxVQUFVLEtBQUs7SUFFZkMsTUFBTTtRQUFDO0tBQU87SUFDZEMsS0FBSztRQUNKQyxNQUFNO1FBQ05DLFVBQVU7UUFBT0MsVUFBVTtRQUMzQkMsWUFBWTtZQUNYQyxTQUFTO2dCQUNSSixNQUFNO2dCQUNORSxVQUFVO1lBQ1g7WUFDQUcsS0FBSztnQkFDSkwsTUFBTTtnQkFDTkUsVUFBVTtnQkFDVkMsWUFBWTtvQkFDWEcsT0FBTzt3QkFDTk4sTUFBTTt3QkFDTkUsVUFBVTtvQkFDWDtvQkFDQUssT0FBTzt3QkFDTlAsTUFBTTt3QkFDTkUsVUFBVTtvQkFDWDtnQkFDRDtZQUNEO1lBQ0FNLEtBQUs7Z0JBQ0pSLE1BQU07Z0JBQ05HLFlBQVk7b0JBQ1hNLE9BQU87d0JBQ05ULE1BQU07d0JBQ05FLFVBQVU7b0JBQ1g7Z0JBQ0Q7WUFDRDtZQUNBUSxJQUFJO2dCQUNIVixNQUFNO2dCQUNORSxVQUFVO2dCQUNWQyxZQUFZO29CQUNYTSxPQUFPO3dCQUNOVCxNQUFNO3dCQUNORSxVQUFVO29CQUNYO29CQUNBUyxNQUFNO3dCQUNMWCxNQUFNO3dCQUNORSxVQUFVO29CQUNYO2dCQUNEO1lBQ0Q7UUFDRDtJQUNEO0FBQ0QsRUFBVztBQUVYLE9BQU8sTUFBTVUsV0FBVztJQUN2QlosTUFBTTtJQUNORyxZQUFZLENBQUM7SUFDYlUsVUFBVSxFQUFFO0FBQ2IsRUFBVztBQUdYLGVBQWUscUJBQWN0Qjs7SUFDNUIsWUFDQyxBQUNRdUIsY0FBc0IsQ0FDN0I7UUFDRCxLQUFLLENBQUNwQixNQUFNa0IsVUFBVTtZQUNyQixJQUFJLENBQUMsSUFBSSxDQUFDRSxjQUFjLENBQUNDLHdCQUF3QixFQUFFLE9BQU87Z0JBQ3pEWCxTQUFTO2dCQUNUQyxLQUFLO29CQUNKQyxPQUFPO29CQUNQQyxPQUFPO2dCQUNSO2dCQUNBQyxLQUFLO29CQUNKQyxPQUFPO2dCQUNSO2dCQUNBQyxJQUFJO29CQUNIRCxPQUFPO29CQUNQRSxNQUFNO2dCQUNQO1lBQ0Q7WUFFQSxNQUFNSyxLQUFLLE1BQU0sTUFBTSxDQUFDO1lBRXhCLE1BQU1DLFdBQVcsTUFBTUQsR0FBR1IsR0FBRztZQUM3QixNQUFNVSxVQUFVLE1BQU1GLEdBQUdHLE1BQU07WUFFL0IsT0FBTztnQkFDTmYsU0FBU2hCLEdBQUdnQyxRQUFRO2dCQUNwQmYsS0FBSztvQkFDSkMsT0FBT2xCLEdBQUdpQyxJQUFJLEVBQUUsQ0FBQyxFQUFFLENBQUNmLEtBQUs7b0JBQ3pCQyxPQUFPbkIsR0FBR2lDLElBQUksR0FBR0MsTUFBTTtnQkFDeEI7Z0JBQ0FkLEtBQUs7b0JBQ0pDLE9BQU9RLFNBQVNSLEtBQUs7Z0JBQ3RCO2dCQUNBQyxJQUFJO29CQUNIRCxPQUFPUyxPQUFPLENBQUMsRUFBRSxDQUFDSyxJQUFJO29CQUN0QlosTUFBTU8sT0FBTyxDQUFDLEVBQUUsQ0FBQ1AsSUFBSTtnQkFDdEI7WUFDRDtRQUNELFNBckNRRyxpQkFBQUE7SUFzQ1Q7QUFDRDs7OzJCQXhDYXBCIn0=