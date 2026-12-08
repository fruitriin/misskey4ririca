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
import { EmailService } from "../../../../core/EmailService.js";
export const meta = {
    tags: [
        'admin'
    ],
    requireCredential: true,
    requireModerator: true,
    kind: 'write:admin:send-email'
};
export const paramDef = {
    type: 'object',
    properties: {
        to: {
            type: 'string'
        },
        subject: {
            type: 'string'
        },
        text: {
            type: 'string'
        }
    },
    required: [
        'to',
        'subject',
        'text'
    ]
};
export default class _class extends Endpoint {
    emailService;
    constructor(emailService){
        super(meta, paramDef, async (ps, me)=>{
            await this.emailService.sendEmail(ps.to, ps.subject, ps.text, ps.text);
        }), this.emailService = emailService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof EmailService === "undefined" ? Object : EmailService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9hZG1pbi9zZW5kLWVtYWlsLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgeyBFbWFpbFNlcnZpY2UgfSBmcm9tICdAL2NvcmUvRW1haWxTZXJ2aWNlLmpzJztcblxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdHRhZ3M6IFsnYWRtaW4nXSxcblxuXHRyZXF1aXJlQ3JlZGVudGlhbDogdHJ1ZSxcblx0cmVxdWlyZU1vZGVyYXRvcjogdHJ1ZSxcblx0a2luZDogJ3dyaXRlOmFkbWluOnNlbmQtZW1haWwnLFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdHRvOiB7IHR5cGU6ICdzdHJpbmcnIH0sXG5cdFx0c3ViamVjdDogeyB0eXBlOiAnc3RyaW5nJyB9LFxuXHRcdHRleHQ6IHsgdHlwZTogJ3N0cmluZycgfSxcblx0fSxcblx0cmVxdWlyZWQ6IFsndG8nLCAnc3ViamVjdCcsICd0ZXh0J10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0cHJpdmF0ZSBlbWFpbFNlcnZpY2U6IEVtYWlsU2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdGF3YWl0IHRoaXMuZW1haWxTZXJ2aWNlLnNlbmRFbWFpbChwcy50bywgcHMuc3ViamVjdCwgcHMudGV4dCwgcHMudGV4dCk7XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3RhYmxlIiwiRW5kcG9pbnQiLCJFbWFpbFNlcnZpY2UiLCJtZXRhIiwidGFncyIsInJlcXVpcmVDcmVkZW50aWFsIiwicmVxdWlyZU1vZGVyYXRvciIsImtpbmQiLCJwYXJhbURlZiIsInR5cGUiLCJwcm9wZXJ0aWVzIiwidG8iLCJzdWJqZWN0IiwidGV4dCIsInJlcXVpcmVkIiwiZW1haWxTZXJ2aWNlIiwicHMiLCJtZSIsInNlbmRFbWFpbCJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsVUFBVSxRQUFRLGlCQUFpQjtBQUM1QyxTQUFTQyxRQUFRLFFBQVEseUJBQWdDO0FBQ3pELFNBQVNDLFlBQVksUUFBUSxtQ0FBeUI7QUFFdEQsT0FBTyxNQUFNQyxPQUFPO0lBQ25CQyxNQUFNO1FBQUM7S0FBUTtJQUVmQyxtQkFBbUI7SUFDbkJDLGtCQUFrQjtJQUNsQkMsTUFBTTtBQUNQLEVBQVc7QUFFWCxPQUFPLE1BQU1DLFdBQVc7SUFDdkJDLE1BQU07SUFDTkMsWUFBWTtRQUNYQyxJQUFJO1lBQUVGLE1BQU07UUFBUztRQUNyQkcsU0FBUztZQUFFSCxNQUFNO1FBQVM7UUFDMUJJLE1BQU07WUFBRUosTUFBTTtRQUFTO0lBQ3hCO0lBQ0FLLFVBQVU7UUFBQztRQUFNO1FBQVc7S0FBTztBQUNwQyxFQUFXO0FBR1gsZUFBZSxxQkFBY2I7O0lBQzVCLFlBQ0MsQUFBUWMsWUFBMEIsQ0FDakM7UUFDRCxLQUFLLENBQUNaLE1BQU1LLFVBQVUsT0FBT1EsSUFBSUM7WUFDaEMsTUFBTSxJQUFJLENBQUNGLFlBQVksQ0FBQ0csU0FBUyxDQUFDRixHQUFHTCxFQUFFLEVBQUVLLEdBQUdKLE9BQU8sRUFBRUksR0FBR0gsSUFBSSxFQUFFRyxHQUFHSCxJQUFJO1FBQ3RFLFNBSlFFLGVBQUFBO0lBS1Q7QUFDRCJ9