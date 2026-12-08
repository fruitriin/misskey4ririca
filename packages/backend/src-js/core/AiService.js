function _ts_decorate(decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for(var i = decorators.length - 1; i >= 0; i--)if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
}
function _ts_metadata(k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
}
/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ import * as fs from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { Injectable } from "@nestjs/common";
import { Mutex } from "async-mutex";
import fetch from "node-fetch";
import { bindThis } from "../decorators.js";
const _filename = fileURLToPath(import.meta.url);
const _dirname = dirname(_filename);
const REQUIRED_CPU_FLAGS_X64 = [
    'avx2',
    'fma'
];
let isSupportedCpu = undefined;
export class AiService {
    model;
    modelLoadMutex = new Mutex();
    constructor(){}
    async detectSensitive(source) {
        try {
            if (isSupportedCpu === undefined) {
                isSupportedCpu = await this.computeIsSupportedCpu();
            }
            if (!isSupportedCpu) {
                console.error('This CPU cannot use TensorFlow.');
                return null;
            }
            const tf = await import("@tensorflow/tfjs-node");
            tf.env().global.fetch = fetch;
            if (this.model == null) {
                const nsfw = await import("nsfwjs");
                await this.modelLoadMutex.runExclusive(async ()=>{
                    if (this.model == null) {
                        this.model = await nsfw.load(`file://${_dirname}/../../nsfw-model/`, {
                            size: 299
                        });
                    }
                });
            }
            const buffer = source instanceof Buffer ? source : await fs.promises.readFile(source);
            const image = await tf.node.decodeImage(buffer, 3);
            try {
                const predictions = await this.model.classify(image);
                return predictions;
            } finally{
                image.dispose();
            }
        } catch (err) {
            console.error(err);
            return null;
        }
    }
    async computeIsSupportedCpu() {
        switch(process.arch){
            case 'x64':
                {
                    const cpuFlags = await this.getCpuFlags();
                    return REQUIRED_CPU_FLAGS_X64.every((required)=>cpuFlags.includes(required));
                }
            case 'arm64':
                {
                    // As far as I know, no required CPU flags for ARM64.
                    return true;
                }
            default:
                {
                    return false;
                }
        }
    }
    async getCpuFlags() {
        const si = await import("systeminformation");
        const str = await si.cpuFlags();
        return str.split(/\s+/);
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], AiService.prototype, "detectSensitive", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", Promise)
], AiService.prototype, "getCpuFlags", null);
AiService = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [])
], AiService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9jb3JlL0FpU2VydmljZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0ICogYXMgZnMgZnJvbSAnbm9kZTpmcyc7XG5pbXBvcnQgeyBmaWxlVVJMVG9QYXRoIH0gZnJvbSAnbm9kZTp1cmwnO1xuaW1wb3J0IHsgZGlybmFtZSB9IGZyb20gJ25vZGU6cGF0aCc7XG5pbXBvcnQgeyBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgTXV0ZXggfSBmcm9tICdhc3luYy1tdXRleCc7XG5pbXBvcnQgZmV0Y2ggZnJvbSAnbm9kZS1mZXRjaCc7XG5pbXBvcnQgeyBiaW5kVGhpcyB9IGZyb20gJ0AvZGVjb3JhdG9ycy5qcyc7XG5pbXBvcnQgdHlwZSB7IE5TRldKUywgUHJlZGljdGlvblR5cGUgfSBmcm9tICduc2Z3anMnO1xuXG5jb25zdCBfZmlsZW5hbWUgPSBmaWxlVVJMVG9QYXRoKGltcG9ydC5tZXRhLnVybCk7XG5jb25zdCBfZGlybmFtZSA9IGRpcm5hbWUoX2ZpbGVuYW1lKTtcblxuY29uc3QgUkVRVUlSRURfQ1BVX0ZMQUdTX1g2NCA9IFsnYXZ4MicsICdmbWEnXTtcbmxldCBpc1N1cHBvcnRlZENwdTogdW5kZWZpbmVkIHwgYm9vbGVhbiA9IHVuZGVmaW5lZDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGNsYXNzIEFpU2VydmljZSB7XG5cdHByaXZhdGUgbW9kZWw6IE5TRldKUztcblx0cHJpdmF0ZSBtb2RlbExvYWRNdXRleDogTXV0ZXggPSBuZXcgTXV0ZXgoKTtcblxuXHRjb25zdHJ1Y3Rvcihcblx0KSB7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIGRldGVjdFNlbnNpdGl2ZShzb3VyY2U6IHN0cmluZyB8IEJ1ZmZlcik6IFByb21pc2U8UHJlZGljdGlvblR5cGVbXSB8IG51bGw+IHtcblx0XHR0cnkge1xuXHRcdFx0aWYgKGlzU3VwcG9ydGVkQ3B1ID09PSB1bmRlZmluZWQpIHtcblx0XHRcdFx0aXNTdXBwb3J0ZWRDcHUgPSBhd2FpdCB0aGlzLmNvbXB1dGVJc1N1cHBvcnRlZENwdSgpO1xuXHRcdFx0fVxuXG5cdFx0XHRpZiAoIWlzU3VwcG9ydGVkQ3B1KSB7XG5cdFx0XHRcdGNvbnNvbGUuZXJyb3IoJ1RoaXMgQ1BVIGNhbm5vdCB1c2UgVGVuc29yRmxvdy4nKTtcblx0XHRcdFx0cmV0dXJuIG51bGw7XG5cdFx0XHR9XG5cblx0XHRcdGNvbnN0IHRmID0gYXdhaXQgaW1wb3J0KCdAdGVuc29yZmxvdy90ZmpzLW5vZGUnKTtcblx0XHRcdHRmLmVudigpLmdsb2JhbC5mZXRjaCA9IGZldGNoO1xuXG5cdFx0XHRpZiAodGhpcy5tb2RlbCA9PSBudWxsKSB7XG5cdFx0XHRcdGNvbnN0IG5zZncgPSBhd2FpdCBpbXBvcnQoJ25zZndqcycpO1xuXHRcdFx0XHRhd2FpdCB0aGlzLm1vZGVsTG9hZE11dGV4LnJ1bkV4Y2x1c2l2ZShhc3luYyAoKSA9PiB7XG5cdFx0XHRcdFx0aWYgKHRoaXMubW9kZWwgPT0gbnVsbCkge1xuXHRcdFx0XHRcdFx0dGhpcy5tb2RlbCA9IGF3YWl0IG5zZncubG9hZChgZmlsZTovLyR7X2Rpcm5hbWV9Ly4uLy4uL25zZnctbW9kZWwvYCwgeyBzaXplOiAyOTkgfSk7XG5cdFx0XHRcdFx0fVxuXHRcdFx0XHR9KTtcblx0XHRcdH1cblxuXHRcdFx0Y29uc3QgYnVmZmVyID0gc291cmNlIGluc3RhbmNlb2YgQnVmZmVyID8gc291cmNlIDogYXdhaXQgZnMucHJvbWlzZXMucmVhZEZpbGUoc291cmNlKTtcblx0XHRcdGNvbnN0IGltYWdlID0gYXdhaXQgdGYubm9kZS5kZWNvZGVJbWFnZShidWZmZXIsIDMpIGFzIGFueTtcblx0XHRcdHRyeSB7XG5cdFx0XHRcdGNvbnN0IHByZWRpY3Rpb25zID0gYXdhaXQgdGhpcy5tb2RlbC5jbGFzc2lmeShpbWFnZSk7XG5cdFx0XHRcdHJldHVybiBwcmVkaWN0aW9ucztcblx0XHRcdH0gZmluYWxseSB7XG5cdFx0XHRcdGltYWdlLmRpc3Bvc2UoKTtcblx0XHRcdH1cblx0XHR9IGNhdGNoIChlcnIpIHtcblx0XHRcdGNvbnNvbGUuZXJyb3IoZXJyKTtcblx0XHRcdHJldHVybiBudWxsO1xuXHRcdH1cblx0fVxuXG5cdHByaXZhdGUgYXN5bmMgY29tcHV0ZUlzU3VwcG9ydGVkQ3B1KCk6IFByb21pc2U8Ym9vbGVhbj4ge1xuXHRcdHN3aXRjaCAocHJvY2Vzcy5hcmNoKSB7XG5cdFx0XHRjYXNlICd4NjQnOiB7XG5cdFx0XHRcdGNvbnN0IGNwdUZsYWdzID0gYXdhaXQgdGhpcy5nZXRDcHVGbGFncygpO1xuXHRcdFx0XHRyZXR1cm4gUkVRVUlSRURfQ1BVX0ZMQUdTX1g2NC5ldmVyeShyZXF1aXJlZCA9PiBjcHVGbGFncy5pbmNsdWRlcyhyZXF1aXJlZCkpO1xuXHRcdFx0fVxuXHRcdFx0Y2FzZSAnYXJtNjQnOiB7XG5cdFx0XHRcdC8vIEFzIGZhciBhcyBJIGtub3csIG5vIHJlcXVpcmVkIENQVSBmbGFncyBmb3IgQVJNNjQuXG5cdFx0XHRcdHJldHVybiB0cnVlO1xuXHRcdFx0fVxuXHRcdFx0ZGVmYXVsdDoge1xuXHRcdFx0XHRyZXR1cm4gZmFsc2U7XG5cdFx0XHR9XG5cdFx0fVxuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHByaXZhdGUgYXN5bmMgZ2V0Q3B1RmxhZ3MoKTogUHJvbWlzZTxzdHJpbmdbXT4ge1xuXHRcdGNvbnN0IHNpID0gYXdhaXQgaW1wb3J0KCdzeXN0ZW1pbmZvcm1hdGlvbicpO1xuXHRcdGNvbnN0IHN0ciA9IGF3YWl0IHNpLmNwdUZsYWdzKCk7XG5cdFx0cmV0dXJuIHN0ci5zcGxpdCgvXFxzKy8pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiZnMiLCJmaWxlVVJMVG9QYXRoIiwiZGlybmFtZSIsIkluamVjdGFibGUiLCJNdXRleCIsImZldGNoIiwiYmluZFRoaXMiLCJfZmlsZW5hbWUiLCJ1cmwiLCJfZGlybmFtZSIsIlJFUVVJUkVEX0NQVV9GTEFHU19YNjQiLCJpc1N1cHBvcnRlZENwdSIsInVuZGVmaW5lZCIsIkFpU2VydmljZSIsIm1vZGVsIiwibW9kZWxMb2FkTXV0ZXgiLCJkZXRlY3RTZW5zaXRpdmUiLCJzb3VyY2UiLCJjb21wdXRlSXNTdXBwb3J0ZWRDcHUiLCJjb25zb2xlIiwiZXJyb3IiLCJ0ZiIsImVudiIsImdsb2JhbCIsIm5zZnciLCJydW5FeGNsdXNpdmUiLCJsb2FkIiwic2l6ZSIsImJ1ZmZlciIsIkJ1ZmZlciIsInByb21pc2VzIiwicmVhZEZpbGUiLCJpbWFnZSIsIm5vZGUiLCJkZWNvZGVJbWFnZSIsInByZWRpY3Rpb25zIiwiY2xhc3NpZnkiLCJkaXNwb3NlIiwiZXJyIiwicHJvY2VzcyIsImFyY2giLCJjcHVGbGFncyIsImdldENwdUZsYWdzIiwiZXZlcnkiLCJyZXF1aXJlZCIsImluY2x1ZGVzIiwic2kiLCJzdHIiLCJzcGxpdCJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsWUFBWUEsUUFBUSxVQUFVO0FBQzlCLFNBQVNDLGFBQWEsUUFBUSxXQUFXO0FBQ3pDLFNBQVNDLE9BQU8sUUFBUSxZQUFZO0FBQ3BDLFNBQVNDLFVBQVUsUUFBUSxpQkFBaUI7QUFDNUMsU0FBU0MsS0FBSyxRQUFRLGNBQWM7QUFDcEMsT0FBT0MsV0FBVyxhQUFhO0FBQy9CLFNBQVNDLFFBQVEsUUFBUSxtQkFBa0I7QUFHM0MsTUFBTUMsWUFBWU4sY0FBYyxZQUFZTyxHQUFHO0FBQy9DLE1BQU1DLFdBQVdQLFFBQVFLO0FBRXpCLE1BQU1HLHlCQUF5QjtJQUFDO0lBQVE7Q0FBTTtBQUM5QyxJQUFJQyxpQkFBc0NDO0FBRzFDLE9BQU8sTUFBTUM7SUFDSkMsTUFBYztJQUNkQyxpQkFBd0IsSUFBSVgsUUFBUTtJQUU1QyxhQUNFLENBQ0Y7SUFFQSxNQUNhWSxnQkFBZ0JDLE1BQXVCLEVBQW9DO1FBQ3ZGLElBQUk7WUFDSCxJQUFJTixtQkFBbUJDLFdBQVc7Z0JBQ2pDRCxpQkFBaUIsTUFBTSxJQUFJLENBQUNPLHFCQUFxQjtZQUNsRDtZQUVBLElBQUksQ0FBQ1AsZ0JBQWdCO2dCQUNwQlEsUUFBUUMsS0FBSyxDQUFDO2dCQUNkLE9BQU87WUFDUjtZQUVBLE1BQU1DLEtBQUssTUFBTSxNQUFNLENBQUM7WUFDeEJBLEdBQUdDLEdBQUcsR0FBR0MsTUFBTSxDQUFDbEIsS0FBSyxHQUFHQTtZQUV4QixJQUFJLElBQUksQ0FBQ1MsS0FBSyxJQUFJLE1BQU07Z0JBQ3ZCLE1BQU1VLE9BQU8sTUFBTSxNQUFNLENBQUM7Z0JBQzFCLE1BQU0sSUFBSSxDQUFDVCxjQUFjLENBQUNVLFlBQVksQ0FBQztvQkFDdEMsSUFBSSxJQUFJLENBQUNYLEtBQUssSUFBSSxNQUFNO3dCQUN2QixJQUFJLENBQUNBLEtBQUssR0FBRyxNQUFNVSxLQUFLRSxJQUFJLENBQUMsQ0FBQyxPQUFPLEVBQUVqQixTQUFTLGtCQUFrQixDQUFDLEVBQUU7NEJBQUVrQixNQUFNO3dCQUFJO29CQUNsRjtnQkFDRDtZQUNEO1lBRUEsTUFBTUMsU0FBU1gsa0JBQWtCWSxTQUFTWixTQUFTLE1BQU1qQixHQUFHOEIsUUFBUSxDQUFDQyxRQUFRLENBQUNkO1lBQzlFLE1BQU1lLFFBQVEsTUFBTVgsR0FBR1ksSUFBSSxDQUFDQyxXQUFXLENBQUNOLFFBQVE7WUFDaEQsSUFBSTtnQkFDSCxNQUFNTyxjQUFjLE1BQU0sSUFBSSxDQUFDckIsS0FBSyxDQUFDc0IsUUFBUSxDQUFDSjtnQkFDOUMsT0FBT0c7WUFDUixTQUFVO2dCQUNUSCxNQUFNSyxPQUFPO1lBQ2Q7UUFDRCxFQUFFLE9BQU9DLEtBQUs7WUFDYm5CLFFBQVFDLEtBQUssQ0FBQ2tCO1lBQ2QsT0FBTztRQUNSO0lBQ0Q7SUFFQSxNQUFjcEIsd0JBQTBDO1FBQ3ZELE9BQVFxQixRQUFRQyxJQUFJO1lBQ25CLEtBQUs7Z0JBQU87b0JBQ1gsTUFBTUMsV0FBVyxNQUFNLElBQUksQ0FBQ0MsV0FBVztvQkFDdkMsT0FBT2hDLHVCQUF1QmlDLEtBQUssQ0FBQ0MsQ0FBQUEsV0FBWUgsU0FBU0ksUUFBUSxDQUFDRDtnQkFDbkU7WUFDQSxLQUFLO2dCQUFTO29CQUNiLHFEQUFxRDtvQkFDckQsT0FBTztnQkFDUjtZQUNBO2dCQUFTO29CQUNSLE9BQU87Z0JBQ1I7UUFDRDtJQUNEO0lBRUEsTUFDY0YsY0FBaUM7UUFDOUMsTUFBTUksS0FBSyxNQUFNLE1BQU0sQ0FBQztRQUN4QixNQUFNQyxNQUFNLE1BQU1ELEdBQUdMLFFBQVE7UUFDN0IsT0FBT00sSUFBSUMsS0FBSyxDQUFDO0lBQ2xCO0FBQ0QifQ==