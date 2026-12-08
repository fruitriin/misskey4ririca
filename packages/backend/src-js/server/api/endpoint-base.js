/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ import * as fs from "node:fs";
import _Ajv from "ajv";
import { ApiError } from "./error.js";
const Ajv = _Ajv.default;
const ajv = new Ajv({
    useDefaults: true
});
ajv.addFormat('misskey:id', /^[a-zA-Z0-9]+$/);
export class Endpoint {
    exec;
    constructor(meta, paramDef, cb){
        const validate = ajv.compile(paramDef);
        this.exec = (params, user, token, file, ip, headers)=>{
            let cleanup = undefined;
            if (meta.requireFile) {
                cleanup = ()=>{
                    if (file) fs.unlink(file.path, ()=>{});
                };
                if (file == null) return Promise.reject(new ApiError({
                    message: 'File required.',
                    code: 'FILE_REQUIRED',
                    id: '4267801e-70d1-416a-b011-4ee502885d8b'
                }));
            }
            const valid = validate(params);
            if (!valid) {
                if (file) cleanup();
                const errors = validate.errors;
                const err = new ApiError({
                    message: 'Invalid param.',
                    code: 'INVALID_PARAM',
                    id: '3d81ceae-475f-4600-b2a8-2bc116157532'
                }, {
                    param: errors[0].schemaPath,
                    reason: errors[0].message
                });
                return Promise.reject(err);
            }
            return cb(params, user, token, file, cleanup, ip, headers);
        };
    }
}

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCAqIGFzIGZzIGZyb20gJ25vZGU6ZnMnO1xuaW1wb3J0IF9BanYgZnJvbSAnYWp2JztcbmltcG9ydCB0eXBlIHsgU2NoZW1hLCBTY2hlbWFUeXBlIH0gZnJvbSAnQC9taXNjL2pzb24tc2NoZW1hLmpzJztcbmltcG9ydCB0eXBlIHsgTWlMb2NhbFVzZXIgfSBmcm9tICdAL21vZGVscy9Vc2VyLmpzJztcbmltcG9ydCB0eXBlIHsgTWlBY2Nlc3NUb2tlbiB9IGZyb20gJ0AvbW9kZWxzL0FjY2Vzc1Rva2VuLmpzJztcbmltcG9ydCB7IEFwaUVycm9yIH0gZnJvbSAnLi9lcnJvci5qcyc7XG5pbXBvcnQgdHlwZSB7IElFbmRwb2ludE1ldGEgfSBmcm9tICcuL2VuZHBvaW50cy5qcyc7XG5cbmNvbnN0IEFqdiA9IF9BanYuZGVmYXVsdDtcblxuY29uc3QgYWp2ID0gbmV3IEFqdih7XG5cdHVzZURlZmF1bHRzOiB0cnVlLFxufSk7XG5cbmFqdi5hZGRGb3JtYXQoJ21pc3NrZXk6aWQnLCAvXlthLXpBLVowLTldKyQvKTtcblxuZXhwb3J0IHR5cGUgUmVzcG9uc2UgPSBSZWNvcmQ8c3RyaW5nLCBhbnk+IHwgdm9pZDtcblxudHlwZSBGaWxlID0ge1xuXHRuYW1lOiBzdHJpbmcgfCBudWxsO1xuXHRwYXRoOiBzdHJpbmc7XG59O1xuXG4vLyBUT0RPOiBwYXJhbXPjga7lnovjgpJUWydwYXJhbXMnXeOBruOCueOCreODvOODnuWumue+qeOBi+OCieaOqOirluOBmeOCi1xudHlwZSBFeGVjdXRvcjxUIGV4dGVuZHMgSUVuZHBvaW50TWV0YSwgUHMgZXh0ZW5kcyBTY2hlbWE+ID1cblx0KHBhcmFtczogU2NoZW1hVHlwZTxQcz4sIHVzZXI6IFRbJ3JlcXVpcmVDcmVkZW50aWFsJ10gZXh0ZW5kcyB0cnVlID8gTWlMb2NhbFVzZXIgOiBNaUxvY2FsVXNlciB8IG51bGwsIHRva2VuOiBNaUFjY2Vzc1Rva2VuIHwgbnVsbCwgZmlsZT86IEZpbGUsIGNsZWFudXA/OiAoKSA9PiBhbnksIGlwPzogc3RyaW5nIHwgbnVsbCwgaGVhZGVycz86IFJlY29yZDxzdHJpbmcsIHN0cmluZz4gfCBudWxsKSA9PlxuXHRcdFByb21pc2U8VFsncmVzJ10gZXh0ZW5kcyB1bmRlZmluZWQgPyBSZXNwb25zZSA6IFNjaGVtYVR5cGU8Tm9uTnVsbGFibGU8VFsncmVzJ10+Pj47XG5cbmV4cG9ydCBhYnN0cmFjdCBjbGFzcyBFbmRwb2ludDxUIGV4dGVuZHMgSUVuZHBvaW50TWV0YSwgUHMgZXh0ZW5kcyBTY2hlbWE+IHtcblx0cHVibGljIGV4ZWM6IChwYXJhbXM6IGFueSwgdXNlcjogVFsncmVxdWlyZUNyZWRlbnRpYWwnXSBleHRlbmRzIHRydWUgPyBNaUxvY2FsVXNlciA6IE1pTG9jYWxVc2VyIHwgbnVsbCwgdG9rZW46IE1pQWNjZXNzVG9rZW4gfCBudWxsLCBmaWxlPzogRmlsZSwgaXA/OiBzdHJpbmcgfCBudWxsLCBoZWFkZXJzPzogUmVjb3JkPHN0cmluZywgc3RyaW5nPiB8IG51bGwpID0+IFByb21pc2U8YW55PjtcblxuXHRjb25zdHJ1Y3RvcihtZXRhOiBULCBwYXJhbURlZjogUHMsIGNiOiBFeGVjdXRvcjxULCBQcz4pIHtcblx0XHRjb25zdCB2YWxpZGF0ZSA9IGFqdi5jb21waWxlKHBhcmFtRGVmKTtcblxuXHRcdHRoaXMuZXhlYyA9IChwYXJhbXM6IGFueSwgdXNlcjogVFsncmVxdWlyZUNyZWRlbnRpYWwnXSBleHRlbmRzIHRydWUgPyBNaUxvY2FsVXNlciA6IE1pTG9jYWxVc2VyIHwgbnVsbCwgdG9rZW46IE1pQWNjZXNzVG9rZW4gfCBudWxsLCBmaWxlPzogRmlsZSwgaXA/OiBzdHJpbmcgfCBudWxsLCBoZWFkZXJzPzogUmVjb3JkPHN0cmluZywgc3RyaW5nPiB8IG51bGwpID0+IHtcblx0XHRcdGxldCBjbGVhbnVwOiB1bmRlZmluZWQgfCAoKCkgPT4gdm9pZCkgPSB1bmRlZmluZWQ7XG5cblx0XHRcdGlmIChtZXRhLnJlcXVpcmVGaWxlKSB7XG5cdFx0XHRcdGNsZWFudXAgPSAoKSA9PiB7XG5cdFx0XHRcdFx0aWYgKGZpbGUpIGZzLnVubGluayhmaWxlLnBhdGgsICgpID0+IHt9KTtcblx0XHRcdFx0fTtcblxuXHRcdFx0XHRpZiAoZmlsZSA9PSBudWxsKSByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEFwaUVycm9yKHtcblx0XHRcdFx0XHRtZXNzYWdlOiAnRmlsZSByZXF1aXJlZC4nLFxuXHRcdFx0XHRcdGNvZGU6ICdGSUxFX1JFUVVJUkVEJyxcblx0XHRcdFx0XHRpZDogJzQyNjc4MDFlLTcwZDEtNDE2YS1iMDExLTRlZTUwMjg4NWQ4YicsXG5cdFx0XHRcdH0pKTtcblx0XHRcdH1cblxuXHRcdFx0Y29uc3QgdmFsaWQgPSB2YWxpZGF0ZShwYXJhbXMpO1xuXHRcdFx0aWYgKCF2YWxpZCkge1xuXHRcdFx0XHRpZiAoZmlsZSkgY2xlYW51cCEoKTtcblxuXHRcdFx0XHRjb25zdCBlcnJvcnMgPSB2YWxpZGF0ZS5lcnJvcnMhO1xuXHRcdFx0XHRjb25zdCBlcnIgPSBuZXcgQXBpRXJyb3Ioe1xuXHRcdFx0XHRcdG1lc3NhZ2U6ICdJbnZhbGlkIHBhcmFtLicsXG5cdFx0XHRcdFx0Y29kZTogJ0lOVkFMSURfUEFSQU0nLFxuXHRcdFx0XHRcdGlkOiAnM2Q4MWNlYWUtNDc1Zi00NjAwLWIyYTgtMmJjMTE2MTU3NTMyJyxcblx0XHRcdFx0fSwge1xuXHRcdFx0XHRcdHBhcmFtOiBlcnJvcnNbMF0uc2NoZW1hUGF0aCxcblx0XHRcdFx0XHRyZWFzb246IGVycm9yc1swXS5tZXNzYWdlLFxuXHRcdFx0XHR9KTtcblx0XHRcdFx0cmV0dXJuIFByb21pc2UucmVqZWN0KGVycik7XG5cdFx0XHR9XG5cblx0XHRcdHJldHVybiBjYihwYXJhbXMgYXMgU2NoZW1hVHlwZTxQcz4sIHVzZXIsIHRva2VuLCBmaWxlLCBjbGVhbnVwLCBpcCwgaGVhZGVycyk7XG5cdFx0fTtcblx0fVxufVxuIl0sIm5hbWVzIjpbImZzIiwiX0FqdiIsIkFwaUVycm9yIiwiQWp2IiwiZGVmYXVsdCIsImFqdiIsInVzZURlZmF1bHRzIiwiYWRkRm9ybWF0IiwiRW5kcG9pbnQiLCJleGVjIiwibWV0YSIsInBhcmFtRGVmIiwiY2IiLCJ2YWxpZGF0ZSIsImNvbXBpbGUiLCJwYXJhbXMiLCJ1c2VyIiwidG9rZW4iLCJmaWxlIiwiaXAiLCJoZWFkZXJzIiwiY2xlYW51cCIsInVuZGVmaW5lZCIsInJlcXVpcmVGaWxlIiwidW5saW5rIiwicGF0aCIsIlByb21pc2UiLCJyZWplY3QiLCJtZXNzYWdlIiwiY29kZSIsImlkIiwidmFsaWQiLCJlcnJvcnMiLCJlcnIiLCJwYXJhbSIsInNjaGVtYVBhdGgiLCJyZWFzb24iXSwibWFwcGluZ3MiOiJBQUFBOzs7Q0FHQyxHQUVELFlBQVlBLFFBQVEsVUFBVTtBQUM5QixPQUFPQyxVQUFVLE1BQU07QUFJdkIsU0FBU0MsUUFBUSxRQUFRLGFBQWE7QUFHdEMsTUFBTUMsTUFBTUYsS0FBS0csT0FBTztBQUV4QixNQUFNQyxNQUFNLElBQUlGLElBQUk7SUFDbkJHLGFBQWE7QUFDZDtBQUVBRCxJQUFJRSxTQUFTLENBQUMsY0FBYztBQWM1QixPQUFPLE1BQWVDO0lBQ2RDLEtBQXlOO0lBRWhPLFlBQVlDLElBQU8sRUFBRUMsUUFBWSxFQUFFQyxFQUFtQixDQUFFO1FBQ3ZELE1BQU1DLFdBQVdSLElBQUlTLE9BQU8sQ0FBQ0g7UUFFN0IsSUFBSSxDQUFDRixJQUFJLEdBQUcsQ0FBQ00sUUFBYUMsTUFBOEVDLE9BQTZCQyxNQUFhQyxJQUFvQkM7WUFDckssSUFBSUMsVUFBb0NDO1lBRXhDLElBQUlaLEtBQUthLFdBQVcsRUFBRTtnQkFDckJGLFVBQVU7b0JBQ1QsSUFBSUgsTUFBTWxCLEdBQUd3QixNQUFNLENBQUNOLEtBQUtPLElBQUksRUFBRSxLQUFPO2dCQUN2QztnQkFFQSxJQUFJUCxRQUFRLE1BQU0sT0FBT1EsUUFBUUMsTUFBTSxDQUFDLElBQUl6QixTQUFTO29CQUNwRDBCLFNBQVM7b0JBQ1RDLE1BQU07b0JBQ05DLElBQUk7Z0JBQ0w7WUFDRDtZQUVBLE1BQU1DLFFBQVFsQixTQUFTRTtZQUN2QixJQUFJLENBQUNnQixPQUFPO2dCQUNYLElBQUliLE1BQU1HO2dCQUVWLE1BQU1XLFNBQVNuQixTQUFTbUIsTUFBTTtnQkFDOUIsTUFBTUMsTUFBTSxJQUFJL0IsU0FBUztvQkFDeEIwQixTQUFTO29CQUNUQyxNQUFNO29CQUNOQyxJQUFJO2dCQUNMLEdBQUc7b0JBQ0ZJLE9BQU9GLE1BQU0sQ0FBQyxFQUFFLENBQUNHLFVBQVU7b0JBQzNCQyxRQUFRSixNQUFNLENBQUMsRUFBRSxDQUFDSixPQUFPO2dCQUMxQjtnQkFDQSxPQUFPRixRQUFRQyxNQUFNLENBQUNNO1lBQ3ZCO1lBRUEsT0FBT3JCLEdBQUdHLFFBQTBCQyxNQUFNQyxPQUFPQyxNQUFNRyxTQUFTRixJQUFJQztRQUNyRTtJQUNEO0FBQ0QifQ==