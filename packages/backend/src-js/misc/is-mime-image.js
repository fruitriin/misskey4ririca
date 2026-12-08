/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ import { FILE_TYPE_BROWSERSAFE } from "../const.js";
const dictionary = {
    'safe-file': FILE_TYPE_BROWSERSAFE,
    'sharp-convertible-image': [
        'image/jpeg',
        'image/tiff',
        'image/png',
        'image/gif',
        'image/apng',
        'image/vnd.mozilla.apng',
        'image/webp',
        'image/avif',
        'image/svg+xml'
    ],
    'sharp-animation-convertible-image': [
        'image/jpeg',
        'image/tiff',
        'image/png',
        'image/gif',
        'image/webp',
        'image/avif',
        'image/svg+xml'
    ],
    'sharp-convertible-image-with-bmp': [
        'image/jpeg',
        'image/tiff',
        'image/png',
        'image/gif',
        'image/apng',
        'image/vnd.mozilla.apng',
        'image/webp',
        'image/avif',
        'image/svg+xml',
        'image/x-icon',
        'image/bmp'
    ],
    'sharp-animation-convertible-image-with-bmp': [
        'image/jpeg',
        'image/tiff',
        'image/png',
        'image/gif',
        'image/webp',
        'image/avif',
        'image/svg+xml',
        'image/x-icon',
        'image/bmp'
    ]
};
export const isMimeImage = (mime, type)=>dictionary[type].includes(mime);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9taXNjL2lzLW1pbWUtaW1hZ2UudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEZJTEVfVFlQRV9CUk9XU0VSU0FGRSB9IGZyb20gJ0AvY29uc3QuanMnO1xuXG5jb25zdCBkaWN0aW9uYXJ5ID0ge1xuXHQnc2FmZS1maWxlJzogRklMRV9UWVBFX0JST1dTRVJTQUZFLFxuXHQnc2hhcnAtY29udmVydGlibGUtaW1hZ2UnOiBbJ2ltYWdlL2pwZWcnLCAnaW1hZ2UvdGlmZicsICdpbWFnZS9wbmcnLCAnaW1hZ2UvZ2lmJywgJ2ltYWdlL2FwbmcnLCAnaW1hZ2Uvdm5kLm1vemlsbGEuYXBuZycsICdpbWFnZS93ZWJwJywgJ2ltYWdlL2F2aWYnLCAnaW1hZ2Uvc3ZnK3htbCddLFxuXHQnc2hhcnAtYW5pbWF0aW9uLWNvbnZlcnRpYmxlLWltYWdlJzogWydpbWFnZS9qcGVnJywgJ2ltYWdlL3RpZmYnLCAnaW1hZ2UvcG5nJywgJ2ltYWdlL2dpZicsICdpbWFnZS93ZWJwJywgJ2ltYWdlL2F2aWYnLCAnaW1hZ2Uvc3ZnK3htbCddLFxuXHQnc2hhcnAtY29udmVydGlibGUtaW1hZ2Utd2l0aC1ibXAnOiBbJ2ltYWdlL2pwZWcnLCAnaW1hZ2UvdGlmZicsICdpbWFnZS9wbmcnLCAnaW1hZ2UvZ2lmJywgJ2ltYWdlL2FwbmcnLCAnaW1hZ2Uvdm5kLm1vemlsbGEuYXBuZycsICdpbWFnZS93ZWJwJywgJ2ltYWdlL2F2aWYnLCAnaW1hZ2Uvc3ZnK3htbCcsICdpbWFnZS94LWljb24nLCAnaW1hZ2UvYm1wJ10sXG5cdCdzaGFycC1hbmltYXRpb24tY29udmVydGlibGUtaW1hZ2Utd2l0aC1ibXAnOiBbJ2ltYWdlL2pwZWcnLCAnaW1hZ2UvdGlmZicsICdpbWFnZS9wbmcnLCAnaW1hZ2UvZ2lmJywgJ2ltYWdlL3dlYnAnLCAnaW1hZ2UvYXZpZicsICdpbWFnZS9zdmcreG1sJywgJ2ltYWdlL3gtaWNvbicsICdpbWFnZS9ibXAnXSxcbn07XG5cbmV4cG9ydCBjb25zdCBpc01pbWVJbWFnZSA9IChtaW1lOiBzdHJpbmcsIHR5cGU6IGtleW9mIHR5cGVvZiBkaWN0aW9uYXJ5KTogYm9vbGVhbiA9PiBkaWN0aW9uYXJ5W3R5cGVdLmluY2x1ZGVzKG1pbWUpO1xuIl0sIm5hbWVzIjpbIkZJTEVfVFlQRV9CUk9XU0VSU0FGRSIsImRpY3Rpb25hcnkiLCJpc01pbWVJbWFnZSIsIm1pbWUiLCJ0eXBlIiwiaW5jbHVkZXMiXSwibWFwcGluZ3MiOiJBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLHFCQUFxQixRQUFRLGNBQWE7QUFFbkQsTUFBTUMsYUFBYTtJQUNsQixhQUFhRDtJQUNiLDJCQUEyQjtRQUFDO1FBQWM7UUFBYztRQUFhO1FBQWE7UUFBYztRQUEwQjtRQUFjO1FBQWM7S0FBZ0I7SUFDdEsscUNBQXFDO1FBQUM7UUFBYztRQUFjO1FBQWE7UUFBYTtRQUFjO1FBQWM7S0FBZ0I7SUFDeEksb0NBQW9DO1FBQUM7UUFBYztRQUFjO1FBQWE7UUFBYTtRQUFjO1FBQTBCO1FBQWM7UUFBYztRQUFpQjtRQUFnQjtLQUFZO0lBQzVNLDhDQUE4QztRQUFDO1FBQWM7UUFBYztRQUFhO1FBQWE7UUFBYztRQUFjO1FBQWlCO1FBQWdCO0tBQVk7QUFDL0s7QUFFQSxPQUFPLE1BQU1FLGNBQWMsQ0FBQ0MsTUFBY0MsT0FBMkNILFVBQVUsQ0FBQ0csS0FBSyxDQUFDQyxRQUFRLENBQUNGLE1BQU0ifQ==