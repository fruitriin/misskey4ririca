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
import { IdService } from "../../../../core/IdService.js";
import { Endpoint } from "../../endpoint-base.js";
import { DI } from "../../../../di-symbols.js";
import { ApiError } from "../../error.js";
export const meta = {
    tags: [
        'clip'
    ],
    requireCredential: true,
    prohibitMoved: true,
    kind: 'write:clip-favorite',
    errors: {
        noSuchClip: {
            message: 'No such clip.',
            code: 'NO_SUCH_CLIP',
            id: '4c2aaeae-80d8-4250-9606-26cb1fdb77a5'
        },
        alreadyFavorited: {
            message: 'The clip has already been favorited.',
            code: 'ALREADY_FAVORITED',
            id: '92658936-c625-4273-8326-2d790129256e'
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        clipId: {
            type: 'string',
            format: 'misskey:id'
        }
    },
    required: [
        'clipId'
    ]
};
export default class _class extends Endpoint {
    clipsRepository;
    clipFavoritesRepository;
    idService;
    constructor(clipsRepository, clipFavoritesRepository, idService){
        super(meta, paramDef, async (ps, me)=>{
            const clip = await this.clipsRepository.findOneBy({
                id: ps.clipId
            });
            if (clip == null) {
                throw new ApiError(meta.errors.noSuchClip);
            }
            if (clip.userId !== me.id && !clip.isPublic) {
                throw new ApiError(meta.errors.noSuchClip);
            }
            const exist = await this.clipFavoritesRepository.exists({
                where: {
                    clipId: clip.id,
                    userId: me.id
                }
            });
            if (exist) {
                throw new ApiError(meta.errors.alreadyFavorited);
            }
            await this.clipFavoritesRepository.insert({
                id: this.idService.gen(),
                clipId: clip.id,
                userId: me.id
            });
        }), this.clipsRepository = clipsRepository, this.clipFavoritesRepository = clipFavoritesRepository, this.idService = idService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.clipsRepository)),
    _ts_param(1, Inject(DI.clipFavoritesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof ClipsRepository === "undefined" ? Object : ClipsRepository,
        typeof ClipFavoritesRepository === "undefined" ? Object : ClipFavoritesRepository,
        typeof IdService === "undefined" ? Object : IdService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9jbGlwcy9mYXZvcml0ZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHR5cGUgeyBDbGlwc1JlcG9zaXRvcnksIENsaXBGYXZvcml0ZXNSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgeyBJZFNlcnZpY2UgfSBmcm9tICdAL2NvcmUvSWRTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHsgQXBpRXJyb3IgfSBmcm9tICcuLi8uLi9lcnJvci5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ2NsaXAnXSxcblxuXHRyZXF1aXJlQ3JlZGVudGlhbDogdHJ1ZSxcblxuXHRwcm9oaWJpdE1vdmVkOiB0cnVlLFxuXG5cdGtpbmQ6ICd3cml0ZTpjbGlwLWZhdm9yaXRlJyxcblxuXHRlcnJvcnM6IHtcblx0XHRub1N1Y2hDbGlwOiB7XG5cdFx0XHRtZXNzYWdlOiAnTm8gc3VjaCBjbGlwLicsXG5cdFx0XHRjb2RlOiAnTk9fU1VDSF9DTElQJyxcblx0XHRcdGlkOiAnNGMyYWFlYWUtODBkOC00MjUwLTk2MDYtMjZjYjFmZGI3N2E1Jyxcblx0XHR9LFxuXG5cdFx0YWxyZWFkeUZhdm9yaXRlZDoge1xuXHRcdFx0bWVzc2FnZTogJ1RoZSBjbGlwIGhhcyBhbHJlYWR5IGJlZW4gZmF2b3JpdGVkLicsXG5cdFx0XHRjb2RlOiAnQUxSRUFEWV9GQVZPUklURUQnLFxuXHRcdFx0aWQ6ICc5MjY1ODkzNi1jNjI1LTQyNzMtODMyNi0yZDc5MDEyOTI1NmUnLFxuXHRcdH0sXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0Y2xpcElkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJyB9LFxuXHR9LFxuXHRyZXF1aXJlZDogWydjbGlwSWQnXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLmNsaXBzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIGNsaXBzUmVwb3NpdG9yeTogQ2xpcHNSZXBvc2l0b3J5LFxuXG5cdFx0QEluamVjdChESS5jbGlwRmF2b3JpdGVzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIGNsaXBGYXZvcml0ZXNSZXBvc2l0b3J5OiBDbGlwRmF2b3JpdGVzUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgaWRTZXJ2aWNlOiBJZFNlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHRjb25zdCBjbGlwID0gYXdhaXQgdGhpcy5jbGlwc1JlcG9zaXRvcnkuZmluZE9uZUJ5KHsgaWQ6IHBzLmNsaXBJZCB9KTtcblx0XHRcdGlmIChjbGlwID09IG51bGwpIHtcblx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLm5vU3VjaENsaXApO1xuXHRcdFx0fVxuXHRcdFx0aWYgKChjbGlwLnVzZXJJZCAhPT0gbWUuaWQpICYmICFjbGlwLmlzUHVibGljKSB7XG5cdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5ub1N1Y2hDbGlwKTtcblx0XHRcdH1cblxuXHRcdFx0Y29uc3QgZXhpc3QgPSBhd2FpdCB0aGlzLmNsaXBGYXZvcml0ZXNSZXBvc2l0b3J5LmV4aXN0cyh7XG5cdFx0XHRcdHdoZXJlOiB7XG5cdFx0XHRcdFx0Y2xpcElkOiBjbGlwLmlkLFxuXHRcdFx0XHRcdHVzZXJJZDogbWUuaWQsXG5cdFx0XHRcdH0sXG5cdFx0XHR9KTtcblxuXHRcdFx0aWYgKGV4aXN0KSB7XG5cdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5hbHJlYWR5RmF2b3JpdGVkKTtcblx0XHRcdH1cblxuXHRcdFx0YXdhaXQgdGhpcy5jbGlwRmF2b3JpdGVzUmVwb3NpdG9yeS5pbnNlcnQoe1xuXHRcdFx0XHRpZDogdGhpcy5pZFNlcnZpY2UuZ2VuKCksXG5cdFx0XHRcdGNsaXBJZDogY2xpcC5pZCxcblx0XHRcdFx0dXNlcklkOiBtZS5pZCxcblx0XHRcdH0pO1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIklkU2VydmljZSIsIkVuZHBvaW50IiwiREkiLCJBcGlFcnJvciIsIm1ldGEiLCJ0YWdzIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJwcm9oaWJpdE1vdmVkIiwia2luZCIsImVycm9ycyIsIm5vU3VjaENsaXAiLCJtZXNzYWdlIiwiY29kZSIsImlkIiwiYWxyZWFkeUZhdm9yaXRlZCIsInBhcmFtRGVmIiwidHlwZSIsInByb3BlcnRpZXMiLCJjbGlwSWQiLCJmb3JtYXQiLCJyZXF1aXJlZCIsImNsaXBzUmVwb3NpdG9yeSIsImNsaXBGYXZvcml0ZXNSZXBvc2l0b3J5IiwiaWRTZXJ2aWNlIiwicHMiLCJtZSIsImNsaXAiLCJmaW5kT25lQnkiLCJ1c2VySWQiLCJpc1B1YmxpYyIsImV4aXN0IiwiZXhpc3RzIiwid2hlcmUiLCJpbnNlcnQiLCJnZW4iXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsTUFBTSxFQUFFQyxVQUFVLFFBQVEsaUJBQWlCO0FBRXBELFNBQVNDLFNBQVMsUUFBUSxnQ0FBc0I7QUFDaEQsU0FBU0MsUUFBUSxRQUFRLHlCQUFnQztBQUN6RCxTQUFTQyxFQUFFLFFBQVEsNEJBQWtCO0FBQ3JDLFNBQVNDLFFBQVEsUUFBUSxpQkFBaUI7QUFFMUMsT0FBTyxNQUFNQyxPQUFPO0lBQ25CQyxNQUFNO1FBQUM7S0FBTztJQUVkQyxtQkFBbUI7SUFFbkJDLGVBQWU7SUFFZkMsTUFBTTtJQUVOQyxRQUFRO1FBQ1BDLFlBQVk7WUFDWEMsU0FBUztZQUNUQyxNQUFNO1lBQ05DLElBQUk7UUFDTDtRQUVBQyxrQkFBa0I7WUFDakJILFNBQVM7WUFDVEMsTUFBTTtZQUNOQyxJQUFJO1FBQ0w7SUFDRDtBQUNELEVBQVc7QUFFWCxPQUFPLE1BQU1FLFdBQVc7SUFDdkJDLE1BQU07SUFDTkMsWUFBWTtRQUNYQyxRQUFRO1lBQUVGLE1BQU07WUFBVUcsUUFBUTtRQUFhO0lBQ2hEO0lBQ0FDLFVBQVU7UUFBQztLQUFTO0FBQ3JCLEVBQVc7QUFHWCxlQUFlLHFCQUFjbkI7Ozs7SUFDNUIsWUFDQyxBQUNRb0IsZUFBZ0MsRUFFeEMsQUFDUUMsdUJBQWdELEVBRXhELEFBQVFDLFNBQW9CLENBQzNCO1FBQ0QsS0FBSyxDQUFDbkIsTUFBTVcsVUFBVSxPQUFPUyxJQUFJQztZQUNoQyxNQUFNQyxPQUFPLE1BQU0sSUFBSSxDQUFDTCxlQUFlLENBQUNNLFNBQVMsQ0FBQztnQkFBRWQsSUFBSVcsR0FBR04sTUFBTTtZQUFDO1lBQ2xFLElBQUlRLFFBQVEsTUFBTTtnQkFDakIsTUFBTSxJQUFJdkIsU0FBU0MsS0FBS0ssTUFBTSxDQUFDQyxVQUFVO1lBQzFDO1lBQ0EsSUFBSSxBQUFDZ0IsS0FBS0UsTUFBTSxLQUFLSCxHQUFHWixFQUFFLElBQUssQ0FBQ2EsS0FBS0csUUFBUSxFQUFFO2dCQUM5QyxNQUFNLElBQUkxQixTQUFTQyxLQUFLSyxNQUFNLENBQUNDLFVBQVU7WUFDMUM7WUFFQSxNQUFNb0IsUUFBUSxNQUFNLElBQUksQ0FBQ1IsdUJBQXVCLENBQUNTLE1BQU0sQ0FBQztnQkFDdkRDLE9BQU87b0JBQ05kLFFBQVFRLEtBQUtiLEVBQUU7b0JBQ2ZlLFFBQVFILEdBQUdaLEVBQUU7Z0JBQ2Q7WUFDRDtZQUVBLElBQUlpQixPQUFPO2dCQUNWLE1BQU0sSUFBSTNCLFNBQVNDLEtBQUtLLE1BQU0sQ0FBQ0ssZ0JBQWdCO1lBQ2hEO1lBRUEsTUFBTSxJQUFJLENBQUNRLHVCQUF1QixDQUFDVyxNQUFNLENBQUM7Z0JBQ3pDcEIsSUFBSSxJQUFJLENBQUNVLFNBQVMsQ0FBQ1csR0FBRztnQkFDdEJoQixRQUFRUSxLQUFLYixFQUFFO2dCQUNmZSxRQUFRSCxHQUFHWixFQUFFO1lBQ2Q7UUFDRCxTQWhDUVEsa0JBQUFBLHNCQUdBQywwQkFBQUEsOEJBRUFDLFlBQUFBO0lBNEJUO0FBQ0Q7OzsyQkFuQ2FGOzJCQUdBQyJ9