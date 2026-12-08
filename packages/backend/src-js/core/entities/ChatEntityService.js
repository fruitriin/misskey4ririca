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
import { DI } from "../../di-symbols.js";
import { bindThis } from "../../decorators.js";
import { IdService } from "../IdService.js";
import { UserEntityService } from "./UserEntityService.js";
import { DriveFileEntityService } from "./DriveFileEntityService.js";
import { In } from "typeorm";
export class ChatEntityService {
    chatMessagesRepository;
    chatRoomsRepository;
    chatRoomInvitationsRepository;
    chatRoomMembershipsRepository;
    userEntityService;
    driveFileEntityService;
    idService;
    constructor(chatMessagesRepository, chatRoomsRepository, chatRoomInvitationsRepository, chatRoomMembershipsRepository, userEntityService, driveFileEntityService, idService){
        this.chatMessagesRepository = chatMessagesRepository;
        this.chatRoomsRepository = chatRoomsRepository;
        this.chatRoomInvitationsRepository = chatRoomInvitationsRepository;
        this.chatRoomMembershipsRepository = chatRoomMembershipsRepository;
        this.userEntityService = userEntityService;
        this.driveFileEntityService = driveFileEntityService;
        this.idService = idService;
    }
    async packMessageDetailed(src, me, options) {
        const packedUsers = options?._hint_?.packedUsers;
        const packedFiles = options?._hint_?.packedFiles;
        const packedRooms = options?._hint_?.packedRooms;
        const message = typeof src === 'object' ? src : await this.chatMessagesRepository.findOneByOrFail({
            id: src
        });
        // userは削除されている可能性があるのでnull許容
        const reactions = [];
        for (const record of message.reactions){
            const [userId, reaction] = record.split('/');
            reactions.push({
                user: packedUsers?.get(userId) ?? await this.userEntityService.pack(userId).catch(()=>null),
                reaction
            });
        }
        return {
            id: message.id,
            createdAt: this.idService.parse(message.id).date.toISOString(),
            text: message.text,
            fromUserId: message.fromUserId,
            fromUser: packedUsers?.get(message.fromUserId) ?? await this.userEntityService.pack(message.fromUser ?? message.fromUserId, me),
            toUserId: message.toUserId,
            toUser: message.toUserId ? packedUsers?.get(message.toUserId) ?? await this.userEntityService.pack(message.toUser ?? message.toUserId, me) : undefined,
            toRoomId: message.toRoomId,
            toRoom: message.toRoomId ? packedRooms?.get(message.toRoomId) ?? await this.packRoom(message.toRoom ?? message.toRoomId, me) : undefined,
            fileId: message.fileId,
            file: message.fileId ? packedFiles?.get(message.fileId) ?? await this.driveFileEntityService.pack(message.file ?? message.fileId) : null,
            reactions: reactions.filter((r)=>r.user != null)
        };
    }
    async packMessagesDetailed(messages, me) {
        if (messages.length === 0) return [];
        const excludeMe = (x)=>{
            if (typeof x === 'string') {
                return x !== me.id;
            } else {
                return x.id !== me.id;
            }
        };
        const users = [
            ...messages.map((m)=>m.fromUser ?? m.fromUserId).filter(excludeMe),
            ...messages.map((m)=>m.toUser ?? m.toUserId).filter((x)=>x != null).filter(excludeMe)
        ];
        const reactedUserIds = messages.flatMap((x)=>x.reactions.map((r)=>r.split('/')[0]));
        for (const reactedUserId of reactedUserIds){
            if (!users.some((x)=>typeof x === 'string' ? x === reactedUserId : x.id === reactedUserId)) {
                users.push(reactedUserId);
            }
        }
        // TODO: packedUsersに削除されたユーザーもnullとして含める
        const [packedUsers, packedFiles, packedRooms] = await Promise.all([
            this.userEntityService.packMany(users, me).then((users)=>new Map(users.map((u)=>[
                        u.id,
                        u
                    ]))),
            this.driveFileEntityService.packMany(messages.map((m)=>m.file).filter((x)=>x != null)).then((files)=>new Map(files.map((f)=>[
                        f.id,
                        f
                    ]))),
            this.packRooms(messages.map((m)=>m.toRoom ?? m.toRoomId).filter((x)=>x != null), me).then((rooms)=>new Map(rooms.map((r)=>[
                        r.id,
                        r
                    ])))
        ]);
        return Promise.all(messages.map((message)=>this.packMessageDetailed(message, me, {
                _hint_: {
                    packedUsers,
                    packedFiles,
                    packedRooms
                }
            })));
    }
    async packMessageLiteFor1on1(src, options) {
        const packedFiles = options?._hint_?.packedFiles;
        const message = typeof src === 'object' ? src : await this.chatMessagesRepository.findOneByOrFail({
            id: src
        });
        const reactions = [];
        for (const record of message.reactions){
            const [, reaction] = record.split('/');
            reactions.push({
                reaction
            });
        }
        return {
            id: message.id,
            createdAt: this.idService.parse(message.id).date.toISOString(),
            text: message.text,
            fromUserId: message.fromUserId,
            toUserId: message.toUserId,
            fileId: message.fileId,
            file: message.fileId ? packedFiles?.get(message.fileId) ?? await this.driveFileEntityService.pack(message.file ?? message.fileId) : null,
            reactions
        };
    }
    async packMessagesLiteFor1on1(messages) {
        if (messages.length === 0) return [];
        const [packedFiles] = await Promise.all([
            this.driveFileEntityService.packMany(messages.map((m)=>m.file).filter((x)=>x != null)).then((files)=>new Map(files.map((f)=>[
                        f.id,
                        f
                    ])))
        ]);
        return Promise.all(messages.map((message)=>this.packMessageLiteFor1on1(message, {
                _hint_: {
                    packedFiles
                }
            })));
    }
    async packMessageLiteForRoom(src, options) {
        const packedFiles = options?._hint_?.packedFiles;
        const packedUsers = options?._hint_?.packedUsers;
        const message = typeof src === 'object' ? src : await this.chatMessagesRepository.findOneByOrFail({
            id: src
        });
        // userは削除されている可能性があるのでnull許容
        const reactions = [];
        for (const record of message.reactions){
            const [userId, reaction] = record.split('/');
            reactions.push({
                user: packedUsers?.get(userId) ?? await this.userEntityService.pack(userId).catch(()=>null),
                reaction
            });
        }
        return {
            id: message.id,
            createdAt: this.idService.parse(message.id).date.toISOString(),
            text: message.text,
            fromUserId: message.fromUserId,
            fromUser: packedUsers?.get(message.fromUserId) ?? await this.userEntityService.pack(message.fromUser ?? message.fromUserId),
            toRoomId: message.toRoomId,
            fileId: message.fileId,
            file: message.fileId ? packedFiles?.get(message.fileId) ?? await this.driveFileEntityService.pack(message.file ?? message.fileId) : null,
            reactions: reactions.filter((r)=>r.user != null)
        };
    }
    async packMessagesLiteForRoom(messages) {
        if (messages.length === 0) return [];
        const users = messages.map((x)=>x.fromUser ?? x.fromUserId);
        const reactedUserIds = messages.flatMap((x)=>x.reactions.map((r)=>r.split('/')[0]));
        for (const reactedUserId of reactedUserIds){
            if (!users.some((x)=>typeof x === 'string' ? x === reactedUserId : x.id === reactedUserId)) {
                users.push(reactedUserId);
            }
        }
        const [packedUsers, packedFiles] = await Promise.all([
            this.userEntityService.packMany(users).then((users)=>new Map(users.map((u)=>[
                        u.id,
                        u
                    ]))),
            this.driveFileEntityService.packMany(messages.map((m)=>m.file).filter((x)=>x != null)).then((files)=>new Map(files.map((f)=>[
                        f.id,
                        f
                    ])))
        ]);
        return Promise.all(messages.map((message)=>this.packMessageLiteForRoom(message, {
                _hint_: {
                    packedFiles,
                    packedUsers
                }
            })));
    }
    async packRoom(src, me, options) {
        const room = typeof src === 'object' ? src : await this.chatRoomsRepository.findOneByOrFail({
            id: src
        });
        const membership = me && me.id !== room.ownerId ? options?._hint_?.myMemberships?.get(room.id) ?? await this.chatRoomMembershipsRepository.findOneBy({
            roomId: room.id,
            userId: me.id
        }) : null;
        const invitation = me && me.id !== room.ownerId ? options?._hint_?.myInvitations?.get(room.id) ?? await this.chatRoomInvitationsRepository.findOneBy({
            roomId: room.id,
            userId: me.id
        }) : null;
        return {
            id: room.id,
            createdAt: this.idService.parse(room.id).date.toISOString(),
            name: room.name,
            description: room.description,
            ownerId: room.ownerId,
            owner: options?._hint_?.packedOwners.get(room.ownerId) ?? await this.userEntityService.pack(room.owner ?? room.ownerId, me),
            isMuted: membership != null ? membership.isMuted : false,
            invitationExists: invitation != null
        };
    }
    async packRooms(rooms, me) {
        if (rooms.length === 0) return [];
        const _rooms = rooms.filter((room)=>typeof room !== 'string');
        if (_rooms.length !== rooms.length) {
            _rooms.push(...await this.chatRoomsRepository.find({
                where: {
                    id: In(rooms.filter((room)=>typeof room === 'string'))
                },
                relations: [
                    'owner'
                ]
            }));
        }
        const owners = _rooms.map((x)=>x.owner ?? x.ownerId);
        const [packedOwners, myMemberships, myInvitations] = await Promise.all([
            this.userEntityService.packMany(owners, me).then((users)=>new Map(users.map((u)=>[
                        u.id,
                        u
                    ]))),
            this.chatRoomMembershipsRepository.find({
                where: {
                    roomId: In(_rooms.map((x)=>x.id)),
                    userId: me.id
                }
            }).then((memberships)=>new Map(_rooms.map((r)=>[
                        r.id,
                        memberships.find((m)=>m.roomId === r.id)
                    ]))),
            this.chatRoomInvitationsRepository.find({
                where: {
                    roomId: In(_rooms.map((x)=>x.id)),
                    userId: me.id
                }
            }).then((invitations)=>new Map(_rooms.map((r)=>[
                        r.id,
                        invitations.find((i)=>i.roomId === r.id)
                    ])))
        ]);
        return Promise.all(_rooms.map((room)=>this.packRoom(room, me, {
                _hint_: {
                    packedOwners,
                    myMemberships,
                    myInvitations
                }
            })));
    }
    async packRoomInvitation(src, me, options) {
        const invitation = typeof src === 'object' ? src : await this.chatRoomInvitationsRepository.findOneByOrFail({
            id: src
        });
        return {
            id: invitation.id,
            createdAt: this.idService.parse(invitation.id).date.toISOString(),
            roomId: invitation.roomId,
            room: options?._hint_?.packedRooms.get(invitation.roomId) ?? await this.packRoom(invitation.room ?? invitation.roomId, me),
            userId: invitation.userId,
            user: options?._hint_?.packedUsers.get(invitation.userId) ?? await this.userEntityService.pack(invitation.user ?? invitation.userId, me)
        };
    }
    async packRoomInvitations(invitations, me) {
        if (invitations.length === 0) return [];
        return Promise.all(invitations.map((invitation)=>this.packRoomInvitation(invitation, me)));
    }
    async packRoomMembership(src, me, options) {
        const membership = typeof src === 'object' ? src : await this.chatRoomMembershipsRepository.findOneByOrFail({
            id: src
        });
        return {
            id: membership.id,
            createdAt: this.idService.parse(membership.id).date.toISOString(),
            userId: membership.userId,
            user: options?.populateUser ? options._hint_?.packedUsers.get(membership.userId) ?? await this.userEntityService.pack(membership.user ?? membership.userId, me) : undefined,
            roomId: membership.roomId,
            room: options?.populateRoom ? options._hint_?.packedRooms.get(membership.roomId) ?? await this.packRoom(membership.room ?? membership.roomId, me) : undefined
        };
    }
    async packRoomMemberships(memberships, me, options = {}) {
        if (memberships.length === 0) return [];
        const users = memberships.map((x)=>x.user ?? x.userId);
        const rooms = memberships.map((x)=>x.room ?? x.roomId);
        const [packedUsers, packedRooms] = await Promise.all([
            this.userEntityService.packMany(users, me).then((users)=>new Map(users.map((u)=>[
                        u.id,
                        u
                    ]))),
            this.packRooms(rooms, me).then((rooms)=>new Map(rooms.map((r)=>[
                        r.id,
                        r
                    ])))
        ]);
        return Promise.all(memberships.map((membership)=>this.packRoomMembership(membership, me, {
                ...options,
                _hint_: {
                    packedUsers,
                    packedRooms
                }
            })));
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Object,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], ChatEntityService.prototype, "packMessageDetailed", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Array,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], ChatEntityService.prototype, "packMessagesDetailed", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], ChatEntityService.prototype, "packMessageLiteFor1on1", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Array
    ]),
    _ts_metadata("design:returntype", Promise)
], ChatEntityService.prototype, "packMessagesLiteFor1on1", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], ChatEntityService.prototype, "packMessageLiteForRoom", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Array
    ]),
    _ts_metadata("design:returntype", Promise)
], ChatEntityService.prototype, "packMessagesLiteForRoom", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Object,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], ChatEntityService.prototype, "packRoom", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Array,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], ChatEntityService.prototype, "packRooms", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Object,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], ChatEntityService.prototype, "packRoomInvitation", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Array,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], ChatEntityService.prototype, "packRoomInvitations", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Object,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], ChatEntityService.prototype, "packRoomMembership", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Array,
        Object,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], ChatEntityService.prototype, "packRoomMemberships", null);
ChatEntityService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.chatMessagesRepository)),
    _ts_param(1, Inject(DI.chatRoomsRepository)),
    _ts_param(2, Inject(DI.chatRoomInvitationsRepository)),
    _ts_param(3, Inject(DI.chatRoomMembershipsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof ChatMessagesRepository === "undefined" ? Object : ChatMessagesRepository,
        typeof ChatRoomsRepository === "undefined" ? Object : ChatRoomsRepository,
        typeof ChatRoomInvitationsRepository === "undefined" ? Object : ChatRoomInvitationsRepository,
        typeof ChatRoomMembershipsRepository === "undefined" ? Object : ChatRoomMembershipsRepository,
        typeof UserEntityService === "undefined" ? Object : UserEntityService,
        typeof DriveFileEntityService === "undefined" ? Object : DriveFileEntityService,
        typeof IdService === "undefined" ? Object : IdService
    ])
], ChatEntityService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9jb3JlL2VudGl0aWVzL0NoYXRFbnRpdHlTZXJ2aWNlLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgdHlwZSB7IE1pVXNlciwgQ2hhdE1lc3NhZ2VzUmVwb3NpdG9yeSwgTWlDaGF0TWVzc2FnZSwgQ2hhdFJvb21zUmVwb3NpdG9yeSwgTWlDaGF0Um9vbSwgTWlDaGF0Um9vbUludml0YXRpb24sIENoYXRSb29tSW52aXRhdGlvbnNSZXBvc2l0b3J5LCBNaUNoYXRSb29tTWVtYmVyc2hpcCwgQ2hhdFJvb21NZW1iZXJzaGlwc1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB7IGF3YWl0QWxsIH0gZnJvbSAnQC9taXNjL3ByZWx1ZGUvYXdhaXQtYWxsLmpzJztcbmltcG9ydCB0eXBlIHsgUGFja2VkIH0gZnJvbSAnQC9taXNjL2pzb24tc2NoZW1hLmpzJztcbmltcG9ydCB0eXBlIHsgfSBmcm9tICdAL21vZGVscy9CbG9ja2luZy5qcyc7XG5pbXBvcnQgeyBiaW5kVGhpcyB9IGZyb20gJ0AvZGVjb3JhdG9ycy5qcyc7XG5pbXBvcnQgeyBJZFNlcnZpY2UgfSBmcm9tICdAL2NvcmUvSWRTZXJ2aWNlLmpzJztcbmltcG9ydCB7IFVzZXJFbnRpdHlTZXJ2aWNlIH0gZnJvbSAnLi9Vc2VyRW50aXR5U2VydmljZS5qcyc7XG5pbXBvcnQgeyBEcml2ZUZpbGVFbnRpdHlTZXJ2aWNlIH0gZnJvbSAnLi9Ecml2ZUZpbGVFbnRpdHlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEluIH0gZnJvbSAndHlwZW9ybSc7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBjbGFzcyBDaGF0RW50aXR5U2VydmljZSB7XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkuY2hhdE1lc3NhZ2VzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIGNoYXRNZXNzYWdlc1JlcG9zaXRvcnk6IENoYXRNZXNzYWdlc1JlcG9zaXRvcnksXG5cblx0XHRASW5qZWN0KERJLmNoYXRSb29tc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBjaGF0Um9vbXNSZXBvc2l0b3J5OiBDaGF0Um9vbXNSZXBvc2l0b3J5LFxuXG5cdFx0QEluamVjdChESS5jaGF0Um9vbUludml0YXRpb25zUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIGNoYXRSb29tSW52aXRhdGlvbnNSZXBvc2l0b3J5OiBDaGF0Um9vbUludml0YXRpb25zUmVwb3NpdG9yeSxcblxuXHRcdEBJbmplY3QoREkuY2hhdFJvb21NZW1iZXJzaGlwc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBjaGF0Um9vbU1lbWJlcnNoaXBzUmVwb3NpdG9yeTogQ2hhdFJvb21NZW1iZXJzaGlwc1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIHVzZXJFbnRpdHlTZXJ2aWNlOiBVc2VyRW50aXR5U2VydmljZSxcblx0XHRwcml2YXRlIGRyaXZlRmlsZUVudGl0eVNlcnZpY2U6IERyaXZlRmlsZUVudGl0eVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBpZFNlcnZpY2U6IElkU2VydmljZSxcblx0KSB7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIHBhY2tNZXNzYWdlRGV0YWlsZWQoXG5cdFx0c3JjOiBNaUNoYXRNZXNzYWdlWydpZCddIHwgTWlDaGF0TWVzc2FnZSxcblx0XHRtZT86IHsgaWQ6IE1pVXNlclsnaWQnXSB9LFxuXHRcdG9wdGlvbnM/OiB7XG5cdFx0XHRfaGludF8/OiB7XG5cdFx0XHRcdHBhY2tlZEZpbGVzPzogTWFwPE1pQ2hhdE1lc3NhZ2VbJ2ZpbGVJZCddLCBQYWNrZWQ8J0RyaXZlRmlsZSc+IHwgbnVsbD47XG5cdFx0XHRcdHBhY2tlZFVzZXJzPzogTWFwPE1pQ2hhdE1lc3NhZ2VbJ2lkJ10sIFBhY2tlZDwnVXNlckxpdGUnPj47XG5cdFx0XHRcdHBhY2tlZFJvb21zPzogTWFwPE1pQ2hhdE1lc3NhZ2VbJ3RvUm9vbUlkJ10sIFBhY2tlZDwnQ2hhdFJvb20nPiB8IG51bGw+O1xuXHRcdFx0fTtcblx0XHR9LFxuXHQpOiBQcm9taXNlPFBhY2tlZDwnQ2hhdE1lc3NhZ2UnPj4ge1xuXHRcdGNvbnN0IHBhY2tlZFVzZXJzID0gb3B0aW9ucz8uX2hpbnRfPy5wYWNrZWRVc2Vycztcblx0XHRjb25zdCBwYWNrZWRGaWxlcyA9IG9wdGlvbnM/Ll9oaW50Xz8ucGFja2VkRmlsZXM7XG5cdFx0Y29uc3QgcGFja2VkUm9vbXMgPSBvcHRpb25zPy5faGludF8/LnBhY2tlZFJvb21zO1xuXG5cdFx0Y29uc3QgbWVzc2FnZSA9IHR5cGVvZiBzcmMgPT09ICdvYmplY3QnID8gc3JjIDogYXdhaXQgdGhpcy5jaGF0TWVzc2FnZXNSZXBvc2l0b3J5LmZpbmRPbmVCeU9yRmFpbCh7IGlkOiBzcmMgfSk7XG5cblx0XHQvLyB1c2Vy44Gv5YmK6Zmk44GV44KM44Gm44GE44KL5Y+v6IO95oCn44GM44GC44KL44Gu44GnbnVsbOioseWuuVxuXHRcdGNvbnN0IHJlYWN0aW9uczogeyB1c2VyOiBQYWNrZWQ8J1VzZXJMaXRlJz4gfCBudWxsOyByZWFjdGlvbjogc3RyaW5nOyB9W10gPSBbXTtcblxuXHRcdGZvciAoY29uc3QgcmVjb3JkIG9mIG1lc3NhZ2UucmVhY3Rpb25zKSB7XG5cdFx0XHRjb25zdCBbdXNlcklkLCByZWFjdGlvbl0gPSByZWNvcmQuc3BsaXQoJy8nKTtcblx0XHRcdHJlYWN0aW9ucy5wdXNoKHtcblx0XHRcdFx0dXNlcjogcGFja2VkVXNlcnM/LmdldCh1c2VySWQpID8/IGF3YWl0IHRoaXMudXNlckVudGl0eVNlcnZpY2UucGFjayh1c2VySWQpLmNhdGNoKCgpID0+IG51bGwpLFxuXHRcdFx0XHRyZWFjdGlvbixcblx0XHRcdH0pO1xuXHRcdH1cblxuXHRcdHJldHVybiB7XG5cdFx0XHRpZDogbWVzc2FnZS5pZCxcblx0XHRcdGNyZWF0ZWRBdDogdGhpcy5pZFNlcnZpY2UucGFyc2UobWVzc2FnZS5pZCkuZGF0ZS50b0lTT1N0cmluZygpLFxuXHRcdFx0dGV4dDogbWVzc2FnZS50ZXh0LFxuXHRcdFx0ZnJvbVVzZXJJZDogbWVzc2FnZS5mcm9tVXNlcklkLFxuXHRcdFx0ZnJvbVVzZXI6IHBhY2tlZFVzZXJzPy5nZXQobWVzc2FnZS5mcm9tVXNlcklkKSA/PyBhd2FpdCB0aGlzLnVzZXJFbnRpdHlTZXJ2aWNlLnBhY2sobWVzc2FnZS5mcm9tVXNlciA/PyBtZXNzYWdlLmZyb21Vc2VySWQsIG1lKSxcblx0XHRcdHRvVXNlcklkOiBtZXNzYWdlLnRvVXNlcklkLFxuXHRcdFx0dG9Vc2VyOiBtZXNzYWdlLnRvVXNlcklkID8gKHBhY2tlZFVzZXJzPy5nZXQobWVzc2FnZS50b1VzZXJJZCkgPz8gYXdhaXQgdGhpcy51c2VyRW50aXR5U2VydmljZS5wYWNrKG1lc3NhZ2UudG9Vc2VyID8/IG1lc3NhZ2UudG9Vc2VySWQsIG1lKSkgOiB1bmRlZmluZWQsXG5cdFx0XHR0b1Jvb21JZDogbWVzc2FnZS50b1Jvb21JZCxcblx0XHRcdHRvUm9vbTogbWVzc2FnZS50b1Jvb21JZCA/IChwYWNrZWRSb29tcz8uZ2V0KG1lc3NhZ2UudG9Sb29tSWQpID8/IGF3YWl0IHRoaXMucGFja1Jvb20obWVzc2FnZS50b1Jvb20gPz8gbWVzc2FnZS50b1Jvb21JZCwgbWUpKSA6IHVuZGVmaW5lZCxcblx0XHRcdGZpbGVJZDogbWVzc2FnZS5maWxlSWQsXG5cdFx0XHRmaWxlOiBtZXNzYWdlLmZpbGVJZCA/IChwYWNrZWRGaWxlcz8uZ2V0KG1lc3NhZ2UuZmlsZUlkKSA/PyBhd2FpdCB0aGlzLmRyaXZlRmlsZUVudGl0eVNlcnZpY2UucGFjayhtZXNzYWdlLmZpbGUgPz8gbWVzc2FnZS5maWxlSWQpKSA6IG51bGwsXG5cdFx0XHRyZWFjdGlvbnM6IHJlYWN0aW9ucy5maWx0ZXIoKHIpOiByIGlzIHsgdXNlcjogUGFja2VkPCdVc2VyTGl0ZSc+OyByZWFjdGlvbjogc3RyaW5nOyB9ID0+IHIudXNlciAhPSBudWxsKSxcblx0XHR9O1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBwYWNrTWVzc2FnZXNEZXRhaWxlZChcblx0XHRtZXNzYWdlczogTWlDaGF0TWVzc2FnZVtdLFxuXHRcdG1lOiB7IGlkOiBNaVVzZXJbJ2lkJ10gfSxcblx0KSB7XG5cdFx0aWYgKG1lc3NhZ2VzLmxlbmd0aCA9PT0gMCkgcmV0dXJuIFtdO1xuXG5cdFx0Y29uc3QgZXhjbHVkZU1lID0gKHg6IE1pVXNlciB8IHN0cmluZykgPT4ge1xuXHRcdFx0aWYgKHR5cGVvZiB4ID09PSAnc3RyaW5nJykge1xuXHRcdFx0XHRyZXR1cm4geCAhPT0gbWUuaWQ7XG5cdFx0XHR9IGVsc2Uge1xuXHRcdFx0XHRyZXR1cm4geC5pZCAhPT0gbWUuaWQ7XG5cdFx0XHR9XG5cdFx0fTtcblxuXHRcdGNvbnN0IHVzZXJzID0gW1xuXHRcdFx0Li4ubWVzc2FnZXMubWFwKChtKSA9PiBtLmZyb21Vc2VyID8/IG0uZnJvbVVzZXJJZCkuZmlsdGVyKGV4Y2x1ZGVNZSksXG5cdFx0XHQuLi5tZXNzYWdlcy5tYXAoKG0pID0+IG0udG9Vc2VyID8/IG0udG9Vc2VySWQpLmZpbHRlcih4ID0+IHggIT0gbnVsbCkuZmlsdGVyKGV4Y2x1ZGVNZSksXG5cdFx0XTtcblxuXHRcdGNvbnN0IHJlYWN0ZWRVc2VySWRzID0gbWVzc2FnZXMuZmxhdE1hcCh4ID0+IHgucmVhY3Rpb25zLm1hcChyID0+IHIuc3BsaXQoJy8nKVswXSkpO1xuXG5cdFx0Zm9yIChjb25zdCByZWFjdGVkVXNlcklkIG9mIHJlYWN0ZWRVc2VySWRzKSB7XG5cdFx0XHRpZiAoIXVzZXJzLnNvbWUoeCA9PiB0eXBlb2YgeCA9PT0gJ3N0cmluZycgPyB4ID09PSByZWFjdGVkVXNlcklkIDogeC5pZCA9PT0gcmVhY3RlZFVzZXJJZCkpIHtcblx0XHRcdFx0dXNlcnMucHVzaChyZWFjdGVkVXNlcklkKTtcblx0XHRcdH1cblx0XHR9XG5cblx0XHQvLyBUT0RPOiBwYWNrZWRVc2Vyc+OBq+WJiumZpOOBleOCjOOBn+ODpuODvOOCtuODvOOCgm51bGzjgajjgZfjgablkKvjgoHjgotcblx0XHRjb25zdCBbcGFja2VkVXNlcnMsIHBhY2tlZEZpbGVzLCBwYWNrZWRSb29tc10gPSBhd2FpdCBQcm9taXNlLmFsbChbXG5cdFx0XHR0aGlzLnVzZXJFbnRpdHlTZXJ2aWNlLnBhY2tNYW55KHVzZXJzLCBtZSlcblx0XHRcdFx0LnRoZW4odXNlcnMgPT4gbmV3IE1hcCh1c2Vycy5tYXAodSA9PiBbdS5pZCwgdV0pKSksXG5cdFx0XHR0aGlzLmRyaXZlRmlsZUVudGl0eVNlcnZpY2UucGFja01hbnkobWVzc2FnZXMubWFwKG0gPT4gbS5maWxlKS5maWx0ZXIoeCA9PiB4ICE9IG51bGwpKVxuXHRcdFx0XHQudGhlbihmaWxlcyA9PiBuZXcgTWFwKGZpbGVzLm1hcChmID0+IFtmLmlkLCBmXSkpKSxcblx0XHRcdHRoaXMucGFja1Jvb21zKG1lc3NhZ2VzLm1hcChtID0+IG0udG9Sb29tID8/IG0udG9Sb29tSWQpLmZpbHRlcih4ID0+IHggIT0gbnVsbCksIG1lKVxuXHRcdFx0XHQudGhlbihyb29tcyA9PiBuZXcgTWFwKHJvb21zLm1hcChyID0+IFtyLmlkLCByXSkpKSxcblx0XHRdKTtcblxuXHRcdHJldHVybiBQcm9taXNlLmFsbChtZXNzYWdlcy5tYXAobWVzc2FnZSA9PiB0aGlzLnBhY2tNZXNzYWdlRGV0YWlsZWQobWVzc2FnZSwgbWUsIHsgX2hpbnRfOiB7IHBhY2tlZFVzZXJzLCBwYWNrZWRGaWxlcywgcGFja2VkUm9vbXMgfSB9KSkpO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBwYWNrTWVzc2FnZUxpdGVGb3Ixb24xKFxuXHRcdHNyYzogTWlDaGF0TWVzc2FnZVsnaWQnXSB8IE1pQ2hhdE1lc3NhZ2UsXG5cdFx0b3B0aW9ucz86IHtcblx0XHRcdF9oaW50Xz86IHtcblx0XHRcdFx0cGFja2VkRmlsZXM6IE1hcDxNaUNoYXRNZXNzYWdlWydmaWxlSWQnXSwgUGFja2VkPCdEcml2ZUZpbGUnPiB8IG51bGw+O1xuXHRcdFx0fTtcblx0XHR9LFxuXHQpOiBQcm9taXNlPFBhY2tlZDwnQ2hhdE1lc3NhZ2VMaXRlRm9yMW9uMSc+PiB7XG5cdFx0Y29uc3QgcGFja2VkRmlsZXMgPSBvcHRpb25zPy5faGludF8/LnBhY2tlZEZpbGVzO1xuXG5cdFx0Y29uc3QgbWVzc2FnZSA9IHR5cGVvZiBzcmMgPT09ICdvYmplY3QnID8gc3JjIDogYXdhaXQgdGhpcy5jaGF0TWVzc2FnZXNSZXBvc2l0b3J5LmZpbmRPbmVCeU9yRmFpbCh7IGlkOiBzcmMgfSk7XG5cblx0XHRjb25zdCByZWFjdGlvbnM6IHsgcmVhY3Rpb246IHN0cmluZzsgfVtdID0gW107XG5cblx0XHRmb3IgKGNvbnN0IHJlY29yZCBvZiBtZXNzYWdlLnJlYWN0aW9ucykge1xuXHRcdFx0Y29uc3QgWywgcmVhY3Rpb25dID0gcmVjb3JkLnNwbGl0KCcvJyk7XG5cdFx0XHRyZWFjdGlvbnMucHVzaCh7XG5cdFx0XHRcdHJlYWN0aW9uLFxuXHRcdFx0fSk7XG5cdFx0fVxuXG5cdFx0cmV0dXJuIHtcblx0XHRcdGlkOiBtZXNzYWdlLmlkLFxuXHRcdFx0Y3JlYXRlZEF0OiB0aGlzLmlkU2VydmljZS5wYXJzZShtZXNzYWdlLmlkKS5kYXRlLnRvSVNPU3RyaW5nKCksXG5cdFx0XHR0ZXh0OiBtZXNzYWdlLnRleHQsXG5cdFx0XHRmcm9tVXNlcklkOiBtZXNzYWdlLmZyb21Vc2VySWQsXG5cdFx0XHR0b1VzZXJJZDogbWVzc2FnZS50b1VzZXJJZCEsXG5cdFx0XHRmaWxlSWQ6IG1lc3NhZ2UuZmlsZUlkLFxuXHRcdFx0ZmlsZTogbWVzc2FnZS5maWxlSWQgPyAocGFja2VkRmlsZXM/LmdldChtZXNzYWdlLmZpbGVJZCkgPz8gYXdhaXQgdGhpcy5kcml2ZUZpbGVFbnRpdHlTZXJ2aWNlLnBhY2sobWVzc2FnZS5maWxlID8/IG1lc3NhZ2UuZmlsZUlkKSkgOiBudWxsLFxuXHRcdFx0cmVhY3Rpb25zLFxuXHRcdH07XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIHBhY2tNZXNzYWdlc0xpdGVGb3Ixb24xKFxuXHRcdG1lc3NhZ2VzOiBNaUNoYXRNZXNzYWdlW10sXG5cdCkge1xuXHRcdGlmIChtZXNzYWdlcy5sZW5ndGggPT09IDApIHJldHVybiBbXTtcblxuXHRcdGNvbnN0IFtwYWNrZWRGaWxlc10gPSBhd2FpdCBQcm9taXNlLmFsbChbXG5cdFx0XHR0aGlzLmRyaXZlRmlsZUVudGl0eVNlcnZpY2UucGFja01hbnkobWVzc2FnZXMubWFwKG0gPT4gbS5maWxlKS5maWx0ZXIoeCA9PiB4ICE9IG51bGwpKVxuXHRcdFx0XHQudGhlbihmaWxlcyA9PiBuZXcgTWFwKGZpbGVzLm1hcChmID0+IFtmLmlkLCBmXSkpKSxcblx0XHRdKTtcblxuXHRcdHJldHVybiBQcm9taXNlLmFsbChtZXNzYWdlcy5tYXAobWVzc2FnZSA9PiB0aGlzLnBhY2tNZXNzYWdlTGl0ZUZvcjFvbjEobWVzc2FnZSwgeyBfaGludF86IHsgcGFja2VkRmlsZXMgfSB9KSkpO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBwYWNrTWVzc2FnZUxpdGVGb3JSb29tKFxuXHRcdHNyYzogTWlDaGF0TWVzc2FnZVsnaWQnXSB8IE1pQ2hhdE1lc3NhZ2UsXG5cdFx0b3B0aW9ucz86IHtcblx0XHRcdF9oaW50Xz86IHtcblx0XHRcdFx0cGFja2VkRmlsZXM6IE1hcDxNaUNoYXRNZXNzYWdlWydmaWxlSWQnXSwgUGFja2VkPCdEcml2ZUZpbGUnPiB8IG51bGw+O1xuXHRcdFx0XHRwYWNrZWRVc2VyczogTWFwPE1pVXNlclsnaWQnXSwgUGFja2VkPCdVc2VyTGl0ZSc+Pjtcblx0XHRcdH07XG5cdFx0fSxcblx0KTogUHJvbWlzZTxQYWNrZWQ8J0NoYXRNZXNzYWdlTGl0ZUZvclJvb20nPj4ge1xuXHRcdGNvbnN0IHBhY2tlZEZpbGVzID0gb3B0aW9ucz8uX2hpbnRfPy5wYWNrZWRGaWxlcztcblx0XHRjb25zdCBwYWNrZWRVc2VycyA9IG9wdGlvbnM/Ll9oaW50Xz8ucGFja2VkVXNlcnM7XG5cblx0XHRjb25zdCBtZXNzYWdlID0gdHlwZW9mIHNyYyA9PT0gJ29iamVjdCcgPyBzcmMgOiBhd2FpdCB0aGlzLmNoYXRNZXNzYWdlc1JlcG9zaXRvcnkuZmluZE9uZUJ5T3JGYWlsKHsgaWQ6IHNyYyB9KTtcblxuXHRcdC8vIHVzZXLjga/liYrpmaTjgZXjgozjgabjgYTjgovlj6/og73mgKfjgYzjgYLjgovjga7jgadudWxs6Kix5a65XG5cdFx0Y29uc3QgcmVhY3Rpb25zOiB7IHVzZXI6IFBhY2tlZDwnVXNlckxpdGUnPiB8IG51bGw7IHJlYWN0aW9uOiBzdHJpbmc7IH1bXSA9IFtdO1xuXG5cdFx0Zm9yIChjb25zdCByZWNvcmQgb2YgbWVzc2FnZS5yZWFjdGlvbnMpIHtcblx0XHRcdGNvbnN0IFt1c2VySWQsIHJlYWN0aW9uXSA9IHJlY29yZC5zcGxpdCgnLycpO1xuXHRcdFx0cmVhY3Rpb25zLnB1c2goe1xuXHRcdFx0XHR1c2VyOiBwYWNrZWRVc2Vycz8uZ2V0KHVzZXJJZCkgPz8gYXdhaXQgdGhpcy51c2VyRW50aXR5U2VydmljZS5wYWNrKHVzZXJJZCkuY2F0Y2goKCkgPT4gbnVsbCksXG5cdFx0XHRcdHJlYWN0aW9uLFxuXHRcdFx0fSk7XG5cdFx0fVxuXG5cdFx0cmV0dXJuIHtcblx0XHRcdGlkOiBtZXNzYWdlLmlkLFxuXHRcdFx0Y3JlYXRlZEF0OiB0aGlzLmlkU2VydmljZS5wYXJzZShtZXNzYWdlLmlkKS5kYXRlLnRvSVNPU3RyaW5nKCksXG5cdFx0XHR0ZXh0OiBtZXNzYWdlLnRleHQsXG5cdFx0XHRmcm9tVXNlcklkOiBtZXNzYWdlLmZyb21Vc2VySWQsXG5cdFx0XHRmcm9tVXNlcjogcGFja2VkVXNlcnM/LmdldChtZXNzYWdlLmZyb21Vc2VySWQpID8/IGF3YWl0IHRoaXMudXNlckVudGl0eVNlcnZpY2UucGFjayhtZXNzYWdlLmZyb21Vc2VyID8/IG1lc3NhZ2UuZnJvbVVzZXJJZCksXG5cdFx0XHR0b1Jvb21JZDogbWVzc2FnZS50b1Jvb21JZCEsXG5cdFx0XHRmaWxlSWQ6IG1lc3NhZ2UuZmlsZUlkLFxuXHRcdFx0ZmlsZTogbWVzc2FnZS5maWxlSWQgPyAocGFja2VkRmlsZXM/LmdldChtZXNzYWdlLmZpbGVJZCkgPz8gYXdhaXQgdGhpcy5kcml2ZUZpbGVFbnRpdHlTZXJ2aWNlLnBhY2sobWVzc2FnZS5maWxlID8/IG1lc3NhZ2UuZmlsZUlkKSkgOiBudWxsLFxuXHRcdFx0cmVhY3Rpb25zOiByZWFjdGlvbnMuZmlsdGVyKChyKTogciBpcyB7IHVzZXI6IFBhY2tlZDwnVXNlckxpdGUnPjsgcmVhY3Rpb246IHN0cmluZzsgfSA9PiByLnVzZXIgIT0gbnVsbCksXG5cdFx0fTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgcGFja01lc3NhZ2VzTGl0ZUZvclJvb20oXG5cdFx0bWVzc2FnZXM6IE1pQ2hhdE1lc3NhZ2VbXSxcblx0KSB7XG5cdFx0aWYgKG1lc3NhZ2VzLmxlbmd0aCA9PT0gMCkgcmV0dXJuIFtdO1xuXG5cdFx0Y29uc3QgdXNlcnMgPSBtZXNzYWdlcy5tYXAoeCA9PiB4LmZyb21Vc2VyID8/IHguZnJvbVVzZXJJZCk7XG5cdFx0Y29uc3QgcmVhY3RlZFVzZXJJZHMgPSBtZXNzYWdlcy5mbGF0TWFwKHggPT4geC5yZWFjdGlvbnMubWFwKHIgPT4gci5zcGxpdCgnLycpWzBdKSk7XG5cblx0XHRmb3IgKGNvbnN0IHJlYWN0ZWRVc2VySWQgb2YgcmVhY3RlZFVzZXJJZHMpIHtcblx0XHRcdGlmICghdXNlcnMuc29tZSh4ID0+IHR5cGVvZiB4ID09PSAnc3RyaW5nJyA/IHggPT09IHJlYWN0ZWRVc2VySWQgOiB4LmlkID09PSByZWFjdGVkVXNlcklkKSkge1xuXHRcdFx0XHR1c2Vycy5wdXNoKHJlYWN0ZWRVc2VySWQpO1xuXHRcdFx0fVxuXHRcdH1cblxuXHRcdGNvbnN0IFtwYWNrZWRVc2VycywgcGFja2VkRmlsZXNdID0gYXdhaXQgUHJvbWlzZS5hbGwoW1xuXHRcdFx0dGhpcy51c2VyRW50aXR5U2VydmljZS5wYWNrTWFueSh1c2Vycylcblx0XHRcdFx0LnRoZW4odXNlcnMgPT4gbmV3IE1hcCh1c2Vycy5tYXAodSA9PiBbdS5pZCwgdV0pKSksXG5cdFx0XHR0aGlzLmRyaXZlRmlsZUVudGl0eVNlcnZpY2UucGFja01hbnkobWVzc2FnZXMubWFwKG0gPT4gbS5maWxlKS5maWx0ZXIoeCA9PiB4ICE9IG51bGwpKVxuXHRcdFx0XHQudGhlbihmaWxlcyA9PiBuZXcgTWFwKGZpbGVzLm1hcChmID0+IFtmLmlkLCBmXSkpKSxcblx0XHRdKTtcblxuXHRcdHJldHVybiBQcm9taXNlLmFsbChtZXNzYWdlcy5tYXAobWVzc2FnZSA9PiB0aGlzLnBhY2tNZXNzYWdlTGl0ZUZvclJvb20obWVzc2FnZSwgeyBfaGludF86IHsgcGFja2VkRmlsZXMsIHBhY2tlZFVzZXJzIH0gfSkpKTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgcGFja1Jvb20oXG5cdFx0c3JjOiBNaUNoYXRSb29tWydpZCddIHwgTWlDaGF0Um9vbSxcblx0XHRtZT86IHsgaWQ6IE1pVXNlclsnaWQnXSB9LFxuXHRcdG9wdGlvbnM/OiB7XG5cdFx0XHRfaGludF8/OiB7XG5cdFx0XHRcdHBhY2tlZE93bmVyczogTWFwPE1pQ2hhdFJvb21bJ2lkJ10sIFBhY2tlZDwnVXNlckxpdGUnPj47XG5cdFx0XHRcdG15TWVtYmVyc2hpcHM/OiBNYXA8TWlDaGF0Um9vbVsnaWQnXSwgTWlDaGF0Um9vbU1lbWJlcnNoaXAgfCBudWxsIHwgdW5kZWZpbmVkPjtcblx0XHRcdFx0bXlJbnZpdGF0aW9ucz86IE1hcDxNaUNoYXRSb29tWydpZCddLCBNaUNoYXRSb29tSW52aXRhdGlvbiB8IG51bGwgfCB1bmRlZmluZWQ+O1xuXHRcdFx0fTtcblx0XHR9LFxuXHQpOiBQcm9taXNlPFBhY2tlZDwnQ2hhdFJvb20nPj4ge1xuXHRcdGNvbnN0IHJvb20gPSB0eXBlb2Ygc3JjID09PSAnb2JqZWN0JyA/IHNyYyA6IGF3YWl0IHRoaXMuY2hhdFJvb21zUmVwb3NpdG9yeS5maW5kT25lQnlPckZhaWwoeyBpZDogc3JjIH0pO1xuXG5cdFx0Y29uc3QgbWVtYmVyc2hpcCA9IG1lICYmIG1lLmlkICE9PSByb29tLm93bmVySWQgPyAob3B0aW9ucz8uX2hpbnRfPy5teU1lbWJlcnNoaXBzPy5nZXQocm9vbS5pZCkgPz8gYXdhaXQgdGhpcy5jaGF0Um9vbU1lbWJlcnNoaXBzUmVwb3NpdG9yeS5maW5kT25lQnkoeyByb29tSWQ6IHJvb20uaWQsIHVzZXJJZDogbWUuaWQgfSkpIDogbnVsbDtcblx0XHRjb25zdCBpbnZpdGF0aW9uID0gbWUgJiYgbWUuaWQgIT09IHJvb20ub3duZXJJZCA/IChvcHRpb25zPy5faGludF8/Lm15SW52aXRhdGlvbnM/LmdldChyb29tLmlkKSA/PyBhd2FpdCB0aGlzLmNoYXRSb29tSW52aXRhdGlvbnNSZXBvc2l0b3J5LmZpbmRPbmVCeSh7IHJvb21JZDogcm9vbS5pZCwgdXNlcklkOiBtZS5pZCB9KSkgOiBudWxsO1xuXG5cdFx0cmV0dXJuIHtcblx0XHRcdGlkOiByb29tLmlkLFxuXHRcdFx0Y3JlYXRlZEF0OiB0aGlzLmlkU2VydmljZS5wYXJzZShyb29tLmlkKS5kYXRlLnRvSVNPU3RyaW5nKCksXG5cdFx0XHRuYW1lOiByb29tLm5hbWUsXG5cdFx0XHRkZXNjcmlwdGlvbjogcm9vbS5kZXNjcmlwdGlvbixcblx0XHRcdG93bmVySWQ6IHJvb20ub3duZXJJZCxcblx0XHRcdG93bmVyOiBvcHRpb25zPy5faGludF8/LnBhY2tlZE93bmVycy5nZXQocm9vbS5vd25lcklkKSA/PyBhd2FpdCB0aGlzLnVzZXJFbnRpdHlTZXJ2aWNlLnBhY2socm9vbS5vd25lciA/PyByb29tLm93bmVySWQsIG1lKSxcblx0XHRcdGlzTXV0ZWQ6IG1lbWJlcnNoaXAgIT0gbnVsbCA/IG1lbWJlcnNoaXAuaXNNdXRlZCA6IGZhbHNlLFxuXHRcdFx0aW52aXRhdGlvbkV4aXN0czogaW52aXRhdGlvbiAhPSBudWxsLFxuXHRcdH07XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIHBhY2tSb29tcyhcblx0XHRyb29tczogKE1pQ2hhdFJvb20gfCBNaUNoYXRSb29tWydpZCddKVtdLFxuXHRcdG1lOiB7IGlkOiBNaVVzZXJbJ2lkJ10gfSxcblx0KSB7XG5cdFx0aWYgKHJvb21zLmxlbmd0aCA9PT0gMCkgcmV0dXJuIFtdO1xuXG5cdFx0Y29uc3QgX3Jvb21zID0gcm9vbXMuZmlsdGVyKChyb29tKTogcm9vbSBpcyBNaUNoYXRSb29tID0+IHR5cGVvZiByb29tICE9PSAnc3RyaW5nJyk7XG5cdFx0aWYgKF9yb29tcy5sZW5ndGggIT09IHJvb21zLmxlbmd0aCkge1xuXHRcdFx0X3Jvb21zLnB1c2goXG5cdFx0XHRcdC4uLmF3YWl0IHRoaXMuY2hhdFJvb21zUmVwb3NpdG9yeS5maW5kKHtcblx0XHRcdFx0XHR3aGVyZToge1xuXHRcdFx0XHRcdFx0aWQ6IEluKHJvb21zLmZpbHRlcigocm9vbSk6IHJvb20gaXMgc3RyaW5nID0+IHR5cGVvZiByb29tID09PSAnc3RyaW5nJykpLFxuXHRcdFx0XHRcdH0sXG5cdFx0XHRcdFx0cmVsYXRpb25zOiBbJ293bmVyJ10sXG5cdFx0XHRcdH0pLFxuXHRcdFx0KTtcblx0XHR9XG5cblx0XHRjb25zdCBvd25lcnMgPSBfcm9vbXMubWFwKHggPT4geC5vd25lciA/PyB4Lm93bmVySWQpO1xuXG5cdFx0Y29uc3QgW3BhY2tlZE93bmVycywgbXlNZW1iZXJzaGlwcywgbXlJbnZpdGF0aW9uc10gPSBhd2FpdCBQcm9taXNlLmFsbChbXG5cdFx0XHR0aGlzLnVzZXJFbnRpdHlTZXJ2aWNlLnBhY2tNYW55KG93bmVycywgbWUpXG5cdFx0XHRcdC50aGVuKHVzZXJzID0+IG5ldyBNYXAodXNlcnMubWFwKHUgPT4gW3UuaWQsIHVdKSkpLFxuXHRcdFx0dGhpcy5jaGF0Um9vbU1lbWJlcnNoaXBzUmVwb3NpdG9yeS5maW5kKHtcblx0XHRcdFx0d2hlcmU6IHtcblx0XHRcdFx0XHRyb29tSWQ6IEluKF9yb29tcy5tYXAoeCA9PiB4LmlkKSksXG5cdFx0XHRcdFx0dXNlcklkOiBtZS5pZCxcblx0XHRcdFx0fSxcblx0XHRcdH0pLnRoZW4obWVtYmVyc2hpcHMgPT4gbmV3IE1hcChfcm9vbXMubWFwKHIgPT4gW3IuaWQsIG1lbWJlcnNoaXBzLmZpbmQobSA9PiBtLnJvb21JZCA9PT0gci5pZCldKSkpLFxuXHRcdFx0dGhpcy5jaGF0Um9vbUludml0YXRpb25zUmVwb3NpdG9yeS5maW5kKHtcblx0XHRcdFx0d2hlcmU6IHtcblx0XHRcdFx0XHRyb29tSWQ6IEluKF9yb29tcy5tYXAoeCA9PiB4LmlkKSksXG5cdFx0XHRcdFx0dXNlcklkOiBtZS5pZCxcblx0XHRcdFx0fSxcblx0XHRcdH0pLnRoZW4oaW52aXRhdGlvbnMgPT4gbmV3IE1hcChfcm9vbXMubWFwKHIgPT4gW3IuaWQsIGludml0YXRpb25zLmZpbmQoaSA9PiBpLnJvb21JZCA9PT0gci5pZCldKSkpLFxuXHRcdF0pO1xuXG5cdFx0cmV0dXJuIFByb21pc2UuYWxsKF9yb29tcy5tYXAocm9vbSA9PiB0aGlzLnBhY2tSb29tKHJvb20sIG1lLCB7IF9oaW50XzogeyBwYWNrZWRPd25lcnMsIG15TWVtYmVyc2hpcHMsIG15SW52aXRhdGlvbnMgfSB9KSkpO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBwYWNrUm9vbUludml0YXRpb24oXG5cdFx0c3JjOiBNaUNoYXRSb29tSW52aXRhdGlvblsnaWQnXSB8IE1pQ2hhdFJvb21JbnZpdGF0aW9uLFxuXHRcdG1lOiB7IGlkOiBNaVVzZXJbJ2lkJ10gfSxcblx0XHRvcHRpb25zPzoge1xuXHRcdFx0X2hpbnRfPzoge1xuXHRcdFx0XHRwYWNrZWRSb29tczogTWFwPE1pQ2hhdFJvb21JbnZpdGF0aW9uWydyb29tSWQnXSwgUGFja2VkPCdDaGF0Um9vbSc+Pjtcblx0XHRcdFx0cGFja2VkVXNlcnM6IE1hcDxNaUNoYXRSb29tSW52aXRhdGlvblsnaWQnXSwgUGFja2VkPCdVc2VyTGl0ZSc+Pjtcblx0XHRcdH07XG5cdFx0fSxcblx0KTogUHJvbWlzZTxQYWNrZWQ8J0NoYXRSb29tSW52aXRhdGlvbic+PiB7XG5cdFx0Y29uc3QgaW52aXRhdGlvbiA9IHR5cGVvZiBzcmMgPT09ICdvYmplY3QnID8gc3JjIDogYXdhaXQgdGhpcy5jaGF0Um9vbUludml0YXRpb25zUmVwb3NpdG9yeS5maW5kT25lQnlPckZhaWwoeyBpZDogc3JjIH0pO1xuXG5cdFx0cmV0dXJuIHtcblx0XHRcdGlkOiBpbnZpdGF0aW9uLmlkLFxuXHRcdFx0Y3JlYXRlZEF0OiB0aGlzLmlkU2VydmljZS5wYXJzZShpbnZpdGF0aW9uLmlkKS5kYXRlLnRvSVNPU3RyaW5nKCksXG5cdFx0XHRyb29tSWQ6IGludml0YXRpb24ucm9vbUlkLFxuXHRcdFx0cm9vbTogb3B0aW9ucz8uX2hpbnRfPy5wYWNrZWRSb29tcy5nZXQoaW52aXRhdGlvbi5yb29tSWQpID8/IGF3YWl0IHRoaXMucGFja1Jvb20oaW52aXRhdGlvbi5yb29tID8/IGludml0YXRpb24ucm9vbUlkLCBtZSksXG5cdFx0XHR1c2VySWQ6IGludml0YXRpb24udXNlcklkLFxuXHRcdFx0dXNlcjogb3B0aW9ucz8uX2hpbnRfPy5wYWNrZWRVc2Vycy5nZXQoaW52aXRhdGlvbi51c2VySWQpID8/IGF3YWl0IHRoaXMudXNlckVudGl0eVNlcnZpY2UucGFjayhpbnZpdGF0aW9uLnVzZXIgPz8gaW52aXRhdGlvbi51c2VySWQsIG1lKSxcblx0XHR9O1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBwYWNrUm9vbUludml0YXRpb25zKFxuXHRcdGludml0YXRpb25zOiBNaUNoYXRSb29tSW52aXRhdGlvbltdLFxuXHRcdG1lOiB7IGlkOiBNaVVzZXJbJ2lkJ10gfSxcblx0KSB7XG5cdFx0aWYgKGludml0YXRpb25zLmxlbmd0aCA9PT0gMCkgcmV0dXJuIFtdO1xuXG5cdFx0cmV0dXJuIFByb21pc2UuYWxsKGludml0YXRpb25zLm1hcChpbnZpdGF0aW9uID0+IHRoaXMucGFja1Jvb21JbnZpdGF0aW9uKGludml0YXRpb24sIG1lKSkpO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBwYWNrUm9vbU1lbWJlcnNoaXAoXG5cdFx0c3JjOiBNaUNoYXRSb29tTWVtYmVyc2hpcFsnaWQnXSB8IE1pQ2hhdFJvb21NZW1iZXJzaGlwLFxuXHRcdG1lOiB7IGlkOiBNaVVzZXJbJ2lkJ10gfSxcblx0XHRvcHRpb25zPzoge1xuXHRcdFx0cG9wdWxhdGVVc2VyPzogYm9vbGVhbjtcblx0XHRcdHBvcHVsYXRlUm9vbT86IGJvb2xlYW47XG5cdFx0XHRfaGludF8/OiB7XG5cdFx0XHRcdHBhY2tlZFJvb21zOiBNYXA8TWlDaGF0Um9vbU1lbWJlcnNoaXBbJ3Jvb21JZCddLCBQYWNrZWQ8J0NoYXRSb29tJz4+O1xuXHRcdFx0XHRwYWNrZWRVc2VyczogTWFwPE1pQ2hhdFJvb21NZW1iZXJzaGlwWydpZCddLCBQYWNrZWQ8J1VzZXJMaXRlJz4+O1xuXHRcdFx0fTtcblx0XHR9LFxuXHQpOiBQcm9taXNlPFBhY2tlZDwnQ2hhdFJvb21NZW1iZXJzaGlwJz4+IHtcblx0XHRjb25zdCBtZW1iZXJzaGlwID0gdHlwZW9mIHNyYyA9PT0gJ29iamVjdCcgPyBzcmMgOiBhd2FpdCB0aGlzLmNoYXRSb29tTWVtYmVyc2hpcHNSZXBvc2l0b3J5LmZpbmRPbmVCeU9yRmFpbCh7IGlkOiBzcmMgfSk7XG5cblx0XHRyZXR1cm4ge1xuXHRcdFx0aWQ6IG1lbWJlcnNoaXAuaWQsXG5cdFx0XHRjcmVhdGVkQXQ6IHRoaXMuaWRTZXJ2aWNlLnBhcnNlKG1lbWJlcnNoaXAuaWQpLmRhdGUudG9JU09TdHJpbmcoKSxcblx0XHRcdHVzZXJJZDogbWVtYmVyc2hpcC51c2VySWQsXG5cdFx0XHR1c2VyOiBvcHRpb25zPy5wb3B1bGF0ZVVzZXIgPyAob3B0aW9ucy5faGludF8/LnBhY2tlZFVzZXJzLmdldChtZW1iZXJzaGlwLnVzZXJJZCkgPz8gYXdhaXQgdGhpcy51c2VyRW50aXR5U2VydmljZS5wYWNrKG1lbWJlcnNoaXAudXNlciA/PyBtZW1iZXJzaGlwLnVzZXJJZCwgbWUpKSA6IHVuZGVmaW5lZCxcblx0XHRcdHJvb21JZDogbWVtYmVyc2hpcC5yb29tSWQsXG5cdFx0XHRyb29tOiBvcHRpb25zPy5wb3B1bGF0ZVJvb20gPyAob3B0aW9ucy5faGludF8/LnBhY2tlZFJvb21zLmdldChtZW1iZXJzaGlwLnJvb21JZCkgPz8gYXdhaXQgdGhpcy5wYWNrUm9vbShtZW1iZXJzaGlwLnJvb20gPz8gbWVtYmVyc2hpcC5yb29tSWQsIG1lKSkgOiB1bmRlZmluZWQsXG5cdFx0fTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgcGFja1Jvb21NZW1iZXJzaGlwcyhcblx0XHRtZW1iZXJzaGlwczogTWlDaGF0Um9vbU1lbWJlcnNoaXBbXSxcblx0XHRtZTogeyBpZDogTWlVc2VyWydpZCddIH0sXG5cdFx0b3B0aW9uczoge1xuXHRcdFx0cG9wdWxhdGVVc2VyPzogYm9vbGVhbjtcblx0XHRcdHBvcHVsYXRlUm9vbT86IGJvb2xlYW47XG5cdFx0fSA9IHt9LFxuXHQpIHtcblx0XHRpZiAobWVtYmVyc2hpcHMubGVuZ3RoID09PSAwKSByZXR1cm4gW107XG5cblx0XHRjb25zdCB1c2VycyA9IG1lbWJlcnNoaXBzLm1hcCh4ID0+IHgudXNlciA/PyB4LnVzZXJJZCk7XG5cdFx0Y29uc3Qgcm9vbXMgPSBtZW1iZXJzaGlwcy5tYXAoeCA9PiB4LnJvb20gPz8geC5yb29tSWQpO1xuXG5cdFx0Y29uc3QgW3BhY2tlZFVzZXJzLCBwYWNrZWRSb29tc10gPSBhd2FpdCBQcm9taXNlLmFsbChbXG5cdFx0XHR0aGlzLnVzZXJFbnRpdHlTZXJ2aWNlLnBhY2tNYW55KHVzZXJzLCBtZSlcblx0XHRcdFx0LnRoZW4odXNlcnMgPT4gbmV3IE1hcCh1c2Vycy5tYXAodSA9PiBbdS5pZCwgdV0pKSksXG5cdFx0XHR0aGlzLnBhY2tSb29tcyhyb29tcywgbWUpXG5cdFx0XHRcdC50aGVuKHJvb21zID0+IG5ldyBNYXAocm9vbXMubWFwKHIgPT4gW3IuaWQsIHJdKSkpLFxuXHRcdF0pO1xuXG5cdFx0cmV0dXJuIFByb21pc2UuYWxsKG1lbWJlcnNoaXBzLm1hcChtZW1iZXJzaGlwID0+IHRoaXMucGFja1Jvb21NZW1iZXJzaGlwKG1lbWJlcnNoaXAsIG1lLCB7IC4uLm9wdGlvbnMsIF9oaW50XzogeyBwYWNrZWRVc2VycywgcGFja2VkUm9vbXMgfSB9KSkpO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIkRJIiwiYmluZFRoaXMiLCJJZFNlcnZpY2UiLCJVc2VyRW50aXR5U2VydmljZSIsIkRyaXZlRmlsZUVudGl0eVNlcnZpY2UiLCJJbiIsIkNoYXRFbnRpdHlTZXJ2aWNlIiwiY2hhdE1lc3NhZ2VzUmVwb3NpdG9yeSIsImNoYXRSb29tc1JlcG9zaXRvcnkiLCJjaGF0Um9vbUludml0YXRpb25zUmVwb3NpdG9yeSIsImNoYXRSb29tTWVtYmVyc2hpcHNSZXBvc2l0b3J5IiwidXNlckVudGl0eVNlcnZpY2UiLCJkcml2ZUZpbGVFbnRpdHlTZXJ2aWNlIiwiaWRTZXJ2aWNlIiwicGFja01lc3NhZ2VEZXRhaWxlZCIsInNyYyIsIm1lIiwib3B0aW9ucyIsInBhY2tlZFVzZXJzIiwiX2hpbnRfIiwicGFja2VkRmlsZXMiLCJwYWNrZWRSb29tcyIsIm1lc3NhZ2UiLCJmaW5kT25lQnlPckZhaWwiLCJpZCIsInJlYWN0aW9ucyIsInJlY29yZCIsInVzZXJJZCIsInJlYWN0aW9uIiwic3BsaXQiLCJwdXNoIiwidXNlciIsImdldCIsInBhY2siLCJjYXRjaCIsImNyZWF0ZWRBdCIsInBhcnNlIiwiZGF0ZSIsInRvSVNPU3RyaW5nIiwidGV4dCIsImZyb21Vc2VySWQiLCJmcm9tVXNlciIsInRvVXNlcklkIiwidG9Vc2VyIiwidW5kZWZpbmVkIiwidG9Sb29tSWQiLCJ0b1Jvb20iLCJwYWNrUm9vbSIsImZpbGVJZCIsImZpbGUiLCJmaWx0ZXIiLCJyIiwicGFja01lc3NhZ2VzRGV0YWlsZWQiLCJtZXNzYWdlcyIsImxlbmd0aCIsImV4Y2x1ZGVNZSIsIngiLCJ1c2VycyIsIm1hcCIsIm0iLCJyZWFjdGVkVXNlcklkcyIsImZsYXRNYXAiLCJyZWFjdGVkVXNlcklkIiwic29tZSIsIlByb21pc2UiLCJhbGwiLCJwYWNrTWFueSIsInRoZW4iLCJNYXAiLCJ1IiwiZmlsZXMiLCJmIiwicGFja1Jvb21zIiwicm9vbXMiLCJwYWNrTWVzc2FnZUxpdGVGb3Ixb24xIiwicGFja01lc3NhZ2VzTGl0ZUZvcjFvbjEiLCJwYWNrTWVzc2FnZUxpdGVGb3JSb29tIiwicGFja01lc3NhZ2VzTGl0ZUZvclJvb20iLCJyb29tIiwibWVtYmVyc2hpcCIsIm93bmVySWQiLCJteU1lbWJlcnNoaXBzIiwiZmluZE9uZUJ5Iiwicm9vbUlkIiwiaW52aXRhdGlvbiIsIm15SW52aXRhdGlvbnMiLCJuYW1lIiwiZGVzY3JpcHRpb24iLCJvd25lciIsInBhY2tlZE93bmVycyIsImlzTXV0ZWQiLCJpbnZpdGF0aW9uRXhpc3RzIiwiX3Jvb21zIiwiZmluZCIsIndoZXJlIiwicmVsYXRpb25zIiwib3duZXJzIiwibWVtYmVyc2hpcHMiLCJpbnZpdGF0aW9ucyIsImkiLCJwYWNrUm9vbUludml0YXRpb24iLCJwYWNrUm9vbUludml0YXRpb25zIiwicGFja1Jvb21NZW1iZXJzaGlwIiwicG9wdWxhdGVVc2VyIiwicG9wdWxhdGVSb29tIiwicGFja1Jvb21NZW1iZXJzaGlwcyJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsU0FBU0MsRUFBRSxRQUFRLHNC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