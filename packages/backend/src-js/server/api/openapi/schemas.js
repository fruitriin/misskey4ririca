/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ import { deepClone } from "../../../misc/clone.js";
import { refs } from "../../../misc/json-schema.js";
export function convertSchemaToOpenApiSchema(schema, type, includeSelfRef) {
    // optional, nullable, refはスキーマ定義に含まれないので分離しておく
    const { optional, nullable, ref, selfRef, ...res1 } = schema;
    const res = deepClone(res1);
    if (schema.type === 'object' && schema.properties) {
        if (type === 'res') {
            const required = Object.entries(schema.properties).filter(([k, v])=>!v.optional).map(([k])=>k);
            if (required.length > 0) {
                // 空配列は許可されない
                res.required = required;
            }
        }
        for (const k of Object.keys(schema.properties)){
            res.properties[k] = convertSchemaToOpenApiSchema(schema.properties[k], type, includeSelfRef);
        }
    }
    if (schema.type === 'array' && schema.items) {
        res.items = convertSchemaToOpenApiSchema(schema.items, type, includeSelfRef);
    }
    for (const o of [
        'anyOf',
        'oneOf',
        'allOf'
    ]){
        // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
        if (o in schema) res[o] = schema[o].map((schema)=>convertSchemaToOpenApiSchema(schema, type, includeSelfRef));
    }
    if (type === 'res' && schema.ref && (!schema.selfRef || includeSelfRef)) {
        const $ref = `#/components/schemas/${schema.ref}`;
        if (schema.nullable) {
            res.oneOf = [
                {
                    $ref
                },
                {
                    type: 'null'
                }
            ];
        } else {
            res.$ref = $ref;
        }
        delete res.type;
    } else if (schema.nullable) {
        if (Array.isArray(schema.type) && !schema.type.includes('null')) {
            res.type.push('null');
        } else if (typeof schema.type === 'string') {
            res.type = [
                res.type,
                'null'
            ];
        }
    }
    return res;
}
export function getSchemas(includeSelfRef) {
    return {
        Error: {
            type: 'object',
            properties: {
                error: {
                    type: 'object',
                    description: 'An error object.',
                    properties: {
                        code: {
                            type: 'string',
                            description: 'An error code. Unique within the endpoint.'
                        },
                        message: {
                            type: 'string',
                            description: 'An error message.'
                        },
                        id: {
                            type: 'string',
                            format: 'uuid',
                            description: 'An error ID. This ID is static.'
                        }
                    },
                    required: [
                        'code',
                        'id',
                        'message'
                    ]
                }
            },
            required: [
                'error'
            ]
        },
        ...Object.fromEntries(Object.entries(refs).map(([key, schema])=>[
                key,
                convertSchemaToOpenApiSchema(schema, 'res', includeSelfRef)
            ]))
    };
}

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL29wZW5hcGkvc2NoZW1hcy50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgZGVlcENsb25lIH0gZnJvbSAnQC9taXNjL2Nsb25lLmpzJztcbmltcG9ydCB0eXBlIHsgU2NoZW1hIH0gZnJvbSAnQC9taXNjL2pzb24tc2NoZW1hLmpzJztcbmltcG9ydCB7IHJlZnMgfSBmcm9tICdAL21pc2MvanNvbi1zY2hlbWEuanMnO1xuXG5leHBvcnQgZnVuY3Rpb24gY29udmVydFNjaGVtYVRvT3BlbkFwaVNjaGVtYShzY2hlbWE6IFNjaGVtYSwgdHlwZTogJ3BhcmFtJyB8ICdyZXMnLCBpbmNsdWRlU2VsZlJlZjogYm9vbGVhbik6IGFueSB7XG5cdC8vIG9wdGlvbmFsLCBudWxsYWJsZSwgcmVm44Gv44K544Kt44O844Oe5a6a576p44Gr5ZCr44G+44KM44Gq44GE44Gu44Gn5YiG6Zui44GX44Gm44GK44GPXG5cdGNvbnN0IHsgb3B0aW9uYWwsIG51bGxhYmxlLCByZWYsIHNlbGZSZWYsIC4uLnJlczEgfTogYW55ID0gc2NoZW1hO1xuXHRjb25zdCByZXMgPSBkZWVwQ2xvbmUocmVzMSk7XG5cblx0aWYgKHNjaGVtYS50eXBlID09PSAnb2JqZWN0JyAmJiBzY2hlbWEucHJvcGVydGllcykge1xuXHRcdGlmICh0eXBlID09PSAncmVzJykge1xuXHRcdFx0Y29uc3QgcmVxdWlyZWQgPSBPYmplY3QuZW50cmllcyhzY2hlbWEucHJvcGVydGllcykuZmlsdGVyKChbaywgdl0pID0+ICF2Lm9wdGlvbmFsKS5tYXAoKFtrXSkgPT4gayk7XG5cdFx0XHRpZiAocmVxdWlyZWQubGVuZ3RoID4gMCkge1xuXHRcdFx0Ly8g56m66YWN5YiX44Gv6Kix5Y+v44GV44KM44Gq44GEXG5cdFx0XHRcdHJlcy5yZXF1aXJlZCA9IHJlcXVpcmVkO1xuXHRcdFx0fVxuXHRcdH1cblxuXHRcdGZvciAoY29uc3QgayBvZiBPYmplY3Qua2V5cyhzY2hlbWEucHJvcGVydGllcykpIHtcblx0XHRcdHJlcy5wcm9wZXJ0aWVzW2tdID0gY29udmVydFNjaGVtYVRvT3BlbkFwaVNjaGVtYShzY2hlbWEucHJvcGVydGllc1trXSwgdHlwZSwgaW5jbHVkZVNlbGZSZWYpO1xuXHRcdH1cblx0fVxuXG5cdGlmIChzY2hlbWEudHlwZSA9PT0gJ2FycmF5JyAmJiBzY2hlbWEuaXRlbXMpIHtcblx0XHRyZXMuaXRlbXMgPSBjb252ZXJ0U2NoZW1hVG9PcGVuQXBpU2NoZW1hKHNjaGVtYS5pdGVtcywgdHlwZSwgaW5jbHVkZVNlbGZSZWYpO1xuXHR9XG5cblx0Zm9yIChjb25zdCBvIG9mIFsnYW55T2YnLCAnb25lT2YnLCAnYWxsT2YnXSBhcyBjb25zdCkge1xuXHRcdC8vIGVzbGludC1kaXNhYmxlLW5leHQtbGluZSBAdHlwZXNjcmlwdC1lc2xpbnQvbm8tbm9uLW51bGwtYXNzZXJ0aW9uXG5cdFx0aWYgKG8gaW4gc2NoZW1hKSByZXNbb10gPSBzY2hlbWFbb10hLm1hcChzY2hlbWEgPT4gY29udmVydFNjaGVtYVRvT3BlbkFwaVNjaGVtYShzY2hlbWEsIHR5cGUsIGluY2x1ZGVTZWxmUmVmKSk7XG5cdH1cblxuXHRpZiAodHlwZSA9PT0gJ3JlcycgJiYgc2NoZW1hLnJlZiAmJiAoIXNjaGVtYS5zZWxmUmVmIHx8IGluY2x1ZGVTZWxmUmVmKSkge1xuXHRcdGNvbnN0ICRyZWYgPSBgIy9jb21wb25lbnRzL3NjaGVtYXMvJHtzY2hlbWEucmVmfWA7XG5cdFx0aWYgKHNjaGVtYS5udWxsYWJsZSkge1xuXHRcdFx0cmVzLm9uZU9mID0gW3sgJHJlZiB9LCB7IHR5cGU6ICdudWxsJyB9XTtcblx0XHR9IGVsc2Uge1xuXHRcdFx0cmVzLiRyZWYgPSAkcmVmO1xuXHRcdH1cblx0XHRkZWxldGUgcmVzLnR5cGU7XG5cdH0gZWxzZSBpZiAoc2NoZW1hLm51bGxhYmxlKSB7XG5cdFx0aWYgKEFycmF5LmlzQXJyYXkoc2NoZW1hLnR5cGUpICYmICFzY2hlbWEudHlwZS5pbmNsdWRlcygnbnVsbCcpKSB7XG5cdFx0XHRyZXMudHlwZS5wdXNoKCdudWxsJyk7XG5cdFx0fSBlbHNlIGlmICh0eXBlb2Ygc2NoZW1hLnR5cGUgPT09ICdzdHJpbmcnKSB7XG5cdFx0XHRyZXMudHlwZSA9IFtyZXMudHlwZSwgJ251bGwnXTtcblx0XHR9XG5cdH1cblxuXHRyZXR1cm4gcmVzO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZ2V0U2NoZW1hcyhpbmNsdWRlU2VsZlJlZjogYm9vbGVhbikge1xuXHRyZXR1cm4ge1xuXHRcdEVycm9yOiB7XG5cdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdHByb3BlcnRpZXM6IHtcblx0XHRcdFx0ZXJyb3I6IHtcblx0XHRcdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdFx0XHRkZXNjcmlwdGlvbjogJ0FuIGVycm9yIG9iamVjdC4nLFxuXHRcdFx0XHRcdHByb3BlcnRpZXM6IHtcblx0XHRcdFx0XHRcdGNvZGU6IHtcblx0XHRcdFx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdFx0XHRcdGRlc2NyaXB0aW9uOiAnQW4gZXJyb3IgY29kZS4gVW5pcXVlIHdpdGhpbiB0aGUgZW5kcG9pbnQuJyxcblx0XHRcdFx0XHRcdH0sXG5cdFx0XHRcdFx0XHRtZXNzYWdlOiB7XG5cdFx0XHRcdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRcdFx0XHRkZXNjcmlwdGlvbjogJ0FuIGVycm9yIG1lc3NhZ2UuJyxcblx0XHRcdFx0XHRcdH0sXG5cdFx0XHRcdFx0XHRpZDoge1xuXHRcdFx0XHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0XHRcdFx0Zm9ybWF0OiAndXVpZCcsXG5cdFx0XHRcdFx0XHRcdGRlc2NyaXB0aW9uOiAnQW4gZXJyb3IgSUQuIFRoaXMgSUQgaXMgc3RhdGljLicsXG5cdFx0XHRcdFx0XHR9LFxuXHRcdFx0XHRcdH0sXG5cdFx0XHRcdFx0cmVxdWlyZWQ6IFsnY29kZScsICdpZCcsICdtZXNzYWdlJ10sXG5cdFx0XHRcdH0sXG5cdFx0XHR9LFxuXHRcdFx0cmVxdWlyZWQ6IFsnZXJyb3InXSxcblx0XHR9LFxuXG5cdFx0Li4uT2JqZWN0LmZyb21FbnRyaWVzKFxuXHRcdFx0T2JqZWN0LmVudHJpZXMocmVmcykubWFwKChba2V5LCBzY2hlbWFdKSA9PiBba2V5LCBjb252ZXJ0U2NoZW1hVG9PcGVuQXBpU2NoZW1hKHNjaGVtYSwgJ3JlcycsIGluY2x1ZGVTZWxmUmVmKV0pLFxuXHRcdCksXG5cdH07XG59XG4iXSwibmFtZXMiOlsiZGVlcENsb25lIiwicmVmcyIsImNvbnZlcnRTY2hlbWFUb09wZW5BcGlTY2hlbWEiLCJzY2hlbWEiLCJ0eXBlIiwiaW5jbHVkZVNlbGZSZWYiLCJvcHRpb25hbCIsIm51bGxhYmxlIiwicmVmIiwic2VsZlJlZiIsInJlczEiLCJyZXMiLCJwcm9wZXJ0aWVzIiwicmVxdWlyZWQiLCJPYmplY3QiLCJlbnRyaWVzIiwiZmlsdGVyIiwiayIsInYiLCJtYXAiLCJsZW5ndGgiLCJrZXlzIiwiaXRlbXMiLCJvIiwiJHJlZiIsIm9uZU9mIiwiQXJyYXkiLCJpc0FycmF5IiwiaW5jbHVkZXMiLCJwdXNoIiwiZ2V0U2NoZW1hcyIsIkVycm9yIiwiZXJyb3IiLCJkZXNjcmlwdGlvbiIsImNvZGUiLCJtZXNzYWdlIiwiaWQiLCJmb3JtYXQiLCJmcm9tRW50cmllcyIsImtleSJdLCJtYXBwaW5ncyI6IkFBQUE7OztDQUdDLEdBRUQsU0FBU0EsU0FBUyxRQUFRLHlCQUFrQjtBQUU1QyxTQUFTQyxJQUFJLFFBQVEsK0JBQXdCO0FBRTdDLE9BQU8sU0FBU0MsNkJBQTZCQyxNQUFjLEVBQUVDLElBQXFCLEVBQUVDLGNBQXVCO0lBQzFHLCtDQUErQztJQUMvQyxNQUFNLEVBQUVDLFFBQVEsRUFBRUMsUUFBUSxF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