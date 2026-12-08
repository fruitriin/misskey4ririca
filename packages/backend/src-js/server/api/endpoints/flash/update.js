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
 */ import ms from "ms";
import { Inject, Injectable } from "@nestjs/common";
import { Endpoint } from "../../endpoint-base.js";
import { DI } from "../../../../di-symbols.js";
import { ApiError } from "../../error.js";
export const meta = {
    tags: [
        'flash'
    ],
    requireCredential: true,
    prohibitMoved: true,
    kind: 'write:flash',
    limit: {
        duration: ms('1hour'),
        max: 300
    },
    errors: {
        noSuchFlash: {
            message: 'No such flash.',
            code: 'NO_SUCH_FLASH',
            id: '611e13d2-309e-419a-a5e4-e0422da39b02'
        },
        accessDenied: {
            message: 'Access denied.',
            code: 'ACCESS_DENIED',
            id: '08e60c88-5948-478e-a132-02ec701d67b2'
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        flashId: {
            type: 'string',
            format: 'misskey:id'
        },
        title: {
            type: 'string'
        },
        summary: {
            type: 'string'
        },
        script: {
            type: 'string'
        },
        permissions: {
            type: 'array',
            items: {
                type: 'string'
            }
        },
        visibility: {
            type: 'string',
            enum: [
                'public',
                'private'
            ]
        }
    },
    required: [
        'flashId'
    ]
};
export default class _class extends Endpoint {
    flashsRepository;
    constructor(flashsRepository){
        super(meta, paramDef, async (ps, me)=>{
            const flash = await this.flashsRepository.findOneBy({
                id: ps.flashId
            });
            if (flash == null) {
                throw new ApiError(meta.errors.noSuchFlash);
            }
            if (flash.userId !== me.id) {
                throw new ApiError(meta.errors.accessDenied);
            }
            await this.flashsRepository.update(flash.id, {
                updatedAt: new Date(),
                ...Object.fromEntries(Object.entries(ps).filter(([key, val])=>key !== 'flashId' && Object.hasOwn(paramDef.properties, key)))
            });
        }), this.flashsRepository = flashsRepository;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.flashsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof FlashsRepository === "undefined" ? Object : FlashsRepository
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9mbGFzaC91cGRhdGUudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCBtcyBmcm9tICdtcyc7XG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgdHlwZSB7IEZsYXNoc1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHsgQXBpRXJyb3IgfSBmcm9tICcuLi8uLi9lcnJvci5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ2ZsYXNoJ10sXG5cblx0cmVxdWlyZUNyZWRlbnRpYWw6IHRydWUsXG5cblx0cHJvaGliaXRNb3ZlZDogdHJ1ZSxcblxuXHRraW5kOiAnd3JpdGU6Zmxhc2gnLFxuXG5cdGxpbWl0OiB7XG5cdFx0ZHVyYXRpb246IG1zKCcxaG91cicpLFxuXHRcdG1heDogMzAwLFxuXHR9LFxuXG5cdGVycm9yczoge1xuXHRcdG5vU3VjaEZsYXNoOiB7XG5cdFx0XHRtZXNzYWdlOiAnTm8gc3VjaCBmbGFzaC4nLFxuXHRcdFx0Y29kZTogJ05PX1NVQ0hfRkxBU0gnLFxuXHRcdFx0aWQ6ICc2MTFlMTNkMi0zMDllLTQxOWEtYTVlNC1lMDQyMmRhMzliMDInLFxuXHRcdH0sXG5cblx0XHRhY2Nlc3NEZW5pZWQ6IHtcblx0XHRcdG1lc3NhZ2U6ICdBY2Nlc3MgZGVuaWVkLicsXG5cdFx0XHRjb2RlOiAnQUNDRVNTX0RFTklFRCcsXG5cdFx0XHRpZDogJzA4ZTYwYzg4LTU5NDgtNDc4ZS1hMTMyLTAyZWM3MDFkNjdiMicsXG5cdFx0fSxcblx0fSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHRmbGFzaElkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJyB9LFxuXHRcdHRpdGxlOiB7IHR5cGU6ICdzdHJpbmcnIH0sXG5cdFx0c3VtbWFyeTogeyB0eXBlOiAnc3RyaW5nJyB9LFxuXHRcdHNjcmlwdDogeyB0eXBlOiAnc3RyaW5nJyB9LFxuXHRcdHBlcm1pc3Npb25zOiB7IHR5cGU6ICdhcnJheScsIGl0ZW1zOiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHR9IH0sXG5cdFx0dmlzaWJpbGl0eTogeyB0eXBlOiAnc3RyaW5nJywgZW51bTogWydwdWJsaWMnLCAncHJpdmF0ZSddIH0sXG5cdH0sXG5cdHJlcXVpcmVkOiBbJ2ZsYXNoSWQnXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLmZsYXNoc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBmbGFzaHNSZXBvc2l0b3J5OiBGbGFzaHNSZXBvc2l0b3J5LFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzLCBtZSkgPT4ge1xuXHRcdFx0Y29uc3QgZmxhc2ggPSBhd2FpdCB0aGlzLmZsYXNoc1JlcG9zaXRvcnkuZmluZE9uZUJ5KHsgaWQ6IHBzLmZsYXNoSWQgfSk7XG5cdFx0XHRpZiAoZmxhc2ggPT0gbnVsbCkge1xuXHRcdFx0XHR0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMubm9TdWNoRmxhc2gpO1xuXHRcdFx0fVxuXHRcdFx0aWYgKGZsYXNoLnVzZXJJZCAhPT0gbWUuaWQpIHtcblx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLmFjY2Vzc0RlbmllZCk7XG5cdFx0XHR9XG5cblx0XHRcdGF3YWl0IHRoaXMuZmxhc2hzUmVwb3NpdG9yeS51cGRhdGUoZmxhc2guaWQsIHtcblx0XHRcdFx0dXBkYXRlZEF0OiBuZXcgRGF0ZSgpLFxuXHRcdFx0XHQuLi5PYmplY3QuZnJvbUVudHJpZXMoXG5cdFx0XHRcdFx0T2JqZWN0LmVudHJpZXMocHMpLmZpbHRlcihcblx0XHRcdFx0XHRcdChba2V5LCB2YWxdKSA9PiAoa2V5ICE9PSAnZmxhc2hJZCcpICYmIE9iamVjdC5oYXNPd24ocGFyYW1EZWYucHJvcGVydGllcywga2V5KSxcblx0XHRcdFx0XHQpLFxuXHRcdFx0XHQpLFxuXHRcdFx0fSk7XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJtcyIsIkluamVjdCIsIkluamVjdGFibGUiLCJFbmRwb2ludCIsIkRJIiwiQXBpRXJyb3IiLCJtZXRhIiwidGFncyIsInJlcXVpcmVDcmVkZW50aWFsIiwicHJvaGliaXRNb3ZlZCIsImtpbmQiLCJsaW1pdCIsImR1cmF0aW9uIiwibWF4IiwiZXJyb3JzIiwibm9TdWNoRmxhc2giLCJtZXNzYWdlIiwiY29kZSIsImlkIiwiYWNjZXNzRGVuaWVkIiwicGFyYW1EZWYiLCJ0eXBlIiwicHJvcGVydGllcyIsImZsYXNoSWQiLCJmb3JtYXQiLCJ0aXRsZSIsInN1bW1hcnkiLCJzY3JpcHQiLCJwZXJtaXNzaW9ucyIsIml0ZW1zIiwidmlzaWJpbGl0eSIsImVudW0iLCJyZXF1aXJlZCIsImZsYXNoc1JlcG9zaXRvcnkiLCJwcyIsIm1lIiwiZmxhc2giLCJmaW5kT25lQnkiLCJ1c2VySWQiLCJ1cGRhdGUiLCJ1cGRhdGVkQXQiLCJEYXRlIiwiT2JqZWN0IiwiZnJvbUVudHJpZXMiLCJlbnRyaWVzIiwiZmlsdGVyIiwia2V5IiwidmFsIiwiaGFzT3duIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELE9BQU9BLFFBQVEsS0FBSztBQUNwQixTQUFTQyxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFFcEQsU0FBU0MsUUFBUSxRQUFRLHlCQUFnQztBQUN6RCxTQUFTQyxFQUFFLFFBQVEsNEJBQWtCO0FBQ3JDLFNBQVNDLFFBQVEsUUFBUSxpQkFBaUI7QUFFMUMsT0FBTyxNQUFNQyxPQUFPO0lBQ25CQyxNQUFNO1FBQUM7S0FBUTtJQUVmQyxtQkFBbUI7SUFFbkJDLGVBQWU7SUFFZkMsTUFBTTtJQUVOQyxPQUFPO1FBQ05DLFVBQVVaLEdBQUc7UUFDYmEsS0FBSztJQUNOO0lBRUFDLFFBQVE7UUFDUEMsYUFBYTtZQUNaQyxTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtRQUNMO1FBRUFDLGNBQWM7WUFDYkgsU0FBUztZQUNUQyxNQUFNO1lBQ05DLElBQUk7UUFDTDtJQUNEO0FBQ0QsRUFBVztBQUVYLE9BQU8sTUFBTUUsV0FBVztJQUN2QkMsTUFBTTtJQUNOQyxZQUFZO1FBQ1hDLFNBQVM7WUFBRUYsTUFBTTtZQUFVRyxRQUFRO1FBQWE7UUFDaERDLE9BQU87WUFBRUosTUFBTTtRQUFTO1FBQ3hCSyxTQUFTO1lBQUVMLE1BQU07UUFBUztRQUMxQk0sUUFBUTtZQUFFTixNQUFNO1FBQVM7UUFDekJPLGFBQWE7WUFBRVAsTUFBTTtZQUFTUSxPQUFPO2dCQUNwQ1IsTUFBTTtZQUNQO1FBQUU7UUFDRlMsWUFBWTtZQUFFVCxNQUFNO1lBQVVVLE1BQU07Z0JBQUM7Z0JBQVU7YUFBVTtRQUFDO0lBQzNEO0lBQ0FDLFVBQVU7UUFBQztLQUFVO0FBQ3RCLEVBQVc7QUFHWCxlQUFlLHFCQUFjN0I7O0lBQzVCLFlBQ0MsQUFDUThCLGdCQUFrQyxDQUN6QztRQUNELEtBQUssQ0FBQzNCLE1BQU1jLFVBQVUsT0FBT2MsSUFBSUM7WUFDaEMsTUFBTUMsUUFBUSxNQUFNLElBQUksQ0FBQ0gsZ0JBQWdCLENBQUNJLFNBQVMsQ0FBQztnQkFBRW5CLElBQUlnQixHQUFHWCxPQUFPO1lBQUM7WUFDckUsSUFBSWEsU0FBUyxNQUFNO2dCQUNsQixNQUFNLElBQUkvQixTQUFTQyxLQUFLUSxNQUFNLENBQUNDLFdBQVc7WUFDM0M7WUFDQSxJQUFJcUIsTUFBTUUsTUFBTSxLQUFLSCxHQUFHakIsRUFBRSxFQUFFO2dCQUMzQixNQUFNLElBQUliLFNBQVNDLEtBQUtRLE1BQU0sQ0FBQ0ssWUFBWTtZQUM1QztZQUVBLE1BQU0sSUFBSSxDQUFDYyxnQkFBZ0IsQ0FBQ00sTUFBTSxDQUFDSCxNQUFNbEIsRUFBRSxFQUFFO2dCQUM1Q3NCLFdBQVcsSUFBSUM7Z0JBQ2YsR0FBR0MsT0FBT0MsV0FBVyxDQUNwQkQsT0FBT0UsT0FBTyxDQUFDVixJQUFJVyxNQUFNLENBQ3hCLENBQUMsQ0FBQ0MsS0FBS0MsSUFBSSxHQUFLLEFBQUNELFFBQVEsYUFBY0osT0FBT00sTUFBTSxDQUFDNUIsU0FBU0UsVUFBVSxFQUFFd0IsTUFFM0U7WUFDRjtRQUNELFNBbkJRYixtQkFBQUE7SUFvQlQ7QUFDRDs7OzJCQXRCYUEifQ==