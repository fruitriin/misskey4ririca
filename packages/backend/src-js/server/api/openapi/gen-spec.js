/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ import endpoints from "../endpoints.js";
import { errors as basicErrors } from "./errors.js";
import { getSchemas, convertSchemaToOpenApiSchema } from "./schemas.js";
export function genOpenapiSpec(config, includeSelfRef = false) {
    const spec = {
        openapi: '3.1.0',
        info: {
            version: config.version,
            title: 'Misskey API'
        },
        externalDocs: {
            description: 'Repository',
            url: 'https://github.com/taiyme/misskey'
        },
        servers: [
            {
                url: config.apiUrl
            }
        ],
        paths: {},
        components: {
            schemas: getSchemas(includeSelfRef),
            securitySchemes: {
                bearerAuth: {
                    type: 'http',
                    scheme: 'bearer'
                }
            }
        }
    };
    // 書き換えたりするのでディープコピーしておく。そのまま編集するとメモリ上の値が汚れて次回以降の出力に影響する
    const copiedEndpoints = JSON.parse(JSON.stringify(endpoints));
    for (const endpoint of copiedEndpoints){
        const errors = {};
        if (endpoint.meta.errors) {
            for (const e of Object.values(endpoint.meta.errors)){
                errors[e.code] = {
                    value: {
                        error: e
                    }
                };
            }
        }
        const resSchema = endpoint.meta.res ? convertSchemaToOpenApiSchema(endpoint.meta.res, 'res', includeSelfRef) : {};
        let desc = (endpoint.meta.description ? endpoint.meta.description : 'No description provided.') + '\n\n';
        if (endpoint.meta.secure) {
            desc += '**Internal Endpoint**: This endpoint is an API for the misskey mainframe and is not intended for use by third parties.\n';
        }
        desc += `**Credential required**: *${endpoint.meta.requireCredential ? 'Yes' : 'No'}*`;
        if (endpoint.meta.kind) {
            const kind = endpoint.meta.kind;
            desc += ` / **Permission**: *${kind}*`;
        }
        const requestType = endpoint.meta.requireFile ? 'multipart/form-data' : 'application/json';
        const schema = {
            ...convertSchemaToOpenApiSchema(endpoint.params, 'param', false)
        };
        if (endpoint.meta.requireFile) {
            schema.properties = {
                ...schema.properties,
                file: {
                    type: 'string',
                    format: 'binary',
                    description: 'The file contents.'
                }
            };
            schema.required = [
                ...schema.required ?? [],
                'file'
            ];
        }
        if (schema.required && schema.required.length <= 0) {
            // 空配列は許可されない
            schema.required = undefined;
        }
        const hasBody = schema.type === 'object' && schema.properties && Object.keys(schema.properties).length >= 1 || [
            'allOf',
            'oneOf',
            'anyOf'
        ].some((o)=>Array.isArray(schema[o]) && schema[o].length >= 0);
        const info = {
            operationId: endpoint.name.replaceAll('/', '___'),
            summary: endpoint.name,
            description: desc,
            externalDocs: {
                description: 'Source code',
                url: `https://github.com/misskey-dev/misskey/blob/develop/packages/backend/src/server/api/endpoints/${endpoint.name}.ts`
            },
            ...endpoint.meta.tags ? {
                tags: [
                    endpoint.meta.tags[0]
                ]
            } : {},
            ...endpoint.meta.requireCredential ? {
                security: [
                    {
                        bearerAuth: []
                    }
                ]
            } : {},
            ...hasBody ? {
                requestBody: {
                    required: true,
                    content: {
                        [requestType]: {
                            schema
                        }
                    }
                }
            } : {},
            responses: {
                ...endpoint.meta.res ? {
                    '200': {
                        description: 'OK (with results)',
                        content: {
                            'application/json': {
                                schema: resSchema
                            }
                        }
                    }
                } : {
                    '204': {
                        description: 'OK (without any results)'
                    }
                },
                ...endpoint.meta.res?.optional === true || endpoint.meta.res?.nullable === true ? {
                    '204': {
                        description: 'OK (without any results)'
                    }
                } : {},
                '400': {
                    description: 'Client error',
                    content: {
                        'application/json': {
                            schema: {
                                $ref: '#/components/schemas/Error'
                            },
                            examples: {
                                ...errors,
                                ...basicErrors['400']
                            }
                        }
                    }
                },
                '401': {
                    description: 'Authentication error',
                    content: {
                        'application/json': {
                            schema: {
                                $ref: '#/components/schemas/Error'
                            },
                            examples: basicErrors['401']
                        }
                    }
                },
                '403': {
                    description: 'Forbidden error',
                    content: {
                        'application/json': {
                            schema: {
                                $ref: '#/components/schemas/Error'
                            },
                            examples: basicErrors['403']
                        }
                    }
                },
                '418': {
                    description: 'I\'m Ai',
                    content: {
                        'application/json': {
                            schema: {
                                $ref: '#/components/schemas/Error'
                            },
                            examples: basicErrors['418']
                        }
                    }
                },
                ...endpoint.meta.limit ? {
                    '429': {
                        description: 'Too many requests',
                        content: {
                            'application/json': {
                                schema: {
                                    $ref: '#/components/schemas/Error'
                                },
                                examples: basicErrors['429']
                            }
                        }
                    }
                } : {},
                '500': {
                    description: 'Internal server error',
                    content: {
                        'application/json': {
                            schema: {
                                $ref: '#/components/schemas/Error'
                            },
                            examples: basicErrors['500']
                        }
                    }
                }
            }
        };
        spec.paths['/' + endpoint.name] = {
            ...endpoint.meta.allowGet ? {
                get: {
                    ...info,
                    operationId: 'get___' + info.operationId
                }
            } : {},
            post: {
                ...info,
                operationId: 'post___' + info.operationId
            }
        };
    }
    return spec;
}

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL29wZW5hcGkvZ2VuLXNwZWMudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB0eXBlIHsgQ29uZmlnIH0gZnJvbSAnQC9jb25maWcuanMnO1xuaW1wb3J0IGVuZHBvaW50cywgeyBJRW5kcG9pbnQgfSBmcm9tICcuLi9lbmRwb2ludHMuanMnO1xuaW1wb3J0IHsgZXJyb3JzIGFzIGJhc2ljRXJyb3JzIH0gZnJvbSAnLi9lcnJvcnMuanMnO1xuaW1wb3J0IHsgZ2V0U2NoZW1hcywgY29udmVydFNjaGVtYVRvT3BlbkFwaVNjaGVtYSB9IGZyb20gJy4vc2NoZW1hcy5qcyc7XG5cbmV4cG9ydCBmdW5jdGlvbiBnZW5PcGVuYXBpU3BlYyhjb25maWc6IENvbmZpZywgaW5jbHVkZVNlbGZSZWYgPSBmYWxzZSkge1xuXHRjb25zdCBzcGVjID0ge1xuXHRcdG9wZW5hcGk6ICczLjEuMCcsXG5cblx0XHRpbmZvOiB7XG5cdFx0XHR2ZXJzaW9uOiBjb25maWcudmVyc2lvbixcblx0XHRcdHRpdGxlOiAnTWlzc2tleSBBUEknLFxuXHRcdH0sXG5cblx0XHRleHRlcm5hbERvY3M6IHtcblx0XHRcdGRlc2NyaXB0aW9uOiAnUmVwb3NpdG9yeScsXG5cdFx0XHR1cmw6ICdodHRwczovL2dpdGh1Yi5jb20vdGFpeW1lL21pc3NrZXknLFxuXHRcdH0sXG5cblx0XHRzZXJ2ZXJzOiBbe1xuXHRcdFx0dXJsOiBjb25maWcuYXBpVXJsLFxuXHRcdH1dLFxuXG5cdFx0cGF0aHM6IHt9IGFzIGFueSxcblxuXHRcdGNvbXBvbmVudHM6IHtcblx0XHRcdHNjaGVtYXM6IGdldFNjaGVtYXMoaW5jbHVkZVNlbGZSZWYpLFxuXG5cdFx0XHRzZWN1cml0eVNjaGVtZXM6IHtcblx0XHRcdFx0YmVhcmVyQXV0aDoge1xuXHRcdFx0XHRcdHR5cGU6ICdodHRwJyxcblx0XHRcdFx0XHRzY2hlbWU6ICdiZWFyZXInLFxuXHRcdFx0XHR9LFxuXHRcdFx0fSxcblx0XHR9LFxuXHR9O1xuXG5cdC8vIOabuOOBjeaPm+OBiOOBn+OCiuOBmeOCi+OBruOBp+ODh+OCo+ODvOODl+OCs+ODlOODvOOBl+OBpuOBiuOBj+OAguOBneOBruOBvuOBvue3qOmbhuOBmeOCi+OBqOODoeODouODquS4iuOBruWApOOBjOaxmuOCjOOBpuasoeWbnuS7pemZjeOBruWHuuWKm+OBq+W9semfv+OBmeOCi1xuXHRjb25zdCBjb3BpZWRFbmRwb2ludHMgPSBKU09OLnBhcnNlKEpTT04uc3RyaW5naWZ5KGVuZHBvaW50cykpIGFzIElFbmRwb2ludFtdO1xuXHRmb3IgKGNvbnN0IGVuZHBvaW50IG9mIGNvcGllZEVuZHBvaW50cykge1xuXHRcdGNvbnN0IGVycm9ycyA9IHt9IGFzIGFueTtcblxuXHRcdGlmIChlbmRwb2ludC5tZXRhLmVycm9ycykge1xuXHRcdFx0Zm9yIChjb25zdCBlIG9mIE9iamVjdC52YWx1ZXMoZW5kcG9pbnQubWV0YS5lcnJvcnMpKSB7XG5cdFx0XHRcdGVycm9yc1tlLmNvZGVdID0ge1xuXHRcdFx0XHRcdHZhbHVlOiB7XG5cdFx0XHRcdFx0XHRlcnJvcjogZSxcblx0XHRcdFx0XHR9LFxuXHRcdFx0XHR9O1xuXHRcdFx0fVxuXHRcdH1cblxuXHRcdGNvbnN0IHJlc1NjaGVtYSA9IGVuZHBvaW50Lm1ldGEucmVzID8gY29udmVydFNjaGVtYVRvT3BlbkFwaVNjaGVtYShlbmRwb2ludC5tZXRhLnJlcywgJ3JlcycsIGluY2x1ZGVTZWxmUmVmKSA6IHt9O1xuXG5cdFx0bGV0IGRlc2MgPSAoZW5kcG9pbnQubWV0YS5kZXNjcmlwdGlvbiA/IGVuZHBvaW50Lm1ldGEuZGVzY3JpcHRpb24gOiAnTm8gZGVzY3JpcHRpb24gcHJvdmlkZWQuJykgKyAnXFxuXFxuJztcblxuXHRcdGlmIChlbmRwb2ludC5tZXRhLnNlY3VyZSkge1xuXHRcdFx0ZGVzYyArPSAnKipJbnRlcm5hbCBFbmRwb2ludCoqOiBUaGlzIGVuZHBvaW50IGlzIGFuIEFQSSBmb3IgdGhlIG1pc3NrZXkgbWFpbmZyYW1lIGFuZCBpcyBub3QgaW50ZW5kZWQgZm9yIHVzZSBieSB0aGlyZCBwYXJ0aWVzLlxcbic7XG5cdFx0fVxuXG5cdFx0ZGVzYyArPSBgKipDcmVkZW50aWFsIHJlcXVpcmVkKio6ICoke2VuZHBvaW50Lm1ldGEucmVxdWlyZUNyZWRlbnRpYWwgPyAnWWVzJyA6ICdObyd9KmA7XG5cdFx0aWYgKGVuZHBvaW50Lm1ldGEua2luZCkge1xuXHRcdFx0Y29uc3Qga2luZCA9IGVuZHBvaW50Lm1ldGEua2luZDtcblx0XHRcdGRlc2MgKz0gYCAvICoqUGVybWlzc2lvbioqOiAqJHtraW5kfSpgO1xuXHRcdH1cblxuXHRcdGNvbnN0IHJlcXVlc3RUeXBlID0gZW5kcG9pbnQubWV0YS5yZXF1aXJlRmlsZSA/ICdtdWx0aXBhcnQvZm9ybS1kYXRhJyA6ICdhcHBsaWNhdGlvbi9qc29uJztcblx0XHRjb25zdCBzY2hlbWEgPSB7IC4uLmNvbnZlcnRTY2hlbWFUb09wZW5BcGlTY2hlbWEoZW5kcG9pbnQucGFyYW1zLCAncGFyYW0nLCBmYWxzZSkgfTtcblxuXHRcdGlmIChlbmRwb2ludC5tZXRhLnJlcXVpcmVGaWxlKSB7XG5cdFx0XHRzY2hlbWEucHJvcGVydGllcyA9IHtcblx0XHRcdFx0Li4uc2NoZW1hLnByb3BlcnRpZXMsXG5cdFx0XHRcdGZpbGU6IHtcblx0XHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0XHRmb3JtYXQ6ICdiaW5hcnknLFxuXHRcdFx0XHRcdGRlc2NyaXB0aW9uOiAnVGhlIGZpbGUgY29udGVudHMuJyxcblx0XHRcdFx0fSxcblx0XHRcdH07XG5cdFx0XHRzY2hlbWEucmVxdWlyZWQgPSBbLi4uc2NoZW1hLnJlcXVpcmVkID8/IFtdLCAnZmlsZSddO1xuXHRcdH1cblxuXHRcdGlmIChzY2hlbWEucmVxdWlyZWQgJiYgc2NoZW1hLnJlcXVpcmVkLmxlbmd0aCA8PSAwKSB7XG5cdFx0XHQvLyDnqbrphY3liJfjga/oqLHlj6/jgZXjgozjgarjgYRcblx0XHRcdHNjaGVtYS5yZXF1aXJlZCA9IHVuZGVmaW5lZDtcblx0XHR9XG5cblx0XHRjb25zdCBoYXNCb2R5ID0gKHNjaGVtYS50eXBlID09PSAnb2JqZWN0JyAmJiBzY2hlbWEucHJvcGVydGllcyAmJiBPYmplY3Qua2V5cyhzY2hlbWEucHJvcGVydGllcykubGVuZ3RoID49IDEpXG5cdFx0XHR8fCBbJ2FsbE9mJywgJ29uZU9mJywgJ2FueU9mJ10uc29tZShvID0+IChBcnJheS5pc0FycmF5KHNjaGVtYVtvXSkgJiYgc2NoZW1hW29dLmxlbmd0aCA+PSAwKSk7XG5cblx0XHRjb25zdCBpbmZvID0ge1xuXHRcdFx0b3BlcmF0aW9uSWQ6IGVuZHBvaW50Lm5hbWUucmVwbGFjZUFsbCgnLycsICdfX18nKSwgLy8gTk9URTog44K544Op44OD44K344Ol44Gv5L2/44GI44Gq44GEXG5cdFx0XHRzdW1tYXJ5OiBlbmRwb2ludC5uYW1lLFxuXHRcdFx0ZGVzY3JpcHRpb246IGRlc2MsXG5cdFx0XHRleHRlcm5hbERvY3M6IHtcblx0XHRcdFx0ZGVzY3JpcHRpb246ICdTb3VyY2UgY29kZScsXG5cdFx0XHRcdHVybDogYGh0dHBzOi8vZ2l0aHViLmNvbS9taXNza2V5LWRldi9taXNza2V5L2Jsb2IvZGV2ZWxvcC9wYWNrYWdlcy9iYWNrZW5kL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy8ke2VuZHBvaW50Lm5hbWV9LnRzYCxcblx0XHRcdH0sXG5cdFx0XHQuLi4oZW5kcG9pbnQubWV0YS50YWdzID8ge1xuXHRcdFx0XHR0YWdzOiBbZW5kcG9pbnQubWV0YS50YWdzWzBdXSxcblx0XHRcdH0gOiB7fSksXG5cdFx0XHQuLi4oZW5kcG9pbnQubWV0YS5yZXF1aXJlQ3JlZGVudGlhbCA/IHtcblx0XHRcdFx0c2VjdXJpdHk6IFt7XG5cdFx0XHRcdFx0YmVhcmVyQXV0aDogW10sXG5cdFx0XHRcdH1dLFxuXHRcdFx0fSA6IHt9KSxcblx0XHRcdC4uLihoYXNCb2R5ID8ge1xuXHRcdFx0XHRyZXF1ZXN0Qm9keToge1xuXHRcdFx0XHRcdHJlcXVpcmVkOiB0cnVlLFxuXHRcdFx0XHRcdGNvbnRlbnQ6IHtcblx0XHRcdFx0XHRcdFtyZXF1ZXN0VHlwZV06IHtcblx0XHRcdFx0XHRcdFx0c2NoZW1hLFxuXHRcdFx0XHRcdFx0fSxcblx0XHRcdFx0XHR9LFxuXHRcdFx0XHR9LFxuXHRcdFx0fSA6IHt9KSxcblx0XHRcdHJlc3BvbnNlczoge1xuXHRcdFx0XHQuLi4oZW5kcG9pbnQubWV0YS5yZXMgPyB7XG5cdFx0XHRcdFx0JzIwMCc6IHtcblx0XHRcdFx0XHRcdGRlc2NyaXB0aW9uOiAnT0sgKHdpdGggcmVzdWx0cyknLFxuXHRcdFx0XHRcdFx0Y29udGVudDoge1xuXHRcdFx0XHRcdFx0XHQnYXBwbGljYXRpb24vanNvbic6IHtcblx0XHRcdFx0XHRcdFx0XHRzY2hlbWE6IHJlc1NjaGVtYSxcblx0XHRcdFx0XHRcdFx0fSxcblx0XHRcdFx0XHRcdH0sXG5cdFx0XHRcdFx0fSxcblx0XHRcdFx0fSA6IHtcblx0XHRcdFx0XHQnMjA0Jzoge1xuXHRcdFx0XHRcdFx0ZGVzY3JpcHRpb246ICdPSyAod2l0aG91dCBhbnkgcmVzdWx0cyknLFxuXHRcdFx0XHRcdH0sXG5cdFx0XHRcdH0pLFxuXHRcdFx0XHQuLi4oZW5kcG9pbnQubWV0YS5yZXM/Lm9wdGlvbmFsID09PSB0cnVlIHx8IGVuZHBvaW50Lm1ldGEucmVzPy5udWxsYWJsZSA9PT0gdHJ1ZSA/IHtcblx0XHRcdFx0XHQnMjA0Jzoge1xuXHRcdFx0XHRcdFx0ZGVzY3JpcHRpb246ICdPSyAod2l0aG91dCBhbnkgcmVzdWx0cyknLFxuXHRcdFx0XHRcdH0sXG5cdFx0XHRcdH0gOiB7fSksXG5cdFx0XHRcdCc0MDAnOiB7XG5cdFx0XHRcdFx0ZGVzY3JpcHRpb246ICdDbGllbnQgZXJyb3InLFxuXHRcdFx0XHRcdGNvbnRlbnQ6IHtcblx0XHRcdFx0XHRcdCdhcHBsaWNhdGlvbi9qc29uJzoge1xuXHRcdFx0XHRcdFx0XHRzY2hlbWE6IHtcblx0XHRcdFx0XHRcdFx0XHQkcmVmOiAnIy9jb21wb25lbnRzL3NjaGVtYXMvRXJyb3InLFxuXHRcdFx0XHRcdFx0XHR9LFxuXHRcdFx0XHRcdFx0XHRleGFtcGxlczogeyAuLi5lcnJvcnMsIC4uLmJhc2ljRXJyb3JzWyc0MDAnXSB9LFxuXHRcdFx0XHRcdFx0fSxcblx0XHRcdFx0XHR9LFxuXHRcdFx0XHR9LFxuXHRcdFx0XHQnNDAxJzoge1xuXHRcdFx0XHRcdGRlc2NyaXB0aW9uOiAnQXV0aGVudGljYXRpb24gZXJyb3InLFxuXHRcdFx0XHRcdGNvbnRlbnQ6IHtcblx0XHRcdFx0XHRcdCdhcHBsaWNhdGlvbi9qc29uJzoge1xuXHRcdFx0XHRcdFx0XHRzY2hlbWE6IHtcblx0XHRcdFx0XHRcdFx0XHQkcmVmOiAnIy9jb21wb25lbnRzL3NjaGVtYXMvRXJyb3InLFxuXHRcdFx0XHRcdFx0XHR9LFxuXHRcdFx0XHRcdFx0XHRleGFtcGxlczogYmFzaWNFcnJvcnNbJzQwMSddLFxuXHRcdFx0XHRcdFx0fSxcblx0XHRcdFx0XHR9LFxuXHRcdFx0XHR9LFxuXHRcdFx0XHQnNDAzJzoge1xuXHRcdFx0XHRcdGRlc2NyaXB0aW9uOiAnRm9yYmlkZGVuIGVycm9yJyxcblx0XHRcdFx0XHRjb250ZW50OiB7XG5cdFx0XHRcdFx0XHQnYXBwbGljYXRpb24vanNvbic6IHtcblx0XHRcdFx0XHRcdFx0c2NoZW1hOiB7XG5cdFx0XHRcdFx0XHRcdFx0JHJlZjogJyMvY29tcG9uZW50cy9zY2hlbWFzL0Vycm9yJyxcblx0XHRcdFx0XHRcdFx0fSxcblx0XHRcdFx0XHRcdFx0ZXhhbXBsZXM6IGJhc2ljRXJyb3JzWyc0MDMnXSxcblx0XHRcdFx0XHRcdH0sXG5cdFx0XHRcdFx0fSxcblx0XHRcdFx0fSxcblx0XHRcdFx0JzQxOCc6IHtcblx0XHRcdFx0XHRkZXNjcmlwdGlvbjogJ0lcXCdtIEFpJyxcblx0XHRcdFx0XHRjb250ZW50OiB7XG5cdFx0XHRcdFx0XHQnYXBwbGljYXRpb24vanNvbic6IHtcblx0XHRcdFx0XHRcdFx0c2NoZW1hOiB7XG5cdFx0XHRcdFx0XHRcdFx0JHJlZjogJyMvY29tcG9uZW50cy9zY2hlbWFzL0Vycm9yJyxcblx0XHRcdFx0XHRcdFx0fSxcblx0XHRcdFx0XHRcdFx0ZXhhbXBsZXM6IGJhc2ljRXJyb3JzWyc0MTgnXSxcblx0XHRcdFx0XHRcdH0sXG5cdFx0XHRcdFx0fSxcblx0XHRcdFx0fSxcblx0XHRcdFx0Li4uKGVuZHBvaW50Lm1ldGEubGltaXQgPyB7XG5cdFx0XHRcdFx0JzQyOSc6IHtcblx0XHRcdFx0XHRcdGRlc2NyaXB0aW9uOiAnVG9vIG1hbnkgcmVxdWVzdHMnLFxuXHRcdFx0XHRcdFx0Y29udGVudDoge1xuXHRcdFx0XHRcdFx0XHQnYXBwbGljYXRpb24vanNvbic6IHtcblx0XHRcdFx0XHRcdFx0XHRzY2hlbWE6IHtcblx0XHRcdFx0XHRcdFx0XHRcdCRyZWY6ICcjL2NvbXBvbmVudHMvc2NoZW1hcy9FcnJvcicsXG5cdFx0XHRcdFx0XHRcdFx0fSxcblx0XHRcdFx0XHRcdFx0XHRleGFtcGxlczogYmFzaWNFcnJvcnNbJzQyOSddLFxuXHRcdFx0XHRcdFx0XHR9LFxuXHRcdFx0XHRcdFx0fSxcblx0XHRcdFx0XHR9LFxuXHRcdFx0XHR9IDoge30pLFxuXHRcdFx0XHQnNTAwJzoge1xuXHRcdFx0XHRcdGRlc2NyaXB0aW9uOiAnSW50ZXJuYWwgc2VydmVyIGVycm9yJyxcblx0XHRcdFx0XHRjb250ZW50OiB7XG5cdFx0XHRcdFx0XHQnYXBwbGljYXRpb24vanNvbic6IHtcblx0XHRcdFx0XHRcdFx0c2NoZW1hOiB7XG5cdFx0XHRcdFx0XHRcdFx0JHJlZjogJyMvY29tcG9uZW50cy9zY2hlbWFzL0Vycm9yJyxcblx0XHRcdFx0XHRcdFx0fSxcblx0XHRcdFx0XHRcdFx0ZXhhbXBsZXM6IGJhc2ljRXJyb3JzWyc1MDAnXSxcblx0XHRcdFx0XHRcdH0sXG5cdFx0XHRcdFx0fSxcblx0XHRcdFx0fSxcblx0XHRcdH0sXG5cdFx0fTtcblxuXHRcdHNwZWMucGF0aHNbJy8nICsgZW5kcG9pbnQubmFtZV0gPSB7XG5cdFx0XHQuLi4oZW5kcG9pbnQubWV0YS5hbGxvd0dldCA/IHtcblx0XHRcdFx0Z2V0OiB7XG5cdFx0XHRcdFx0Li4uaW5mbyxcblx0XHRcdFx0XHRvcGVyYXRpb25JZDogJ2dldF9fXycgKyBpbmZvLm9wZXJhdGlvbklkLFxuXHRcdFx0XHR9LFxuXHRcdFx0fSA6IHt9KSxcblx0XHRcdHBvc3Q6IHtcblx0XHRcdFx0Li4uaW5mbyxcblx0XHRcdFx0b3BlcmF0aW9uSWQ6ICdwb3N0X19fJyArIGluZm8ub3BlcmF0aW9uSWQsXG5cdFx0XHR9LFxuXHRcdH07XG5cdH1cblxuXHRyZXR1cm4gc3BlYztcbn1cbiJdLCJuYW1lcyI6WyJlbmRwb2ludHMiLCJlcnJvcnMiLCJiYXNpY0Vycm9ycyIsImdldFNjaGVtYXMiLCJjb252ZXJ0U2NoZW1hVG9PcGVuQXBpU2NoZW1hIiwiZ2VuT3BlbmFwaVNwZWMiLCJjb25maWciLCJpbmNsdWRlU2VsZlJlZiIsInNwZWMiLCJvcGVuYXBpIiwiaW5mbyIsInZlcnNpb24iLCJ0aXRsZSIsImV4dGVybmFsRG9jcyIsImRlc2NyaXB0aW9uIiwidXJsIiwic2VydmVycyIsImFwaVVybCIsInBhdGhzIiwiY29tcG9uZW50cyIsInNjaGVtYXMiLCJzZWN1cml0eVNjaGVtZXMiLCJiZWFyZXJBdXRoIiwidHlwZSIsInNjaGVtZSIsImNvcGllZEVuZHBvaW50cyIsIkpTT04iLCJwYXJzZSIsInN0cmluZ2lmeSIsImVuZHBvaW50IiwibWV0YSIsImUiLCJPYmplY3QiLCJ2YWx1ZXMiLCJjb2RlIiwidmFsdWUiLCJlcnJvciIsInJlc1NjaGVtYSIsInJlcyIsImRlc2MiLCJzZWN1cmUiLCJyZXF1aXJlQ3JlZGVudGlhbCIsImtpbmQiLCJyZXF1ZXN0VHlwZSIsInJlcXVpcmVGaWxlIiwic2NoZW1hIiwicGFyYW1zIiwicHJvcGVydGllcyIsImZpbGUiLCJmb3JtYXQiLCJyZXF1aXJlZCIsImxlbmd0aCIsInVuZGVmaW5lZCIsImhhc0JvZHkiLCJrZXlzIiwic29tZSIsIm8iLCJBcnJheSIsImlzQXJyYXkiLCJvcGVyYXRpb25JZCIsIm5hbWUiLCJyZXBsYWNlQWxsIiwic3VtbWFyeSIsInRhZ3MiLCJzZWN1cml0eSIsInJlcXVlc3RCb2R5IiwiY29udGVudCIsInJlc3BvbnNlcyIsIm9wdGlvbmFsIiwibnVsbGFibGUiLCIkcmVmIiwiZXhhbXBsZXMiLCJsaW1pdCIsImFsbG93R2V0IiwiZ2V0IiwicG9zdCJdLCJtYXBwaW5ncyI6IkFBQUE7OztDQUdDLEdBR0QsT0FBT0EsZUFBOEIsa0JBQWtCO0FBQ3ZELFNBQVNDLFVBQVVDLFdBQVcsUUFBUSxjQUFjO0FBQ3BELFNBQVNDLFVBQVUsRUFBRUMsNEJBQTRCLFFBQVEsZUFBZTtBQUV4RSxPQUFPLFNBQVNDLGVBQWVDLE1BQWMsRUFBRUMsaUJBQWlCLEtBQUs7SUFDcEUsTUFBTUMsT0FBTztRQUNaQyxTQUFTO1FBRVRDLE1BQU07WUFDTEMsU0FBU0wsT0FBT0ssT0FBTztZQUN2QkMsT0FBTztRQUNSO1FBRUFDLGNBQWM7WUFDYkMsYUFBYTtZQUNiQyxLQUFLO1FBQ047UUFFQUMsU0FBUztZQUFDO2dCQUNURCxLQUFLVCxPQUFPVyxNQUFNO1lBQ25CO1NBQUU7UUFFRkMsT0FBTyxDQUFDO1FBRVJDLFlBQVk7WUFDWEMsU0FBU2pCLFdBQVdJO1lBRXBCYyxpQkFBaUI7Z0JBQ2hCQyxZQUFZO29CQUNYQyxNQUFNO29CQUNOQyxRQUFRO2dCQUNUO1lBQ0Q7UUFDRDtJQUNEO0lBRUEsd0RBQXdEO0lBQ3hELE1BQU1DLGtCQUFrQkMsS0FBS0MsS0FBSyxDQUFDRCxLQUFLRSxTQUFTLENBQUM1QjtJQUNsRCxLQUFLLE1BQU02QixZQUFZSixnQkFBaUI7UUFDdkMsTUFBTXhCLFNBQVMsQ0FBQztRQUVoQixJQUFJNEIsU0FBU0MsSUFBSSxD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