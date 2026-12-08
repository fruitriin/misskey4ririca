/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ import * as crypto from "node:crypto";
import * as util from "node:util";
const generateKeyPair = util.promisify(crypto.generateKeyPair);
export async function genRsaKeyPair(modulusLength = 2048) {
    return await generateKeyPair('rsa', {
        modulusLength,
        publicKeyEncoding: {
            type: 'spki',
            format: 'pem'
        },
        privateKeyEncoding: {
            type: 'pkcs8',
            format: 'pem',
            cipher: undefined,
            passphrase: undefined
        }
    });
}
export async function genEcKeyPair(namedCurve = 'prime256v1') {
    return await generateKeyPair('ec', {
        namedCurve,
        publicKeyEncoding: {
            type: 'spki',
            format: 'pem'
        },
        privateKeyEncoding: {
            type: 'pkcs8',
            format: 'pem',
            cipher: undefined,
            passphrase: undefined
        }
    });
}

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9taXNjL2dlbi1rZXktcGFpci50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0ICogYXMgY3J5cHRvIGZyb20gJ25vZGU6Y3J5cHRvJztcbmltcG9ydCAqIGFzIHV0aWwgZnJvbSAnbm9kZTp1dGlsJztcblxuY29uc3QgZ2VuZXJhdGVLZXlQYWlyID0gdXRpbC5wcm9taXNpZnkoY3J5cHRvLmdlbmVyYXRlS2V5UGFpcik7XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBnZW5Sc2FLZXlQYWlyKG1vZHVsdXNMZW5ndGggPSAyMDQ4KSB7XG5cdHJldHVybiBhd2FpdCBnZW5lcmF0ZUtleVBhaXIoJ3JzYScsIHtcblx0XHRtb2R1bHVzTGVuZ3RoLFxuXHRcdHB1YmxpY0tleUVuY29kaW5nOiB7XG5cdFx0XHR0eXBlOiAnc3BraScsXG5cdFx0XHRmb3JtYXQ6ICdwZW0nLFxuXHRcdH0sXG5cdFx0cHJpdmF0ZUtleUVuY29kaW5nOiB7XG5cdFx0XHR0eXBlOiAncGtjczgnLFxuXHRcdFx0Zm9ybWF0OiAncGVtJyxcblx0XHRcdGNpcGhlcjogdW5kZWZpbmVkLFxuXHRcdFx0cGFzc3BocmFzZTogdW5kZWZpbmVkLFxuXHRcdH0sXG5cdH0pO1xufVxuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZ2VuRWNLZXlQYWlyKG5hbWVkQ3VydmU6ICdwcmltZTI1NnYxJyB8ICdzZWNwMzg0cjEnIHwgJ3NlY3A1MjFyMScgfCAnY3VydmUyNTUxOScgPSAncHJpbWUyNTZ2MScpIHtcblx0cmV0dXJuIGF3YWl0IGdlbmVyYXRlS2V5UGFpcignZWMnLCB7XG5cdFx0bmFtZWRDdXJ2ZSxcblx0XHRwdWJsaWNLZXlFbmNvZGluZzoge1xuXHRcdFx0dHlwZTogJ3Nwa2knLFxuXHRcdFx0Zm9ybWF0OiAncGVtJyxcblx0XHR9LFxuXHRcdHByaXZhdGVLZXlFbmNvZGluZzoge1xuXHRcdFx0dHlwZTogJ3BrY3M4Jyxcblx0XHRcdGZvcm1hdDogJ3BlbScsXG5cdFx0XHRjaXBoZXI6IHVuZGVmaW5lZCxcblx0XHRcdHBhc3NwaHJhc2U6IHVuZGVmaW5lZCxcblx0XHR9LFxuXHR9KTtcbn1cbiJdLCJuYW1lcyI6WyJjcnlwdG8iLCJ1dGlsIiwiZ2VuZXJhdGVLZXlQYWlyIiwicHJvbWlzaWZ5IiwiZ2VuUnNhS2V5UGFpciIsIm1vZHVsdXNMZW5ndGgiLCJwdWJsaWNLZXlFbmNvZGluZyIsInR5cGUiLCJmb3JtYXQiLCJwcml2YXRlS2V5RW5jb2RpbmciLCJjaXBoZXIiLCJ1bmRlZmluZWQiLCJwYXNzcGhyYXNlIiwiZ2VuRWNLZXlQYWlyIiwibmFtZWRDdXJ2ZSJdLCJtYXBwaW5ncyI6IkFBQUE7OztDQUdDLEdBRUQsWUFBWUEsWUFBWSxjQUFjO0FBQ3RDLFlBQVlDLFVBQVUsWUFBWTtBQUVsQyxNQUFNQyxrQkFBa0JELEtBQUtFLFNBQVMsQ0FBQ0gsT0FBT0UsZUFBZTtBQUU3RCxPQUFPLGVBQWVFLGNBQWNDLGdCQUFnQixJQUFJO0lBQ3ZELE9BQU8sTUFBTUgsZ0JBQWdCLE9BQU87UUFDbkNHO1FBQ0FDLG1CQUFtQjtZQUNsQkMsTUFBTTtZQUNOQyxRQUFRO1FBQ1Q7UUFDQUMsb0JBQW9CO1lBQ25CRixNQUFNO1lBQ05DLFFBQVE7WUFDUkUsUUFBUUM7WUFDUkMsWUFBWUQ7UUFDYjtJQUNEO0FBQ0Q7QUFFQSxPQUFPLGVBQWVFLGFBQWFDLGFBQXNFLFlBQVk7SUFDcEgsT0FBTyxNQUFNWixnQkFBZ0IsTUFBTTtRQUNsQ1k7UUFDQVIsbUJBQW1CO1lBQ2xCQyxNQUFNO1lBQ05DLFFBQVE7UUFDVDtRQUNBQyxvQkFBb0I7WUFDbkJGLE1BQU07WUFDTkMsUUFBUTtZQUNSRSxRQUFRQztZQUNSQyxZQUFZRDtRQUNiO0lBQ0Q7QUFDRCJ9