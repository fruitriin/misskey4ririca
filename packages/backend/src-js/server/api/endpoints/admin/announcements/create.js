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
import { Endpoint } from "../../../endpoint-base.js";
import { AnnouncementService } from "../../../../../core/AnnouncementService.js";
export const meta = {
    tags: [
        'admin'
    ],
    requireCredential: true,
    requireModerator: true,
    kind: 'write:admin:announcements',
    res: {
        type: 'object',
        optional: false,
        nullable: false,
        properties: {
            id: {
                type: 'string',
                optional: false,
                nullable: false,
                format: 'id',
                example: 'xxxxxxxxxx'
            },
            createdAt: {
                type: 'string',
                optional: false,
                nullable: false,
                format: 'date-time'
            },
            updatedAt: {
                type: 'string',
                optional: false,
                nullable: true,
                format: 'date-time'
            },
            title: {
                type: 'string',
                optional: false,
                nullable: false
            },
            text: {
                type: 'string',
                optional: false,
                nullable: false
            },
            imageUrl: {
                type: 'string',
                optional: false,
                nullable: true
            }
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        title: {
            type: 'string',
            minLength: 1
        },
        text: {
            type: 'string',
            minLength: 1
        },
        imageUrl: {
            type: 'string',
            nullable: true,
            minLength: 0
        },
        icon: {
            type: 'string',
            enum: [
                'info',
                'warning',
                'error',
                'success'
            ],
            default: 'info'
        },
        display: {
            type: 'string',
            enum: [
                'normal',
                'banner',
                'dialog'
            ],
            default: 'normal'
        },
        forExistingUsers: {
            type: 'boolean',
            default: false
        },
        silence: {
            type: 'boolean',
            default: false
        },
        needConfirmationToRead: {
            type: 'boolean',
            default: false
        },
        userId: {
            type: 'string',
            format: 'misskey:id',
            nullable: true,
            default: null
        }
    },
    required: [
        'title',
        'text',
        'imageUrl'
    ]
};
export default class _class extends Endpoint {
    announcementService;
    constructor(announcementService){
        super(meta, paramDef, async (ps, me)=>{
            const { packed } = await this.announcementService.create({
                updatedAt: null,
                title: ps.title,
                text: ps.text,
                /* eslint-disable-next-line @typescript-eslint/prefer-nullish-coalescing -- 空の文字列の場合、nullを渡すようにするため */ imageUrl: ps.imageUrl || null,
                icon: ps.icon,
                display: ps.display,
                forExistingUsers: ps.forExistingUsers,
                silence: ps.silence,
                needConfirmationToRead: ps.needConfirmationToRead,
                userId: ps.userId
            }, me);
            return packed;
        }), this.announcementService = announcementService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof AnnouncementService === "undefined" ? Object : AnnouncementService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9hZG1pbi9hbm5vdW5jZW1lbnRzL2NyZWF0ZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHsgQW5ub3VuY2VtZW50U2VydmljZSB9IGZyb20gJ0AvY29yZS9Bbm5vdW5jZW1lbnRTZXJ2aWNlLmpzJztcblxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdHRhZ3M6IFsnYWRtaW4nXSxcblxuXHRyZXF1aXJlQ3JlZGVudGlhbDogdHJ1ZSxcblx0cmVxdWlyZU1vZGVyYXRvcjogdHJ1ZSxcblx0a2luZDogJ3dyaXRlOmFkbWluOmFubm91bmNlbWVudHMnLFxuXG5cdHJlczoge1xuXHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdHByb3BlcnRpZXM6IHtcblx0XHRcdGlkOiB7XG5cdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdFx0Zm9ybWF0OiAnaWQnLFxuXHRcdFx0XHRleGFtcGxlOiAneHh4eHh4eHh4eCcsXG5cdFx0XHR9LFxuXHRcdFx0Y3JlYXRlZEF0OiB7XG5cdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdFx0Zm9ybWF0OiAnZGF0ZS10aW1lJyxcblx0XHRcdH0sXG5cdFx0XHR1cGRhdGVkQXQ6IHtcblx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IHRydWUsXG5cdFx0XHRcdGZvcm1hdDogJ2RhdGUtdGltZScsXG5cdFx0XHR9LFxuXHRcdFx0dGl0bGU6IHtcblx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0fSxcblx0XHRcdHRleHQ6IHtcblx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0fSxcblx0XHRcdGltYWdlVXJsOiB7XG5cdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiB0cnVlLFxuXHRcdFx0fSxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdHRpdGxlOiB7IHR5cGU6ICdzdHJpbmcnLCBtaW5MZW5ndGg6IDEgfSxcblx0XHR0ZXh0OiB7IHR5cGU6ICdzdHJpbmcnLCBtaW5MZW5ndGg6IDEgfSxcblx0XHRpbWFnZVVybDogeyB0eXBlOiAnc3RyaW5nJywgbnVsbGFibGU6IHRydWUsIG1pbkxlbmd0aDogMCB9LFxuXHRcdGljb246IHsgdHlwZTogJ3N0cmluZycsIGVudW06IFsnaW5mbycsICd3YXJuaW5nJywgJ2Vycm9yJywgJ3N1Y2Nlc3MnXSwgZGVmYXVsdDogJ2luZm8nIH0sXG5cdFx0ZGlzcGxheTogeyB0eXBlOiAnc3RyaW5nJywgZW51bTogWydub3JtYWwnLCAnYmFubmVyJywgJ2RpYWxvZyddLCBkZWZhdWx0OiAnbm9ybWFsJyB9LFxuXHRcdGZvckV4aXN0aW5nVXNlcnM6IHsgdHlwZTogJ2Jvb2xlYW4nLCBkZWZhdWx0OiBmYWxzZSB9LFxuXHRcdHNpbGVuY2U6IHsgdHlwZTogJ2Jvb2xlYW4nLCBkZWZhdWx0OiBmYWxzZSB9LFxuXHRcdG5lZWRDb25maXJtYXRpb25Ub1JlYWQ6IHsgdHlwZTogJ2Jvb2xlYW4nLCBkZWZhdWx0OiBmYWxzZSB9LFxuXHRcdHVzZXJJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcsIG51bGxhYmxlOiB0cnVlLCBkZWZhdWx0OiBudWxsIH0sXG5cdH0sXG5cdHJlcXVpcmVkOiBbJ3RpdGxlJywgJ3RleHQnLCAnaW1hZ2VVcmwnXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRwcml2YXRlIGFubm91bmNlbWVudFNlcnZpY2U6IEFubm91bmNlbWVudFNlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHRjb25zdCB7IHBhY2tlZCB9ID0gYXdhaXQgdGhpcy5hbm5vdW5jZW1lbnRTZXJ2aWNlLmNyZWF0ZSh7XG5cdFx0XHRcdHVwZGF0ZWRBdDogbnVsbCxcblx0XHRcdFx0dGl0bGU6IHBzLnRpdGxlLFxuXHRcdFx0XHR0ZXh0OiBwcy50ZXh0LFxuXHRcdFx0XHQvKiBlc2xpbnQtZGlzYWJsZS1uZXh0LWxpbmUgQHR5cGVzY3JpcHQtZXNsaW50L3ByZWZlci1udWxsaXNoLWNvYWxlc2NpbmcgLS0g56m644Gu5paH5a2X5YiX44Gu5aC05ZCI44CBbnVsbOOCkua4oeOBmeOCiOOBhuOBq+OBmeOCi+OBn+OCgSAqL1xuXHRcdFx0XHRpbWFnZVVybDogcHMuaW1hZ2VVcmwgfHwgbnVsbCxcblx0XHRcdFx0aWNvbjogcHMuaWNvbixcblx0XHRcdFx0ZGlzcGxheTogcHMuZGlzcGxheSxcblx0XHRcdFx0Zm9yRXhpc3RpbmdVc2VyczogcHMuZm9yRXhpc3RpbmdVc2Vycyxcblx0XHRcdFx0c2lsZW5jZTogcHMuc2lsZW5jZSxcblx0XHRcdFx0bmVlZENvbmZpcm1hdGlvblRvUmVhZDogcHMubmVlZENvbmZpcm1hdGlvblRvUmVhZCxcblx0XHRcdFx0dXNlcklkOiBwcy51c2VySWQsXG5cdFx0XHR9LCBtZSk7XG5cblx0XHRcdHJldHVybiBwYWNrZWQ7XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3RhYmxlIiwiRW5kcG9pbnQiLCJBbm5vdW5jZW1lbnRTZXJ2aWNlIiwibWV0YSIsInRhZ3MiLCJyZXF1aXJlQ3JlZGVudGlhbCIsInJlcXVpcmVNb2RlcmF0b3IiLCJraW5kIiwicmVzIiwidHlwZSIsIm9wdGlvbmFsIiwibnVsbGFibGUiLCJwcm9wZXJ0aWVzIiwiaWQiLCJmb3JtYXQiLCJleGFtcGxlIiwiY3JlYXRlZEF0IiwidXBkYXRlZEF0IiwidGl0bGUiLCJ0ZXh0IiwiaW1hZ2VVcmwiLCJwYXJhbURlZiIsIm1pbkxlbmd0aCIsImljb24iLCJlbnVtIiwiZGVmYXVsdCIsImRpc3BsYXkiLCJmb3JFeGlzdGluZ1VzZXJzIiwic2lsZW5jZSIsIm5lZWRDb25maXJtYXRpb25Ub1JlYWQiLCJ1c2VySWQiLCJyZXF1aXJlZCIsImFubm91bmNlbWVudFNlcnZpY2UiLCJwcyIsIm1lIiwicGFja2VkIiwiY3JlYXRlIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxVQUFVLFFBQVEsaUJBQWlCO0FBQzVDLFNBQVNDLFFBQVEsUUFBUSw0QkFBZ0M7QUFDekQsU0FBU0MsbUJBQW1CLFFBQVEsNkNBQWdDO0FBRXBFLE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsTUFBTTtRQUFDO0tBQVE7SUFFZkMsbUJBQW1CO0lBQ25CQyxrQkFBa0I7SUFDbEJDLE1BQU07SUFFTkMsS0FBSztRQUNKQyxNQUFNO1FBQ05DLFVBQVU7UUFBT0MsVUFBVTtRQUMzQkMsWUFBWTtZQUNYQyxJQUFJO2dCQUNISixNQUFNO2dCQUNOQyxVQUFVO2dCQUFPQyxVQUFVO2dCQUMzQkcsUUFBUTtnQkFDUkMsU0FBUztZQUNWO1lBQ0FDLFdBQVc7Z0JBQ1ZQLE1BQU07Z0JBQ05DLFVBQVU7Z0JBQU9DLFVBQVU7Z0JBQzNCRyxRQUFRO1lBQ1Q7WUFDQUcsV0FBVztnQkFDVlIsTUFBTTtnQkFDTkMsVUFBVTtnQkFBT0MsVUFBVTtnQkFDM0JHLFFBQVE7WUFDVDtZQUNBSSxPQUFPO2dCQUNOVCxNQUFNO2dCQUNOQyxVQUFVO2dCQUFPQyxVQUFVO1lBQzVCO1lBQ0FRLE1BQU07Z0JBQ0xWLE1BQU07Z0JBQ05DLFVBQVU7Z0JBQU9DLFVBQVU7WUFDNUI7WUFDQVMsVUFBVTtnQkFDVFgsTUFBTTtnQkFDTkMsVUFBVTtnQkFBT0MsVUFBVTtZQUM1QjtRQUNEO0lBQ0Q7QUFDRCxFQUFXO0FBRVgsT0FBTyxNQUFNVSxXQUFXO0lBQ3ZCWixNQUFNO0lBQ05HLFlBQVk7UUFDWE0sT0FBTztZQUFFVCxNQUFNO1lBQVVhLFdBQVc7UUFBRTtRQUN0Q0gsTUFBTTtZQUFFVixNQUFNO1lBQVVhLFdBQVc7UUFBRTtRQUNyQ0YsVUFBVTtZQUFFWCxNQUFNO1lBQVVFLFVBQVU7WUFBTVcsV0FBVztRQUFFO1FBQ3pEQyxNQUFNO1lBQUVkLE1BQU07WUFBVWUsTUFBTTtnQkFBQztnQkFBUTtnQkFBVztnQkFBUzthQUFVO1lBQUVDLFNBQVM7UUFBTztRQUN2RkMsU0FBUztZQUFFakIsTUFBTTtZQUFVZSxNQUFNO2dCQUFDO2dCQUFVO2dCQUFVO2FBQVM7WUFBRUMsU0FBUztRQUFTO1FBQ25GRSxrQkFBa0I7WUFBRWxCLE1BQU07WUFBV2dCLFNBQVM7UUFBTTtRQUNwREcsU0FBUztZQUFFbkIsTUFBTTtZQUFXZ0IsU0FBUztRQUFNO1FBQzNDSSx3QkFBd0I7WUFBRXBCLE1BQU07WUFBV2dCLFNBQVM7UUFBTTtRQUMxREssUUFBUTtZQUFFckIsTUFBTTtZQUFVSyxRQUFRO1lBQWNILFVBQVU7WUFBTWMsU0FBUztRQUFLO0lBQy9FO0lBQ0FNLFVBQVU7UUFBQztRQUFTO1FBQVE7S0FBVztBQUN4QyxFQUFXO0FBR1gsZUFBZSxxQkFBYzlCOztJQUM1QixZQUNDLEFBQVErQixtQkFBd0MsQ0FDL0M7UUFDRCxLQUFLLENBQUM3QixNQUFNa0IsVUFBVSxPQUFPWSxJQUFJQztZQUNoQyxNQUFNLEVBQUVDLE1BQU0sRUFBRSxHQUFHLE1BQU0sSUFBSSxDQUFDSCxtQkFBbUIsQ0FBQ0ksTUFBTSxDQUFDO2dCQUN4RG5CLFdBQVc7Z0JBQ1hDLE9BQU9lLEdBQUdmLEtBQUs7Z0JBQ2ZDLE1BQU1jLEdBQUdkLElBQUk7Z0JBQ2Isb0dBQW9HLEdBQ3BHQyxVQUFVYSxHQUFHYixRQUFRLElBQUk7Z0JBQ3pCRyxNQUFNVSxHQUFHVixJQUFJO2dCQUNiRyxTQUFTTyxHQUFHUCxPQUFPO2dCQUNuQkMsa0JBQWtCTSxHQUFHTixnQkFBZ0I7Z0JBQ3JDQyxTQUFTSyxHQUFHTCxPQUFPO2dCQUNuQkMsd0JBQXdCSSxHQUFHSixzQkFBc0I7Z0JBQ2pEQyxRQUFRRyxHQUFHSCxNQUFNO1lBQ2xCLEdBQUdJO1lBRUgsT0FBT0M7UUFDUixTQWxCUUgsc0JBQUFBO0lBbUJUO0FBQ0QifQ==