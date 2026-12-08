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
import { IdService } from "../../../../../core/IdService.js";
import { Endpoint } from "../../../endpoint-base.js";
import { GetterService } from "../../../GetterService.js";
import { DI } from "../../../../../di-symbols.js";
import { AchievementService } from "../../../../../core/AchievementService.js";
import { ApiError } from "../../../error.js";
export const meta = {
    tags: [
        'notes',
        'favorites'
    ],
    requireCredential: true,
    prohibitMoved: true,
    kind: 'write:favorites',
    limit: {
        duration: ms('1hour'),
        max: 20
    },
    errors: {
        noSuchNote: {
            message: 'No such note.',
            code: 'NO_SUCH_NOTE',
            id: '6dd26674-e060-4816-909a-45ba3f4da458'
        },
        alreadyFavorited: {
            message: 'The note has already been marked as a favorite.',
            code: 'ALREADY_FAVORITED',
            id: 'a402c12b-34dd-41d2-97d8-4d2ffd96a1a6'
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        noteId: {
            type: 'string',
            format: 'misskey:id'
        }
    },
    required: [
        'noteId'
    ]
};
export default class _class extends Endpoint {
    noteFavoritesRepository;
    idService;
    getterService;
    achievementService;
    constructor(noteFavoritesRepository, idService, getterService, achievementService){
        super(meta, paramDef, async (ps, me)=>{
            // Get favoritee
            const note = await this.getterService.getNote(ps.noteId).catch((err)=>{
                if (err.id === '9725d0ce-ba28-4dde-95a7-2cbb2c15de24') throw new ApiError(meta.errors.noSuchNote);
                throw err;
            });
            // if already favorited
            const exist = await this.noteFavoritesRepository.exists({
                where: {
                    noteId: note.id,
                    userId: me.id
                }
            });
            if (exist) {
                throw new ApiError(meta.errors.alreadyFavorited);
            }
            // Create favorite
            await this.noteFavoritesRepository.insert({
                id: this.idService.gen(),
                noteId: note.id,
                userId: me.id
            });
            if (note.userHost == null && note.userId !== me.id) {
                this.achievementService.create(note.userId, 'myNoteFavorited1');
            }
        }), this.noteFavoritesRepository = noteFavoritesRepository, this.idService = idService, this.getterService = getterService, this.achievementService = achievementService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.noteFavoritesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof NoteFavoritesRepository === "undefined" ? Object : NoteFavoritesRepository,
        typeof IdService === "undefined" ? Object : IdService,
        typeof GetterService === "undefined" ? Object : GetterService,
        typeof AchievementService === "undefined" ? Object : AchievementService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9ub3Rlcy9mYXZvcml0ZXMvY3JlYXRlLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgbXMgZnJvbSAnbXMnO1xuaW1wb3J0IHR5cGUgeyBOb3RlRmF2b3JpdGVzUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHsgSWRTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0lkU2VydmljZS5qcyc7XG5pbXBvcnQgeyBFbmRwb2ludCB9IGZyb20gJ0Avc2VydmVyL2FwaS9lbmRwb2ludC1iYXNlLmpzJztcbmltcG9ydCB7IEdldHRlclNlcnZpY2UgfSBmcm9tICdAL3NlcnZlci9hcGkvR2V0dGVyU2VydmljZS5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgeyBBY2hpZXZlbWVudFNlcnZpY2UgfSBmcm9tICdAL2NvcmUvQWNoaWV2ZW1lbnRTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEFwaUVycm9yIH0gZnJvbSAnLi4vLi4vLi4vZXJyb3IuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0dGFnczogWydub3RlcycsICdmYXZvcml0ZXMnXSxcblxuXHRyZXF1aXJlQ3JlZGVudGlhbDogdHJ1ZSxcblx0cHJvaGliaXRNb3ZlZDogdHJ1ZSxcblxuXHRraW5kOiAnd3JpdGU6ZmF2b3JpdGVzJyxcblxuXHRsaW1pdDoge1xuXHRcdGR1cmF0aW9uOiBtcygnMWhvdXInKSxcblx0XHRtYXg6IDIwLFxuXHR9LFxuXG5cdGVycm9yczoge1xuXHRcdG5vU3VjaE5vdGU6IHtcblx0XHRcdG1lc3NhZ2U6ICdObyBzdWNoIG5vdGUuJyxcblx0XHRcdGNvZGU6ICdOT19TVUNIX05PVEUnLFxuXHRcdFx0aWQ6ICc2ZGQyNjY3NC1lMDYwLTQ4MTYtOTA5YS00NWJhM2Y0ZGE0NTgnLFxuXHRcdH0sXG5cblx0XHRhbHJlYWR5RmF2b3JpdGVkOiB7XG5cdFx0XHRtZXNzYWdlOiAnVGhlIG5vdGUgaGFzIGFscmVhZHkgYmVlbiBtYXJrZWQgYXMgYSBmYXZvcml0ZS4nLFxuXHRcdFx0Y29kZTogJ0FMUkVBRFlfRkFWT1JJVEVEJyxcblx0XHRcdGlkOiAnYTQwMmMxMmItMzRkZC00MWQyLTk3ZDgtNGQyZmZkOTZhMWE2Jyxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdG5vdGVJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcgfSxcblx0fSxcblx0cmVxdWlyZWQ6IFsnbm90ZUlkJ10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5ub3RlRmF2b3JpdGVzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIG5vdGVGYXZvcml0ZXNSZXBvc2l0b3J5OiBOb3RlRmF2b3JpdGVzUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgaWRTZXJ2aWNlOiBJZFNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBnZXR0ZXJTZXJ2aWNlOiBHZXR0ZXJTZXJ2aWNlLFxuXHRcdHByaXZhdGUgYWNoaWV2ZW1lbnRTZXJ2aWNlOiBBY2hpZXZlbWVudFNlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHQvLyBHZXQgZmF2b3JpdGVlXG5cdFx0XHRjb25zdCBub3RlID0gYXdhaXQgdGhpcy5nZXR0ZXJTZXJ2aWNlLmdldE5vdGUocHMubm90ZUlkKS5jYXRjaChlcnIgPT4ge1xuXHRcdFx0XHRpZiAoZXJyLmlkID09PSAnOTcyNWQwY2UtYmEyOC00ZGRlLTk1YTctMmNiYjJjMTVkZTI0JykgdGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLm5vU3VjaE5vdGUpO1xuXHRcdFx0XHR0aHJvdyBlcnI7XG5cdFx0XHR9KTtcblxuXHRcdFx0Ly8gaWYgYWxyZWFkeSBmYXZvcml0ZWRcblx0XHRcdGNvbnN0IGV4aXN0ID0gYXdhaXQgdGhpcy5ub3RlRmF2b3JpdGVzUmVwb3NpdG9yeS5leGlzdHMoe1xuXHRcdFx0XHR3aGVyZToge1xuXHRcdFx0XHRcdG5vdGVJZDogbm90ZS5pZCxcblx0XHRcdFx0XHR1c2VySWQ6IG1lLmlkLFxuXHRcdFx0XHR9LFxuXHRcdFx0fSk7XG5cblx0XHRcdGlmIChleGlzdCkge1xuXHRcdFx0XHR0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMuYWxyZWFkeUZhdm9yaXRlZCk7XG5cdFx0XHR9XG5cblx0XHRcdC8vIENyZWF0ZSBmYXZvcml0ZVxuXHRcdFx0YXdhaXQgdGhpcy5ub3RlRmF2b3JpdGVzUmVwb3NpdG9yeS5pbnNlcnQoe1xuXHRcdFx0XHRpZDogdGhpcy5pZFNlcnZpY2UuZ2VuKCksXG5cdFx0XHRcdG5vdGVJZDogbm90ZS5pZCxcblx0XHRcdFx0dXNlcklkOiBtZS5pZCxcblx0XHRcdH0pO1xuXG5cdFx0XHRpZiAobm90ZS51c2VySG9zdCA9PSBudWxsICYmIG5vdGUudXNlcklkICE9PSBtZS5pZCkge1xuXHRcdFx0XHR0aGlzLmFjaGlldmVtZW50U2VydmljZS5jcmVhdGUobm90ZS51c2VySWQsICdteU5vdGVGYXZvcml0ZWQxJyk7XG5cdFx0XHR9XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwibXMiLCJJZFNlcnZpY2UiLCJFbmRwb2ludCIsIkdldHRlclNlcnZpY2UiLCJESSIsIkFjaGlldmVtZW50U2VydmljZSIsIkFwaUVycm9yIiwibWV0YSIsInRhZ3MiLCJyZXF1aXJlQ3JlZGVudGlhbCIsInByb2hpYml0TW92ZWQiLCJraW5kIiwibGltaXQiLCJkdXJhdGlvbiIsIm1heCIsImVycm9ycyIsIm5vU3VjaE5vdGUiLCJtZXNzYWdlIiwiY29kZSIsImlkIiwiYWxyZWFkeUZhdm9yaXRlZCIsInBhcmFtRGVmIiwidHlwZSIsInByb3BlcnRpZXMiLCJub3RlSWQiLCJmb3JtYXQiLCJyZXF1aXJlZCIsIm5vdGVGYXZvcml0ZXNSZXBvc2l0b3J5IiwiaWRTZXJ2aWNlIiwiZ2V0dGVyU2VydmljZSIsImFjaGlldmVtZW50U2VydmljZSIsInBzIiwibWUiLCJub3RlIiwiZ2V0Tm90ZSIsImNhdGNoIiwiZXJyIiwiZXhpc3QiLCJleGlzdHMiLCJ3aGVyZSIsInVzZXJJZCIsImluc2VydCIsImdlbiIsInVzZXJIb3N0IiwiY3JlYXRlIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUNwRCxPQUFPQyxRQUFRLEtBQUs7QUFFcEIsU0FBU0MsU0FBUyxRQUFRLG1DQUFzQjtBQUNoRCxTQUFTQyxRQUFRLFFBQVEsNEJBQWdDO0FBQ3pELFNBQVNDLGFBQWEsUUFBUSw0QkFBZ0M7QUFDOUQsU0FBU0MsRUFBRSxRQUFRLCtCQUFrQjtBQUNyQyxTQUFTQyxrQkFBa0IsUUFBUSw0Q0FBK0I7QUFDbEUsU0FBU0MsUUFBUSxRQUFRLG9CQUFvQjtBQUU3QyxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLE1BQU07UUFBQztRQUFTO0tBQVk7SUFFNUJDLG1CQUFtQjtJQUNuQkMsZUFBZTtJQUVmQyxNQUFNO0lBRU5DLE9BQU87UUFDTkMsVUFBVWIsR0FBRztRQUNiYyxLQUFLO0lBQ047SUFFQUMsUUFBUTtRQUNQQyxZQUFZO1lBQ1hDLFNBQVM7WUFDVEMsTUFBTTtZQUNOQyxJQUFJO1FBQ0w7UUFFQUMsa0JBQWtCO1lBQ2pCSCxTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtRQUNMO0lBQ0Q7QUFDRCxFQUFXO0FBRVgsT0FBTyxNQUFNRSxXQUFXO0lBQ3ZCQyxNQUFNO0lBQ05DLFlBQVk7UUFDWEMsUUFBUTtZQUFFRixNQUFNO1lBQVVHLFFBQVE7UUFBYTtJQUNoRDtJQUNBQyxVQUFVO1FBQUM7S0FBUztBQUNyQixFQUFXO0FBR1gsZUFBZSxxQkFBY3hCOzs7OztJQUM1QixZQUNDLEFBQ1F5Qix1QkFBZ0QsRUFFeEQsQUFBUUMsU0FBb0IsRUFDNUIsQUFBUUMsYUFBNEIsRUFDcEMsQUFBUUMsa0JBQXNDLENBQzdDO1FBQ0QsS0FBSyxDQUFDdkIsTUFBTWMsVUFBVSxPQUFPVSxJQUFJQztZQUNoQyxnQkFBZ0I7WUFDaEIsTUFBTUMsT0FBTyxNQUFNLElBQUksQ0FBQ0osYUFBYSxDQUFDSyxPQUFPLENBQUNILEdBQUdQLE1BQU0sRUFBRVcsS0FBSyxDQUFDQyxDQUFBQTtnQkFDOUQsSUFBSUEsSUFBSWpCLEVBQUUsS0FBSyx3Q0FBd0MsTUFBTSxJQUFJYixTQUFTQyxLQUFLUSxNQUFNLENBQUNDLFVBQVU7Z0JBQ2hHLE1BQU1vQjtZQUNQO1lBRUEsdUJBQXVCO1lBQ3ZCLE1BQU1DLFFBQVEsTUFBTSxJQUFJLENBQUNWLHVCQUF1QixDQUFDVyxNQUFNLENBQUM7Z0JBQ3ZEQyxPQUFPO29CQUNOZixRQUFRUyxLQUFLZCxFQUFFO29CQUNmcUIsUUFBUVIsR0FBR2IsRUFBRTtnQkFDZDtZQUNEO1lBRUEsSUFBSWtCLE9BQU87Z0JBQ1YsTUFBTSxJQUFJL0IsU0FBU0MsS0FBS1EsTUFBTSxDQUFDSyxnQkFBZ0I7WUFDaEQ7WUFFQSxrQkFBa0I7WUFDbEIsTUFBTSxJQUFJLENBQUNPLHVCQUF1QixDQUFDYyxNQUFNLENBQUM7Z0JBQ3pDdEIsSUFBSSxJQUFJLENBQUNTLFNBQVMsQ0FBQ2MsR0FBRztnQkFDdEJsQixRQUFRUyxLQUFLZCxFQUFFO2dCQUNmcUIsUUFBUVIsR0FBR2IsRUFBRTtZQUNkO1lBRUEsSUFBSWMsS0FBS1UsUUFBUSxJQUFJLFFBQVFWLEtBQUtPLE1BQU0sS0FBS1IsR0FBR2IsRUFBRSxFQUFFO2dCQUNuRCxJQUFJLENBQUNXLGtCQUFrQixDQUFDYyxNQUFNLENBQUNYLEtBQUtPLE1BQU0sRUFBRTtZQUM3QztRQUNELFNBbkNRYiwwQkFBQUEsOEJBRUFDLFlBQUFBLGdCQUNBQyxnQkFBQUEsb0JBQ0FDLHFCQUFBQTtJQWdDVDtBQUNEOzs7MkJBdENhSCJ9