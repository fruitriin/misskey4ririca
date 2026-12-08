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
 */ import { createHash } from "crypto";
import ms from "ms";
import { Injectable } from "@nestjs/common";
import { Endpoint } from "../endpoint-base.js";
import { HttpRequestService } from "../../../core/HttpRequestService.js";
import { ApiError } from "../error.js";
export const meta = {
    tags: [
        'meta'
    ],
    requireCredential: true,
    secure: true,
    limit: {
        duration: ms('1hour'),
        max: 50
    },
    errors: {
        invalidSchema: {
            message: 'External resource returned invalid schema.',
            code: 'EXT_RESOURCE_RETURNED_INVALID_SCHEMA',
            id: 'bb774091-7a15-4a70-9dc5-6ac8cf125856'
        },
        hashUnmached: {
            message: 'Hash did not match.',
            code: 'EXT_RESOURCE_HASH_DIDNT_MATCH',
            id: '693ba8ba-b486-40df-a174-72f8279b56a4'
        }
    },
    res: {
        type: 'object',
        properties: {
            type: {
                type: 'string'
            },
            data: {
                type: 'string'
            }
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        url: {
            type: 'string'
        },
        hash: {
            type: 'string'
        }
    },
    required: [
        'url',
        'hash'
    ]
};
export default class _class extends Endpoint {
    httpRequestService;
    constructor(httpRequestService){
        super(meta, paramDef, async (ps)=>{
            const res = await this.httpRequestService.getJson(ps.url);
            if (!res.data || !res.type) {
                throw new ApiError(meta.errors.invalidSchema);
            }
            const resHash = createHash('sha512').update(res.data.replace(/\r\n/g, '\n')).digest('hex');
            if (resHash !== ps.hash) {
                throw new ApiError(meta.errors.hashUnmached);
            }
            return {
                type: res.type,
                data: res.data
            };
        }), this.httpRequestService = httpRequestService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof HttpRequestService === "undefined" ? Object : HttpRequestService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9mZXRjaC1leHRlcm5hbC1yZXNvdXJjZXMudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IGNyZWF0ZUhhc2ggfSBmcm9tICdjcnlwdG8nO1xuaW1wb3J0IG1zIGZyb20gJ21zJztcbmltcG9ydCB7IEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBFbmRwb2ludCB9IGZyb20gJ0Avc2VydmVyL2FwaS9lbmRwb2ludC1iYXNlLmpzJztcbmltcG9ydCB7IEh0dHBSZXF1ZXN0U2VydmljZSB9IGZyb20gJ0AvY29yZS9IdHRwUmVxdWVzdFNlcnZpY2UuanMnO1xuaW1wb3J0IHsgQXBpRXJyb3IgfSBmcm9tICcuLi9lcnJvci5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ21ldGEnXSxcblxuXHRyZXF1aXJlQ3JlZGVudGlhbDogdHJ1ZSxcblx0c2VjdXJlOiB0cnVlLFxuXG5cdGxpbWl0OiB7XG5cdFx0ZHVyYXRpb246IG1zKCcxaG91cicpLFxuXHRcdG1heDogNTAsXG5cdH0sXG5cblx0ZXJyb3JzOiB7XG5cdFx0aW52YWxpZFNjaGVtYToge1xuXHRcdFx0bWVzc2FnZTogJ0V4dGVybmFsIHJlc291cmNlIHJldHVybmVkIGludmFsaWQgc2NoZW1hLicsXG5cdFx0XHRjb2RlOiAnRVhUX1JFU09VUkNFX1JFVFVSTkVEX0lOVkFMSURfU0NIRU1BJyxcblx0XHRcdGlkOiAnYmI3NzQwOTEtN2ExNS00YTcwLTlkYzUtNmFjOGNmMTI1ODU2Jyxcblx0XHR9LFxuXHRcdGhhc2hVbm1hY2hlZDoge1xuXHRcdFx0bWVzc2FnZTogJ0hhc2ggZGlkIG5vdCBtYXRjaC4nLFxuXHRcdFx0Y29kZTogJ0VYVF9SRVNPVVJDRV9IQVNIX0RJRE5UX01BVENIJyxcblx0XHRcdGlkOiAnNjkzYmE4YmEtYjQ4Ni00MGRmLWExNzQtNzJmODI3OWI1NmE0Jyxcblx0XHR9LFxuXHR9LFxuXG5cdHJlczoge1xuXHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdHByb3BlcnRpZXM6IHtcblx0XHRcdHR5cGU6IHtcblx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHR9LFxuXHRcdFx0ZGF0YToge1xuXHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdH0sXG5cdFx0fSxcblx0fSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHR1cmw6IHsgdHlwZTogJ3N0cmluZycgfSxcblx0XHRoYXNoOiB7IHR5cGU6ICdzdHJpbmcnIH0sXG5cdH0sXG5cdHJlcXVpcmVkOiBbJ3VybCcsICdoYXNoJ10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0cHJpdmF0ZSBodHRwUmVxdWVzdFNlcnZpY2U6IEh0dHBSZXF1ZXN0U2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcykgPT4ge1xuXHRcdFx0Y29uc3QgcmVzID0gYXdhaXQgdGhpcy5odHRwUmVxdWVzdFNlcnZpY2UuZ2V0SnNvbjx7XG5cdFx0XHRcdHR5cGU6IHN0cmluZztcblx0XHRcdFx0ZGF0YTogc3RyaW5nO1xuXHRcdFx0fT4ocHMudXJsKTtcblxuXHRcdFx0aWYgKCFyZXMuZGF0YSB8fCAhcmVzLnR5cGUpIHtcblx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLmludmFsaWRTY2hlbWEpO1xuXHRcdFx0fVxuXG5cdFx0XHRjb25zdCByZXNIYXNoID0gY3JlYXRlSGFzaCgnc2hhNTEyJykudXBkYXRlKHJlcy5kYXRhLnJlcGxhY2UoL1xcclxcbi9nLCAnXFxuJykpLmRpZ2VzdCgnaGV4Jyk7XG5cdFx0XHRpZiAocmVzSGFzaCAhPT0gcHMuaGFzaCkge1xuXHRcdFx0XHR0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMuaGFzaFVubWFjaGVkKTtcblx0XHRcdH1cblxuXHRcdFx0cmV0dXJuIHtcblx0XHRcdFx0dHlwZTogcmVzLnR5cGUsXG5cdFx0XHRcdGRhdGE6IHJlcy5kYXRhLFxuXHRcdFx0fTtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbImNyZWF0ZUhhc2giLCJtcyIsIkluamVjdGFibGUiLCJFbmRwb2ludCIsIkh0dHBSZXF1ZXN0U2VydmljZSIsIkFwaUVycm9yIiwibWV0YSIsInRhZ3MiLCJyZXF1aXJlQ3JlZGVudGlhbCIsInNlY3VyZSIsImxpbWl0IiwiZHVyYXRpb24iLCJtYXgiLCJlcnJvcnMiLCJpbnZhbGlkU2NoZW1hIiwibWVzc2FnZSIsImNvZGUiLCJpZCIsImhhc2hVbm1hY2hlZCIsInJlcyIsInR5cGUiLCJwcm9wZXJ0aWVzIiwiZGF0YSIsInBhcmFtRGVmIiwidXJsIiwiaGFzaCIsInJlcXVpcmVkIiwiaHR0cFJlcXVlc3RTZXJ2aWNlIiwicHMiLCJnZXRKc29uIiwicmVzSGFzaCIsInVwZGF0ZSIsInJlcGxhY2UiLCJkaWdlc3QiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLFVBQVUsUUFBUSxTQUFTO0FBQ3BDLE9BQU9DLFFBQVEsS0FBSztBQUNwQixTQUFTQyxVQUFVLFFBQVEsaUJBQWlCO0FBQzVDLFNBQVNDLFFBQVEsUUFBUSxzQkFBZ0M7QUFDekQsU0FBU0Msa0JBQWtCLFFBQVEsc0NBQStCO0FBQ2xFLFNBQVNDLFFBQVEsUUFBUSxjQUFjO0FBRXZDLE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsTUFBTTtRQUFDO0tBQU87SUFFZEMsbUJBQW1CO0lBQ25CQyxRQUFRO0lBRVJDLE9BQU87UUFDTkMsVUFBVVYsR0FBRztRQUNiVyxLQUFLO0lBQ047SUFFQUMsUUFBUTtRQUNQQyxlQUFlO1lBQ2RDLFNBQVM7WUFDVEMsTUFBTTtZQUNOQyxJQUFJO1FBQ0w7UUFDQUMsY0FBYztZQUNiSCxTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtRQUNMO0lBQ0Q7SUFFQUUsS0FBSztRQUNKQyxNQUFNO1FBQ05DLFlBQVk7WUFDWEQsTUFBTTtnQkFDTEEsTUFBTTtZQUNQO1lBQ0FFLE1BQU07Z0JBQ0xGLE1BQU07WUFDUDtRQUNEO0lBQ0Q7QUFDRCxFQUFXO0FBRVgsT0FBTyxNQUFNRyxXQUFXO0lBQ3ZCSCxNQUFNO0lBQ05DLFlBQVk7UUFDWEcsS0FBSztZQUFFSixNQUFNO1FBQVM7UUFDdEJLLE1BQU07WUFBRUwsTUFBTTtRQUFTO0lBQ3hCO0lBQ0FNLFVBQVU7UUFBQztRQUFPO0tBQU87QUFDMUIsRUFBVztBQUdYLGVBQWUscUJBQWN2Qjs7SUFDNUIsWUFDQyxBQUFRd0Isa0JBQXNDLENBQzdDO1FBQ0QsS0FBSyxDQUFDckIsTUFBTWlCLFVBQVUsT0FBT0s7WUFDNUIsTUFBTVQsTUFBTSxNQUFNLElBQUksQ0FBQ1Esa0JBQWtCLENBQUNFLE9BQU8sQ0FHOUNELEdBQUdKLEdBQUc7WUFFVCxJQUFJLENBQUNMLElBQUlHLElBQUksSUFBSSxDQUFDSCxJQUFJQyxJQUFJLEVBQUU7Z0JBQzNCLE1BQU0sSUFBSWYsU0FBU0MsS0FBS08sTUFBTSxDQUFDQyxhQUFhO1lBQzdDO1lBRUEsTUFBTWdCLFVBQVU5QixXQUFXLFVBQVUrQixNQUFNLENBQUNaLElBQUlHLElBQUksQ0FBQ1UsT0FBTyxDQUFDLFNBQVMsT0FBT0MsTUFBTSxDQUFDO1lBQ3BGLElBQUlILFlBQVlGLEdBQUdILElBQUksRUFBRTtnQkFDeEIsTUFBTSxJQUFJcEIsU0FBU0MsS0FBS08sTUFBTSxDQUFDSyxZQUFZO1lBQzVDO1lBRUEsT0FBTztnQkFDTkUsTUFBTUQsSUFBSUMsSUFBSTtnQkFDZEUsTUFBTUgsSUFBSUcsSUFBSTtZQUNmO1FBQ0QsU0FyQlFLLHFCQUFBQTtJQXNCVDtBQUNEIn0=