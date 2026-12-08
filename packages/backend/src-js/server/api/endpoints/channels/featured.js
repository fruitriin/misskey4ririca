function _ts_decorate(decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for(var i = decorators.length - 1; i >= 0; i--)if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
}
function _ts_metadata(k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
}
function _ts_param(paramIndex, decorator) {
    return function(target, key) {
        decorator(target, key, paramIndex);
    };
}
/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ import { Inject, Injectable } from "@nestjs/common";
import { Endpoint } from "../../endpoint-base.js";
import { ChannelEntityService } from "../../../../core/entities/ChannelEntityService.js";
import { DI } from "../../../../di-symbols.js";
export const meta = {
    tags: [
        'channels'
    ],
    requireCredential: false,
    res: {
        type: 'array',
        optional: false,
        nullable: false,
        items: {
            type: 'object',
            optional: false,
            nullable: false,
            ref: 'Channel'
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {},
    required: []
};
export default class _class extends Endpoint {
    channelsRepository;
    channelEntityService;
    constructor(channelsRepository, channelEntityService){
        super(meta, paramDef, async (ps, me)=>{
            const query = this.channelsRepository.createQueryBuilder('channel').where('channel.lastNotedAt IS NOT NULL').andWhere('channel.isArchived = FALSE').orderBy('channel.lastNotedAt', 'DESC');
            const channels = await query.limit(10).getMany();
            return await Promise.all(channels.map((x)=>this.channelEntityService.pack(x, me)));
        }), this.channelsRepository = channelsRepository, this.channelEntityService = channelEntityService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.channelsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof ChannelsRepository === "undefined" ? Object : ChannelsRepository,
        typeof ChannelEntityService === "undefined" ? Object : ChannelEntityService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9jaGFubmVscy9mZWF0dXJlZC50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgdHlwZSB7IENoYW5uZWxzUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHsgQ2hhbm5lbEVudGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvZW50aXRpZXMvQ2hhbm5lbEVudGl0eVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0dGFnczogWydjaGFubmVscyddLFxuXG5cdHJlcXVpcmVDcmVkZW50aWFsOiBmYWxzZSxcblxuXHRyZXM6IHtcblx0XHR0eXBlOiAnYXJyYXknLFxuXHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdGl0ZW1zOiB7XG5cdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0cmVmOiAnQ2hhbm5lbCcsXG5cdFx0fSxcblx0fSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHt9LFxuXHRyZXF1aXJlZDogW10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5jaGFubmVsc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBjaGFubmVsc1JlcG9zaXRvcnk6IENoYW5uZWxzUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgY2hhbm5lbEVudGl0eVNlcnZpY2U6IENoYW5uZWxFbnRpdHlTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzLCBtZSkgPT4ge1xuXHRcdFx0Y29uc3QgcXVlcnkgPSB0aGlzLmNoYW5uZWxzUmVwb3NpdG9yeS5jcmVhdGVRdWVyeUJ1aWxkZXIoJ2NoYW5uZWwnKVxuXHRcdFx0XHQud2hlcmUoJ2NoYW5uZWwubGFzdE5vdGVkQXQgSVMgTk9UIE5VTEwnKVxuXHRcdFx0XHQuYW5kV2hlcmUoJ2NoYW5uZWwuaXNBcmNoaXZlZCA9IEZBTFNFJylcblx0XHRcdFx0Lm9yZGVyQnkoJ2NoYW5uZWwubGFzdE5vdGVkQXQnLCAnREVTQycpO1xuXG5cdFx0XHRjb25zdCBjaGFubmVscyA9IGF3YWl0IHF1ZXJ5LmxpbWl0KDEwKS5nZXRNYW55KCk7XG5cblx0XHRcdHJldHVybiBhd2FpdCBQcm9taXNlLmFsbChjaGFubmVscy5tYXAoeCA9PiB0aGlzLmNoYW5uZWxFbnRpdHlTZXJ2aWNlLnBhY2soeCwgbWUpKSk7XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwiRW5kcG9pbnQiLCJDaGFubmVsRW50aXR5U2VydmljZSIsIkRJIiwibWV0YSIsInRhZ3MiLCJyZXF1aXJlQ3JlZGVudGlhbCIsInJlcyIsInR5cGUiLCJvcHRpb25hbCIsIm51bGxhYmxlIiwiaXRlbXMiLCJyZWYiLCJwYXJhbURlZiIsInByb3BlcnRpZXMiLCJyZXF1aXJlZCIsImNoYW5uZWxzUmVwb3NpdG9yeSIsImNoYW5uZWxFbnRpdHlTZXJ2aWNlIiwicHMiLCJtZSIsInF1ZXJ5IiwiY3JlYXRlUXVlcnlCdWlsZGVyIiwid2hlcmUiLCJhbmRXaGVyZSIsIm9yZGVyQnkiLCJjaGFubmVscyIsImxpbWl0IiwiZ2V0TWFueSIsIlByb21pc2UiLCJhbGwiLCJtYXAiLCJ4IiwicGFjayJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsU0FBU0MsUUFBUSxRQUFRLHlCQUFnQztBQUV6RCxTQUFTQyxvQkFBb0IsUUFBUSxvREFBMEM7QUFDL0UsU0FBU0MsRUFBRSxRQUFRLDRCQUFrQjtBQUVyQyxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLE1BQU07UUFBQztLQUFXO0lBRWxCQyxtQkFBbUI7SUFFbkJDLEtBQUs7UUFDSkMsTUFBTTtRQUNOQyxVQUFVO1FBQU9DLFVBQVU7UUFDM0JDLE9BQU87WUFDTkgsTUFBTTtZQUNOQyxVQUFVO1lBQU9DLFVBQVU7WUFDM0JFLEtBQUs7UUFDTjtJQUNEO0FBQ0QsRUFBVztBQUVYLE9BQU8sTUFBTUMsV0FBVztJQUN2QkwsTUFBTTtJQUNOTSxZQUFZLENBQUM7SUFDYkMsVUFBVSxFQUFFO0FBQ2IsRUFBVztBQUdYLGVBQWUscUJBQWNkOzs7SUFDNUIsWUFDQyxBQUNRZSxrQkFBc0MsRUFFOUMsQUFBUUMsb0JBQTBDLENBQ2pEO1FBQ0QsS0FBSyxDQUFDYixNQUFNUyxVQUFVLE9BQU9LLElBQUlDO1lBQ2hDLE1BQU1DLFFBQVEsSUFBSSxDQUFDSixrQkFBa0IsQ0FBQ0ssa0JBQWtCLENBQUMsV0FDdkRDLEtBQUssQ0FBQyxtQ0FDTkMsUUFBUSxDQUFDLDhCQUNUQyxPQUFPLENBQUMsdUJBQXVCO1lBRWpDLE1BQU1DLFdBQVcsTUFBTUwsTUFBTU0sS0FBSyxDQUFDLElBQUlDLE9BQU87WUFFOUMsT0FBTyxNQUFNQyxRQUFRQyxHQUFHLENBQUNKLFNBQVNLLEdBQUcsQ0FBQ0MsQ0FBQUEsSUFBSyxJQUFJLENBQUNkLG9CQUFvQixDQUFDZSxJQUFJLENBQUNELEdBQUdaO1FBQzlFLFNBYlFILHFCQUFBQSx5QkFFQUMsdUJBQUFBO0lBWVQ7QUFDRDs7OzJCQWhCYUQifQ==