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
import { Endpoint } from "../../endpoint-base.js";
import { DI } from "../../../../di-symbols.js";
export const meta = {
    tags: [
        'notes'
    ],
    requireCredential: true,
    kind: 'read:account',
    res: {
        type: 'object',
        optional: false,
        nullable: false,
        properties: {
            isFavorited: {
                type: 'boolean',
                optional: false,
                nullable: false
            },
            isMutedThread: {
                type: 'boolean',
                optional: false,
                nullable: false
            }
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
    notesRepository;
    noteThreadMutingsRepository;
    noteFavoritesRepository;
    constructor(notesRepository, noteThreadMutingsRepository, noteFavoritesRepository){
        super(meta, paramDef, async (ps, me)=>{
            const note = await this.notesRepository.findOneByOrFail({
                id: ps.noteId
            });
            const [favorite, threadMuting] = await Promise.all([
                this.noteFavoritesRepository.count({
                    where: {
                        userId: me.id,
                        noteId: note.id
                    },
                    take: 1
                }),
                this.noteThreadMutingsRepository.count({
                    where: {
                        userId: me.id,
                        threadId: note.threadId ?? note.id
                    },
                    take: 1
                })
            ]);
            return {
                isFavorited: favorite !== 0,
                isMutedThread: threadMuting !== 0
            };
        }), this.notesRepository = notesRepository, this.noteThreadMutingsRepository = noteThreadMutingsRepository, this.noteFavoritesRepository = noteFavoritesRepository;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.notesRepository)),
    _ts_param(1, Inject(DI.noteThreadMutingsRepository)),
    _ts_param(2, Inject(DI.noteFavoritesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof NotesRepository === "undefined" ? Object : NotesRepository,
        typeof NoteThreadMutingsRepository === "undefined" ? Object : NoteThreadMutingsRepository,
        typeof NoteFavoritesRepository === "undefined" ? Object : NoteFavoritesRepository
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9ub3Rlcy9zdGF0ZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHR5cGUgeyBOb3Rlc1JlcG9zaXRvcnksIE5vdGVUaHJlYWRNdXRpbmdzUmVwb3NpdG9yeSwgTm90ZUZhdm9yaXRlc1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0dGFnczogWydub3RlcyddLFxuXG5cdHJlcXVpcmVDcmVkZW50aWFsOiB0cnVlLFxuXHRraW5kOiAncmVhZDphY2NvdW50JyxcblxuXHRyZXM6IHtcblx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRwcm9wZXJ0aWVzOiB7XG5cdFx0XHRpc0Zhdm9yaXRlZDoge1xuXHRcdFx0XHR0eXBlOiAnYm9vbGVhbicsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0fSxcblx0XHRcdGlzTXV0ZWRUaHJlYWQ6IHtcblx0XHRcdFx0dHlwZTogJ2Jvb2xlYW4nLFxuXHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdH0sXG5cdFx0fSxcblx0fSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHRub3RlSWQ6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnIH0sXG5cdH0sXG5cdHJlcXVpcmVkOiBbJ25vdGVJZCddLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkubm90ZXNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgbm90ZXNSZXBvc2l0b3J5OiBOb3Rlc1JlcG9zaXRvcnksXG5cblx0XHRASW5qZWN0KERJLm5vdGVUaHJlYWRNdXRpbmdzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIG5vdGVUaHJlYWRNdXRpbmdzUmVwb3NpdG9yeTogTm90ZVRocmVhZE11dGluZ3NSZXBvc2l0b3J5LFxuXG5cdFx0QEluamVjdChESS5ub3RlRmF2b3JpdGVzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIG5vdGVGYXZvcml0ZXNSZXBvc2l0b3J5OiBOb3RlRmF2b3JpdGVzUmVwb3NpdG9yeSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdGNvbnN0IG5vdGUgPSBhd2FpdCB0aGlzLm5vdGVzUmVwb3NpdG9yeS5maW5kT25lQnlPckZhaWwoeyBpZDogcHMubm90ZUlkIH0pO1xuXG5cdFx0XHRjb25zdCBbZmF2b3JpdGUsIHRocmVhZE11dGluZ10gPSBhd2FpdCBQcm9taXNlLmFsbChbXG5cdFx0XHRcdHRoaXMubm90ZUZhdm9yaXRlc1JlcG9zaXRvcnkuY291bnQoe1xuXHRcdFx0XHRcdHdoZXJlOiB7XG5cdFx0XHRcdFx0XHR1c2VySWQ6IG1lLmlkLFxuXHRcdFx0XHRcdFx0bm90ZUlkOiBub3RlLmlkLFxuXHRcdFx0XHRcdH0sXG5cdFx0XHRcdFx0dGFrZTogMSxcblx0XHRcdFx0fSksXG5cdFx0XHRcdHRoaXMubm90ZVRocmVhZE11dGluZ3NSZXBvc2l0b3J5LmNvdW50KHtcblx0XHRcdFx0XHR3aGVyZToge1xuXHRcdFx0XHRcdFx0dXNlcklkOiBtZS5pZCxcblx0XHRcdFx0XHRcdHRocmVhZElkOiBub3RlLnRocmVhZElkID8/IG5vdGUuaWQsXG5cdFx0XHRcdFx0fSxcblx0XHRcdFx0XHR0YWtlOiAxLFxuXHRcdFx0XHR9KSxcblx0XHRcdF0pO1xuXG5cdFx0XHRyZXR1cm4ge1xuXHRcdFx0XHRpc0Zhdm9yaXRlZDogZmF2b3JpdGUgIT09IDAsXG5cdFx0XHRcdGlzTXV0ZWRUaHJlYWQ6IHRocmVhZE11dGluZyAhPT0gMCxcblx0XHRcdH07XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwiRW5kcG9pbnQiLCJESSIsIm1ldGEiLCJ0YWdzIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJraW5kIiwicmVzIiwidHlwZSIsIm9wdGlvbmFsIiwibnVsbGFibGUiLCJwcm9wZXJ0aWVzIiwiaXNGYXZvcml0ZWQiLCJpc011dGVkVGhyZWFkIiwicGFyYW1EZWYiLCJub3RlSWQiLCJmb3JtYXQiLCJyZXF1aXJlZCIsIm5vdGVzUmVwb3NpdG9yeSIsIm5vdGVUaHJlYWRNdXRpbmdzUmVwb3NpdG9yeSIsIm5vdGVGYXZvcml0ZXNSZXBvc2l0b3J5IiwicHMiLCJtZSIsIm5vdGUiLCJmaW5kT25lQnlPckZhaWwiLCJpZCIsImZhdm9yaXRlIiwidGhyZWFkTXV0aW5nIiwiUHJvbWlzZSIsImFsbCIsImNvdW50Iiwid2hlcmUiLCJ1c2VySWQiLCJ0YWtlIiwidGhyZWFkSWQiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsTUFBTSxFQUFFQyxVQUFVLFFBQVEsaUJBQWlCO0FBRXBELFNBQVNDLFFBQVEsUUFBUSx5QkFBZ0M7QUFDekQsU0FBU0MsRUFBRSxRQUFRLDRCQUFrQjtBQUVyQyxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLE1BQU07UUFBQztLQUFRO0lBRWZDLG1CQUFtQjtJQUNuQkMsTUFBTTtJQUVOQyxLQUFLO1FBQ0pDLE1BQU07UUFDTkMsVUFBVTtRQUFPQyxVQUFVO1FBQzNCQyxZQUFZO1lBQ1hDLGFBQWE7Z0JBQ1pKLE1BQU07Z0JBQ05DLFVBQVU7Z0JBQU9DLFVBQVU7WUFDNUI7WUFDQUcsZUFBZTtnQkFDZEwsTUFBTTtnQkFDTkMsVUFBVTtnQkFBT0MsVUFBVTtZQUM1QjtRQUNEO0lBQ0Q7QUFDRCxFQUFXO0FBRVgsT0FBTyxNQUFNSSxXQUFXO0lBQ3ZCTixNQUFNO0lBQ05HLFlBQVk7UUFDWEksUUFBUTtZQUFFUCxNQUFNO1lBQVVRLFFBQVE7UUFBYTtJQUNoRDtJQUNBQyxVQUFVO1FBQUM7S0FBUztBQUNyQixFQUFXO0FBR1gsZUFBZSxxQkFBY2hCOzs7O0lBQzVCLFlBQ0MsQUFDUWlCLGVBQWdDLEVBRXhDLEFBQ1FDLDJCQUF3RCxFQUVoRSxBQUNRQyx1QkFBZ0QsQ0FDdkQ7UUFDRCxLQUFLLENBQUNqQixNQUFNVyxVQUFVLE9BQU9PLElBQUlDO1lBQ2hDLE1BQU1DLE9BQU8sTUFBTSxJQUFJLENBQUNMLGVBQWUsQ0FBQ00sZUFBZSxDQUFDO2dCQUFFQyxJQUFJSixHQUFHTixNQUFNO1lBQUM7WUFFeEUsTUFBTSxDQUFDVyxVQUFVQyxhQUFhLEdBQUcsTUFBTUMsUUFBUUMsR0FBRyxDQUFDO2dCQUNsRCxJQUFJLENBQUNULHVCQUF1QixDQUFDVSxLQUFLLENBQUM7b0JBQ2xDQyxPQUFPO3dCQUNOQyxRQUFRVixHQUFHRyxFQUFFO3dCQUNiVixRQUFRUSxLQUFLRSxFQUFFO29CQUNoQjtvQkFDQVEsTUFBTTtnQkFDUDtnQkFDQSxJQUFJLENBQUNkLDJCQUEyQixDQUFDVyxLQUFLLENBQUM7b0JBQ3RDQyxPQUFPO3dCQUNOQyxRQUFRVixHQUFHRyxFQUFFO3dCQUNiUyxVQUFVWCxLQUFLVyxRQUFRLElBQUlYLEtBQUtFLEVBQUU7b0JBQ25DO29CQUNBUSxNQUFNO2dCQUNQO2FBQ0E7WUFFRCxPQUFPO2dCQUNOckIsYUFBYWMsYUFBYTtnQkFDMUJiLGVBQWVjLGlCQUFpQjtZQUNqQztRQUNELFNBaENRVCxrQkFBQUEsc0JBR0FDLDhCQUFBQSxrQ0FHQUMsMEJBQUFBO0lBMkJUO0FBQ0Q7OzsyQkFuQ2FGOzJCQUdBQzsyQkFHQUMifQ==