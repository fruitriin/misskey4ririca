/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ import { ACHIEVEMENT_TYPES } from "../UserProfile.js";
export const packedAchievementNameSchema = {
    type: 'string',
    enum: ACHIEVEMENT_TYPES,
    optional: false
};
export const packedAchievementSchema = {
    type: 'object',
    properties: {
        name: {
            ref: 'AchievementName'
        },
        unlockedAt: {
            type: 'number',
            optional: false
        }
    }
};

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9tb2RlbHMvanNvbi1zY2hlbWEvYWNoaWV2ZW1lbnQudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEFDSElFVkVNRU5UX1RZUEVTIH0gZnJvbSAnQC9tb2RlbHMvVXNlclByb2ZpbGUuanMnO1xuXG5leHBvcnQgY29uc3QgcGFja2VkQWNoaWV2ZW1lbnROYW1lU2NoZW1hID0ge1xuXHR0eXBlOiAnc3RyaW5nJyxcblx0ZW51bTogQUNISUVWRU1FTlRfVFlQRVMsXG5cdG9wdGlvbmFsOiBmYWxzZSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYWNrZWRBY2hpZXZlbWVudFNjaGVtYSA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHRuYW1lOiB7XG5cdFx0XHRyZWY6ICdBY2hpZXZlbWVudE5hbWUnLFxuXHRcdH0sXG5cdFx0dW5sb2NrZWRBdDoge1xuXHRcdFx0dHlwZTogJ251bWJlcicsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsXG5cdFx0fSxcblx0fSxcbn0gYXMgY29uc3Q7XG4iXSwibmFtZXMiOlsiQUNISUVWRU1FTlRfVFlQRVMiLCJwYWNrZWRBY2hpZXZlbWVudE5hbWVTY2hlbWEiLCJ0eXBlIiwiZW51bSIsIm9wdGlvbmFsIiwicGFja2VkQWNoaWV2ZW1lbnRTY2hlbWEiLCJwcm9wZXJ0aWVzIiwibmFtZSIsInJlZiIsInVubG9ja2VkQXQiXSwibWFwcGluZ3MiOiJBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLGlCQUFpQixRQUFRLG9CQUEwQjtBQUU1RCxPQUFPLE1BQU1DLDhCQUE4QjtJQUMxQ0MsTUFBTTtJQUNOQyxNQUFNSDtJQUNOSSxVQUFVO0FBQ1gsRUFBVztBQUVYLE9BQU8sTUFBTUMsMEJBQTBCO0lBQ3RDSCxNQUFNO0lBQ05JLFlBQVk7UUFDWEMsTUFBTTtZQUNMQyxLQUFLO1FBQ047UUFDQUMsWUFBWTtZQUNYUCxNQUFNO1lBQ05FLFVBQVU7UUFDWDtJQUNEO0FBQ0QsRUFBVyJ9