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
import { NoteEntityService } from "../../../../core/entities/NoteEntityService.js";
export const meta = {
    tags: [
        'notes'
    ],
    requireCredential: false,
    res: {
        type: 'array',
        optional: false,
        nullable: false,
        items: {
            type: 'object',
            properties: {
                id: {
                    type: 'string',
                    optional: false,
                    nullable: false
                },
                reactions: {
                    type: 'object',
                    optional: false,
                    nullable: false,
                    additionalProperties: {
                        type: 'number'
                    }
                },
                reactionEmojis: {
                    type: 'object',
                    optional: false,
                    nullable: false,
                    additionalProperties: {
                        type: 'string'
                    }
                }
            }
        }
    },
    errors: {}
};
export const paramDef = {
    type: 'object',
    properties: {
        noteIds: {
            type: 'array',
            items: {
                type: 'string',
                format: 'misskey:id'
            },
            maxItems: 100,
            minItems: 1
        }
    },
    required: [
        'noteIds'
    ]
};
export default class _class extends Endpoint {
    noteEntityService;
    constructor(noteEntityService){
        super(meta, paramDef, async (ps, me)=>{
            return await this.noteEntityService.fetchDiffs(ps.noteIds);
        }), this.noteEntityService = noteEntityService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof NoteEntityService === "undefined" ? Object : NoteEntityService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9ub3Rlcy9zaG93LXBhcnRpYWwtYnVsay50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHsgTm90ZUVudGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvZW50aXRpZXMvTm90ZUVudGl0eVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgR2V0dGVyU2VydmljZSB9IGZyb20gJ0Avc2VydmVyL2FwaS9HZXR0ZXJTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEFwaUVycm9yIH0gZnJvbSAnLi4vLi4vZXJyb3IuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0dGFnczogWydub3RlcyddLFxuXG5cdHJlcXVpcmVDcmVkZW50aWFsOiBmYWxzZSxcblxuXHRyZXM6IHtcblx0XHR0eXBlOiAnYXJyYXknLFxuXHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdGl0ZW1zOiB7XG5cdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdHByb3BlcnRpZXM6IHtcblx0XHRcdFx0aWQ6IHtcblx0XHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdFx0fSxcblx0XHRcdFx0cmVhY3Rpb25zOiB7XG5cdFx0XHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdFx0YWRkaXRpb25hbFByb3BlcnRpZXM6IHtcblx0XHRcdFx0XHRcdHR5cGU6ICdudW1iZXInLFxuXHRcdFx0XHRcdH0sXG5cdFx0XHRcdH0sXG5cdFx0XHRcdHJlYWN0aW9uRW1vamlzOiB7XG5cdFx0XHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdFx0YWRkaXRpb25hbFByb3BlcnRpZXM6IHtcblx0XHRcdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRcdH0sXG5cdFx0XHRcdH0sXG5cdFx0XHR9LFxuXHRcdH0sXG5cdH0sXG5cblx0ZXJyb3JzOiB7XG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0bm90ZUlkczogeyB0eXBlOiAnYXJyYXknLCBpdGVtczogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcgfSwgbWF4SXRlbXM6IDEwMCwgbWluSXRlbXM6IDEgfSxcblx0fSxcblx0cmVxdWlyZWQ6IFsnbm90ZUlkcyddLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdHByaXZhdGUgbm90ZUVudGl0eVNlcnZpY2U6IE5vdGVFbnRpdHlTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzLCBtZSkgPT4ge1xuXHRcdFx0cmV0dXJuIGF3YWl0IHRoaXMubm90ZUVudGl0eVNlcnZpY2UuZmV0Y2hEaWZmcyhwcy5ub3RlSWRzKTtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdGFibGUiLCJFbmRwb2ludCIsIk5vdGVFbnRpdHlTZXJ2aWNlIiwibWV0YSIsInRhZ3MiLCJyZXF1aXJlQ3JlZGVudGlhbCIsInJlcyIsInR5cGUiLCJvcHRpb25hbCIsIm51bGxhYmxlIiwiaXRlbXMiLCJwcm9wZXJ0aWVzIiwiaWQiLCJyZWFjdGlvbnMiLCJhZGRpdGlvbmFsUHJvcGVydGllcyIsInJlYWN0aW9uRW1vamlzIiwiZXJyb3JzIiwicGFyYW1EZWYiLCJub3RlSWRzIiwiZm9ybWF0IiwibWF4SXRlbXMiLCJtaW5JdGVtcyIsInJlcXVpcmVkIiwibm90ZUVudGl0eVNlcnZpY2UiLCJwcyIsIm1lIiwiZmV0Y2hEaWZmcyJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsVUFBVSxRQUFRLGlCQUFpQjtBQUM1QyxTQUFTQyxRQUFRLFFBQVEseUJBQWdDO0FBQ3pELFNBQVNDLGlCQUFpQixRQUFRLGlEQUF1QztBQUl6RSxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLE1BQU07UUFBQztLQUFRO0lBRWZDLG1CQUFtQjtJQUVuQkMsS0FBSztRQUNKQyxNQUFNO1FBQ05DLFVBQVU7UUFBT0MsVUFBVTtRQUMzQkMsT0FBTztZQUNOSCxNQUFNO1lBQ05JLFlBQVk7Z0JBQ1hDLElBQUk7b0JBQ0hMLE1BQU07b0JBQ05DLFVBQVU7b0JBQU9DLFVBQVU7Z0JBQzVCO2dCQUNBSSxXQUFXO29CQUNWTixNQUFNO29CQUNOQyxVQUFVO29CQUFPQyxVQUFVO29CQUMzQkssc0JBQXNCO3dCQUNyQlAsTUFBTTtvQkFDUDtnQkFDRDtnQkFDQVEsZ0JBQWdCO29CQUNmUixNQUFNO29CQUNOQyxVQUFVO29CQUFPQyxVQUFVO29CQUMzQkssc0JBQXNCO3dCQUNyQlAsTUFBTTtvQkFDUDtnQkFDRDtZQUNEO1FBQ0Q7SUFDRDtJQUVBUyxRQUFRLENBQ1I7QUFDRCxFQUFXO0FBRVgsT0FBTyxNQUFNQyxXQUFXO0lBQ3ZCVixNQUFNO0lBQ05JLFlBQVk7UUFDWE8sU0FBUztZQUFFWCxNQUFNO1lBQVNHLE9BQU87Z0JBQUVILE1BQU07Z0JBQVVZLFFBQVE7WUFBYTtZQUFHQyxVQUFVO1lBQUtDLFVBQVU7UUFBRTtJQUN2RztJQUNBQyxVQUFVO1FBQUM7S0FBVTtBQUN0QixFQUFXO0FBR1gsZUFBZSxxQkFBY3JCOztJQUM1QixZQUNDLEFBQVFzQixpQkFBb0MsQ0FDM0M7UUFDRCxLQUFLLENBQUNwQixNQUFNYyxVQUFVLE9BQU9PLElBQUlDO1lBQ2hDLE9BQU8sTUFBTSxJQUFJLENBQUNGLGlCQUFpQixDQUFDRyxVQUFVLENBQUNGLEdBQUdOLE9BQU87UUFDMUQsU0FKUUssb0JBQUFBO0lBS1Q7QUFDRCJ9