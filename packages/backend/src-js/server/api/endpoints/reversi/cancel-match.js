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
import { ReversiService } from "../../../../core/ReversiService.js";
export const meta = {
    requireCredential: true,
    kind: 'write:account',
    errors: {}
};
export const paramDef = {
    type: 'object',
    properties: {
        userId: {
            type: 'string',
            format: 'misskey:id',
            nullable: true
        }
    },
    required: []
};
export default class _class extends Endpoint {
    reversiService;
    constructor(reversiService){
        super(meta, paramDef, async (ps, me)=>{
            if (ps.userId) {
                await this.reversiService.matchSpecificUserCancel(me, ps.userId);
                return;
            } else {
                await this.reversiService.matchAnyUserCancel(me);
            }
        }), this.reversiService = reversiService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof ReversiService === "undefined" ? Object : ReversiService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9yZXZlcnNpL2NhbmNlbC1tYXRjaC50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHsgUmV2ZXJzaVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvUmV2ZXJzaVNlcnZpY2UuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0cmVxdWlyZUNyZWRlbnRpYWw6IHRydWUsXG5cblx0a2luZDogJ3dyaXRlOmFjY291bnQnLFxuXG5cdGVycm9yczoge1xuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdHVzZXJJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcsIG51bGxhYmxlOiB0cnVlIH0sXG5cdH0sXG5cdHJlcXVpcmVkOiBbXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRwcml2YXRlIHJldmVyc2lTZXJ2aWNlOiBSZXZlcnNpU2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdGlmIChwcy51c2VySWQpIHtcblx0XHRcdFx0YXdhaXQgdGhpcy5yZXZlcnNpU2VydmljZS5tYXRjaFNwZWNpZmljVXNlckNhbmNlbChtZSwgcHMudXNlcklkKTtcblx0XHRcdFx0cmV0dXJuO1xuXHRcdFx0fSBlbHNlIHtcblx0XHRcdFx0YXdhaXQgdGhpcy5yZXZlcnNpU2VydmljZS5tYXRjaEFueVVzZXJDYW5jZWwobWUpO1xuXHRcdFx0fVxuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0YWJsZSIsIkVuZHBvaW50IiwiUmV2ZXJzaVNlcnZpY2UiLCJtZXRhIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJraW5kIiwiZXJyb3JzIiwicGFyYW1EZWYiLCJ0eXBlIiwicHJvcGVydGllcyIsInVzZXJJZCIsImZvcm1hdCIsIm51bGxhYmxlIiwicmVxdWlyZWQiLCJyZXZlcnNpU2VydmljZSIsInBzIiwibWUiLCJtYXRjaFNwZWNpZmljVXNlckNhbmNlbCIsIm1hdGNoQW55VXNlckNhbmNlbCJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsVUFBVSxRQUFRLGlCQUFpQjtBQUM1QyxTQUFTQyxRQUFRLFFBQVEseUJBQWdDO0FBQ3pELFNBQVNDLGNBQWMsUUFBUSxxQ0FBMkI7QUFFMUQsT0FBTyxNQUFNQyxPQUFPO0lBQ25CQyxtQkFBbUI7SUFFbkJDLE1BQU07SUFFTkMsUUFBUSxDQUNSO0FBQ0QsRUFBVztBQUVYLE9BQU8sTUFBTUMsV0FBVztJQUN2QkMsTUFBTTtJQUNOQyxZQUFZO1FBQ1hDLFFBQVE7WUFBRUYsTUFBTTtZQUFVRyxRQUFRO1lBQWNDLFVBQVU7UUFBSztJQUNoRTtJQUNBQyxVQUFVLEVBQUU7QUFDYixFQUFXO0FBR1gsZUFBZSxxQkFBY1o7O0lBQzVCLFlBQ0MsQUFBUWEsY0FBOEIsQ0FDckM7UUFDRCxLQUFLLENBQUNYLE1BQU1JLFVBQVUsT0FBT1EsSUFBSUM7WUFDaEMsSUFBSUQsR0FBR0wsTUFBTSxFQUFFO2dCQUNkLE1BQU0sSUFBSSxDQUFDSSxjQUFjLENBQUNHLHVCQUF1QixDQUFDRCxJQUFJRCxHQUFHTCxNQUFNO2dCQUMvRDtZQUNELE9BQU87Z0JBQ04sTUFBTSxJQUFJLENBQUNJLGNBQWMsQ0FBQ0ksa0JBQWtCLENBQUNGO1lBQzlDO1FBQ0QsU0FUUUYsaUJBQUFBO0lBVVQ7QUFDRCJ9