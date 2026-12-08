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
import ms from "ms";
import { Endpoint } from "../../endpoint-base.js";
import { IdService } from "../../../../core/IdService.js";
import { DI } from "../../../../di-symbols.js";
import { ApiError } from "../../error.js";
export const meta = {
    requireCredential: true,
    kind: 'write:account',
    limit: {
        duration: ms('1hour'),
        max: 120,
        minInterval: ms('30sec')
    },
    errors: {
        invalidSeed: {
            message: 'Provided seed is invalid.',
            code: 'INVALID_SEED',
            id: 'eb627bc7-574b-4a52-a860-3c3eae772b88'
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        score: {
            type: 'integer',
            minimum: 0
        },
        seed: {
            type: 'string',
            minLength: 1,
            maxLength: 1024
        },
        logs: {
            type: 'array',
            items: {
                type: 'array',
                items: {
                    type: 'number'
                }
            }
        },
        gameMode: {
            type: 'string'
        },
        gameVersion: {
            type: 'integer'
        }
    },
    required: [
        'score',
        'seed',
        'logs',
        'gameMode',
        'gameVersion'
    ]
};
export default class _class extends Endpoint {
    bubbleGameRecordsRepository;
    idService;
    constructor(bubbleGameRecordsRepository, idService){
        super(meta, paramDef, async (ps, me)=>{
            const seedDate = new Date(parseInt(ps.seed, 10));
            const now = new Date();
            // シードが未来なのは通常のプレイではありえないので弾く
            if (seedDate.getTime() > now.getTime()) {
                throw new ApiError(meta.errors.invalidSeed);
            }
            // シードが古すぎる(5時間以上前)のも弾く
            if (seedDate.getTime() < now.getTime() - 1000 * 60 * 60 * 5) {
                throw new ApiError(meta.errors.invalidSeed);
            }
            await this.bubbleGameRecordsRepository.insert({
                id: this.idService.gen(now.getTime()),
                seed: ps.seed,
                seededAt: seedDate,
                userId: me.id,
                score: ps.score,
                logs: ps.logs,
                gameMode: ps.gameMode,
                gameVersion: ps.gameVersion,
                isVerified: false
            });
        }), this.bubbleGameRecordsRepository = bubbleGameRecordsRepository, this.idService = idService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.bubbleGameRecordsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof BubbleGameRecordsRepository === "undefined" ? Object : BubbleGameRecordsRepository,
        typeof IdService === "undefined" ? Object : IdService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9idWJibGUtZ2FtZS9yZWdpc3Rlci50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IG1zIGZyb20gJ21zJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHsgSWRTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0lkU2VydmljZS5qcyc7XG5pbXBvcnQgdHlwZSB7IEJ1YmJsZUdhbWVSZWNvcmRzUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHsgQXBpRXJyb3IgfSBmcm9tICcuLi8uLi9lcnJvci5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHRyZXF1aXJlQ3JlZGVudGlhbDogdHJ1ZSxcblxuXHRraW5kOiAnd3JpdGU6YWNjb3VudCcsXG5cblx0bGltaXQ6IHtcblx0XHRkdXJhdGlvbjogbXMoJzFob3VyJyksXG5cdFx0bWF4OiAxMjAsXG5cdFx0bWluSW50ZXJ2YWw6IG1zKCczMHNlYycpLFxuXHR9LFxuXG5cdGVycm9yczoge1xuXHRcdGludmFsaWRTZWVkOiB7XG5cdFx0XHRtZXNzYWdlOiAnUHJvdmlkZWQgc2VlZCBpcyBpbnZhbGlkLicsXG5cdFx0XHRjb2RlOiAnSU5WQUxJRF9TRUVEJyxcblx0XHRcdGlkOiAnZWI2MjdiYzctNTc0Yi00YTUyLWE4NjAtM2MzZWFlNzcyYjg4Jyxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdHNjb3JlOiB7IHR5cGU6ICdpbnRlZ2VyJywgbWluaW11bTogMCB9LFxuXHRcdHNlZWQ6IHsgdHlwZTogJ3N0cmluZycsIG1pbkxlbmd0aDogMSwgbWF4TGVuZ3RoOiAxMDI0IH0sXG5cdFx0bG9nczoge1xuXHRcdFx0dHlwZTogJ2FycmF5Jyxcblx0XHRcdGl0ZW1zOiB7XG5cdFx0XHRcdHR5cGU6ICdhcnJheScsXG5cdFx0XHRcdGl0ZW1zOiB7XG5cdFx0XHRcdFx0dHlwZTogJ251bWJlcicsXG5cdFx0XHRcdH0sXG5cdFx0XHR9LFxuXHRcdH0sXG5cdFx0Z2FtZU1vZGU6IHsgdHlwZTogJ3N0cmluZycgfSxcblx0XHRnYW1lVmVyc2lvbjogeyB0eXBlOiAnaW50ZWdlcicgfSxcblx0fSxcblx0cmVxdWlyZWQ6IFsnc2NvcmUnLCAnc2VlZCcsICdsb2dzJywgJ2dhbWVNb2RlJywgJ2dhbWVWZXJzaW9uJ10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5idWJibGVHYW1lUmVjb3Jkc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBidWJibGVHYW1lUmVjb3Jkc1JlcG9zaXRvcnk6IEJ1YmJsZUdhbWVSZWNvcmRzUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgaWRTZXJ2aWNlOiBJZFNlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHRjb25zdCBzZWVkRGF0ZSA9IG5ldyBEYXRlKHBhcnNlSW50KHBzLnNlZWQsIDEwKSk7XG5cdFx0XHRjb25zdCBub3cgPSBuZXcgRGF0ZSgpO1xuXG5cdFx0XHQvLyDjgrfjg7zjg4njgYzmnKrmnaXjgarjga7jga/pgJrluLjjga7jg5fjg6zjgqTjgafjga/jgYLjgorjgYjjgarjgYTjga7jgaflvL7jgY9cblx0XHRcdGlmIChzZWVkRGF0ZS5nZXRUaW1lKCkgPiBub3cuZ2V0VGltZSgpKSB7XG5cdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5pbnZhbGlkU2VlZCk7XG5cdFx0XHR9XG5cblx0XHRcdC8vIOOCt+ODvOODieOBjOWPpOOBmeOBjuOCiyg15pmC6ZaT5Lul5LiK5YmNKeOBruOCguW8vuOBj1xuXHRcdFx0aWYgKHNlZWREYXRlLmdldFRpbWUoKSA8IG5vdy5nZXRUaW1lKCkgLSAxMDAwICogNjAgKiA2MCAqIDUpIHtcblx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLmludmFsaWRTZWVkKTtcblx0XHRcdH1cblxuXHRcdFx0YXdhaXQgdGhpcy5idWJibGVHYW1lUmVjb3Jkc1JlcG9zaXRvcnkuaW5zZXJ0KHtcblx0XHRcdFx0aWQ6IHRoaXMuaWRTZXJ2aWNlLmdlbihub3cuZ2V0VGltZSgpKSxcblx0XHRcdFx0c2VlZDogcHMuc2VlZCxcblx0XHRcdFx0c2VlZGVkQXQ6IHNlZWREYXRlLFxuXHRcdFx0XHR1c2VySWQ6IG1lLmlkLFxuXHRcdFx0XHRzY29yZTogcHMuc2NvcmUsXG5cdFx0XHRcdGxvZ3M6IHBzLmxvZ3MsXG5cdFx0XHRcdGdhbWVNb2RlOiBwcy5nYW1lTW9kZSxcblx0XHRcdFx0Z2FtZVZlcnNpb246IHBzLmdhbWVWZXJzaW9uLFxuXHRcdFx0XHRpc1ZlcmlmaWVkOiBmYWxzZSxcblx0XHRcdH0pO1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIm1zIiwiRW5kcG9pbnQiLCJJZFNlcnZpY2UiLCJESSIsIkFwaUVycm9yIiwibWV0YSIsInJlcXVpcmVDcmVkZW50aWFsIiwia2luZCIsImxpbWl0IiwiZHVyYXRpb24iLCJtYXgiLCJtaW5JbnRlcnZhbCIsImVycm9ycyIsImludmFsaWRTZWVkIiwibWVzc2FnZSIsImNvZGUiLCJpZCIsInBhcmFtRGVmIiwidHlwZSIsInByb3BlcnRpZXMiLCJzY29yZSIsIm1pbmltdW0iLCJzZWVkIiwibWluTGVuZ3RoIiwibWF4TGVuZ3RoIiwibG9ncyIsIml0ZW1zIiwiZ2FtZU1vZGUiLCJnYW1lVmVyc2lvbiIsInJlcXVpcmVkIiwiYnViYmxlR2FtZVJlY29yZHNSZXBvc2l0b3J5IiwiaWRTZXJ2aWNlIiwicHMiLCJtZSIsInNlZWREYXRlIiwiRGF0ZSIsInBhcnNlSW50Iiwibm93IiwiZ2V0VGltZSIsImluc2VydCIsImdlbiIsInNlZWRlZEF0IiwidXNlcklkIiwiaXNWZXJpZmllZCJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsT0FBT0MsUUFBUSxLQUFLO0FBQ3BCLFNBQVNDLFFBQVEsUUFBUSx5QkFBZ0M7QUFDekQsU0FBU0MsU0FBUyxRQUFRLGdDQUFzQjtBQUVoRCxTQUFTQyxFQUFFLFFBQVEsNEJBQWtCO0FBQ3JDLFNBQVNDLFFBQVEsUUFBUSxpQkFBaUI7QUFFMUMsT0FBTyxNQUFNQyxPQUFPO0lBQ25CQyxtQkFBbUI7SUFFbkJDLE1BQU07SUFFTkMsT0FBTztRQUNOQyxVQUFVVCxHQUFHO1FBQ2JVLEtBQUs7UUFDTEMsYUFBYVgsR0FBRztJQUNqQjtJQUVBWSxRQUFRO1FBQ1BDLGFBQWE7WUFDWkMsU0FBUztZQUNUQyxNQUFNO1lBQ05DLElBQUk7UUFDTDtJQUNEO0FBQ0QsRUFBVztBQUVYLE9BQU8sTUFBTUMsV0FBVztJQUN2QkMsTUFBTTtJQUNOQyxZQUFZO1FBQ1hDLE9BQU87WUFBRUYsTUFBTTtZQUFXRyxTQUFTO1FBQUU7UUFDckNDLE1BQU07WUFBRUosTUFBTTtZQUFVSyxXQUFXO1lBQUdDLFdBQVc7UUFBSztRQUN0REMsTUFBTTtZQUNMUCxNQUFNO1lBQ05RLE9BQU87Z0JBQ05SLE1BQU07Z0JBQ05RLE9BQU87b0JBQ05SLE1BQU07Z0JBQ1A7WUFDRDtRQUNEO1FBQ0FTLFVBQVU7WUFBRVQsTUFBTTtRQUFTO1FBQzNCVSxhQUFhO1lBQUVWLE1BQU07UUFBVTtJQUNoQztJQUNBVyxVQUFVO1FBQUM7UUFBUztRQUFRO1FBQVE7UUFBWTtLQUFjO0FBQy9ELEVBQVc7QUFHWCxlQUFlLHFCQUFjNUI7OztJQUM1QixZQUNDLEFBQ1E2QiwyQkFBd0QsRUFFaEUsQUFBUUMsU0FBb0IsQ0FDM0I7UUFDRCxLQUFLLENBQUMxQixNQUFNWSxVQUFVLE9BQU9lLElBQUlDO1lBQ2hDLE1BQU1DLFdBQVcsSUFBSUMsS0FBS0MsU0FBU0osR0FBR1YsSUFBSSxFQUFFO1lBQzVDLE1BQU1lLE1BQU0sSUFBSUY7WUFFaEIsNkJBQTZCO1lBQzdCLElBQUlELFNBQVNJLE9BQU8sS0FBS0QsSUFBSUMsT0FBTyxJQUFJO2dCQUN2QyxNQUFNLElBQUlsQyxTQUFTQyxLQUFLTyxNQUFNLENBQUNDLFdBQVc7WUFDM0M7WUFFQSx1QkFBdUI7WUFDdkIsSUFBSXFCLFNBQVNJLE9BQU8sS0FBS0QsSUFBSUMsT0FBTyxLQUFLLE9BQU8sS0FBSyxLQUFLLEdBQUc7Z0JBQzVELE1BQU0sSUFBSWxDLFNBQVNDLEtBQUtPLE1BQU0sQ0FBQ0MsV0FBVztZQUMzQztZQUVBLE1BQU0sSUFBSSxDQUFDaUIsMkJBQTJCLENBQUNTLE1BQU0sQ0FBQztnQkFDN0N2QixJQUFJLElBQUksQ0FBQ2UsU0FBUyxDQUFDUyxHQUFHLENBQUNILElBQUlDLE9BQU87Z0JBQ2xDaEIsTUFBTVUsR0FBR1YsSUFBSTtnQkFDYm1CLFVBQVVQO2dCQUNWUSxRQUFRVCxHQUFHakIsRUFBRTtnQkFDYkksT0FBT1ksR0FBR1osS0FBSztnQkFDZkssTUFBTU8sR0FBR1AsSUFBSTtnQkFDYkUsVUFBVUssR0FBR0wsUUFBUTtnQkFDckJDLGFBQWFJLEdBQUdKLFdBQVc7Z0JBQzNCZSxZQUFZO1lBQ2I7UUFDRCxTQTdCUWIsOEJBQUFBLGtDQUVBQyxZQUFBQTtJQTRCVDtBQUNEOzs7MkJBaENhRCJ9