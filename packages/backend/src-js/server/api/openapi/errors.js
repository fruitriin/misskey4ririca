/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ export const errors = {
    '400': {
        'INVALID_PARAM': {
            value: {
                error: {
                    message: 'Invalid param.',
                    code: 'INVALID_PARAM',
                    id: '3d81ceae-475f-4600-b2a8-2bc116157532'
                }
            }
        }
    },
    '401': {
        'CREDENTIAL_REQUIRED': {
            value: {
                error: {
                    message: 'Credential required.',
                    code: 'CREDENTIAL_REQUIRED',
                    id: '1384574d-a912-4b81-8601-c7b1c4085df1'
                }
            }
        }
    },
    '403': {
        'AUTHENTICATION_FAILED': {
            value: {
                error: {
                    message: 'Authentication failed. Please ensure your token is correct.',
                    code: 'AUTHENTICATION_FAILED',
                    id: 'b0a7f5f8-dc2f-4171-b91f-de88ad238e14'
                }
            }
        }
    },
    '418': {
        'I_AM_AI': {
            value: {
                error: {
                    message: 'You sent a request to Ai-chan, Misskey\'s showgirl, instead of the server.',
                    code: 'I_AM_AI',
                    id: '60c46cd1-f23a-46b1-bebe-5d2b73951a84'
                }
            }
        }
    },
    '429': {
        'RATE_LIMIT_EXCEEDED': {
            value: {
                error: {
                    message: 'Rate limit exceeded. Please try again later.',
                    code: 'RATE_LIMIT_EXCEEDED',
                    id: 'd5826d14-3982-4d2e-8011-b9e9f02499ef'
                }
            }
        }
    },
    '500': {
        'INTERNAL_ERROR': {
            value: {
                error: {
                    message: 'Internal error occurred. Please contact us if the error persists.',
                    code: 'INTERNAL_ERROR',
                    id: '5d37dbcb-891e-41ca-a3d6-e690c97775ac'
                }
            }
        }
    }
};

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL29wZW5hcGkvZXJyb3JzLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5leHBvcnQgY29uc3QgZXJyb3JzID0ge1xuXHQnNDAwJzoge1xuXHRcdCdJTlZBTElEX1BBUkFNJzoge1xuXHRcdFx0dmFsdWU6IHtcblx0XHRcdFx0ZXJyb3I6IHtcblx0XHRcdFx0XHRtZXNzYWdlOiAnSW52YWxpZCBwYXJhbS4nLFxuXHRcdFx0XHRcdGNvZGU6ICdJTlZBTElEX1BBUkFNJyxcblx0XHRcdFx0XHRpZDogJzNkODFjZWFlLTQ3NWYtNDYwMC1iMmE4LTJiYzExNjE1NzUzMicsXG5cdFx0XHRcdH0sXG5cdFx0XHR9LFxuXHRcdH0sXG5cdH0sXG5cdCc0MDEnOiB7XG5cdFx0J0NSRURFTlRJQUxfUkVRVUlSRUQnOiB7XG5cdFx0XHR2YWx1ZToge1xuXHRcdFx0XHRlcnJvcjoge1xuXHRcdFx0XHRcdG1lc3NhZ2U6ICdDcmVkZW50aWFsIHJlcXVpcmVkLicsXG5cdFx0XHRcdFx0Y29kZTogJ0NSRURFTlRJQUxfUkVRVUlSRUQnLFxuXHRcdFx0XHRcdGlkOiAnMTM4NDU3NGQtYTkxMi00YjgxLTg2MDEtYzdiMWM0MDg1ZGYxJyxcblx0XHRcdFx0fSxcblx0XHRcdH0sXG5cdFx0fSxcblx0fSxcblx0JzQwMyc6IHtcblx0XHQnQVVUSEVOVElDQVRJT05fRkFJTEVEJzoge1xuXHRcdFx0dmFsdWU6IHtcblx0XHRcdFx0ZXJyb3I6IHtcblx0XHRcdFx0XHRtZXNzYWdlOiAnQXV0aGVudGljYXRpb24gZmFpbGVkLiBQbGVhc2UgZW5zdXJlIHlvdXIgdG9rZW4gaXMgY29ycmVjdC4nLFxuXHRcdFx0XHRcdGNvZGU6ICdBVVRIRU5USUNBVElPTl9GQUlMRUQnLFxuXHRcdFx0XHRcdGlkOiAnYjBhN2Y1ZjgtZGMyZi00MTcxLWI5MWYtZGU4OGFkMjM4ZTE0Jyxcblx0XHRcdFx0fSxcblx0XHRcdH0sXG5cdFx0fSxcblx0fSxcblx0JzQxOCc6IHtcblx0XHQnSV9BTV9BSSc6IHtcblx0XHRcdHZhbHVlOiB7XG5cdFx0XHRcdGVycm9yOiB7XG5cdFx0XHRcdFx0bWVzc2FnZTogJ1lvdSBzZW50IGEgcmVxdWVzdCB0byBBaS1jaGFuLCBNaXNza2V5XFwncyBzaG93Z2lybCwgaW5zdGVhZCBvZiB0aGUgc2VydmVyLicsXG5cdFx0XHRcdFx0Y29kZTogJ0lfQU1fQUknLFxuXHRcdFx0XHRcdGlkOiAnNjBjNDZjZDEtZjIzYS00NmIxLWJlYmUtNWQyYjczOTUxYTg0Jyxcblx0XHRcdFx0fSxcblx0XHRcdH0sXG5cdFx0fSxcblx0fSxcblx0JzQyOSc6IHtcblx0XHQnUkFURV9MSU1JVF9FWENFRURFRCc6IHtcblx0XHRcdHZhbHVlOiB7XG5cdFx0XHRcdGVycm9yOiB7XG5cdFx0XHRcdFx0bWVzc2FnZTogJ1JhdGUgbGltaXQgZXhjZWVkZWQuIFBsZWFzZSB0cnkgYWdhaW4gbGF0ZXIuJyxcblx0XHRcdFx0XHRjb2RlOiAnUkFURV9MSU1JVF9FWENFRURFRCcsXG5cdFx0XHRcdFx0aWQ6ICdkNTgyNmQxNC0zOTgyLTRkMmUtODAxMS1iOWU5ZjAyNDk5ZWYnLFxuXHRcdFx0XHR9LFxuXHRcdFx0fSxcblx0XHR9LFxuXHR9LFxuXHQnNTAwJzoge1xuXHRcdCdJTlRFUk5BTF9FUlJPUic6IHtcblx0XHRcdHZhbHVlOiB7XG5cdFx0XHRcdGVycm9yOiB7XG5cdFx0XHRcdFx0bWVzc2FnZTogJ0ludGVybmFsIGVycm9yIG9jY3VycmVkLiBQbGVhc2UgY29udGFjdCB1cyBpZiB0aGUgZXJyb3IgcGVyc2lzdHMuJyxcblx0XHRcdFx0XHRjb2RlOiAnSU5URVJOQUxfRVJST1InLFxuXHRcdFx0XHRcdGlkOiAnNWQzN2RiY2ItODkxZS00MWNhLWEzZDYtZTY5MGM5Nzc3NWFjJyxcblx0XHRcdFx0fSxcblx0XHRcdH0sXG5cdFx0fSxcblx0fSxcbn07XG4iXSwibmFtZXMiOlsiZXJyb3JzIiwidmFsdWUiLCJlcnJvciIsIm1lc3NhZ2UiLCJjb2RlIiwiaWQiXSwibWFwcGluZ3MiOiJBQUFBOzs7Q0FHQyxHQUVELE9BQU8sTUFBTUEsU0FBUztJQUNyQixPQUFPO1FBQ04saUJBQWlCO1lBQ2hCQyxPQUFPO2dCQUNOQyxPQUFPO29CQUNOQyxTQUFTO29CQUNUQyxNQUFNO29CQUNOQyxJQUFJO2dCQUNMO1lBQ0Q7UUFDRDtJQUNEO0lBQ0EsT0FBTztRQUNOLHVCQUF1QjtZQUN0QkosT0FBTztnQkFDTkMsT0FBTztvQkFDTkMsU0FBUztvQkFDVEMsTUFBTTtvQkFDTkMsSUFBSTtnQkFDTDtZQUNEO1FBQ0Q7SUFDRDtJQUNBLE9BQU87UUFDTix5QkFBeUI7WUFDeEJKLE9BQU87Z0JBQ05DLE9BQU87b0JBQ05DLFNBQVM7b0JBQ1RDLE1BQU07b0JBQ05DLElBQUk7Z0JBQ0w7WUFDRDtRQUNEO0lBQ0Q7SUFDQSxPQUFPO1FBQ04sV0FBVztZQUNWSixPQUFPO2dCQUNOQyxPQUFPO29CQUNOQyxTQUFTO29CQUNUQyxNQUFNO29CQUNOQyxJQUFJO2dCQUNMO1lBQ0Q7UUFDRDtJQUNEO0lBQ0EsT0FBTztRQUNOLHVCQUF1QjtZQUN0QkosT0FBTztnQkFDTkMsT0FBTztvQkFDTkMsU0FBUztvQkFDVEMsTUFBTTtvQkFDTkMsSUFBSTtnQkFDTDtZQUNEO1FBQ0Q7SUFDRDtJQUNBLE9BQU87UUFDTixrQkFBa0I7WUFDakJKLE9BQU87Z0JBQ05DLE9BQU87b0JBQ05DLFNBQVM7b0JBQ1RDLE1BQU07b0JBQ05DLElBQUk7Z0JBQ0w7WUFDRDtRQUNEO0lBQ0Q7QUFDRCxFQUFFIn0=