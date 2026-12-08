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
    requireCredential: true,
    secure: true
};
export const paramDef = {
    anyOf: [
        {
            type: 'object',
            properties: {
                tokenId: {
                    type: 'string',
                    format: 'misskey:id'
                }
            },
            required: [
                'tokenId'
            ]
        },
        {
            type: 'object',
            properties: {
                token: {
                    type: 'string',
                    nullable: true
                }
            },
            required: [
                'token'
            ]
        }
    ]
};
export default class _class extends Endpoint {
    accessTokensRepository;
    constructor(accessTokensRepository){
        super(meta, paramDef, async (ps, me)=>{
            if ('tokenId' in ps) {
                const tokenExist = await this.accessTokensRepository.exists({
                    where: {
                        id: ps.tokenId
                    }
                });
                if (tokenExist) {
                    await this.accessTokensRepository.delete({
                        id: ps.tokenId,
                        userId: me.id
                    });
                }
            } else if (ps.token) {
                const tokenExist = await this.accessTokensRepository.exists({
                    where: {
                        token: ps.token
                    }
                });
                if (tokenExist) {
                    await this.accessTokensRepository.delete({
                        token: ps.token,
                        userId: me.id
                    });
                }
            }
        }), this.accessTokensRepository = accessTokensRepository;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.accessTokensRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof AccessTokensRepository === "undefined" ? Object : AccessTokensRepository
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9pL3Jldm9rZS10b2tlbi50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgdHlwZSB7IEFjY2Vzc1Rva2Vuc1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcblxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdHJlcXVpcmVDcmVkZW50aWFsOiB0cnVlLFxuXG5cdHNlY3VyZTogdHJ1ZSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0YW55T2Y6IFtcblx0XHR7XG5cdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdHByb3BlcnRpZXM6IHtcblx0XHRcdFx0dG9rZW5JZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcgfSxcblx0XHRcdH0sXG5cdFx0XHRyZXF1aXJlZDogWyd0b2tlbklkJ10sXG5cdFx0fSxcblx0XHR7XG5cdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdHByb3BlcnRpZXM6IHtcblx0XHRcdFx0dG9rZW46IHsgdHlwZTogJ3N0cmluZycsIG51bGxhYmxlOiB0cnVlIH0sXG5cdFx0XHR9LFxuXHRcdFx0cmVxdWlyZWQ6IFsndG9rZW4nXSxcblx0XHR9LFxuXHRdLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkuYWNjZXNzVG9rZW5zUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIGFjY2Vzc1Rva2Vuc1JlcG9zaXRvcnk6IEFjY2Vzc1Rva2Vuc1JlcG9zaXRvcnksXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHRpZiAoJ3Rva2VuSWQnIGluIHBzKSB7XG5cdFx0XHRcdGNvbnN0IHRva2VuRXhpc3QgPSBhd2FpdCB0aGlzLmFjY2Vzc1Rva2Vuc1JlcG9zaXRvcnkuZXhpc3RzKHsgd2hlcmU6IHsgaWQ6IHBzLnRva2VuSWQgfSB9KTtcblxuXHRcdFx0XHRpZiAodG9rZW5FeGlzdCkge1xuXHRcdFx0XHRcdGF3YWl0IHRoaXMuYWNjZXNzVG9rZW5zUmVwb3NpdG9yeS5kZWxldGUoe1xuXHRcdFx0XHRcdFx0aWQ6IHBzLnRva2VuSWQsXG5cdFx0XHRcdFx0XHR1c2VySWQ6IG1lLmlkLFxuXHRcdFx0XHRcdH0pO1xuXHRcdFx0XHR9XG5cdFx0XHR9IGVsc2UgaWYgKHBzLnRva2VuKSB7XG5cdFx0XHRcdGNvbnN0IHRva2VuRXhpc3QgPSBhd2FpdCB0aGlzLmFjY2Vzc1Rva2Vuc1JlcG9zaXRvcnkuZXhpc3RzKHsgd2hlcmU6IHsgdG9rZW46IHBzLnRva2VuIH0gfSk7XG5cblx0XHRcdFx0aWYgKHRva2VuRXhpc3QpIHtcblx0XHRcdFx0XHRhd2FpdCB0aGlzLmFjY2Vzc1Rva2Vuc1JlcG9zaXRvcnkuZGVsZXRlKHtcblx0XHRcdFx0XHRcdHRva2VuOiBwcy50b2tlbixcblx0XHRcdFx0XHRcdHVzZXJJZDogbWUuaWQsXG5cdFx0XHRcdFx0fSk7XG5cdFx0XHRcdH1cblx0XHRcdH1cblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdCIsIkluamVjdGFibGUiLCJFbmRwb2ludCIsIkRJIiwibWV0YSIsInJlcXVpcmVDcmVkZW50aWFsIiwic2VjdXJlIiwicGFyYW1EZWYiLCJhbnlPZiIsInR5cGUiLCJwcm9wZXJ0aWVzIiwidG9rZW5JZCIsImZvcm1hdCIsInJlcXVpcmVkIiwidG9rZW4iLCJudWxsYWJsZSIsImFjY2Vzc1Rva2Vuc1JlcG9zaXRvcnkiLCJwcyIsIm1lIiwidG9rZW5FeGlzdCIsImV4aXN0cyIsIndoZXJlIiwiaWQiLCJkZWxldGUiLCJ1c2VySWQiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsTUFBTSxFQUFFQyxVQUFVLFFBQVEsaUJBQWlCO0FBQ3BELFNBQVNDLFFBQVEsUUFBUSx5QkFBZ0M7QUFFekQsU0FBU0MsRUFBRSxRQUFRLDRCQUFrQjtBQUVyQyxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLG1CQUFtQjtJQUVuQkMsUUFBUTtBQUNULEVBQVc7QUFFWCxPQUFPLE1BQU1DLFdBQVc7SUFDdkJDLE9BQU87UUFDTjtZQUNDQyxNQUFNO1lBQ05DLFlBQVk7Z0JBQ1hDLFNBQVM7b0JBQUVGLE1BQU07b0JBQVVHLFFBQVE7Z0JBQWE7WUFDakQ7WUFDQUMsVUFBVTtnQkFBQzthQUFVO1FBQ3RCO1FBQ0E7WUFDQ0osTUFBTTtZQUNOQyxZQUFZO2dCQUNYSSxPQUFPO29CQUFFTCxNQUFNO29CQUFVTSxVQUFVO2dCQUFLO1lBQ3pDO1lBQ0FGLFVBQVU7Z0JBQUM7YUFBUTtRQUNwQjtLQUNBO0FBQ0YsRUFBVztBQUdYLGVBQWUscUJBQWNYOztJQUM1QixZQUNDLEFBQ1FjLHNCQUE4QyxDQUNyRDtRQUNELEtBQUssQ0FBQ1osTUFBTUcsVUFBVSxPQUFPVSxJQUFJQztZQUNoQyxJQUFJLGFBQWFELElBQUk7Z0JBQ3BCLE1BQU1FLGFBQWEsTUFBTSxJQUFJLENBQUNILHNCQUFzQixDQUFDSSxNQUFNLENBQUM7b0JBQUVDLE9BQU87d0JBQUVDLElBQUlMLEdBQUdOLE9BQU87b0JBQUM7Z0JBQUU7Z0JBRXhGLElBQUlRLFlBQVk7b0JBQ2YsTUFBTSxJQUFJLENBQUNILHNCQUFzQixDQUFDTyxNQUFNLENBQUM7d0JBQ3hDRCxJQUFJTCxHQUFHTixPQUFPO3dCQUNkYSxRQUFRTixHQUFHSSxFQUFFO29CQUNkO2dCQUNEO1lBQ0QsT0FBTyxJQUFJTCxHQUFHSCxLQUFLLEVBQUU7Z0JBQ3BCLE1BQU1LLGFBQWEsTUFBTSxJQUFJLENBQUNILHNCQUFzQixDQUFDSSxNQUFNLENBQUM7b0JBQUVDLE9BQU87d0JBQUVQLE9BQU9HLEdBQUdILEtBQUs7b0JBQUM7Z0JBQUU7Z0JBRXpGLElBQUlLLFlBQVk7b0JBQ2YsTUFBTSxJQUFJLENBQUNILHNCQUFzQixDQUFDTyxNQUFNLENBQUM7d0JBQ3hDVCxPQUFPRyxHQUFHSCxLQUFLO3dCQUNmVSxRQUFRTixHQUFHSSxFQUFFO29CQUNkO2dCQUNEO1lBQ0Q7UUFDRCxTQXRCUU4seUJBQUFBO0lBdUJUO0FBQ0Q7OzsyQkF6QmFBIn0=