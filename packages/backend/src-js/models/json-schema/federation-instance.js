/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ export const packedFederationInstanceSchema = {
    type: 'object',
    properties: {
        id: {
            type: 'string',
            optional: false,
            nullable: false,
            format: 'id'
        },
        firstRetrievedAt: {
            type: 'string',
            optional: false,
            nullable: false,
            format: 'date-time'
        },
        host: {
            type: 'string',
            optional: false,
            nullable: false,
            example: 'misskey.example.com'
        },
        usersCount: {
            type: 'number',
            optional: false,
            nullable: false
        },
        notesCount: {
            type: 'number',
            optional: false,
            nullable: false
        },
        followingCount: {
            type: 'number',
            optional: false,
            nullable: false
        },
        followersCount: {
            type: 'number',
            optional: false,
            nullable: false
        },
        isNotResponding: {
            type: 'boolean',
            optional: false,
            nullable: false
        },
        isSuspended: {
            type: 'boolean',
            optional: false,
            nullable: false
        },
        suspensionState: {
            type: 'string',
            nullable: false,
            optional: false,
            enum: [
                'none',
                'manuallySuspended',
                'goneSuspended',
                'autoSuspendedForNotResponding',
                'softwareSuspended'
            ]
        },
        isBlocked: {
            type: 'boolean',
            optional: false,
            nullable: false
        },
        softwareName: {
            type: 'string',
            optional: false,
            nullable: true,
            example: 'misskey'
        },
        softwareVersion: {
            type: 'string',
            optional: false,
            nullable: true
        },
        openRegistrations: {
            type: 'boolean',
            optional: false,
            nullable: true,
            example: true
        },
        name: {
            type: 'string',
            optional: false,
            nullable: true
        },
        description: {
            type: 'string',
            optional: false,
            nullable: true
        },
        maintainerName: {
            type: 'string',
            optional: false,
            nullable: true
        },
        maintainerEmail: {
            type: 'string',
            optional: false,
            nullable: true
        },
        isSilenced: {
            type: 'boolean',
            optional: false,
            nullable: false
        },
        isMediaSilenced: {
            type: 'boolean',
            optional: false,
            nullable: false
        },
        iconUrl: {
            type: 'string',
            optional: false,
            nullable: true,
            format: 'url'
        },
        faviconUrl: {
            type: 'string',
            optional: false,
            nullable: true,
            format: 'url'
        },
        themeColor: {
            type: 'string',
            optional: false,
            nullable: true
        },
        infoUpdatedAt: {
            type: 'string',
            optional: false,
            nullable: true,
            format: 'date-time'
        },
        latestRequestReceivedAt: {
            type: 'string',
            optional: false,
            nullable: true,
            format: 'date-time'
        },
        moderationNote: {
            type: 'string',
            optional: true,
            nullable: true
        }
    }
};

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9tb2RlbHMvanNvbi1zY2hlbWEvZmVkZXJhdGlvbi1pbnN0YW5jZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuZXhwb3J0IGNvbnN0IHBhY2tlZEZlZGVyYXRpb25JbnN0YW5jZVNjaGVtYSA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHRpZDoge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdGZvcm1hdDogJ2lkJyxcblx0XHR9LFxuXHRcdGZpcnN0UmV0cmlldmVkQXQ6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRmb3JtYXQ6ICdkYXRlLXRpbWUnLFxuXHRcdH0sXG5cdFx0aG9zdDoge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdGV4YW1wbGU6ICdtaXNza2V5LmV4YW1wbGUuY29tJyxcblx0XHR9LFxuXHRcdHVzZXJzQ291bnQ6IHtcblx0XHRcdHR5cGU6ICdudW1iZXInLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0fSxcblx0XHRub3Rlc0NvdW50OiB7XG5cdFx0XHR0eXBlOiAnbnVtYmVyJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdH0sXG5cdFx0Zm9sbG93aW5nQ291bnQ6IHtcblx0XHRcdHR5cGU6ICdudW1iZXInLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0fSxcblx0XHRmb2xsb3dlcnNDb3VudDoge1xuXHRcdFx0dHlwZTogJ251bWJlcicsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHR9LFxuXHRcdGlzTm90UmVzcG9uZGluZzoge1xuXHRcdFx0dHlwZTogJ2Jvb2xlYW4nLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0fSxcblx0XHRpc1N1c3BlbmRlZDoge1xuXHRcdFx0dHlwZTogJ2Jvb2xlYW4nLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0fSxcblx0XHRzdXNwZW5zaW9uU3RhdGU6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0bnVsbGFibGU6IGZhbHNlLCBvcHRpb25hbDogZmFsc2UsXG5cdFx0XHRlbnVtOiBbJ25vbmUnLCAnbWFudWFsbHlTdXNwZW5kZWQnLCAnZ29uZVN1c3BlbmRlZCcsICdhdXRvU3VzcGVuZGVkRm9yTm90UmVzcG9uZGluZycsICdzb2Z0d2FyZVN1c3BlbmRlZCddLFxuXHRcdH0sXG5cdFx0aXNCbG9ja2VkOiB7XG5cdFx0XHR0eXBlOiAnYm9vbGVhbicsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHR9LFxuXHRcdHNvZnR3YXJlTmFtZToge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiB0cnVlLFxuXHRcdFx0ZXhhbXBsZTogJ21pc3NrZXknLFxuXHRcdH0sXG5cdFx0c29mdHdhcmVWZXJzaW9uOiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IHRydWUsXG5cdFx0fSxcblx0XHRvcGVuUmVnaXN0cmF0aW9uczoge1xuXHRcdFx0dHlwZTogJ2Jvb2xlYW4nLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogdHJ1ZSxcblx0XHRcdGV4YW1wbGU6IHRydWUsXG5cdFx0fSxcblx0XHRuYW1lOiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IHRydWUsXG5cdFx0fSxcblx0XHRkZXNjcmlwdGlvbjoge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiB0cnVlLFxuXHRcdH0sXG5cdFx0bWFpbnRhaW5lck5hbWU6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogdHJ1ZSxcblx0XHR9LFxuXHRcdG1haW50YWluZXJFbWFpbDoge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiB0cnVlLFxuXHRcdH0sXG5cdFx0aXNTaWxlbmNlZDoge1xuXHRcdFx0dHlwZTogJ2Jvb2xlYW4nLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0fSxcblx0XHRpc01lZGlhU2lsZW5jZWQ6IHtcblx0XHRcdHR5cGU6ICdib29sZWFuJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdH0sXG5cdFx0aWNvblVybDoge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiB0cnVlLFxuXHRcdFx0Zm9ybWF0OiAndXJsJyxcblx0XHR9LFxuXHRcdGZhdmljb25Vcmw6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogdHJ1ZSxcblx0XHRcdGZvcm1hdDogJ3VybCcsXG5cdFx0fSxcblx0XHR0aGVtZUNvbG9yOiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IHRydWUsXG5cdFx0fSxcblx0XHRpbmZvVXBkYXRlZEF0OiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IHRydWUsXG5cdFx0XHRmb3JtYXQ6ICdkYXRlLXRpbWUnLFxuXHRcdH0sXG5cdFx0bGF0ZXN0UmVxdWVzdFJlY2VpdmVkQXQ6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogdHJ1ZSxcblx0XHRcdGZvcm1hdDogJ2RhdGUtdGltZScsXG5cdFx0fSxcblx0XHRtb2RlcmF0aW9uTm90ZToge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRvcHRpb25hbDogdHJ1ZSwgbnVsbGFibGU6IHRydWUsXG5cdFx0fSxcblx0fSxcbn0gYXMgY29uc3Q7XG4iXSwibmFtZXMiOlsicGFja2VkRmVkZXJhdGlvbkluc3RhbmNlU2NoZW1hIiwidHlwZSIsInByb3BlcnRpZXMiLCJpZCIsIm9wdGlvbmFsIiwibnVsbGFibGUiLCJmb3JtYXQiLCJmaXJzdFJldHJpZXZlZEF0IiwiaG9zdCIsImV4YW1wbGUiLCJ1c2Vyc0NvdW50Iiwibm90ZXNDb3VudCIsImZvbGxvd2luZ0NvdW50IiwiZm9sbG93ZXJzQ291bnQiLCJpc05vdFJlc3BvbmRpbmciLCJpc1N1c3BlbmRlZCIsInN1c3BlbnNpb25TdGF0ZSIsImVudW0iLCJpc0Jsb2NrZWQiLCJzb2Z0d2FyZU5hbWUiLCJzb2Z0d2FyZVZlcnNpb24iLCJvcGVuUmVnaXN0cmF0aW9ucyIsIm5hbWUiLCJkZXNjcmlwdGlvbiIsIm1haW50YWluZXJOYW1lIiwibWFpbnRhaW5lckVtYWlsIiwiaXNTaWxlbmNlZCIsImlzTWVkaWFTaWxlbmNlZCIsImljb25VcmwiLCJmYXZpY29uVXJsIiwidGhlbWVDb2xvciIsImluZm9VcGRhdGVkQXQiLCJsYXRlc3RSZXF1ZXN0UmVjZWl2ZWRBdCIsIm1vZGVyYXRpb25Ob3RlIl0sIm1hcHBpbmdzIjoiQUFBQTs7O0NBR0Ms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