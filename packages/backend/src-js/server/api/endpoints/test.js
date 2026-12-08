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
import { Endpoint } from "../endpoint-base.js";
export const meta = {
    tags: [
        'non-productive'
    ],
    description: 'Endpoint for testing input validation.',
    requireCredential: false,
    res: {
        type: 'object',
        properties: {
            id: {
                type: 'string',
                format: 'misskey:id',
                optional: true,
                nullable: false
            },
            required: {
                type: 'boolean',
                optional: false,
                nullable: false
            },
            string: {
                type: 'string',
                optional: true,
                nullable: false
            },
            default: {
                type: 'string',
                optional: true,
                nullable: false
            },
            nullableDefault: {
                type: 'string',
                default: 'hello',
                optional: true,
                nullable: true
            }
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        required: {
            type: 'boolean'
        },
        string: {
            type: 'string'
        },
        default: {
            type: 'string',
            default: 'hello'
        },
        nullableDefault: {
            type: 'string',
            nullable: true,
            default: 'hello'
        },
        id: {
            type: 'string',
            format: 'misskey:id'
        }
    },
    required: [
        'required'
    ]
};
export default class _class extends Endpoint {
    constructor(){
        super(meta, paramDef, async (ps, me)=>{
            return ps;
        });
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy90ZXN0LnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ25vbi1wcm9kdWN0aXZlJ10sXG5cblx0ZGVzY3JpcHRpb246ICdFbmRwb2ludCBmb3IgdGVzdGluZyBpbnB1dCB2YWxpZGF0aW9uLicsXG5cblx0cmVxdWlyZUNyZWRlbnRpYWw6IGZhbHNlLFxuXG5cdHJlczoge1xuXHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdHByb3BlcnRpZXM6IHtcblx0XHRcdGlkOiB7XG5cdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRmb3JtYXQ6ICdtaXNza2V5OmlkJyxcblx0XHRcdFx0b3B0aW9uYWw6IHRydWUsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdH0sXG5cdFx0XHRyZXF1aXJlZDoge1xuXHRcdFx0XHR0eXBlOiAnYm9vbGVhbicsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0fSxcblx0XHRcdHN0cmluZzoge1xuXHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0b3B0aW9uYWw6IHRydWUsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdH0sXG5cdFx0XHRkZWZhdWx0OiB7XG5cdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRvcHRpb25hbDogdHJ1ZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0fSxcblx0XHRcdG51bGxhYmxlRGVmYXVsdDoge1xuXHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0ZGVmYXVsdDogJ2hlbGxvJyxcblx0XHRcdFx0b3B0aW9uYWw6IHRydWUsIG51bGxhYmxlOiB0cnVlLFxuXHRcdFx0fSxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdHJlcXVpcmVkOiB7IHR5cGU6ICdib29sZWFuJyB9LFxuXHRcdHN0cmluZzogeyB0eXBlOiAnc3RyaW5nJyB9LFxuXHRcdGRlZmF1bHQ6IHsgdHlwZTogJ3N0cmluZycsIGRlZmF1bHQ6ICdoZWxsbycgfSxcblx0XHRudWxsYWJsZURlZmF1bHQ6IHsgdHlwZTogJ3N0cmluZycsIG51bGxhYmxlOiB0cnVlLCBkZWZhdWx0OiAnaGVsbG8nIH0sXG5cdFx0aWQ6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnIH0sXG5cdH0sXG5cdHJlcXVpcmVkOiBbJ3JlcXVpcmVkJ10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHRyZXR1cm4gcHM7XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3RhYmxlIiwiRW5kcG9pbnQiLCJtZXRhIiwidGFncyIsImRlc2NyaXB0aW9uIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJyZXMiLCJ0eXBlIiwicHJvcGVydGllcyIsImlkIiwiZm9ybWF0Iiwib3B0aW9uYWwiLCJudWxsYWJsZSIsInJlcXVpcmVkIiwic3RyaW5nIiwiZGVmYXVsdCIsIm51bGxhYmxlRGVmYXVsdCIsInBhcmFtRGVmIiwicHMiLCJtZSJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsVUFBVSxRQUFRLGlCQUFpQjtBQUM1QyxTQUFTQyxRQUFRLFFBQVEsc0JBQWdDO0FBRXpELE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsTUFBTTtRQUFDO0tBQWlCO0lBRXhCQyxhQUFhO0lBRWJDLG1CQUFtQjtJQUVuQkMsS0FBSztRQUNKQyxNQUFNO1FBQ05DLFlBQVk7WUFDWEMsSUFBSTtnQkFDSEYsTUFBTTtnQkFDTkcsUUFBUTtnQkFDUkMsVUFBVTtnQkFBTUMsVUFBVTtZQUMzQjtZQUNBQyxVQUFVO2dCQUNUTixNQUFNO2dCQUNOSSxVQUFVO2dCQUFPQyxVQUFVO1lBQzVCO1lBQ0FFLFFBQVE7Z0JBQ1BQLE1BQU07Z0JBQ05JLFVBQVU7Z0JBQU1DLFVBQVU7WUFDM0I7WUFDQUcsU0FBUztnQkFDUlIsTUFBTTtnQkFDTkksVUFBVTtnQkFBTUMsVUFBVTtZQUMzQjtZQUNBSSxpQkFBaUI7Z0JBQ2hCVCxNQUFNO2dCQUNOUSxTQUFTO2dCQUNUSixVQUFVO2dCQUFNQyxVQUFVO1lBQzNCO1FBQ0Q7SUFDRDtBQUNELEVBQVc7QUFFWCxPQUFPLE1BQU1LLFdBQVc7SUFDdkJWLE1BQU07SUFDTkMsWUFBWTtRQUNYSyxVQUFVO1lBQUVOLE1BQU07UUFBVTtRQUM1Qk8sUUFBUTtZQUFFUCxNQUFNO1FBQVM7UUFDekJRLFNBQVM7WUFBRVIsTUFBTTtZQUFVUSxTQUFTO1FBQVE7UUFDNUNDLGlCQUFpQjtZQUFFVCxNQUFNO1lBQVVLLFVBQVU7WUFBTUcsU0FBUztRQUFRO1FBQ3BFTixJQUFJO1lBQUVGLE1BQU07WUFBVUcsUUFBUTtRQUFhO0lBQzVDO0lBQ0FHLFVBQVU7UUFBQztLQUFXO0FBQ3ZCLEVBQVc7QUFHWCxlQUFlLHFCQUFjWjtJQUM1QixhQUNFO1FBQ0QsS0FBSyxDQUFDQyxNQUFNZSxVQUFVLE9BQU9DLElBQUlDO1lBQ2hDLE9BQU9EO1FBQ1I7SUFDRDtBQUNEIn0=