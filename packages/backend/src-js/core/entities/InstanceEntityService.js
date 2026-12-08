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
import { bindThis } from "../../decorators.js";
import { UtilityService } from "../UtilityService.js";
import { RoleService } from "../RoleService.js";
import { DI } from "../../di-symbols.js";
import { MiMeta } from "../../models/_.js";
export class InstanceEntityService {
    meta;
    roleService;
    utilityService;
    constructor(meta, roleService, utilityService){
        this.meta = meta;
        this.roleService = roleService;
        this.utilityService = utilityService;
    }
    async pack(instance, me) {
        const iAmModerator = me ? await this.roleService.isModerator(me) : false;
        const softwareSuspended = this.utilityService.isDeliverSuspendedSoftware(instance);
        return {
            id: instance.id,
            firstRetrievedAt: instance.firstRetrievedAt.toISOString(),
            host: instance.host,
            usersCount: instance.usersCount,
            notesCount: instance.notesCount,
            followingCount: instance.followingCount,
            followersCount: instance.followersCount,
            isNotResponding: instance.isNotResponding,
            isSuspended: instance.suspensionState !== 'none' || Boolean(softwareSuspended),
            suspensionState: instance.suspensionState === 'none' && softwareSuspended ? 'softwareSuspended' : instance.suspensionState,
            isBlocked: this.utilityService.isBlockedHost(this.meta.blockedHosts, instance.host),
            softwareName: instance.softwareName,
            softwareVersion: instance.softwareVersion,
            openRegistrations: instance.openRegistrations,
            name: instance.name,
            description: instance.description,
            maintainerName: instance.maintainerName,
            maintainerEmail: instance.maintainerEmail,
            isSilenced: this.utilityService.isSilencedHost(this.meta.silencedHosts, instance.host),
            isMediaSilenced: this.utilityService.isMediaSilencedHost(this.meta.mediaSilencedHosts, instance.host),
            iconUrl: instance.iconUrl,
            faviconUrl: instance.faviconUrl,
            themeColor: instance.themeColor,
            infoUpdatedAt: instance.infoUpdatedAt ? instance.infoUpdatedAt.toISOString() : null,
            latestRequestReceivedAt: instance.latestRequestReceivedAt ? instance.latestRequestReceivedAt.toISOString() : null,
            moderationNote: iAmModerator ? instance.moderationNote : null
        };
    }
    packMany(instances, me) {
        return Promise.all(instances.map((x)=>this.pack(x, me)));
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiInstance === "undefined" ? Object : MiInstance,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], InstanceEntityService.prototype, "pack", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Array,
        Object
    ]),
    _ts_metadata("design:returntype", void 0)
], InstanceEntityService.prototype, "packMany", null);
InstanceEntityService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.meta)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiMeta === "undefined" ? Object : MiMeta,
        typeof RoleService === "undefined" ? Object : RoleService,
        typeof UtilityService === "undefined" ? Object : UtilityService
    ])
], InstanceEntityService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9jb3JlL2VudGl0aWVzL0luc3RhbmNlRW50aXR5U2VydmljZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHR5cGUgeyBQYWNrZWQgfSBmcm9tICdAL21pc2MvanNvbi1zY2hlbWEuanMnO1xuaW1wb3J0IHR5cGUgeyBNaUluc3RhbmNlIH0gZnJvbSAnQC9tb2RlbHMvSW5zdGFuY2UuanMnO1xuaW1wb3J0IHsgYmluZFRoaXMgfSBmcm9tICdAL2RlY29yYXRvcnMuanMnO1xuaW1wb3J0IHsgVXRpbGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvVXRpbGl0eVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgUm9sZVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvUm9sZVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgTWlVc2VyIH0gZnJvbSAnQC9tb2RlbHMvVXNlci5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgeyBNaU1ldGEgfSBmcm9tICdAL21vZGVscy9fLmpzJztcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGNsYXNzIEluc3RhbmNlRW50aXR5U2VydmljZSB7XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkubWV0YSlcblx0XHRwcml2YXRlIG1ldGE6IE1pTWV0YSxcblxuXHRcdHByaXZhdGUgcm9sZVNlcnZpY2U6IFJvbGVTZXJ2aWNlLFxuXG5cdFx0cHJpdmF0ZSB1dGlsaXR5U2VydmljZTogVXRpbGl0eVNlcnZpY2UsXG5cdCkge1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBwYWNrKFxuXHRcdGluc3RhbmNlOiBNaUluc3RhbmNlLFxuXHRcdG1lPzogeyBpZDogTWlVc2VyWydpZCddOyB9IHwgbnVsbCB8IHVuZGVmaW5lZCxcblx0KTogUHJvbWlzZTxQYWNrZWQ8J0ZlZGVyYXRpb25JbnN0YW5jZSc+PiB7XG5cdFx0Y29uc3QgaUFtTW9kZXJhdG9yID0gbWUgPyBhd2FpdCB0aGlzLnJvbGVTZXJ2aWNlLmlzTW9kZXJhdG9yKG1lIGFzIE1pVXNlcikgOiBmYWxzZTtcblx0XHRjb25zdCBzb2Z0d2FyZVN1c3BlbmRlZCA9IHRoaXMudXRpbGl0eVNlcnZpY2UuaXNEZWxpdmVyU3VzcGVuZGVkU29mdHdhcmUoaW5zdGFuY2UpO1xuXG5cdFx0cmV0dXJuIHtcblx0XHRcdGlkOiBpbnN0YW5jZS5pZCxcblx0XHRcdGZpcnN0UmV0cmlldmVkQXQ6IGluc3RhbmNlLmZpcnN0UmV0cmlldmVkQXQudG9JU09TdHJpbmcoKSxcblx0XHRcdGhvc3Q6IGluc3RhbmNlLmhvc3QsXG5cdFx0XHR1c2Vyc0NvdW50OiBpbnN0YW5jZS51c2Vyc0NvdW50LFxuXHRcdFx0bm90ZXNDb3VudDogaW5zdGFuY2Uubm90ZXNDb3VudCxcblx0XHRcdGZvbGxvd2luZ0NvdW50OiBpbnN0YW5jZS5mb2xsb3dpbmdDb3VudCxcblx0XHRcdGZvbGxvd2Vyc0NvdW50OiBpbnN0YW5jZS5mb2xsb3dlcnNDb3VudCxcblx0XHRcdGlzTm90UmVzcG9uZGluZzogaW5zdGFuY2UuaXNOb3RSZXNwb25kaW5nLFxuXHRcdFx0aXNTdXNwZW5kZWQ6IGluc3RhbmNlLnN1c3BlbnNpb25TdGF0ZSAhPT0gJ25vbmUnIHx8IEJvb2xlYW4oc29mdHdhcmVTdXNwZW5kZWQpLFxuXHRcdFx0c3VzcGVuc2lvblN0YXRlOiBpbnN0YW5jZS5zdXNwZW5zaW9uU3RhdGUgPT09ICdub25lJyAmJiBzb2Z0d2FyZVN1c3BlbmRlZCA/ICdzb2Z0d2FyZVN1c3BlbmRlZCcgOiBpbnN0YW5jZS5zdXNwZW5zaW9uU3RhdGUsXG5cdFx0XHRpc0Jsb2NrZWQ6IHRoaXMudXRpbGl0eVNlcnZpY2UuaXNCbG9ja2VkSG9zdCh0aGlzLm1ldGEuYmxvY2tlZEhvc3RzLCBpbnN0YW5jZS5ob3N0KSxcblx0XHRcdHNvZnR3YXJlTmFtZTogaW5zdGFuY2Uuc29mdHdhcmVOYW1lLFxuXHRcdFx0c29mdHdhcmVWZXJzaW9uOiBpbnN0YW5jZS5zb2Z0d2FyZVZlcnNpb24sXG5cdFx0XHRvcGVuUmVnaXN0cmF0aW9uczogaW5zdGFuY2Uub3BlblJlZ2lzdHJhdGlvbnMsXG5cdFx0XHRuYW1lOiBpbnN0YW5jZS5uYW1lLFxuXHRcdFx0ZGVzY3JpcHRpb246IGluc3RhbmNlLmRlc2NyaXB0aW9uLFxuXHRcdFx0bWFpbnRhaW5lck5hbWU6IGluc3RhbmNlLm1haW50YWluZXJOYW1lLFxuXHRcdFx0bWFpbnRhaW5lckVtYWlsOiBpbnN0YW5jZS5tYWludGFpbmVyRW1haWwsXG5cdFx0XHRpc1NpbGVuY2VkOiB0aGlzLnV0aWxpdHlTZXJ2aWNlLmlzU2lsZW5jZWRIb3N0KHRoaXMubWV0YS5zaWxlbmNlZEhvc3RzLCBpbnN0YW5jZS5ob3N0KSxcblx0XHRcdGlzTWVkaWFTaWxlbmNlZDogdGhpcy51dGlsaXR5U2VydmljZS5pc01lZGlhU2lsZW5jZWRIb3N0KHRoaXMubWV0YS5tZWRpYVNpbGVuY2VkSG9zdHMsIGluc3RhbmNlLmhvc3QpLFxuXHRcdFx0aWNvblVybDogaW5zdGFuY2UuaWNvblVybCxcblx0XHRcdGZhdmljb25Vcmw6IGluc3RhbmNlLmZhdmljb25VcmwsXG5cdFx0XHR0aGVtZUNvbG9yOiBpbnN0YW5jZS50aGVtZUNvbG9yLFxuXHRcdFx0aW5mb1VwZGF0ZWRBdDogaW5zdGFuY2UuaW5mb1VwZGF0ZWRBdCA/IGluc3RhbmNlLmluZm9VcGRhdGVkQXQudG9JU09TdHJpbmcoKSA6IG51bGwsXG5cdFx0XHRsYXRlc3RSZXF1ZXN0UmVjZWl2ZWRBdDogaW5zdGFuY2UubGF0ZXN0UmVxdWVzdFJlY2VpdmVkQXQgPyBpbnN0YW5jZS5sYXRlc3RSZXF1ZXN0UmVjZWl2ZWRBdC50b0lTT1N0cmluZygpIDogbnVsbCxcblx0XHRcdG1vZGVyYXRpb25Ob3RlOiBpQW1Nb2RlcmF0b3IgPyBpbnN0YW5jZS5tb2RlcmF0aW9uTm90ZSA6IG51bGwsXG5cdFx0fTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgcGFja01hbnkoXG5cdFx0aW5zdGFuY2VzOiBNaUluc3RhbmNlW10sXG5cdFx0bWU/OiB7IGlkOiBNaVVzZXJbJ2lkJ107IH0gfCBudWxsIHwgdW5kZWZpbmVkLFxuXHQpIHtcblx0XHRyZXR1cm4gUHJvbWlzZS5hbGwoaW5zdGFuY2VzLm1hcCh4ID0+IHRoaXMucGFjayh4LCBtZSkpKTtcblx0fVxufVxuXG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsImJpbmRUaGlzIiwiVXRpbGl0eVNlcnZpY2UiLCJSb2xlU2VydmljZSIsIkRJIiwiTWlNZXRhIiwiSW5zdGFuY2VFbnRpdHlTZXJ2aWNlIiwibWV0YSIsInJvbGVTZXJ2aWNlIiwidXRpbGl0eVNlcnZpY2UiLCJwYWNrIiwiaW5zdGFuY2UiLCJtZSIsImlBbU1vZGVyYXRvciIsImlzTW9kZXJhdG9yIiwic29mdHdhcmVTdXNwZW5kZWQiLCJpc0RlbGl2ZXJTdXNwZW5kZWRTb2Z0d2FyZSIsImlkIiwiZmlyc3RSZXRyaWV2ZWRBdCIsInRvSVNPU3RyaW5nIiwiaG9zdCIsInVzZXJzQ291bnQiLCJub3Rlc0NvdW50IiwiZm9sbG93aW5nQ291bnQiLCJmb2xsb3dlcnNDb3VudCIsImlzTm90UmVzcG9uZGluZyIsImlzU3VzcGVuZGVkIiwic3VzcGVuc2lvblN0YXRlIiwiQm9vbGVhbiIsImlzQmxvY2tlZCIsImlzQmxvY2tlZEhvc3QiLCJibG9ja2VkSG9zdHMiLCJzb2Z0d2FyZU5hbWUiLCJzb2Z0d2FyZVZlcnNpb24iLCJvcGVuUmVnaXN0cmF0aW9ucyIsIm5hbWUiLCJkZXNjcmlwdGlvbiIsIm1haW50YWluZXJOYW1lIiwibWFpbnRhaW5lckVtYWlsIiwiaXNTaWxlbmNlZCIsImlzU2lsZW5jZWRIb3N0Iiwic2lsZW5jZWRIb3N0cyIsImlzTWVkaWFTaWxlbmNlZCIsImlzTWVkaWFTaWxlbmNlZEhvc3QiLCJtZWRpYVNpbGVuY2VkSG9zdHMiLCJpY29uVXJsIiwiZmF2aWNvblVybCIsInRoZW1lQ29sb3IiLCJpbmZvVXBkYXRlZEF0IiwibGF0ZXN0UmVxdWVzdFJlY2VpdmVkQXQiLCJtb2RlcmF0aW9uTm90ZSIsInBhY2tNYW55IiwiaW5zdGFuY2VzIiwiUHJvbWlzZSIsImFsbCIsIm1hcCIsIngiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsTUFBTSxFQUFFQyxVQUFVLFFBQVEsaUJBQWlCO0FBR3BELFNBQVNDLFFBQVEsUUFBUSxzQkFBa0I7QUFDM0MsU0FBU0MsY0FBYyxRQUFRLHVCQUEyQjtBQUMxRCxTQUFTQyxXQUFXLFFBQVEsb0JBQXdCO0FBRXBELFNBQVNDLEVBQUUsUUFBUSxzQkFBa0I7QUFDckMsU0FBU0MsTUFBTSxRQUFRLG9CQUFnQjtBQUd2QyxPQUFPLE1BQU1DOzs7O0lBQ1osWUFDQyxBQUNRQyxJQUFZLEVBRXBCLEFBQVFDLFdBQXdCLEVBRWhDLEFBQVFDLGNBQThCLENBQ3JDO2FBTE9GLE9BQUFBO2FBRUFDLGNBQUFBO2FBRUFDLGlCQUFBQTtJQUVUO0lBRUEsTUFDYUMsS0FDWkMsUUFBb0IsRUFDcEJDLEVBQTZDLEVBQ0w7UUFDeEMsTUFBTUMsZUFBZUQsS0FBSyxNQUFNLElBQUksQ0FBQ0osV0FBVyxDQUFDTSxXQUFXLENBQUNGLE1BQWdCO1FBQzdFLE1BQU1HLG9CQUFvQixJQUFJLENBQUNOLGNBQWMsQ0FBQ08sMEJBQTBCLENBQUNMO1FBRXpFLE9BQU87WUFDTk0sSUFBSU4sU0FBU00sRUFBRTtZQUNmQyxrQkFBa0JQLFNBQVNPLGdCQUFnQixDQUFDQyxXQUFXO1lBQ3ZEQyxNQUFNVCxTQUFTUyxJQUFJO1lBQ25CQyxZQUFZVixTQUFTVSxVQUFVO1lBQy9CQyxZQUFZWCxTQUFTVyxVQUFVO1lBQy9CQyxnQkFBZ0JaLFNBQVNZLGNBQWM7WUFDdkNDLGdCQUFnQmIsU0FBU2EsY0FBYztZQUN2Q0MsaUJBQWlCZCxTQUFTYyxlQUFlO1lBQ3pDQyxhQUFhZixTQUFTZ0IsZUFBZSxLQUFLLFVBQVVDLFFBQVFiO1lBQzVEWSxpQkFBaUJoQixTQUFTZ0IsZUFBZSxLQUFLLFVBQVVaLG9CQUFvQixzQkFBc0JKLFNBQVNnQixlQUFlO1lBQzFIRSxXQUFXLElBQUksQ0FBQ3BCLGNBQWMsQ0FBQ3FCLGFBQWEsQ0FBQyxJQUFJLENBQUN2QixJQUFJLENBQUN3QixZQUFZLEVBQUVwQixTQUFTUyxJQUFJO1lBQ2xGWSxjQUFjckIsU0FBU3FCLFlBQVk7WUFDbkNDLGlCQUFpQnRCLFNBQVNzQixlQUFlO1lBQ3pDQyxtQkFBbUJ2QixTQUFTdUIsaUJBQWlCO1lBQzdDQyxNQUFNeEIsU0FBU3dCLElBQUk7WUFDbkJDLGFBQWF6QixTQUFTeUIsV0FBVztZQUNqQ0MsZ0JBQWdCMUIsU0FBUzBCLGNBQWM7WUFDdkNDLGlCQUFpQjNCLFNBQVMyQixlQUFlO1lBQ3pDQyxZQUFZLElBQUksQ0FBQzlCLGNBQWMsQ0FBQytCLGNBQWMsQ0FBQyxJQUFJLENBQUNqQyxJQUFJLENBQUNrQyxhQUFhLEVBQUU5QixTQUFTUyxJQUFJO1lBQ3JGc0IsaUJBQWlCLElBQUksQ0FBQ2pDLGNBQWMsQ0FBQ2tDLG1CQUFtQixDQUFDLElBQUksQ0FBQ3BDLElBQUksQ0FBQ3FDLGtCQUFrQixFQUFFakMsU0FBU1MsSUFBSTtZQUNwR3lCLFNBQVNsQyxTQUFTa0MsT0FBTztZQUN6QkMsWUFBWW5DLFNBQVNtQyxVQUFVO1lBQy9CQyxZQUFZcEMsU0FBU29DLFVBQVU7WUFDL0JDLGVBQWVyQyxTQUFTcUMsYUFBYSxHQUFHckMsU0FBU3FDLGFBQWEsQ0FBQzdCLFdBQVcsS0FBSztZQUMvRThCLHlCQUF5QnRDLFNBQVNzQyx1QkFBdUIsR0FBR3RDLFNBQVNzQyx1QkFBdUIsQ0FBQzlCLFdBQVcsS0FBSztZQUM3RytCLGdCQUFnQnJDLGVBQWVGLFNBQVN1QyxjQUFjLEdBQUc7UUFDMUQ7SUFDRDtJQUdPQyxTQUNOQyxTQUF1QixFQUN2QnhDLEVBQTZDLEVBQzVDO1FBQ0QsT0FBT3lDLFFBQVFDLEdBQUcsQ0FBQ0YsVUFBVUcsR0FBRyxDQUFDQyxDQUFBQSxJQUFLLElBQUksQ0FBQzlDLElBQUksQ0FBQzhDLEdBQUc1QztJQUNwRDtBQUNEOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7MkJBdERhTCJ9