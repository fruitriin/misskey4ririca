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
import { Endpoint } from "../../../endpoint-base.js";
import { DI } from "../../../../../di-symbols.js";
import { QueueService } from "../../../../../core/QueueService.js";
export const meta = {
    tags: [
        'admin'
    ],
    requireCredential: true,
    requireModerator: true,
    kind: 'write:admin:federation'
};
export const paramDef = {
    type: 'object',
    properties: {
        host: {
            type: 'string'
        }
    },
    required: [
        'host'
    ]
};
export default class _class extends Endpoint {
    usersRepository;
    followingsRepository;
    queueService;
    constructor(usersRepository, followingsRepository, queueService){
        super(meta, paramDef, async (ps, me)=>{
            const followings = await this.followingsRepository.findBy({
                followerHost: ps.host
            });
            const pairs = await Promise.all(followings.map((f)=>Promise.all([
                    this.usersRepository.findOneByOrFail({
                        id: f.followerId
                    }),
                    this.usersRepository.findOneByOrFail({
                        id: f.followeeId
                    })
                ]).then(([from, to])=>[
                        {
                            id: from.id
                        },
                        {
                            id: to.id
                        }
                    ])));
            this.queueService.createUnfollowJob(pairs.map((p)=>({
                    from: p[0],
                    to: p[1],
                    silent: true
                })));
        }), this.usersRepository = usersRepository, this.followingsRepository = followingsRepository, this.queueService = queueService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.usersRepository)),
    _ts_param(1, Inject(DI.notesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof UsersRepository === "undefined" ? Object : UsersRepository,
        typeof FollowingsRepository === "undefined" ? Object : FollowingsRepository,
        typeof QueueService === "undefined" ? Object : QueueService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9hZG1pbi9mZWRlcmF0aW9uL3JlbW92ZS1hbGwtZm9sbG93aW5nLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBFbmRwb2ludCB9IGZyb20gJ0Avc2VydmVyL2FwaS9lbmRwb2ludC1iYXNlLmpzJztcbmltcG9ydCB0eXBlIHsgRm9sbG93aW5nc1JlcG9zaXRvcnksIFVzZXJzUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHsgUXVldWVTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1F1ZXVlU2VydmljZS5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ2FkbWluJ10sXG5cblx0cmVxdWlyZUNyZWRlbnRpYWw6IHRydWUsXG5cdHJlcXVpcmVNb2RlcmF0b3I6IHRydWUsXG5cdGtpbmQ6ICd3cml0ZTphZG1pbjpmZWRlcmF0aW9uJyxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHRob3N0OiB7IHR5cGU6ICdzdHJpbmcnIH0sXG5cdH0sXG5cdHJlcXVpcmVkOiBbJ2hvc3QnXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLnVzZXJzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIHVzZXJzUmVwb3NpdG9yeTogVXNlcnNSZXBvc2l0b3J5LFxuXG5cdFx0QEluamVjdChESS5ub3Rlc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBmb2xsb3dpbmdzUmVwb3NpdG9yeTogRm9sbG93aW5nc1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIHF1ZXVlU2VydmljZTogUXVldWVTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzLCBtZSkgPT4ge1xuXHRcdFx0Y29uc3QgZm9sbG93aW5ncyA9IGF3YWl0IHRoaXMuZm9sbG93aW5nc1JlcG9zaXRvcnkuZmluZEJ5KHtcblx0XHRcdFx0Zm9sbG93ZXJIb3N0OiBwcy5ob3N0LFxuXHRcdFx0fSk7XG5cblx0XHRcdGNvbnN0IHBhaXJzID0gYXdhaXQgUHJvbWlzZS5hbGwoZm9sbG93aW5ncy5tYXAoZiA9PiBQcm9taXNlLmFsbChbXG5cdFx0XHRcdHRoaXMudXNlcnNSZXBvc2l0b3J5LmZpbmRPbmVCeU9yRmFpbCh7IGlkOiBmLmZvbGxvd2VySWQgfSksXG5cdFx0XHRcdHRoaXMudXNlcnNSZXBvc2l0b3J5LmZpbmRPbmVCeU9yRmFpbCh7IGlkOiBmLmZvbGxvd2VlSWQgfSksXG5cdFx0XHRdKS50aGVuKChbZnJvbSwgdG9dKSA9PiBbeyBpZDogZnJvbS5pZCB9LCB7IGlkOiB0by5pZCB9XSkpKTtcblxuXHRcdFx0dGhpcy5xdWV1ZVNlcnZpY2UuY3JlYXRlVW5mb2xsb3dKb2IocGFpcnMubWFwKHAgPT4gKHsgZnJvbTogcFswXSwgdG86IHBbMV0sIHNpbGVudDogdHJ1ZSB9KSkpO1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIkVuZHBvaW50IiwiREkiLCJRdWV1ZVNlcnZpY2UiLCJtZXRhIiwidGFncyIsInJlcXVpcmVDcmVkZW50aWFsIiwicmVxdWlyZU1vZGVyYXRvciIsImtpbmQiLCJwYXJhbURlZiIsInR5cGUiLCJwcm9wZXJ0aWVzIiwiaG9zdCIsInJlcXVpcmVkIiwidXNlcnNSZXBvc2l0b3J5IiwiZm9sbG93aW5nc1JlcG9zaXRvcnkiLCJxdWV1ZVNlcnZpY2UiLCJwcyIsIm1lIiwiZm9sbG93aW5ncyIsImZpbmRCeSIsImZvbGxvd2VySG9zdCIsInBhaXJzIiwiUHJvbWlzZSIsImFsbCIsIm1hcCIsImYiLCJmaW5kT25lQnlPckZhaWwiLCJpZCIsImZvbGxvd2VySWQiLCJmb2xsb3dlZUlkIiwidGhlbiIsImZyb20iLCJ0byIsImNyZWF0ZVVuZm9sbG93Sm9iIiwicCIsInNpbGVudCIsIm5vdGVzUmVwb3NpdG9yeSJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsU0FBU0MsUUFBUSxRQUFRLDRCQUFnQztBQUV6RCxTQUFTQyxFQUFFLFFBQVEsK0JBQWtCO0FBQ3JDLFNBQVNDLFlBQVksUUFBUSxzQ0FBeUI7QUFFdEQsT0FBTyxNQUFNQyxPQUFPO0lBQ25CQyxNQUFNO1FBQUM7S0FBUTtJQUVmQyxtQkFBbUI7SUFDbkJDLGtCQUFrQjtJQUNsQkMsTUFBTTtBQUNQLEVBQVc7QUFFWCxPQUFPLE1BQU1DLFdBQVc7SUFDdkJDLE1BQU07SUFDTkMsWUFBWTtRQUNYQyxNQUFNO1lBQUVGLE1BQU07UUFBUztJQUN4QjtJQUNBRyxVQUFVO1FBQUM7S0FBTztBQUNuQixFQUFXO0FBR1gsZUFBZSxxQkFBY1o7Ozs7SUFDNUIsWUFDQyxBQUNRYSxlQUFnQyxFQUV4QyxBQUNRQyxvQkFBMEMsRUFFbEQsQUFBUUMsWUFBMEIsQ0FDakM7UUFDRCxLQUFLLENBQUNaLE1BQU1LLFVBQVUsT0FBT1EsSUFBSUM7WUFDaEMsTUFBTUMsYUFBYSxNQUFNLElBQUksQ0FBQ0osb0JBQW9CLENBQUNLLE1BQU0sQ0FBQztnQkFDekRDLGNBQWNKLEdBQUdMLElBQUk7WUFDdEI7WUFFQSxNQUFNVSxRQUFRLE1BQU1DLFFBQVFDLEdBQUcsQ0FBQ0wsV0FBV00sR0FBRyxDQUFDQyxDQUFBQSxJQUFLSCxRQUFRQyxHQUFHLENBQUM7b0JBQy9ELElBQUksQ0FBQ1YsZUFBZSxDQUFDYSxlQUFlLENBQUM7d0JBQUVDLElBQUlGLEVBQUVHLFVBQVU7b0JBQUM7b0JBQ3hELElBQUksQ0FBQ2YsZUFBZSxDQUFDYSxlQUFlLENBQUM7d0JBQUVDLElBQUlGLEVBQUVJLFVBQVU7b0JBQUM7aUJBQ3hELEVBQUVDLElBQUksQ0FBQyxDQUFDLENBQUNDLE1BQU1DLEdBQUcsR0FBSzt3QkFBQzs0QkFBRUwsSUFBSUksS0FBS0osRUFBRTt3QkFBQzt3QkFBRzs0QkFBRUEsSUFBSUssR0FBR0wsRUFBRTt3QkFBQztxQkFBRTtZQUV4RCxJQUFJLENBQUNaLFlBQVksQ0FBQ2tCLGlCQUFpQixDQUFDWixNQUFNRyxHQUFHLENBQUNVLENBQUFBLElBQU0sQ0FBQTtvQkFBRUgsTUFBTUcsQ0FBQyxDQUFDLEVBQUU7b0JBQUVGLElBQUlFLENBQUMsQ0FBQyxFQUFFO29CQUFFQyxRQUFRO2dCQUFLLENBQUE7UUFDMUYsU0FsQlF0QixrQkFBQUEsc0JBR0FDLHVCQUFBQSwyQkFFQUMsZUFBQUE7SUFjVDtBQUNEOzs7MkJBckJhRjsyQkFHQXVCIn0=