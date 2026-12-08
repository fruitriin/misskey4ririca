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
import { PageEntityService } from "../../../../core/entities/PageEntityService.js";
import { DI } from "../../../../di-symbols.js";
export const meta = {
    tags: [
        'pages'
    ],
    requireCredential: false,
    res: {
        type: 'array',
        optional: false,
        nullable: false,
        items: {
            type: 'object',
            optional: false,
            nullable: false,
            ref: 'Page'
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {},
    required: []
};
export default class _class extends Endpoint {
    pagesRepository;
    pageEntityService;
    constructor(pagesRepository, pageEntityService){
        super(meta, paramDef, async (ps, me)=>{
            const query = this.pagesRepository.createQueryBuilder('page').where('page.visibility = \'public\'').andWhere('page.likedCount > 0').orderBy('page.likedCount', 'DESC');
            const pages = await query.limit(10).getMany();
            return await this.pageEntityService.packMany(pages, me);
        }), this.pagesRepository = pagesRepository, this.pageEntityService = pageEntityService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.pagesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof PagesRepository === "undefined" ? Object : PagesRepository,
        typeof PageEntityService === "undefined" ? Object : PageEntityService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9wYWdlcy9mZWF0dXJlZC50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHR5cGUgeyBQYWdlc1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHsgUGFnZUVudGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvZW50aXRpZXMvUGFnZUVudGl0eVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0dGFnczogWydwYWdlcyddLFxuXG5cdHJlcXVpcmVDcmVkZW50aWFsOiBmYWxzZSxcblxuXHRyZXM6IHtcblx0XHR0eXBlOiAnYXJyYXknLFxuXHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdGl0ZW1zOiB7XG5cdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0cmVmOiAnUGFnZScsXG5cdFx0fSxcblx0fSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHt9LFxuXHRyZXF1aXJlZDogW10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5wYWdlc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBwYWdlc1JlcG9zaXRvcnk6IFBhZ2VzUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgcGFnZUVudGl0eVNlcnZpY2U6IFBhZ2VFbnRpdHlTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzLCBtZSkgPT4ge1xuXHRcdFx0Y29uc3QgcXVlcnkgPSB0aGlzLnBhZ2VzUmVwb3NpdG9yeS5jcmVhdGVRdWVyeUJ1aWxkZXIoJ3BhZ2UnKVxuXHRcdFx0XHQud2hlcmUoJ3BhZ2UudmlzaWJpbGl0eSA9IFxcJ3B1YmxpY1xcJycpXG5cdFx0XHRcdC5hbmRXaGVyZSgncGFnZS5saWtlZENvdW50ID4gMCcpXG5cdFx0XHRcdC5vcmRlckJ5KCdwYWdlLmxpa2VkQ291bnQnLCAnREVTQycpO1xuXG5cdFx0XHRjb25zdCBwYWdlcyA9IGF3YWl0IHF1ZXJ5LmxpbWl0KDEwKS5nZXRNYW55KCk7XG5cblx0XHRcdHJldHVybiBhd2FpdCB0aGlzLnBhZ2VFbnRpdHlTZXJ2aWNlLnBhY2tNYW55KHBhZ2VzLCBtZSk7XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwiRW5kcG9pbnQiLCJQYWdlRW50aXR5U2VydmljZSIsIkRJIiwibWV0YSIsInRhZ3MiLCJyZXF1aXJlQ3JlZGVudGlhbCIsInJlcyIsInR5cGUiLCJvcHRpb25hbCIsIm51bGxhYmxlIiwiaXRlbXMiLCJyZWYiLCJwYXJhbURlZiIsInByb3BlcnRpZXMiLCJyZXF1aXJlZCIsInBhZ2VzUmVwb3NpdG9yeSIsInBhZ2VFbnRpdHlTZXJ2aWNlIiwicHMiLCJtZSIsInF1ZXJ5IiwiY3JlYXRlUXVlcnlCdWlsZGVyIiwid2hlcmUiLCJhbmRXaGVyZSIsIm9yZGVyQnkiLCJwYWdlcyIsImxpbWl0IiwiZ2V0TWFueSIsInBhY2tNYW55Il0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUVwRCxTQUFTQyxRQUFRLFFBQVEseUJBQWdDO0FBQ3pELFNBQVNDLGlCQUFpQixRQUFRLGlEQUF1QztBQUN6RSxTQUFTQyxFQUFFLFFBQVEsNEJBQWtCO0FBRXJDLE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsTUFBTTtRQUFDO0tBQVE7SUFFZkMsbUJBQW1CO0lBRW5CQyxLQUFLO1FBQ0pDLE1BQU07UUFDTkMsVUFBVTtRQUFPQyxVQUFVO1FBQzNCQyxPQUFPO1lBQ05ILE1BQU07WUFDTkMsVUFBVTtZQUFPQyxVQUFVO1lBQzNCRSxLQUFLO1FBQ047SUFDRDtBQUNELEVBQVc7QUFFWCxPQUFPLE1BQU1DLFdBQVc7SUFDdkJMLE1BQU07SUFDTk0sWUFBWSxDQUFDO0lBQ2JDLFVBQVUsRUFBRTtBQUNiLEVBQVc7QUFHWCxlQUFlLHFCQUFjZDs7O0lBQzVCLFlBQ0MsQUFDUWUsZUFBZ0MsRUFFeEMsQUFBUUMsaUJBQW9DLENBQzNDO1FBQ0QsS0FBSyxDQUFDYixNQUFNUyxVQUFVLE9BQU9LLElBQUlDO1lBQ2hDLE1BQU1DLFFBQVEsSUFBSSxDQUFDSixlQUFlLENBQUNLLGtCQUFrQixDQUFDLFFBQ3BEQyxLQUFLLENBQUMsZ0NBQ05DLFFBQVEsQ0FBQyx1QkFDVEMsT0FBTyxDQUFDLG1CQUFtQjtZQUU3QixNQUFNQyxRQUFRLE1BQU1MLE1BQU1NLEtBQUssQ0FBQyxJQUFJQyxPQUFPO1lBRTNDLE9BQU8sTUFBTSxJQUFJLENBQUNWLGlCQUFpQixDQUFDVyxRQUFRLENBQUNILE9BQU9OO1FBQ3JELFNBYlFILGtCQUFBQSxzQkFFQUMsb0JBQUFBO0lBWVQ7QUFDRDs7OzJCQWhCYUQifQ==