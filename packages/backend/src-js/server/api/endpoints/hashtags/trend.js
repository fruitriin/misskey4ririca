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
 */ import { Injectable } from "@nestjs/common";
import { Endpoint } from "../../endpoint-base.js";
import { FeaturedService } from "../../../../core/FeaturedService.js";
import { HashtagService } from "../../../../core/HashtagService.js";
export const meta = {
    tags: [
        'hashtags'
    ],
    requireCredential: false,
    allowGet: true,
    cacheSec: 60 * 1,
    res: {
        type: 'array',
        optional: false,
        nullable: false,
        items: {
            type: 'object',
            optional: false,
            nullable: false,
            properties: {
                tag: {
                    type: 'string',
                    optional: false,
                    nullable: false
                },
                chart: {
                    type: 'array',
                    optional: false,
                    nullable: false,
                    items: {
                        type: 'number',
                        optional: false,
                        nullable: false
                    }
                },
                usersCount: {
                    type: 'number',
                    optional: false,
                    nullable: false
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
    featuredService;
    hashtagService;
    constructor(featuredService, hashtagService){
        super(meta, paramDef, async ()=>{
            const ranking = await this.featuredService.getHashtagsRanking(10);
            const charts = ranking.length === 0 ? {} : await this.hashtagService.getCharts(ranking, 20);
            const stats = ranking.map((tag, i)=>({
                    tag,
                    chart: charts[tag],
                    usersCount: Math.max(...charts[tag])
                }));
            return stats;
        }), this.featuredService = featuredService, this.hashtagService = hashtagService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof FeaturedService === "undefined" ? Object : FeaturedService,
        typeof HashtagService === "undefined" ? Object : HashtagService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9oYXNodGFncy90cmVuZC50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgeyBGZWF0dXJlZFNlcnZpY2UgfSBmcm9tICdAL2NvcmUvRmVhdHVyZWRTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEhhc2h0YWdTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0hhc2h0YWdTZXJ2aWNlLmpzJztcblxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdHRhZ3M6IFsnaGFzaHRhZ3MnXSxcblxuXHRyZXF1aXJlQ3JlZGVudGlhbDogZmFsc2UsXG5cdGFsbG93R2V0OiB0cnVlLFxuXHRjYWNoZVNlYzogNjAgKiAxLFxuXG5cdHJlczoge1xuXHRcdHR5cGU6ICdhcnJheScsXG5cdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0aXRlbXM6IHtcblx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRwcm9wZXJ0aWVzOiB7XG5cdFx0XHRcdHRhZzoge1xuXHRcdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0XHR9LFxuXHRcdFx0XHRjaGFydDoge1xuXHRcdFx0XHRcdHR5cGU6ICdhcnJheScsXG5cdFx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdFx0aXRlbXM6IHtcblx0XHRcdFx0XHRcdHR5cGU6ICdudW1iZXInLFxuXHRcdFx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdFx0fSxcblx0XHRcdFx0fSxcblx0XHRcdFx0dXNlcnNDb3VudDoge1xuXHRcdFx0XHRcdHR5cGU6ICdudW1iZXInLFxuXHRcdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0XHR9LFxuXHRcdFx0fSxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge30sXG5cdHJlcXVpcmVkOiBbXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRwcml2YXRlIGZlYXR1cmVkU2VydmljZTogRmVhdHVyZWRTZXJ2aWNlLFxuXHRcdHByaXZhdGUgaGFzaHRhZ1NlcnZpY2U6IEhhc2h0YWdTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKCkgPT4ge1xuXHRcdFx0Y29uc3QgcmFua2luZyA9IGF3YWl0IHRoaXMuZmVhdHVyZWRTZXJ2aWNlLmdldEhhc2h0YWdzUmFua2luZygxMCk7XG5cblx0XHRcdGNvbnN0IGNoYXJ0cyA9IHJhbmtpbmcubGVuZ3RoID09PSAwID8ge30gOiBhd2FpdCB0aGlzLmhhc2h0YWdTZXJ2aWNlLmdldENoYXJ0cyhyYW5raW5nLCAyMCk7XG5cblx0XHRcdGNvbnN0IHN0YXRzID0gcmFua2luZy5tYXAoKHRhZywgaSkgPT4gKHtcblx0XHRcdFx0dGFnLFxuXHRcdFx0XHRjaGFydDogY2hhcnRzW3RhZ10sXG5cdFx0XHRcdHVzZXJzQ291bnQ6IE1hdGgubWF4KC4uLmNoYXJ0c1t0YWddKSxcblx0XHRcdH0pKTtcblxuXHRcdFx0cmV0dXJuIHN0YXRzO1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0YWJsZSIsIkVuZHBvaW50IiwiRmVhdHVyZWRTZXJ2aWNlIiwiSGFzaHRhZ1NlcnZpY2UiLCJtZXRhIiwidGFncyIsInJlcXVpcmVDcmVkZW50aWFsIiwiYWxsb3dHZXQiLCJjYWNoZVNlYyIsInJlcyIsInR5cGUiLCJvcHRpb25hbCIsIm51bGxhYmxlIiwiaXRlbXMiLCJwcm9wZXJ0aWVzIiwidGFnIiwiY2hhcnQiLCJ1c2Vyc0NvdW50IiwicGFyYW1EZWYiLCJyZXF1aXJlZCIsImZlYXR1cmVkU2VydmljZSIsImhhc2h0YWdTZXJ2aWNlIiwicmFua2luZyIsImdldEhhc2h0YWdzUmFua2luZyIsImNoYXJ0cyIsImxlbmd0aCIsImdldENoYXJ0cyIsInN0YXRzIiwibWFwIiwiaSIsIk1hdGgiLCJtYXgiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQWlCQSxVQUFVLFFBQVEsaUJBQWlCO0FBQ3BELFNBQVNDLFFBQVEsUUFBUSx5QkFBZ0M7QUFFekQsU0FBU0MsZUFBZSxRQUFRLHNDQUE0QjtBQUM1RCxTQUFTQyxjQUFjLFFBQVEscUNBQTJCO0FBRTFELE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsTUFBTTtRQUFDO0tBQVc7SUFFbEJDLG1CQUFtQjtJQUNuQkMsVUFBVTtJQUNWQyxVQUFVLEtBQUs7SUFFZkMsS0FBSztRQUNKQyxNQUFNO1FBQ05DLFVBQVU7UUFBT0MsVUFBVTtRQUMzQkMsT0FBTztZQUNOSCxNQUFNO1lBQ05DLFVBQVU7WUFBT0MsVUFBVTtZQUMzQkUsWUFBWTtnQkFDWEMsS0FBSztvQkFDSkwsTUFBTTtvQkFDTkMsVUFBVTtvQkFBT0MsVUFBVTtnQkFDNUI7Z0JBQ0FJLE9BQU87b0JBQ05OLE1BQU07b0JBQ05DLFVBQVU7b0JBQU9DLFVBQVU7b0JBQzNCQyxPQUFPO3dCQUNOSCxNQUFNO3dCQUNOQyxVQUFVO3dCQUFPQyxVQUFVO29CQUM1QjtnQkFDRDtnQkFDQUssWUFBWTtvQkFDWFAsTUFBTTtvQkFDTkMsVUFBVTtvQkFBT0MsVUFBVTtnQkFDNUI7WUFDRDtRQUNEO0lBQ0Q7QUFDRCxFQUFXO0FBRVgsT0FBTyxNQUFNTSxXQUFXO0lBQ3ZCUixNQUFNO0lBQ05JLFlBQVksQ0FBQztJQUNiSyxVQUFVLEVBQUU7QUFDYixFQUFXO0FBR1gsZUFBZSxxQkFBY2xCOzs7SUFDNUIsWUFDQyxBQUFRbUIsZUFBZ0MsRUFDeEMsQUFBUUMsY0FBOEIsQ0FDckM7UUFDRCxLQUFLLENBQUNqQixNQUFNYyxVQUFVO1lBQ3JCLE1BQU1JLFVBQVUsTUFBTSxJQUFJLENBQUNGLGVBQWUsQ0FBQ0csa0JBQWtCLENBQUM7WUFFOUQsTUFBTUMsU0FBU0YsUUFBUUcsTUFBTSxLQUFLLElBQUksQ0FBQyxJQUFJLE1BQU0sSUFBSSxDQUFDSixjQUFjLENBQUNLLFNBQVMsQ0FBQ0osU0FBUztZQUV4RixNQUFNSyxRQUFRTCxRQUFRTSxHQUFHLENBQUMsQ0FBQ2IsS0FBS2MsSUFBTyxDQUFBO29CQUN0Q2Q7b0JBQ0FDLE9BQU9RLE1BQU0sQ0FBQ1QsSUFBSTtvQkFDbEJFLFlBQVlhLEtBQUtDLEdBQUcsSUFBSVAsTUFBTSxDQUFDVCxJQUFJO2dCQUNwQyxDQUFBO1lBRUEsT0FBT1k7UUFDUixTQWZRUCxrQkFBQUEsc0JBQ0FDLGlCQUFBQTtJQWVUO0FBQ0QifQ==