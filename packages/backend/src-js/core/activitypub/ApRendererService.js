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
 */ import { createPublicKey, randomUUID } from "node:crypto";
import { Inject, Injectable } from "@nestjs/common";
import { In } from "typeorm";
import * as mfm from "mfm-js";
import { DI } from "../../di-symbols.js";
import { UserKeypairService } from "../UserKeypairService.js";
import { MfmService } from "../MfmService.js";
import { UserEntityService } from "../entities/UserEntityService.js";
import { DriveFileEntityService } from "../entities/DriveFileEntityService.js";
import { bindThis } from "../../decorators.js";
import { CustomEmojiService } from "../CustomEmojiService.js";
import { IdService } from "../IdService.js";
import { UtilityService } from "../UtilityService.js";
import { escapeHtml } from "../../misc/escape-html.js";
import { JsonLdService } from "./JsonLdService.js";
import { ApMfmService } from "./ApMfmService.js";
import { CONTEXT } from "./misc/contexts.js";
export class ApRendererService {
    config;
    meta;
    usersRepository;
    userProfilesRepository;
    notesRepository;
    driveFilesRepository;
    pollsRepository;
    customEmojiService;
    userEntityService;
    driveFileEntityService;
    jsonLdService;
    userKeypairService;
    apMfmService;
    mfmService;
    idService;
    utilityService;
    constructor(config, meta, usersRepository, userProfilesRepository, notesRepository, driveFilesRepository, pollsRepository, customEmojiService, userEntityService, driveFileEntityService, jsonLdService, userKeypairService, apMfmService, mfmService, idService, utilityService){
        this.config = config;
        this.meta = meta;
        this.usersRepository = usersRepository;
        this.userProfilesRepository = userProfilesRepository;
        this.notesRepository = notesRepository;
        this.driveFilesRepository = driveFilesRepository;
        this.pollsRepository = pollsRepository;
        this.customEmojiService = customEmojiService;
        this.userEntityService = userEntityService;
        this.driveFileEntityService = driveFileEntityService;
        this.jsonLdService = jsonLdService;
        this.userKeypairService = userKeypairService;
        this.apMfmService = apMfmService;
        this.mfmService = mfmService;
        this.idService = idService;
        this.utilityService = utilityService;
    }
    renderAccept(object, user) {
        return {
            type: 'Accept',
            actor: this.userEntityService.genLocalUserUri(user.id),
            object
        };
    }
    renderAdd(user, target, object) {
        return {
            type: 'Add',
            actor: this.userEntityService.genLocalUserUri(user.id),
            target,
            object
        };
    }
    renderAnnounce(object, note) {
        const attributedTo = this.userEntityService.genLocalUserUri(note.userId);
        let to = [];
        let cc = [];
        if (note.visibility === 'public') {
            to = [
                'https://www.w3.org/ns/activitystreams#Public'
            ];
            cc = [
                `${attributedTo}/followers`
            ];
        } else if (note.visibility === 'home') {
            to = [
                `${attributedTo}/followers`
            ];
            cc = [
                'https://www.w3.org/ns/activitystreams#Public'
            ];
        } else if (note.visibility === 'followers') {
            to = [
                `${attributedTo}/followers`
            ];
            cc = [];
        } else {
            throw new Error('renderAnnounce: cannot render non-public note');
        }
        return {
            id: `${this.config.url}/notes/${note.id}/activity`,
            actor: this.userEntityService.genLocalUserUri(note.userId),
            type: 'Announce',
            published: this.idService.parse(note.id).date.toISOString(),
            to,
            cc,
            object
        };
    }
    /**
	 * Renders a block into its ActivityPub representation.
	 *
	 * @param block The block to be rendered. The blockee relation must be loaded.
	 */ renderBlock(block) {
        if (block.blockee?.uri == null) {
            throw new Error('renderBlock: missing blockee uri');
        }
        return {
            type: 'Block',
            id: `${this.config.url}/blocks/${block.id}`,
            actor: this.userEntityService.genLocalUserUri(block.blockerId),
            object: block.blockee.uri
        };
    }
    renderCreate(object, note) {
        const activity = {
            id: `${this.config.url}/notes/${note.id}/activity`,
            actor: this.userEntityService.genLocalUserUri(note.userId),
            type: 'Create',
            published: this.idService.parse(note.id).date.toISOString(),
            object
        };
        if (object.to) activity.to = object.to;
        if (object.cc) activity.cc = object.cc;
        return activity;
    }
    renderDelete(object, user) {
        return {
            type: 'Delete',
            actor: this.userEntityService.genLocalUserUri(user.id),
            object,
            published: new Date().toISOString()
        };
    }
    renderDocument(file) {
        return {
            type: 'Document',
            mediaType: file.webpublicType ?? file.type,
            url: this.driveFileEntityService.getPublicUrl(file),
            name: file.comment,
            sensitive: file.isSensitive
        };
    }
    renderEmoji(emoji) {
        return {
            id: `${this.config.url}/emojis/${emoji.name}`,
            type: 'Emoji',
            name: `:${emoji.name}:`,
            updated: emoji.updatedAt != null ? emoji.updatedAt.toISOString() : new Date().toISOString(),
            icon: {
                type: 'Image',
                mediaType: emoji.type ?? 'image/png',
                // || emoji.originalUrl してるのは後方互換性のため（publicUrlはstringなので??はだめ）
                url: emoji.publicUrl || emoji.originalUrl
            },
            _misskey_license: {
                freeText: emoji.license
            }
        };
    }
    // to anonymise reporters, the reporting actor must be a system user
    renderFlag(user, object, content) {
        return {
            type: 'Flag',
            actor: this.userEntityService.genLocalUserUri(user.id),
            content,
            object
        };
    }
    renderFollowRelay(relay, relayActor) {
        return {
            id: `${this.config.url}/activities/follow-relay/${relay.id}`,
            type: 'Follow',
            actor: this.userEntityService.genLocalUserUri(relayActor.id),
            object: 'https://www.w3.org/ns/activitystreams#Public'
        };
    }
    /**
	 * Convert (local|remote)(Follower|Followee)ID to URL
	 * @param id Follower|Followee ID
	 */ async renderFollowUser(id) {
        const user = await this.usersRepository.findOneByOrFail({
            id: id
        });
        return this.userEntityService.getUserUri(user);
    }
    renderFollow(follower, followee, requestId) {
        return {
            id: requestId ?? `${this.config.url}/follows/${follower.id}/${followee.id}`,
            type: 'Follow',
            actor: this.userEntityService.getUserUri(follower),
            object: this.userEntityService.getUserUri(followee)
        };
    }
    renderHashtag(tag) {
        return {
            type: 'Hashtag',
            href: `${this.config.url}/tags/${encodeURIComponent(tag)}`,
            name: `#${tag}`
        };
    }
    renderImage(file) {
        return {
            type: 'Image',
            url: this.driveFileEntityService.getPublicUrl(file),
            sensitive: file.isSensitive,
            name: file.comment
        };
    }
    renderIdenticon(user) {
        return {
            type: 'Image',
            url: this.userEntityService.getIdenticonUrl(user),
            sensitive: false,
            name: null
        };
    }
    renderSystemAvatar(user) {
        if (this.meta.iconUrl == null) return this.renderIdenticon(user);
        return {
            type: 'Image',
            url: this.meta.iconUrl,
            sensitive: false,
            name: null
        };
    }
    renderSystemBanner() {
        if (this.meta.bannerUrl == null) return null;
        return {
            type: 'Image',
            url: this.meta.bannerUrl,
            sensitive: false,
            name: null
        };
    }
    renderKey(user, key, postfix) {
        return {
            id: `${this.config.url}/users/${user.id}${postfix ?? '/publickey'}`,
            type: 'Key',
            owner: this.userEntityService.genLocalUserUri(user.id),
            publicKeyPem: createPublicKey(key.publicKey).export({
                type: 'spki',
                format: 'pem'
            })
        };
    }
    async renderLike(noteReaction, note) {
        const reaction = noteReaction.reaction;
        const object = {
            type: 'Like',
            id: `${this.config.url}/likes/${noteReaction.id}`,
            actor: `${this.config.url}/users/${noteReaction.userId}`,
            object: note.uri ? note.uri : `${this.config.url}/notes/${noteReaction.noteId}`,
            content: reaction,
            _misskey_reaction: reaction
        };
        if (reaction.startsWith(':')) {
            const name = reaction.replaceAll(':', '');
            const emoji = (await this.customEmojiService.localEmojisCache.fetch()).get(name);
            if (emoji && !emoji.localOnly) object.tag = [
                this.renderEmoji(emoji)
            ];
        }
        return object;
    }
    renderMention(mention) {
        return {
            type: 'Mention',
            href: this.userEntityService.getUserUri(mention),
            name: this.userEntityService.isRemoteUser(mention) ? `@${mention.username}@${mention.host}` : `@${mention.username}`
        };
    }
    renderMove(src, dst) {
        const actor = this.userEntityService.getUserUri(src);
        const target = this.userEntityService.getUserUri(dst);
        return {
            id: `${this.config.url}/moves/${src.id}/${dst.id}`,
            actor,
            type: 'Move',
            object: actor,
            target
        };
    }
    async renderNote(note, dive = true) {
        const getPromisedFiles = async (ids)=>{
            if (ids.length === 0) return [];
            const items = await this.driveFilesRepository.findBy({
                id: In(ids)
            });
            return ids.map((id)=>items.find((item)=>item.id === id)).filter((x)=>x != null);
        };
        let inReplyTo;
        let inReplyToNote;
        if (note.replyId) {
            inReplyToNote = await this.notesRepository.findOneBy({
                id: note.replyId
            });
            if (inReplyToNote != null) {
                const inReplyToUserExist = await this.usersRepository.exists({
                    where: {
                        id: inReplyToNote.userId
                    }
                });
                if (inReplyToUserExist) {
                    if (inReplyToNote.uri) {
                        inReplyTo = inReplyToNote.uri;
                    } else {
                        if (dive) {
                            inReplyTo = await this.renderNote(inReplyToNote, false);
                        } else {
                            inReplyTo = `${this.config.url}/notes/${inReplyToNote.id}`;
                        }
                    }
                }
            }
        } else {
            inReplyTo = null;
        }
        let quote;
        if (note.renoteId) {
            const renote = await this.notesRepository.findOneBy({
                id: note.renoteId
            });
            if (renote) {
                quote = renote.uri ? renote.uri : `${this.config.url}/notes/${renote.id}`;
            }
        }
        const attributedTo = this.userEntityService.genLocalUserUri(note.userId);
        const mentions = JSON.parse(note.mentionedRemoteUsers).map((x)=>x.uri);
        let to = [];
        let cc = [];
        if (note.visibility === 'public') {
            to = [
                'https://www.w3.org/ns/activitystreams#Public'
            ];
            cc = [
                `${attributedTo}/followers`
            ].concat(mentions);
        } else if (note.visibility === 'home') {
            to = [
                `${attributedTo}/followers`
            ];
            cc = [
                'https://www.w3.org/ns/activitystreams#Public'
            ].concat(mentions);
        } else if (note.visibility === 'followers') {
            to = [
                `${attributedTo}/followers`
            ];
            cc = mentions;
        } else {
            to = mentions;
        }
        const mentionedUsers = note.mentions.length > 0 ? await this.usersRepository.findBy({
            id: In(note.mentions)
        }) : [];
        const hashtagTags = note.tags.map((tag)=>this.renderHashtag(tag));
        const mentionTags = mentionedUsers.map((u)=>this.renderMention(u));
        const files = await getPromisedFiles(note.fileIds);
        const text = note.text ?? '';
        let poll = null;
        if (note.hasPoll) {
            poll = await this.pollsRepository.findOneBy({
                noteId: note.id
            });
        }
        let extraHtml = null;
        if (quote != null) {
            // Append quote link as `<br><br><span class="quote-inline">RE: <a href="...">...</a></span>`
            // the class name `quote-inline` is used in non-misskey clients for styling quote notes.
            // For compatibility, the span part should be kept as possible.
            extraHtml = `<br><br><span class="quote-inline">RE: <a href="${escapeHtml(quote)}">${escapeHtml(quote)}</a></span>`;
        }
        const summary = note.cw === '' ? String.fromCharCode(0x200B) : note.cw;
        const { content, noMisskeyContent } = this.apMfmService.getNoteHtml(note, extraHtml);
        const emojis = await this.getEmojis(note.emojis);
        const apemojis = emojis.filter((emoji)=>!emoji.localOnly).map((emoji)=>this.renderEmoji(emoji));
        const tag = [
            ...hashtagTags,
            ...mentionTags,
            ...apemojis
        ];
        const asPoll = poll ? {
            type: 'Question',
            [poll.expiresAt && poll.expiresAt < new Date() ? 'closed' : 'endTime']: poll.expiresAt,
            [poll.multiple ? 'anyOf' : 'oneOf']: poll.choices.map((text, i)=>({
                    type: 'Note',
                    name: text,
                    replies: {
                        type: 'Collection',
                        totalItems: poll.votes[i]
                    }
                }))
        } : {};
        return {
            id: `${this.config.url}/notes/${note.id}`,
            type: 'Note',
            attributedTo,
            summary: summary ?? undefined,
            content: content ?? undefined,
            ...noMisskeyContent ? {} : {
                _misskey_content: text,
                source: {
                    content: text,
                    mediaType: 'text/x.misskeymarkdown'
                }
            },
            _misskey_quote: quote,
            quoteUrl: quote,
            published: this.idService.parse(note.id).date.toISOString(),
            to,
            cc,
            inReplyTo,
            attachment: files.map((x)=>this.renderDocument(x)),
            sensitive: note.cw != null || files.some((file)=>file.isSensitive),
            tag,
            ...asPoll
        };
    }
    async renderPerson(user) {
        const id = this.userEntityService.genLocalUserUri(user.id);
        const isSystem = user.username.includes('.');
        const [avatar, banner, profile] = await Promise.all([
            user.avatarId ? this.driveFilesRepository.findOneBy({
                id: user.avatarId
            }) : undefined,
            user.bannerId ? this.driveFilesRepository.findOneBy({
                id: user.bannerId
            }) : undefined,
            this.userProfilesRepository.findOneByOrFail({
                userId: user.id
            })
        ]);
        const tryRewriteUrl = (maybeUrl)=>{
            const urlSafeRegex = /^(?:http[s]?:\/\/.)?(?:www\.)?[-a-zA-Z0-9@%._\+~#=]{2,256}\.[a-z]{2,6}\b(?:[-a-zA-Z0-9@:%_\+.~#?&\/\/=]*)/;
            try {
                const match = maybeUrl.match(urlSafeRegex);
                if (!match) {
                    return maybeUrl;
                }
                const urlPart = match[0];
                const urlPartParsed = new URL(urlPart);
                const restPart = maybeUrl.slice(match[0].length);
                return `<a href="${urlPartParsed.href}" rel="me nofollow noopener" target="_blank">${urlPart}</a>${restPart}`;
            } catch (_) {
                return maybeUrl;
            }
        };
        const attachment = profile.fields.map((field)=>({
                type: 'PropertyValue',
                name: field.name,
                value: field.value.startsWith('http://') || field.value.startsWith('https://') ? tryRewriteUrl(field.value) : field.value
            }));
        const emojis = await this.getEmojis(user.emojis);
        const apemojis = emojis.filter((emoji)=>!emoji.localOnly).map((emoji)=>this.renderEmoji(emoji));
        const hashtagTags = user.tags.map((tag)=>this.renderHashtag(tag));
        const tag = [
            ...apemojis,
            ...hashtagTags
        ];
        const keypair = await this.userKeypairService.getUserKeypair(user.id);
        const person = {
            type: isSystem ? 'Application' : user.isBot ? 'Service' : 'Person',
            id,
            inbox: `${id}/inbox`,
            outbox: `${id}/outbox`,
            followers: `${id}/followers`,
            following: `${id}/following`,
            featured: `${id}/collections/featured`,
            sharedInbox: `${this.config.url}/inbox`,
            endpoints: {
                sharedInbox: `${this.config.url}/inbox`
            },
            url: `${this.config.url}/@${user.username}`,
            preferredUsername: user.username,
            name: user.name,
            summary: profile.description ? this.mfmService.toHtml(mfm.parse(profile.description)) : null,
            _misskey_summary: profile.description,
            _misskey_followedMessage: profile.followedMessage,
            _misskey_requireSigninToViewContents: user.requireSigninToViewContents,
            _misskey_makeNotesFollowersOnlyBefore: user.makeNotesFollowersOnlyBefore,
            _misskey_makeNotesHiddenBefore: user.makeNotesHiddenBefore,
            icon: avatar ? this.renderImage(avatar) : isSystem ? this.renderSystemAvatar(user) : this.renderIdenticon(user),
            image: banner ? this.renderImage(banner) : isSystem ? this.renderSystemBanner() : null,
            tag,
            manuallyApprovesFollowers: user.isLocked,
            discoverable: user.isExplorable,
            publicKey: this.renderKey(user, keypair, '#main-key'),
            isCat: user.isCat,
            attachment: attachment.length ? attachment : undefined
        };
        if (user.movedToUri) {
            person.movedTo = user.movedToUri;
        }
        if (user.alsoKnownAs) {
            person.alsoKnownAs = user.alsoKnownAs;
        }
        if (profile.birthday) {
            person['vcard:bday'] = profile.birthday;
        }
        if (profile.location) {
            person['vcard:Address'] = profile.location;
        }
        return person;
    }
    renderQuestion(user, note, poll) {
        return {
            type: 'Question',
            id: `${this.config.url}/questions/${note.id}`,
            actor: this.userEntityService.genLocalUserUri(user.id),
            content: note.text ?? '',
            [poll.multiple ? 'anyOf' : 'oneOf']: poll.choices.map((text, i)=>({
                    name: text,
                    _misskey_votes: poll.votes[i],
                    replies: {
                        type: 'Collection',
                        totalItems: poll.votes[i]
                    }
                }))
        };
    }
    renderReject(object, user) {
        return {
            type: 'Reject',
            actor: this.userEntityService.genLocalUserUri(user.id),
            object
        };
    }
    renderRemove(user, target, object) {
        return {
            type: 'Remove',
            actor: this.userEntityService.genLocalUserUri(user.id),
            target,
            object
        };
    }
    renderTombstone(id) {
        return {
            id,
            type: 'Tombstone'
        };
    }
    renderUndo(object, user) {
        const id = typeof object !== 'string' && typeof object.id === 'string' && this.utilityService.isUriLocal(object.id) ? `${object.id}/undo` : undefined;
        return {
            type: 'Undo',
            ...id ? {
                id
            } : {},
            actor: this.userEntityService.genLocalUserUri(user.id),
            object,
            published: new Date().toISOString()
        };
    }
    renderUpdate(object, user) {
        return {
            id: `${this.config.url}/users/${user.id}#updates/${new Date().getTime()}`,
            actor: this.userEntityService.genLocalUserUri(user.id),
            type: 'Update',
            to: [
                'https://www.w3.org/ns/activitystreams#Public'
            ],
            object,
            published: new Date().toISOString()
        };
    }
    renderVote(user, vote, note, poll, pollOwner) {
        return {
            id: `${this.config.url}/users/${user.id}#votes/${vote.id}/activity`,
            actor: this.userEntityService.genLocalUserUri(user.id),
            type: 'Create',
            to: [
                pollOwner.uri
            ],
            published: new Date().toISOString(),
            object: {
                id: `${this.config.url}/users/${user.id}#votes/${vote.id}`,
                type: 'Note',
                attributedTo: this.userEntityService.genLocalUserUri(user.id),
                to: [
                    pollOwner.uri
                ],
                inReplyTo: note.uri,
                name: poll.choices[vote.choice]
            }
        };
    }
    addContext(x) {
        if (typeof x === 'object' && x.id == null) {
            x.id = `${this.config.url}/${randomUUID()}`;
        }
        return Object.assign({
            '@context': CONTEXT
        }, x);
    }
    async attachLdSignature(activity, user) {
        const keypair = await this.userKeypairService.getUserKeypair(user.id);
        const jsonLd = this.jsonLdService.use();
        jsonLd.debug = false;
        activity = await jsonLd.signRsaSignature2017(activity, keypair.privateKey, `${this.config.url}/users/${user.id}#main-key`);
        return activity;
    }
    /**
	 * Render OrderedCollectionPage
	 * @param id URL of self
	 * @param totalItems Number of total items
	 * @param orderedItems Items
	 * @param partOf URL of base
	 * @param prev URL of prev page (optional)
	 * @param next URL of next page (optional)
	 */ renderOrderedCollectionPage(id, totalItems, orderedItems, partOf, prev, next) {
        const page = {
            id,
            partOf,
            type: 'OrderedCollectionPage',
            totalItems,
            orderedItems
        };
        if (prev) page.prev = prev;
        if (next) page.next = next;
        return page;
    }
    /**
	 * Render OrderedCollection
	 * @param id URL of self
	 * @param totalItems Total number of items
	 * @param first URL of first page (optional)
	 * @param last URL of last page (optional)
	 * @param orderedItems attached objects (optional)
	 */ renderOrderedCollection(id, totalItems, first, last, orderedItems) {
        const page = {
            id,
            type: 'OrderedCollection',
            totalItems
        };
        if (first) page.first = first;
        if (last) page.last = last;
        if (orderedItems) page.orderedItems = orderedItems;
        return page;
    }
    async getEmojis(names) {
        if (names.length === 0) return [];
        const allEmojis = await this.customEmojiService.localEmojisCache.fetch();
        const emojis = names.map((name)=>allEmojis.get(name)).filter((x)=>x != null);
        return emojis;
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Object
    ]),
    _ts_metadata("design:returntype", typeof IAccept === "undefined" ? Object : IAccept)
], ApRendererService.prototype, "renderAccept", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiLocalUser === "undefined" ? Object : MiLocalUser,
        Object,
        Object
    ]),
    _ts_metadata("design:returntype", typeof IAdd === "undefined" ? Object : IAdd)
], ApRendererService.prototype, "renderAdd", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        typeof MiNote === "undefined" ? Object : MiNote
    ]),
    _ts_metadata("design:returntype", typeof IAnnounce === "undefined" ? Object : IAnnounce)
], ApRendererService.prototype, "renderAnnounce", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiBlocking === "undefined" ? Object : MiBlocking
    ]),
    _ts_metadata("design:returntype", typeof IBlock === "undefined" ? Object : IBlock)
], ApRendererService.prototype, "renderBlock", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof IObject === "undefined" ? Object : IObject,
        typeof MiNote === "undefined" ? Object : MiNote
    ]),
    _ts_metadata("design:returntype", typeof ICreate === "undefined" ? Object : ICreate)
], ApRendererService.prototype, "renderCreate", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Object
    ]),
    _ts_metadata("design:returntype", typeof IDelete === "undefined" ? Object : IDelete)
], ApRendererService.prototype, "renderDelete", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiDriveFile === "undefined" ? Object : MiDriveFile
    ]),
    _ts_metadata("design:returntype", typeof IApDocument === "undefined" ? Object : IApDocument)
], ApRendererService.prototype, "renderDocument", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiEmoji === "undefined" ? Object : MiEmoji
    ]),
    _ts_metadata("design:returntype", typeof IApEmoji === "undefined" ? Object : IApEmoji)
], ApRendererService.prototype, "renderEmoji", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiLocalUser === "undefined" ? Object : MiLocalUser,
        Object,
        String
    ]),
    _ts_metadata("design:returntype", typeof IFlag === "undefined" ? Object : IFlag)
], ApRendererService.prototype, "renderFlag", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiRelay === "undefined" ? Object : MiRelay,
        typeof MiLocalUser === "undefined" ? Object : MiLocalUser
    ]),
    _ts_metadata("design:returntype", typeof IFollow === "undefined" ? Object : IFollow)
], ApRendererService.prototype, "renderFollowRelay", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], ApRendererService.prototype, "renderFollowUser", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Object,
        String
    ]),
    _ts_metadata("design:returntype", typeof IFollow === "undefined" ? Object : IFollow)
], ApRendererService.prototype, "renderFollow", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String
    ]),
    _ts_metadata("design:returntype", typeof IApHashtag === "undefined" ? Object : IApHashtag)
], ApRendererService.prototype, "renderHashtag", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiDriveFile === "undefined" ? Object : MiDriveFile
    ]),
    _ts_metadata("design:returntype", typeof IApImage === "undefined" ? Object : IApImage)
], ApRendererService.prototype, "renderImage", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiLocalUser === "undefined" ? Object : MiLocalUser
    ]),
    _ts_metadata("design:returntype", typeof IApImage === "undefined" ? Object : IApImage)
], ApRendererService.prototype, "renderIdenticon", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiLocalUser === "undefined" ? Object : MiLocalUser
    ]),
    _ts_metadata("design:returntype", typeof IApImage === "undefined" ? Object : IApImage)
], ApRendererService.prototype, "renderSystemAvatar", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", Object)
], ApRendererService.prototype, "renderSystemBanner", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiLocalUser === "undefined" ? Object : MiLocalUser,
        typeof MiUserKeypair === "undefined" ? Object : MiUserKeypair,
        String
    ]),
    _ts_metadata("design:returntype", typeof IKey === "undefined" ? Object : IKey)
], ApRendererService.prototype, "renderKey", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiNoteReaction === "undefined" ? Object : MiNoteReaction,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], ApRendererService.prototype, "renderLike", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", typeof IApMention === "undefined" ? Object : IApMention)
], ApRendererService.prototype, "renderMention", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Object
    ]),
    _ts_metadata("design:returntype", typeof IMove === "undefined" ? Object : IMove)
], ApRendererService.prototype, "renderMove", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiNote === "undefined" ? Object : MiNote,
        void 0
    ]),
    _ts_metadata("design:returntype", Promise)
], ApRendererService.prototype, "renderNote", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiLocalUser === "undefined" ? Object : MiLocalUser
    ]),
    _ts_metadata("design:returntype", Promise)
], ApRendererService.prototype, "renderPerson", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        typeof MiNote === "undefined" ? Object : MiNote,
        typeof MiPoll === "undefined" ? Object : MiPoll
    ]),
    _ts_metadata("design:returntype", typeof IQuestion === "undefined" ? Object : IQuestion)
], ApRendererService.prototype, "renderQuestion", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Object
    ]),
    _ts_metadata("design:returntype", typeof IReject === "undefined" ? Object : IReject)
], ApRendererService.prototype, "renderReject", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Object,
        Object
    ]),
    _ts_metadata("design:returntype", typeof IRemove === "undefined" ? Object : IRemove)
], ApRendererService.prototype, "renderRemove", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String
    ]),
    _ts_metadata("design:returntype", typeof ITombstone === "undefined" ? Object : ITombstone)
], ApRendererService.prototype, "renderTombstone", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Object
    ]),
    _ts_metadata("design:returntype", typeof IUndo === "undefined" ? Object : IUndo)
], ApRendererService.prototype, "renderUndo", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Object
    ]),
    _ts_metadata("design:returntype", typeof IUpdate === "undefined" ? Object : IUpdate)
], ApRendererService.prototype, "renderUpdate", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        typeof MiPollVote === "undefined" ? Object : MiPollVote,
        typeof MiNote === "undefined" ? Object : MiNote,
        typeof MiPoll === "undefined" ? Object : MiPoll,
        typeof MiRemoteUser === "undefined" ? Object : MiRemoteUser
    ]),
    _ts_metadata("design:returntype", typeof ICreate === "undefined" ? Object : ICreate)
], ApRendererService.prototype, "renderVote", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof T === "undefined" ? Object : T
    ]),
    _ts_metadata("design:returntype", Object)
], ApRendererService.prototype, "addContext", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], ApRendererService.prototype, "attachLdSignature", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String,
        Object,
        Object,
        String,
        String,
        String
    ]),
    _ts_metadata("design:returntype", void 0)
], ApRendererService.prototype, "renderOrderedCollectionPage", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String,
        Number,
        String,
        String,
        Array
    ]),
    _ts_metadata("design:returntype", void 0)
], ApRendererService.prototype, "renderOrderedCollection", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Array
    ]),
    _ts_metadata("design:returntype", Promise)
], ApRendererService.prototype, "getEmojis", null);
ApRendererService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.config)),
    _ts_param(1, Inject(DI.meta)),
    _ts_param(2, Inject(DI.usersRepository)),
    _ts_param(3, Inject(DI.userProfilesRepository)),
    _ts_param(4, Inject(DI.notesRepository)),
    _ts_param(5, Inject(DI.driveFilesRepository)),
    _ts_param(6, Inject(DI.pollsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Config === "undefined" ? Object : Config,
        typeof MiMeta === "undefined" ? Object : MiMeta,
        typeof UsersRepository === "undefined" ? Object : UsersRepository,
        typeof UserProfilesRepository === "undefined" ? Object : UserProfilesRepository,
        typeof NotesRepository === "undefined" ? Object : NotesRepository,
        typeof DriveFilesRepository === "undefined" ? Object : DriveFilesRepository,
        typeof PollsRepository === "undefined" ? Object : PollsRepository,
        typeof CustomEmojiService === "undefined" ? Object : CustomEmojiService,
        typeof UserEntityService === "undefined" ? Object : UserEntityService,
        typeof DriveFileEntityService === "undefined" ? Object : DriveFileEntityService,
        typeof JsonLdService === "undefined" ? Object : JsonLdService,
        typeof UserKeypairService === "undefined" ? Object : UserKeypairService,
        typeof ApMfmService === "undefined" ? Object : ApMfmService,
        typeof MfmService === "undefined" ? Object : MfmService,
        typeof IdService === "undefined" ? Object : IdService,
        typeof UtilityService === "undefined" ? Object : UtilityService
    ])
], ApRendererService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9jb3JlL2FjdGl2aXR5cHViL0FwUmVuZGVyZXJTZXJ2aWNlLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBjcmVhdGVQdWJsaWNLZXksIHJhbmRvbVVVSUQgfSBmcm9tICdub2RlOmNyeXB0byc7XG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBJbiB9IGZyb20gJ3R5cGVvcm0nO1xuaW1wb3J0ICogYXMgbWZtIGZyb20gJ21mbS1qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgdHlwZSB7IENvbmZpZyB9IGZyb20gJ0AvY29uZmlnLmpzJztcbmltcG9ydCB0eXBlIHsgTWlQYXJ0aWFsTG9jYWxVc2VyLCBNaUxvY2FsVXNlciwgTWlQYXJ0aWFsUmVtb3RlVXNlciwgTWlSZW1vdGVVc2VyLCBNaVVzZXIgfSBmcm9tICdAL21vZGVscy9Vc2VyLmpzJztcbmltcG9ydCB0eXBlIHsgSU1lbnRpb25lZFJlbW90ZVVzZXJzLCBNaU5vdGUgfSBmcm9tICdAL21vZGVscy9Ob3RlLmpzJztcbmltcG9ydCB0eXBlIHsgTWlCbG9ja2luZyB9IGZyb20gJ0AvbW9kZWxzL0Jsb2NraW5nLmpzJztcbmltcG9ydCB0eXBlIHsgTWlSZWxheSB9IGZyb20gJ0AvbW9kZWxzL1JlbGF5LmpzJztcbmltcG9ydCB0eXBlIHsgTWlEcml2ZUZpbGUgfSBmcm9tICdAL21vZGVscy9Ecml2ZUZpbGUuanMnO1xuaW1wb3J0IHR5cGUgeyBNaU5vdGVSZWFjdGlvbiB9IGZyb20gJ0AvbW9kZWxzL05vdGVSZWFjdGlvbi5qcyc7XG5pbXBvcnQgdHlwZSB7IE1pRW1vamkgfSBmcm9tICdAL21vZGVscy9FbW9qaS5qcyc7XG5pbXBvcnQgdHlwZSB7IE1pUG9sbCB9IGZyb20gJ0AvbW9kZWxzL1BvbGwuanMnO1xuaW1wb3J0IHR5cGUgeyBNaVBvbGxWb3RlIH0gZnJvbSAnQC9tb2RlbHMvUG9sbFZvdGUuanMnO1xuaW1wb3J0IHsgVXNlcktleXBhaXJTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1VzZXJLZXlwYWlyU2VydmljZS5qcyc7XG5pbXBvcnQgeyBNZm1TZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL01mbVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgVXNlckVudGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvZW50aXRpZXMvVXNlckVudGl0eVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgRHJpdmVGaWxlRW50aXR5U2VydmljZSB9IGZyb20gJ0AvY29yZS9lbnRpdGllcy9Ecml2ZUZpbGVFbnRpdHlTZXJ2aWNlLmpzJztcbmltcG9ydCB0eXBlIHsgTWlVc2VyS2V5cGFpciB9IGZyb20gJ0AvbW9kZWxzL1VzZXJLZXlwYWlyLmpzJztcbmltcG9ydCB0eXBlIHsgVXNlcnNSZXBvc2l0b3J5LCBVc2VyUHJvZmlsZXNSZXBvc2l0b3J5LCBOb3Rlc1JlcG9zaXRvcnksIERyaXZlRmlsZXNSZXBvc2l0b3J5LCBQb2xsc1JlcG9zaXRvcnksIE1pTWV0YSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHsgYmluZFRoaXMgfSBmcm9tICdAL2RlY29yYXRvcnMuanMnO1xuaW1wb3J0IHsgQ3VzdG9tRW1vamlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0N1c3RvbUVtb2ppU2VydmljZS5qcyc7XG5pbXBvcnQgeyBJZFNlcnZpY2UgfSBmcm9tICdAL2NvcmUvSWRTZXJ2aWNlLmpzJztcbmltcG9ydCB7IFV0aWxpdHlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1V0aWxpdHlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IGVzY2FwZUh0bWwgfSBmcm9tICdAL21pc2MvZXNjYXBlLWh0bWwuanMnO1xuaW1wb3J0IHsgSnNvbkxkU2VydmljZSB9IGZyb20gJy4vSnNvbkxkU2VydmljZS5qcyc7XG5pbXBvcnQgeyBBcE1mbVNlcnZpY2UgfSBmcm9tICcuL0FwTWZtU2VydmljZS5qcyc7XG5pbXBvcnQgeyBDT05URVhUIH0gZnJvbSAnLi9taXNjL2NvbnRleHRzLmpzJztcbmltcG9ydCB0eXBlIHsgSUFjY2VwdCwgSUFjdGl2aXR5LCBJQWRkLCBJQW5ub3VuY2UsIElBcERvY3VtZW50LCBJQXBFbW9qaSwgSUFwSGFzaHRhZywgSUFwSW1hZ2UsIElBcE1lbnRpb24sIElCbG9jaywgSUNyZWF0ZSwgSURlbGV0ZSwgSUZsYWcsIElGb2xsb3csIElLZXksIElMaWtlLCBJTW92ZSwgSU9iamVjdCwgSVBvc3QsIElRdWVzdGlvbiwgSVJlamVjdCwgSVJlbW92ZSwgSVRvbWJzdG9uZSwgSVVuZG8sIElVcGRhdGUgfSBmcm9tICcuL3R5cGUuanMnO1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgY2xhc3MgQXBSZW5kZXJlclNlcnZpY2Uge1xuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLmNvbmZpZylcblx0XHRwcml2YXRlIGNvbmZpZzogQ29uZmlnLFxuXG5cdFx0QEluamVjdChESS5tZXRhKVxuXHRcdHByaXZhdGUgbWV0YTogTWlNZXRhLFxuXG5cdFx0QEluamVjdChESS51c2Vyc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSB1c2Vyc1JlcG9zaXRvcnk6IFVzZXJzUmVwb3NpdG9yeSxcblxuXHRcdEBJbmplY3QoREkudXNlclByb2ZpbGVzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIHVzZXJQcm9maWxlc1JlcG9zaXRvcnk6IFVzZXJQcm9maWxlc1JlcG9zaXRvcnksXG5cblx0XHRASW5qZWN0KERJLm5vdGVzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIG5vdGVzUmVwb3NpdG9yeTogTm90ZXNSZXBvc2l0b3J5LFxuXG5cdFx0QEluamVjdChESS5kcml2ZUZpbGVzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIGRyaXZlRmlsZXNSZXBvc2l0b3J5OiBEcml2ZUZpbGVzUmVwb3NpdG9yeSxcblxuXHRcdEBJbmplY3QoREkucG9sbHNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgcG9sbHNSZXBvc2l0b3J5OiBQb2xsc1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIGN1c3RvbUVtb2ppU2VydmljZTogQ3VzdG9tRW1vamlTZXJ2aWNlLFxuXHRcdHByaXZhdGUgdXNlckVudGl0eVNlcnZpY2U6IFVzZXJFbnRpdHlTZXJ2aWNlLFxuXHRcdHByaXZhdGUgZHJpdmVGaWxlRW50aXR5U2VydmljZTogRHJpdmVGaWxlRW50aXR5U2VydmljZSxcblx0XHRwcml2YXRlIGpzb25MZFNlcnZpY2U6IEpzb25MZFNlcnZpY2UsXG5cdFx0cHJpdmF0ZSB1c2VyS2V5cGFpclNlcnZpY2U6IFVzZXJLZXlwYWlyU2VydmljZSxcblx0XHRwcml2YXRlIGFwTWZtU2VydmljZTogQXBNZm1TZXJ2aWNlLFxuXHRcdHByaXZhdGUgbWZtU2VydmljZTogTWZtU2VydmljZSxcblx0XHRwcml2YXRlIGlkU2VydmljZTogSWRTZXJ2aWNlLFxuXHRcdHByaXZhdGUgdXRpbGl0eVNlcnZpY2U6IFV0aWxpdHlTZXJ2aWNlLFxuXHQpIHtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgcmVuZGVyQWNjZXB0KG9iamVjdDogc3RyaW5nIHwgSU9iamVjdCwgdXNlcjogeyBpZDogTWlVc2VyWydpZCddOyBob3N0OiBudWxsIH0pOiBJQWNjZXB0IHtcblx0XHRyZXR1cm4ge1xuXHRcdFx0dHlwZTogJ0FjY2VwdCcsXG5cdFx0XHRhY3RvcjogdGhpcy51c2VyRW50aXR5U2VydmljZS5nZW5Mb2NhbFVzZXJVcmkodXNlci5pZCksXG5cdFx0XHRvYmplY3QsXG5cdFx0fTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgcmVuZGVyQWRkKHVzZXI6IE1pTG9jYWxVc2VyLCB0YXJnZXQ6IHN0cmluZyB8IElPYmplY3QgfCB1bmRlZmluZWQsIG9iamVjdDogc3RyaW5nIHwgSU9iamVjdCk6IElBZGQge1xuXHRcdHJldHVybiB7XG5cdFx0XHR0eXBlOiAnQWRkJyxcblx0XHRcdGFjdG9yOiB0aGlzLnVzZXJFbnRpdHlTZXJ2aWNlLmdlbkxvY2FsVXNlclVyaSh1c2VyLmlkKSxcblx0XHRcdHRhcmdldCxcblx0XHRcdG9iamVjdCxcblx0XHR9O1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyByZW5kZXJBbm5vdW5jZShvYmplY3Q6IHN0cmluZyB8IElPYmplY3QsIG5vdGU6IE1pTm90ZSk6IElBbm5vdW5jZSB7XG5cdFx0Y29uc3QgYXR0cmlidXRlZFRvID0gdGhpcy51c2VyRW50aXR5U2VydmljZS5nZW5Mb2NhbFVzZXJVcmkobm90ZS51c2VySWQpO1xuXG5cdFx0bGV0IHRvOiBzdHJpbmdbXSA9IFtdO1xuXHRcdGxldCBjYzogc3RyaW5nW10gPSBbXTtcblxuXHRcdGlmIChub3RlLnZpc2liaWxpdHkgPT09ICdwdWJsaWMnKSB7XG5cdFx0XHR0byA9IFsnaHR0cHM6Ly93d3cudzMub3JnL25zL2FjdGl2aXR5c3RyZWFtcyNQdWJsaWMnXTtcblx0XHRcdGNjID0gW2Ake2F0dHJpYnV0ZWRUb30vZm9sbG93ZXJzYF07XG5cdFx0fSBlbHNlIGlmIChub3RlLnZpc2liaWxpdHkgPT09ICdob21lJykge1xuXHRcdFx0dG8gPSBbYCR7YXR0cmlidXRlZFRvfS9mb2xsb3dlcnNgXTtcblx0XHRcdGNjID0gWydodHRwczovL3d3dy53My5vcmcvbnMvYWN0aXZpdHlzdHJlYW1zI1B1YmxpYyddO1xuXHRcdH0gZWxzZSBpZiAobm90ZS52aXNpYmlsaXR5ID09PSAnZm9sbG93ZXJzJykge1xuXHRcdFx0dG8gPSBbYCR7YXR0cmlidXRlZFRvfS9mb2xsb3dlcnNgXTtcblx0XHRcdGNjID0gW107XG5cdFx0fSBlbHNlIHtcblx0XHRcdHRocm93IG5ldyBFcnJvcigncmVuZGVyQW5ub3VuY2U6IGNhbm5vdCByZW5kZXIgbm9uLXB1YmxpYyBub3RlJyk7XG5cdFx0fVxuXG5cdFx0cmV0dXJuIHtcblx0XHRcdGlkOiBgJHt0aGlzLmNvbmZpZy51cmx9L25vdGVzLyR7bm90ZS5pZH0vYWN0aXZpdHlgLFxuXHRcdFx0YWN0b3I6IHRoaXMudXNlckVudGl0eVNlcnZpY2UuZ2VuTG9jYWxVc2VyVXJpKG5vdGUudXNlcklkKSxcblx0XHRcdHR5cGU6ICdBbm5vdW5jZScsXG5cdFx0XHRwdWJsaXNoZWQ6IHRoaXMuaWRTZXJ2aWNlLnBhcnNlKG5vdGUuaWQpLmRhdGUudG9JU09TdHJpbmcoKSxcblx0XHRcdHRvLFxuXHRcdFx0Y2MsXG5cdFx0XHRvYmplY3QsXG5cdFx0fTtcblx0fVxuXG5cdC8qKlxuXHQgKiBSZW5kZXJzIGEgYmxvY2sgaW50byBpdHMgQWN0aXZpdHlQdWIgcmVwcmVzZW50YXRpb24uXG5cdCAqXG5cdCAqIEBwYXJhbSBibG9jayBUaGUgYmxvY2sgdG8gYmUgcmVuZGVyZWQuIFRoZSBibG9ja2VlIHJlbGF0aW9uIG11c3QgYmUgbG9hZGVkLlxuXHQgKi9cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyByZW5kZXJCbG9jayhibG9jazogTWlCbG9ja2luZyk6IElCbG9jayB7XG5cdFx0aWYgKGJsb2NrLmJsb2NrZWU/LnVyaSA9PSBudWxsKSB7XG5cdFx0XHR0aHJvdyBuZXcgRXJyb3IoJ3JlbmRlckJsb2NrOiBtaXNzaW5nIGJsb2NrZWUgdXJpJyk7XG5cdFx0fVxuXG5cdFx0cmV0dXJuIHtcblx0XHRcdHR5cGU6ICdCbG9jaycsXG5cdFx0XHRpZDogYCR7dGhpcy5jb25maWcudXJsfS9ibG9ja3MvJHtibG9jay5pZH1gLFxuXHRcdFx0YWN0b3I6IHRoaXMudXNlckVudGl0eVNlcnZpY2UuZ2VuTG9jYWxVc2VyVXJpKGJsb2NrLmJsb2NrZXJJZCksXG5cdFx0XHRvYmplY3Q6IGJsb2NrLmJsb2NrZWUudXJpLFxuXHRcdH07XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIHJlbmRlckNyZWF0ZShvYmplY3Q6IElPYmplY3QsIG5vdGU6IE1pTm90ZSk6IElDcmVhdGUge1xuXHRcdGNvbnN0IGFjdGl2aXR5OiBJQ3JlYXRlID0ge1xuXHRcdFx0aWQ6IGAke3RoaXMuY29uZmlnLnVybH0vbm90ZXMvJHtub3RlLmlkfS9hY3Rpdml0eWAsXG5cdFx0XHRhY3RvcjogdGhpcy51c2VyRW50aXR5U2VydmljZS5nZW5Mb2NhbFVzZXJVcmkobm90ZS51c2VySWQpLFxuXHRcdFx0dHlwZTogJ0NyZWF0ZScsXG5cdFx0XHRwdWJsaXNoZWQ6IHRoaXMuaWRTZXJ2aWNlLnBhcnNlKG5vdGUuaWQpLmRhdGUudG9JU09TdHJpbmcoKSxcblx0XHRcdG9iamVjdCxcblx0XHR9O1xuXG5cdFx0aWYgKG9iamVjdC50bykgYWN0aXZpdHkudG8gPSBvYmplY3QudG87XG5cdFx0aWYgKG9iamVjdC5jYykgYWN0aXZpdHkuY2MgPSBvYmplY3QuY2M7XG5cblx0XHRyZXR1cm4gYWN0aXZpdHk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIHJlbmRlckRlbGV0ZShvYmplY3Q6IElPYmplY3QgfCBzdHJpbmcsIHVzZXI6IHsgaWQ6IE1pVXNlclsnaWQnXTsgaG9zdDogbnVsbCB9KTogSURlbGV0ZSB7XG5cdFx0cmV0dXJuIHtcblx0XHRcdHR5cGU6ICdEZWxldGUnLFxuXHRcdFx0YWN0b3I6IHRoaXMudXNlckVudGl0eVNlcnZpY2UuZ2VuTG9jYWxVc2VyVXJpKHVzZXIuaWQpLFxuXHRcdFx0b2JqZWN0LFxuXHRcdFx0cHVibGlzaGVkOiBuZXcgRGF0ZSgpLnRvSVNPU3RyaW5nKCksXG5cdFx0fTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgcmVuZGVyRG9jdW1lbnQoZmlsZTogTWlEcml2ZUZpbGUpOiBJQXBEb2N1bWVudCB7XG5cdFx0cmV0dXJuIHtcblx0XHRcdHR5cGU6ICdEb2N1bWVudCcsXG5cdFx0XHRtZWRpYVR5cGU6IGZpbGUud2VicHVibGljVHlwZSA/PyBmaWxlLnR5cGUsXG5cdFx0XHR1cmw6IHRoaXMuZHJpdmVGaWxlRW50aXR5U2VydmljZS5nZXRQdWJsaWNVcmwoZmlsZSksXG5cdFx0XHRuYW1lOiBmaWxlLmNvbW1lbnQsXG5cdFx0XHRzZW5zaXRpdmU6IGZpbGUuaXNTZW5zaXRpdmUsXG5cdFx0fTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgcmVuZGVyRW1vamkoZW1vamk6IE1pRW1vamkpOiBJQXBFbW9qaSB7XG5cdFx0cmV0dXJuIHtcblx0XHRcdGlkOiBgJHt0aGlzLmNvbmZpZy51cmx9L2Vtb2ppcy8ke2Vtb2ppLm5hbWV9YCxcblx0XHRcdHR5cGU6ICdFbW9qaScsXG5cdFx0XHRuYW1lOiBgOiR7ZW1vamkubmFtZX06YCxcblx0XHRcdHVwZGF0ZWQ6IGVtb2ppLnVwZGF0ZWRBdCAhPSBudWxsID8gZW1vamkudXBkYXRlZEF0LnRvSVNPU3RyaW5nKCkgOiBuZXcgRGF0ZSgpLnRvSVNPU3RyaW5nKCksXG5cdFx0XHRpY29uOiB7XG5cdFx0XHRcdHR5cGU6ICdJbWFnZScsXG5cdFx0XHRcdG1lZGlhVHlwZTogZW1vamkudHlwZSA/PyAnaW1hZ2UvcG5nJyxcblx0XHRcdFx0Ly8gfHwgZW1vamkub3JpZ2luYWxVcmwg44GX44Gm44KL44Gu44Gv5b6M5pa55LqS5o+b5oCn44Gu44Gf44KB77yIcHVibGljVXJs44Gvc3RyaW5n44Gq44Gu44GnPz/jga/jgaDjgoHvvIlcblx0XHRcdFx0dXJsOiBlbW9qaS5wdWJsaWNVcmwgfHwgZW1vamkub3JpZ2luYWxVcmwsXG5cdFx0XHR9LFxuXHRcdFx0X21pc3NrZXlfbGljZW5zZToge1xuXHRcdFx0XHRmcmVlVGV4dDogZW1vamkubGljZW5zZSxcblx0XHRcdH0sXG5cdFx0fTtcblx0fVxuXG5cdC8vIHRvIGFub255bWlzZSByZXBvcnRlcnMsIHRoZSByZXBvcnRpbmcgYWN0b3IgbXVzdCBiZSBhIHN5c3RlbSB1c2VyXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgcmVuZGVyRmxhZyh1c2VyOiBNaUxvY2FsVXNlciwgb2JqZWN0OiBJT2JqZWN0IHwgc3RyaW5nLCBjb250ZW50OiBzdHJpbmcpOiBJRmxhZyB7XG5cdFx0cmV0dXJuIHtcblx0XHRcdHR5cGU6ICdGbGFnJyxcblx0XHRcdGFjdG9yOiB0aGlzLnVzZXJFbnRpdHlTZXJ2aWNlLmdlbkxvY2FsVXNlclVyaSh1c2VyLmlkKSxcblx0XHRcdGNvbnRlbnQsXG5cdFx0XHRvYmplY3QsXG5cdFx0fTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgcmVuZGVyRm9sbG93UmVsYXkocmVsYXk6IE1pUmVsYXksIHJlbGF5QWN0b3I6IE1pTG9jYWxVc2VyKTogSUZvbGxvdyB7XG5cdFx0cmV0dXJuIHtcblx0XHRcdGlkOiBgJHt0aGlzLmNvbmZpZy51cmx9L2FjdGl2aXRpZXMvZm9sbG93LXJlbGF5LyR7cmVsYXkuaWR9YCxcblx0XHRcdHR5cGU6ICdGb2xsb3cnLFxuXHRcdFx0YWN0b3I6IHRoaXMudXNlckVudGl0eVNlcnZpY2UuZ2VuTG9jYWxVc2VyVXJpKHJlbGF5QWN0b3IuaWQpLFxuXHRcdFx0b2JqZWN0OiAnaHR0cHM6Ly93d3cudzMub3JnL25zL2FjdGl2aXR5c3RyZWFtcyNQdWJsaWMnLFxuXHRcdH07XG5cdH1cblxuXHQvKipcblx0ICogQ29udmVydCAobG9jYWx8cmVtb3RlKShGb2xsb3dlcnxGb2xsb3dlZSlJRCB0byBVUkxcblx0ICogQHBhcmFtIGlkIEZvbGxvd2VyfEZvbGxvd2VlIElEXG5cdCAqL1xuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIHJlbmRlckZvbGxvd1VzZXIoaWQ6IE1pVXNlclsnaWQnXSk6IFByb21pc2U8c3RyaW5nPiB7XG5cdFx0Y29uc3QgdXNlciA9IGF3YWl0IHRoaXMudXNlcnNSZXBvc2l0b3J5LmZpbmRPbmVCeU9yRmFpbCh7IGlkOiBpZCB9KSBhcyBNaVBhcnRpYWxMb2NhbFVzZXIgfCBNaVBhcnRpYWxSZW1vdGVVc2VyO1xuXHRcdHJldHVybiB0aGlzLnVzZXJFbnRpdHlTZXJ2aWNlLmdldFVzZXJVcmkodXNlcik7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIHJlbmRlckZvbGxvdyhcblx0XHRmb2xsb3dlcjogTWlQYXJ0aWFsTG9jYWxVc2VyIHwgTWlQYXJ0aWFsUmVtb3RlVXNlcixcblx0XHRmb2xsb3dlZTogTWlQYXJ0aWFsTG9jYWxVc2VyIHwgTWlQYXJ0aWFsUmVtb3RlVXNlcixcblx0XHRyZXF1ZXN0SWQ/OiBzdHJpbmcsXG5cdCk6IElGb2xsb3cge1xuXHRcdHJldHVybiB7XG5cdFx0XHRpZDogcmVxdWVzdElkID8/IGAke3RoaXMuY29uZmlnLnVybH0vZm9sbG93cy8ke2ZvbGxvd2VyLmlkfS8ke2ZvbGxvd2VlLmlkfWAsXG5cdFx0XHR0eXBlOiAnRm9sbG93Jyxcblx0XHRcdGFjdG9yOiB0aGlzLnVzZXJFbnRpdHlTZXJ2aWNlLmdldFVzZXJVcmkoZm9sbG93ZXIpLFxuXHRcdFx0b2JqZWN0OiB0aGlzLnVzZXJFbnRpdHlTZXJ2aWNlLmdldFVzZXJVcmkoZm9sbG93ZWUpLFxuXHRcdH07XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIHJlbmRlckhhc2h0YWcodGFnOiBzdHJpbmcpOiBJQXBIYXNodGFnIHtcblx0XHRyZXR1cm4ge1xuXHRcdFx0dHlwZTogJ0hhc2h0YWcnLFxuXHRcdFx0aHJlZjogYCR7dGhpcy5jb25maWcudXJsfS90YWdzLyR7ZW5jb2RlVVJJQ29tcG9uZW50KHRhZyl9YCxcblx0XHRcdG5hbWU6IGAjJHt0YWd9YCxcblx0XHR9O1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyByZW5kZXJJbWFnZShmaWxlOiBNaURyaXZlRmlsZSk6IElBcEltYWdlIHtcblx0XHRyZXR1cm4ge1xuXHRcdFx0dHlwZTogJ0ltYWdlJyxcblx0XHRcdHVybDogdGhpcy5kcml2ZUZpbGVFbnRpdHlTZXJ2aWNlLmdldFB1YmxpY1VybChmaWxlKSxcblx0XHRcdHNlbnNpdGl2ZTogZmlsZS5pc1NlbnNpdGl2ZSxcblx0XHRcdG5hbWU6IGZpbGUuY29tbWVudCxcblx0XHR9O1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyByZW5kZXJJZGVudGljb24odXNlcjogTWlMb2NhbFVzZXIpOiBJQXBJbWFnZSB7XG5cdFx0cmV0dXJuIHtcblx0XHRcdHR5cGU6ICdJbWFnZScsXG5cdFx0XHR1cmw6IHRoaXMudXNlckVudGl0eVNlcnZpY2UuZ2V0SWRlbnRpY29uVXJsKHVzZXIpLFxuXHRcdFx0c2Vuc2l0aXZlOiBmYWxzZSxcblx0XHRcdG5hbWU6IG51bGwsXG5cdFx0fTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgcmVuZGVyU3lzdGVtQXZhdGFyKHVzZXI6IE1pTG9jYWxVc2VyKTogSUFwSW1hZ2Uge1xuXHRcdGlmICh0aGlzLm1ldGEuaWNvblVybCA9PSBudWxsKSByZXR1cm4gdGhpcy5yZW5kZXJJZGVudGljb24odXNlcik7XG5cdFx0cmV0dXJuIHtcblx0XHRcdHR5cGU6ICdJbWFnZScsXG5cdFx0XHR1cmw6IHRoaXMubWV0YS5pY29uVXJsLFxuXHRcdFx0c2Vuc2l0aXZlOiBmYWxzZSxcblx0XHRcdG5hbWU6IG51bGwsXG5cdFx0fTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgcmVuZGVyU3lzdGVtQmFubmVyKCk6IElBcEltYWdlIHwgbnVsbCB7XG5cdFx0aWYgKHRoaXMubWV0YS5iYW5uZXJVcmwgPT0gbnVsbCkgcmV0dXJuIG51bGw7XG5cdFx0cmV0dXJuIHtcblx0XHRcdHR5cGU6ICdJbWFnZScsXG5cdFx0XHR1cmw6IHRoaXMubWV0YS5iYW5uZXJVcmwsXG5cdFx0XHRzZW5zaXRpdmU6IGZhbHNlLFxuXHRcdFx0bmFtZTogbnVsbCxcblx0XHR9O1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyByZW5kZXJLZXkodXNlcjogTWlMb2NhbFVzZXIsIGtleTogTWlVc2VyS2V5cGFpciwgcG9zdGZpeD86IHN0cmluZyk6IElLZXkge1xuXHRcdHJldHVybiB7XG5cdFx0XHRpZDogYCR7dGhpcy5jb25maWcudXJsfS91c2Vycy8ke3VzZXIuaWR9JHtwb3N0Zml4ID8/ICcvcHVibGlja2V5J31gLFxuXHRcdFx0dHlwZTogJ0tleScsXG5cdFx0XHRvd25lcjogdGhpcy51c2VyRW50aXR5U2VydmljZS5nZW5Mb2NhbFVzZXJVcmkodXNlci5pZCksXG5cdFx0XHRwdWJsaWNLZXlQZW06IGNyZWF0ZVB1YmxpY0tleShrZXkucHVibGljS2V5KS5leHBvcnQoe1xuXHRcdFx0XHR0eXBlOiAnc3BraScsXG5cdFx0XHRcdGZvcm1hdDogJ3BlbScsXG5cdFx0XHR9KSxcblx0XHR9O1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyByZW5kZXJMaWtlKG5vdGVSZWFjdGlvbjogTWlOb3RlUmVhY3Rpb24sIG5vdGU6IHsgdXJpOiBzdHJpbmcgfCBudWxsIH0pOiBQcm9taXNlPElMaWtlPiB7XG5cdFx0Y29uc3QgcmVhY3Rpb24gPSBub3RlUmVhY3Rpb24ucmVhY3Rpb247XG5cblx0XHRjb25zdCBvYmplY3Q6IElMaWtlID0ge1xuXHRcdFx0dHlwZTogJ0xpa2UnLFxuXHRcdFx0aWQ6IGAke3RoaXMuY29uZmlnLnVybH0vbGlrZXMvJHtub3RlUmVhY3Rpb24uaWR9YCxcblx0XHRcdGFjdG9yOiBgJHt0aGlzLmNvbmZpZy51cmx9L3VzZXJzLyR7bm90ZVJlYWN0aW9uLnVzZXJJZH1gLFxuXHRcdFx0b2JqZWN0OiBub3RlLnVyaSA/IG5vdGUudXJpIDogYCR7dGhpcy5jb25maWcudXJsfS9ub3Rlcy8ke25vdGVSZWFjdGlvbi5ub3RlSWR9YCxcblx0XHRcdGNvbnRlbnQ6IHJlYWN0aW9uLFxuXHRcdFx0X21pc3NrZXlfcmVhY3Rpb246IHJlYWN0aW9uLFxuXHRcdH07XG5cblx0XHRpZiAocmVhY3Rpb24uc3RhcnRzV2l0aCgnOicpKSB7XG5cdFx0XHRjb25zdCBuYW1lID0gcmVhY3Rpb24ucmVwbGFjZUFsbCgnOicsICcnKTtcblx0XHRcdGNvbnN0IGVtb2ppID0gKGF3YWl0IHRoaXMuY3VzdG9tRW1vamlTZXJ2aWNlLmxvY2FsRW1vamlzQ2FjaGUuZmV0Y2goKSkuZ2V0KG5hbWUpO1xuXG5cdFx0XHRpZiAoZW1vamkgJiYgIWVtb2ppLmxvY2FsT25seSkgb2JqZWN0LnRhZyA9IFt0aGlzLnJlbmRlckVtb2ppKGVtb2ppKV07XG5cdFx0fVxuXG5cdFx0cmV0dXJuIG9iamVjdDtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgcmVuZGVyTWVudGlvbihtZW50aW9uOiBNaVBhcnRpYWxMb2NhbFVzZXIgfCBNaVBhcnRpYWxSZW1vdGVVc2VyKTogSUFwTWVudGlvbiB7XG5cdFx0cmV0dXJuIHtcblx0XHRcdHR5cGU6ICdNZW50aW9uJyxcblx0XHRcdGhyZWY6IHRoaXMudXNlckVudGl0eVNlcnZpY2UuZ2V0VXNlclVyaShtZW50aW9uKSxcblx0XHRcdG5hbWU6IHRoaXMudXNlckVudGl0eVNlcnZpY2UuaXNSZW1vdGVVc2VyKG1lbnRpb24pID8gYEAke21lbnRpb24udXNlcm5hbWV9QCR7bWVudGlvbi5ob3N0fWAgOiBgQCR7KG1lbnRpb24gYXMgTWlMb2NhbFVzZXIpLnVzZXJuYW1lfWAsXG5cdFx0fTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgcmVuZGVyTW92ZShcblx0XHRzcmM6IE1pUGFydGlhbExvY2FsVXNlciB8IE1pUGFydGlhbFJlbW90ZVVzZXIsXG5cdFx0ZHN0OiBNaVBhcnRpYWxMb2NhbFVzZXIgfCBNaVBhcnRpYWxSZW1vdGVVc2VyLFxuXHQpOiBJTW92ZSB7XG5cdFx0Y29uc3QgYWN0b3IgPSB0aGlzLnVzZXJFbnRpdHlTZXJ2aWNlLmdldFVzZXJVcmkoc3JjKTtcblx0XHRjb25zdCB0YXJnZXQgPSB0aGlzLnVzZXJFbnRpdHlTZXJ2aWNlLmdldFVzZXJVcmkoZHN0KTtcblx0XHRyZXR1cm4ge1xuXHRcdFx0aWQ6IGAke3RoaXMuY29uZmlnLnVybH0vbW92ZXMvJHtzcmMuaWR9LyR7ZHN0LmlkfWAsXG5cdFx0XHRhY3Rvcixcblx0XHRcdHR5cGU6ICdNb3ZlJyxcblx0XHRcdG9iamVjdDogYWN0b3IsXG5cdFx0XHR0YXJnZXQsXG5cdFx0fTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgcmVuZGVyTm90ZShub3RlOiBNaU5vdGUsIGRpdmUgPSB0cnVlKTogUHJvbWlzZTxJUG9zdD4ge1xuXHRcdGNvbnN0IGdldFByb21pc2VkRmlsZXMgPSBhc3luYyAoaWRzOiBzdHJpbmdbXSk6IFByb21pc2U8TWlEcml2ZUZpbGVbXT4gPT4ge1xuXHRcdFx0aWYgKGlkcy5sZW5ndGggPT09IDApIHJldHVybiBbXTtcblx0XHRcdGNvbnN0IGl0ZW1zID0gYXdhaXQgdGhpcy5kcml2ZUZpbGVzUmVwb3NpdG9yeS5maW5kQnkoeyBpZDogSW4oaWRzKSB9KTtcblx0XHRcdHJldHVybiBpZHMubWFwKGlkID0+IGl0ZW1zLmZpbmQoaXRlbSA9PiBpdGVtLmlkID09PSBpZCkpLmZpbHRlcih4ID0+IHggIT0gbnVsbCk7XG5cdFx0fTtcblxuXHRcdGxldCBpblJlcGx5VG87XG5cdFx0bGV0IGluUmVwbHlUb05vdGU6IE1pTm90ZSB8IG51bGw7XG5cblx0XHRpZiAobm90ZS5yZXBseUlkKSB7XG5cdFx0XHRpblJlcGx5VG9Ob3RlID0gYXdhaXQgdGhpcy5ub3Rlc1JlcG9zaXRvcnkuZmluZE9uZUJ5KHsgaWQ6IG5vdGUucmVwbHlJZCB9KTtcblxuXHRcdFx0aWYgKGluUmVwbHlUb05vdGUgIT0gbnVsbCkge1xuXHRcdFx0XHRjb25zdCBpblJlcGx5VG9Vc2VyRXhpc3QgPSBhd2FpdCB0aGlzLnVzZXJzUmVwb3NpdG9yeS5leGlzdHMoeyB3aGVyZTogeyBpZDogaW5SZXBseVRvTm90ZS51c2VySWQgfSB9KTtcblxuXHRcdFx0XHRpZiAoaW5SZXBseVRvVXNlckV4aXN0KSB7XG5cdFx0XHRcdFx0aWYgKGluUmVwbHlUb05vdGUudXJpKSB7XG5cdFx0XHRcdFx0XHRpblJlcGx5VG8gPSBpblJlcGx5VG9Ob3RlLnVyaTtcblx0XHRcdFx0XHR9IGVsc2Uge1xuXHRcdFx0XHRcdFx0aWYgKGRpdmUpIHtcblx0XHRcdFx0XHRcdFx0aW5SZXBseVRvID0gYXdhaXQgdGhpcy5yZW5kZXJOb3RlKGluUmVwbHlUb05vdGUsIGZhbHNlKTtcblx0XHRcdFx0XHRcdH0gZWxzZSB7XG5cdFx0XHRcdFx0XHRcdGluUmVwbHlUbyA9IGAke3RoaXMuY29uZmlnLnVybH0vbm90ZXMvJHtpblJlcGx5VG9Ob3RlLmlkfWA7XG5cdFx0XHRcdFx0XHR9XG5cdFx0XHRcdFx0fVxuXHRcdFx0XHR9XG5cdFx0XHR9XG5cdFx0fSBlbHNlIHtcblx0XHRcdGluUmVwbHlUbyA9IG51bGw7XG5cdFx0fVxuXG5cdFx0bGV0IHF1b3RlOiBzdHJpbmcgfCB1bmRlZmluZWQ7XG5cblx0XHRpZiAobm90ZS5yZW5vdGVJZCkge1xuXHRcdFx0Y29uc3QgcmVub3RlID0gYXdhaXQgdGhpcy5ub3Rlc1JlcG9zaXRvcnkuZmluZE9uZUJ5KHsgaWQ6IG5vdGUucmVub3RlSWQgfSk7XG5cblx0XHRcdGlmIChyZW5vdGUpIHtcblx0XHRcdFx0cXVvdGUgPSByZW5vdGUudXJpID8gcmVub3RlLnVyaSA6IGAke3RoaXMuY29uZmlnLnVybH0vbm90ZXMvJHtyZW5vdGUuaWR9YDtcblx0XHRcdH1cblx0XHR9XG5cblx0XHRjb25zdCBhdHRyaWJ1dGVkVG8gPSB0aGlzLnVzZXJFbnRpdHlTZXJ2aWNlLmdlbkxvY2FsVXNlclVyaShub3RlLnVzZXJJZCk7XG5cblx0XHRjb25zdCBtZW50aW9ucyA9IChKU09OLnBhcnNlKG5vdGUubWVudGlvbmVkUmVtb3RlVXNlcnMpIGFzIElNZW50aW9uZWRSZW1vdGVVc2VycykubWFwKHggPT4geC51cmkpO1xuXG5cdFx0bGV0IHRvOiBzdHJpbmdbXSA9IFtdO1xuXHRcdGxldCBjYzogc3RyaW5nW10gPSBbXTtcblxuXHRcdGlmIChub3RlLnZpc2liaWxpdHkgPT09ICdwdWJsaWMnKSB7XG5cdFx0XHR0byA9IFsnaHR0cHM6Ly93d3cudzMub3JnL25zL2FjdGl2aXR5c3RyZWFtcyNQdWJsaWMnXTtcblx0XHRcdGNjID0gW2Ake2F0dHJpYnV0ZWRUb30vZm9sbG93ZXJzYF0uY29uY2F0KG1lbnRpb25zKTtcblx0XHR9IGVsc2UgaWYgKG5vdGUudmlzaWJpbGl0eSA9PT0gJ2hvbWUnKSB7XG5cdFx0XHR0byA9IFtgJHthdHRyaWJ1dGVkVG99L2ZvbGxvd2Vyc2BdO1xuXHRcdFx0Y2MgPSBbJ2h0dHBzOi8vd3d3LnczLm9yZy9ucy9hY3Rpdml0eXN0cmVhbXMjUHVibGljJ10uY29uY2F0KG1lbnRpb25zKTtcblx0XHR9IGVsc2UgaWYgKG5vdGUudmlzaWJpbGl0eSA9PT0gJ2ZvbGxvd2VycycpIHtcblx0XHRcdHRvID0gW2Ake2F0dHJpYnV0ZWRUb30vZm9sbG93ZXJzYF07XG5cdFx0XHRjYyA9IG1lbnRpb25zO1xuXHRcdH0gZWxzZSB7XG5cdFx0XHR0byA9IG1lbnRpb25zO1xuXHRcdH1cblxuXHRcdGNvbnN0IG1lbnRpb25lZFVzZXJzID0gbm90ZS5tZW50aW9ucy5sZW5ndGggPiAwID8gYXdhaXQgdGhpcy51c2Vyc1JlcG9zaXRvcnkuZmluZEJ5KHtcblx0XHRcdGlkOiBJbihub3RlLm1lbnRpb25zKSxcblx0XHR9KSA6IFtdO1xuXG5cdFx0Y29uc3QgaGFzaHRhZ1RhZ3MgPSBub3RlLnRhZ3MubWFwKHRhZyA9PiB0aGlzLnJlbmRlckhhc2h0YWcodGFnKSk7XG5cdFx0Y29uc3QgbWVudGlvblRhZ3MgPSBtZW50aW9uZWRVc2Vycy5tYXAodSA9PiB0aGlzLnJlbmRlck1lbnRpb24odSBhcyBNaUxvY2FsVXNlciB8IE1pUmVtb3RlVXNlcikpO1xuXG5cdFx0Y29uc3QgZmlsZXMgPSBhd2FpdCBnZXRQcm9taXNlZEZpbGVzKG5vdGUuZmlsZUlkcyk7XG5cblx0XHRjb25zdCB0ZXh0ID0gbm90ZS50ZXh0ID8/ICcnO1xuXHRcdGxldCBwb2xsOiBNaVBvbGwgfCBudWxsID0gbnVsbDtcblxuXHRcdGlmIChub3RlLmhhc1BvbGwpIHtcblx0XHRcdHBvbGwgPSBhd2FpdCB0aGlzLnBvbGxzUmVwb3NpdG9yeS5maW5kT25lQnkoeyBub3RlSWQ6IG5vdGUuaWQgfSk7XG5cdFx0fVxuXG5cdFx0bGV0IGV4dHJhSHRtbDogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG5cblx0XHRpZiAocXVvdGUgIT0gbnVsbCkge1xuXHRcdFx0Ly8gQXBwZW5kIHF1b3RlIGxpbmsgYXMgYDxicj48YnI+PHNwYW4gY2xhc3M9XCJxdW90ZS1pbmxpbmVcIj5SRTogPGEgaHJlZj1cIi4uLlwiPi4uLjwvYT48L3NwYW4+YFxuXHRcdFx0Ly8gdGhlIGNsYXNzIG5hbWUgYHF1b3RlLWlubGluZWAgaXMgdXNlZCBpbiBub24tbWlzc2tleSBjbGllbnRzIGZvciBzdHlsaW5nIHF1b3RlIG5vdGVzLlxuXHRcdFx0Ly8gRm9yIGNvbXBhdGliaWxpdHksIHRoZSBzcGFuIHBhcnQgc2hvdWxkIGJlIGtlcHQgYXMgcG9zc2libGUuXG5cdFx0XHRleHRyYUh0bWwgPSBgPGJyPjxicj48c3BhbiBjbGFzcz1cInF1b3RlLWlubGluZVwiPlJFOiA8YSBocmVmPVwiJHtlc2NhcGVIdG1sKHF1b3RlKX1cIj4ke2VzY2FwZUh0bWwocXVvdGUpfTwvYT48L3NwYW4+YDtcblx0XHR9XG5cblx0XHRjb25zdCBzdW1tYXJ5ID0gbm90ZS5jdyA9PT0gJycgPyBTdHJpbmcuZnJvbUNoYXJDb2RlKDB4MjAwQikgOiBub3RlLmN3O1xuXG5cdFx0Y29uc3QgeyBjb250ZW50LCBub01pc3NrZXlDb250ZW50IH0gPSB0aGlzLmFwTWZtU2VydmljZS5nZXROb3RlSHRtbChub3RlLCBleHRyYUh0bWwpO1xuXG5cdFx0Y29uc3QgZW1vamlzID0gYXdhaXQgdGhpcy5nZXRFbW9qaXMobm90ZS5lbW9qaXMpO1xuXHRcdGNvbnN0IGFwZW1vamlzID0gZW1vamlzLmZpbHRlcihlbW9qaSA9PiAhZW1vamkubG9jYWxPbmx5KS5tYXAoZW1vamkgPT4gdGhpcy5yZW5kZXJFbW9qaShlbW9qaSkpO1xuXG5cdFx0Y29uc3QgdGFnID0gW1xuXHRcdFx0Li4uaGFzaHRhZ1RhZ3MsXG5cdFx0XHQuLi5tZW50aW9uVGFncyxcblx0XHRcdC4uLmFwZW1vamlzLFxuXHRcdF07XG5cblx0XHRjb25zdCBhc1BvbGwgPSBwb2xsID8ge1xuXHRcdFx0dHlwZTogJ1F1ZXN0aW9uJyxcblx0XHRcdFtwb2xsLmV4cGlyZXNBdCAmJiBwb2xsLmV4cGlyZXNBdCA8IG5ldyBEYXRlKCkgPyAnY2xvc2VkJyA6ICdlbmRUaW1lJ106IHBvbGwuZXhwaXJlc0F0LFxuXHRcdFx0W3BvbGwubXVsdGlwbGUgPyAnYW55T2YnIDogJ29uZU9mJ106IHBvbGwuY2hvaWNlcy5tYXAoKHRleHQsIGkpID0+ICh7XG5cdFx0XHRcdHR5cGU6ICdOb3RlJyxcblx0XHRcdFx0bmFtZTogdGV4dCxcblx0XHRcdFx0cmVwbGllczoge1xuXHRcdFx0XHRcdHR5cGU6ICdDb2xsZWN0aW9uJyxcblx0XHRcdFx0XHR0b3RhbEl0ZW1zOiBwb2xsIS52b3Rlc1tpXSxcblx0XHRcdFx0fSxcblx0XHRcdH0pKSxcblx0XHR9IGFzIGNvbnN0IDoge307XG5cblx0XHRyZXR1cm4ge1xuXHRcdFx0aWQ6IGAke3RoaXMuY29uZmlnLnVybH0vbm90ZXMvJHtub3RlLmlkfWAsXG5cdFx0XHR0eXBlOiAnTm90ZScsXG5cdFx0XHRhdHRyaWJ1dGVkVG8sXG5cdFx0XHRzdW1tYXJ5OiBzdW1tYXJ5ID8/IHVuZGVmaW5lZCxcblx0XHRcdGNvbnRlbnQ6IGNvbnRlbnQgPz8gdW5kZWZpbmVkLFxuXHRcdFx0Li4uKG5vTWlzc2tleUNvbnRlbnQgPyB7fSA6IHtcblx0XHRcdFx0X21pc3NrZXlfY29udGVudDogdGV4dCxcblx0XHRcdFx0c291cmNlOiB7XG5cdFx0XHRcdFx0Y29udGVudDogdGV4dCxcblx0XHRcdFx0XHRtZWRpYVR5cGU6ICd0ZXh0L3gubWlzc2tleW1hcmtkb3duJyxcblx0XHRcdFx0fSxcblx0XHRcdH0pLFxuXHRcdFx0X21pc3NrZXlfcXVvdGU6IHF1b3RlLFxuXHRcdFx0cXVvdGVVcmw6IHF1b3RlLFxuXHRcdFx0cHVibGlzaGVkOiB0aGlzLmlkU2VydmljZS5wYXJzZShub3RlLmlkKS5kYXRlLnRvSVNPU3RyaW5nKCksXG5cdFx0XHR0byxcblx0XHRcdGNjLFxuXHRcdFx0aW5SZXBseVRvLFxuXHRcdFx0YXR0YWNobWVudDogZmlsZXMubWFwKHggPT4gdGhpcy5yZW5kZXJEb2N1bWVudCh4KSksXG5cdFx0XHRzZW5zaXRpdmU6IG5vdGUuY3cgIT0gbnVsbCB8fCBmaWxlcy5zb21lKGZpbGUgPT4gZmlsZS5pc1NlbnNpdGl2ZSksXG5cdFx0XHR0YWcsXG5cdFx0XHQuLi5hc1BvbGwsXG5cdFx0fTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgcmVuZGVyUGVyc29uKHVzZXI6IE1pTG9jYWxVc2VyKSB7XG5cdFx0Y29uc3QgaWQgPSB0aGlzLnVzZXJFbnRpdHlTZXJ2aWNlLmdlbkxvY2FsVXNlclVyaSh1c2VyLmlkKTtcblx0XHRjb25zdCBpc1N5c3RlbSA9IHVzZXIudXNlcm5hbWUuaW5jbHVkZXMoJy4nKTtcblxuXHRcdGNvbnN0IFthdmF0YXIsIGJhbm5lciwgcHJvZmlsZV0gPSBhd2FpdCBQcm9taXNlLmFsbChbXG5cdFx0XHR1c2VyLmF2YXRhcklkID8gdGhpcy5kcml2ZUZpbGVzUmVwb3NpdG9yeS5maW5kT25lQnkoeyBpZDogdXNlci5hdmF0YXJJZCB9KSA6IHVuZGVmaW5lZCxcblx0XHRcdHVzZXIuYmFubmVySWQgPyB0aGlzLmRyaXZlRmlsZXNSZXBvc2l0b3J5LmZpbmRPbmVCeSh7IGlkOiB1c2VyLmJhbm5lcklkIH0pIDogdW5kZWZpbmVkLFxuXHRcdFx0dGhpcy51c2VyUHJvZmlsZXNSZXBvc2l0b3J5LmZpbmRPbmVCeU9yRmFpbCh7IHVzZXJJZDogdXNlci5pZCB9KSxcblx0XHRdKTtcblxuXHRcdGNvbnN0IHRyeVJld3JpdGVVcmwgPSAobWF5YmVVcmw6IHN0cmluZykgPT4ge1xuXHRcdFx0Y29uc3QgdXJsU2FmZVJlZ2V4ID0gL14oPzpodHRwW3NdPzpcXC9cXC8uKT8oPzp3d3dcXC4pP1stYS16QS1aMC05QCUuX1xcK34jPV17MiwyNTZ9XFwuW2Etel17Miw2fVxcYig/OlstYS16QS1aMC05QDolX1xcKy5+Iz8mXFwvXFwvPV0qKS87XG5cdFx0XHR0cnkge1xuXHRcdFx0XHRjb25zdCBtYXRjaCA9IG1heWJlVXJsLm1hdGNoKHVybFNhZmVSZWdleCk7XG5cdFx0XHRcdGlmICghbWF0Y2gpIHtcblx0XHRcdFx0XHRyZXR1cm4gbWF5YmVVcmw7XG5cdFx0XHRcdH1cblx0XHRcdFx0Y29uc3QgdXJsUGFydCA9IG1hdGNoWzBdO1xuXHRcdFx0XHRjb25zdCB1cmxQYXJ0UGFyc2VkID0gbmV3IFVSTCh1cmxQYXJ0KTtcblx0XHRcdFx0Y29uc3QgcmVzdFBhcnQgPSBtYXliZVVybC5zbGljZShtYXRjaFswXS5sZW5ndGgpO1xuXG5cdFx0XHRcdHJldHVybiBgPGEgaHJlZj1cIiR7dXJsUGFydFBhcnNlZC5ocmVmfVwiIHJlbD1cIm1lIG5vZm9sbG93IG5vb3BlbmVyXCIgdGFyZ2V0PVwiX2JsYW5rXCI+JHt1cmxQYXJ0fTwvYT4ke3Jlc3RQYXJ0fWA7XG5cdFx0XHR9IGNhdGNoIChfKSB7XG5cdFx0XHRcdHJldHVybiBtYXliZVVybDtcblx0XHRcdH1cblx0XHR9O1xuXG5cdFx0Y29uc3QgYXR0YWNobWVudCA9IHByb2ZpbGUuZmllbGRzLm1hcChmaWVsZCA9PiAoe1xuXHRcdFx0dHlwZTogJ1Byb3BlcnR5VmFsdWUnLFxuXHRcdFx0bmFtZTogZmllbGQubmFtZSxcblx0XHRcdHZhbHVlOiAoZmllbGQudmFsdWUuc3RhcnRzV2l0aCgnaHR0cDovLycpIHx8IGZpZWxkLnZhbHVlLnN0YXJ0c1dpdGgoJ2h0dHBzOi8vJykpXG5cdFx0XHRcdD8gdHJ5UmV3cml0ZVVybChmaWVsZC52YWx1ZSlcblx0XHRcdFx0OiBmaWVsZC52YWx1ZSxcblx0XHR9KSk7XG5cblx0XHRjb25zdCBlbW9qaXMgPSBhd2FpdCB0aGlzLmdldEVtb2ppcyh1c2VyLmVtb2ppcyk7XG5cdFx0Y29uc3QgYXBlbW9qaXMgPSBlbW9qaXMuZmlsdGVyKGVtb2ppID0+ICFlbW9qaS5sb2NhbE9ubHkpLm1hcChlbW9qaSA9PiB0aGlzLnJlbmRlckVtb2ppKGVtb2ppKSk7XG5cblx0XHRjb25zdCBoYXNodGFnVGFncyA9IHVzZXIudGFncy5tYXAodGFnID0+IHRoaXMucmVuZGVySGFzaHRhZyh0YWcpKTtcblxuXHRcdGNvbnN0IHRhZyA9IFtcblx0XHRcdC4uLmFwZW1vamlzLFxuXHRcdFx0Li4uaGFzaHRhZ1RhZ3MsXG5cdFx0XTtcblxuXHRcdGNvbnN0IGtleXBhaXIgPSBhd2FpdCB0aGlzLnVzZXJLZXlwYWlyU2VydmljZS5nZXRVc2VyS2V5cGFpcih1c2VyLmlkKTtcblxuXHRcdGNvbnN0IHBlcnNvbjogYW55ID0ge1xuXHRcdFx0dHlwZTogaXNTeXN0ZW0gPyAnQXBwbGljYXRpb24nIDogdXNlci5pc0JvdCA/ICdTZXJ2aWNlJyA6ICdQZXJzb24nLFxuXHRcdFx0aWQsXG5cdFx0XHRpbmJveDogYCR7aWR9L2luYm94YCxcblx0XHRcdG91dGJveDogYCR7aWR9L291dGJveGAsXG5cdFx0XHRmb2xsb3dlcnM6IGAke2lkfS9mb2xsb3dlcnNgLFxuXHRcdFx0Zm9sbG93aW5nOiBgJHtpZH0vZm9sbG93aW5nYCxcblx0XHRcdGZlYXR1cmVkOiBgJHtpZH0vY29sbGVjdGlvbnMvZmVhdHVyZWRgLFxuXHRcdFx0c2hhcmVkSW5ib3g6IGAke3RoaXMuY29uZmlnLnVybH0vaW5ib3hgLFxuXHRcdFx0ZW5kcG9pbnRzOiB7IHNoYXJlZEluYm94OiBgJHt0aGlzLmNvbmZpZy51cmx9L2luYm94YCB9LFxuXHRcdFx0dXJsOiBgJHt0aGlzLmNvbmZpZy51cmx9L0Ake3VzZXIudXNlcm5hbWV9YCxcblx0XHRcdHByZWZlcnJlZFVzZXJuYW1lOiB1c2VyLnVzZXJuYW1lLFxuXHRcdFx0bmFtZTogdXNlci5uYW1lLFxuXHRcdFx0c3VtbWFyeTogcHJvZmlsZS5kZXNjcmlwdGlvbiA/IHRoaXMubWZtU2VydmljZS50b0h0bWwobWZtLnBhcnNlKHByb2ZpbGUuZGVzY3JpcHRpb24pKSA6IG51bGwsXG5cdFx0XHRfbWlzc2tleV9zdW1tYXJ5OiBwcm9maWxlLmRlc2NyaXB0aW9uLFxuXHRcdFx0X21pc3NrZXlfZm9sbG93ZWRNZXNzYWdlOiBwcm9maWxlLmZvbGxvd2VkTWVzc2FnZSxcblx0XHRcdF9taXNza2V5X3JlcXVpcmVTaWduaW5Ub1ZpZXdDb250ZW50czogdXNlci5yZXF1aXJlU2lnbmluVG9WaWV3Q29udGVudHMsXG5cdFx0XHRfbWlzc2tleV9tYWtlTm90ZXNGb2xsb3dlcnNPbmx5QmVmb3JlOiB1c2VyLm1ha2VOb3Rlc0ZvbGxvd2Vyc09ubHlCZWZvcmUsXG5cdFx0XHRfbWlzc2tleV9tYWtlTm90ZXNIaWRkZW5CZWZvcmU6IHVzZXIubWFrZU5vdGVzSGlkZGVuQmVmb3JlLFxuXHRcdFx0aWNvbjogYXZhdGFyID8gdGhpcy5yZW5kZXJJbWFnZShhdmF0YXIpIDogaXNTeXN0ZW0gPyB0aGlzLnJlbmRlclN5c3RlbUF2YXRhcih1c2VyKSA6IHRoaXMucmVuZGVySWRlbnRpY29uKHVzZXIpLFxuXHRcdFx0aW1hZ2U6IGJhbm5lciA/IHRoaXMucmVuZGVySW1hZ2UoYmFubmVyKSA6IGlzU3lzdGVtID8gdGhpcy5yZW5kZXJTeXN0ZW1CYW5uZXIoKSA6IG51bGwsXG5cdFx0XHR0YWcsXG5cdFx0XHRtYW51YWxseUFwcHJvdmVzRm9sbG93ZXJzOiB1c2VyLmlzTG9ja2VkLFxuXHRcdFx0ZGlzY292ZXJhYmxlOiB1c2VyLmlzRXhwbG9yYWJsZSxcblx0XHRcdHB1YmxpY0tleTogdGhpcy5yZW5kZXJLZXkodXNlciwga2V5cGFpciwgJyNtYWluLWtleScpLFxuXHRcdFx0aXNDYXQ6IHVzZXIuaXNDYXQsXG5cdFx0XHRhdHRhY2htZW50OiBhdHRhY2htZW50Lmxlbmd0aCA/IGF0dGFjaG1lbnQgOiB1bmRlZmluZWQsXG5cdFx0fTtcblxuXHRcdGlmICh1c2VyLm1vdmVkVG9VcmkpIHtcblx0XHRcdHBlcnNvbi5tb3ZlZFRvID0gdXNlci5tb3ZlZFRvVXJpO1xuXHRcdH1cblxuXHRcdGlmICh1c2VyLmFsc29Lbm93bkFzKSB7XG5cdFx0XHRwZXJzb24uYWxzb0tub3duQXMgPSB1c2VyLmFsc29Lbm93bkFzO1xuXHRcdH1cblxuXHRcdGlmIChwcm9maWxlLmJpcnRoZGF5KSB7XG5cdFx0XHRwZXJzb25bJ3ZjYXJkOmJkYXknXSA9IHByb2ZpbGUuYmlydGhkYXk7XG5cdFx0fVxuXG5cdFx0aWYgKHByb2ZpbGUubG9jYXRpb24pIHtcblx0XHRcdHBlcnNvblsndmNhcmQ6QWRkcmVzcyddID0gcHJvZmlsZS5sb2NhdGlvbjtcblx0XHR9XG5cblx0XHRyZXR1cm4gcGVyc29uO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyByZW5kZXJRdWVzdGlvbih1c2VyOiB7IGlkOiBNaVVzZXJbJ2lkJ10gfSwgbm90ZTogTWlOb3RlLCBwb2xsOiBNaVBvbGwpOiBJUXVlc3Rpb24ge1xuXHRcdHJldHVybiB7XG5cdFx0XHR0eXBlOiAnUXVlc3Rpb24nLFxuXHRcdFx0aWQ6IGAke3RoaXMuY29uZmlnLnVybH0vcXVlc3Rpb25zLyR7bm90ZS5pZH1gLFxuXHRcdFx0YWN0b3I6IHRoaXMudXNlckVudGl0eVNlcnZpY2UuZ2VuTG9jYWxVc2VyVXJpKHVzZXIuaWQpLFxuXHRcdFx0Y29udGVudDogbm90ZS50ZXh0ID8/ICcnLFxuXHRcdFx0W3BvbGwubXVsdGlwbGUgPyAnYW55T2YnIDogJ29uZU9mJ106IHBvbGwuY2hvaWNlcy5tYXAoKHRleHQsIGkpID0+ICh7XG5cdFx0XHRcdG5hbWU6IHRleHQsXG5cdFx0XHRcdF9taXNza2V5X3ZvdGVzOiBwb2xsLnZvdGVzW2ldLFxuXHRcdFx0XHRyZXBsaWVzOiB7XG5cdFx0XHRcdFx0dHlwZTogJ0NvbGxlY3Rpb24nLFxuXHRcdFx0XHRcdHRvdGFsSXRlbXM6IHBvbGwudm90ZXNbaV0sXG5cdFx0XHRcdH0sXG5cdFx0XHR9KSksXG5cdFx0fTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgcmVuZGVyUmVqZWN0KG9iamVjdDogc3RyaW5nIHwgSU9iamVjdCwgdXNlcjogeyBpZDogTWlVc2VyWydpZCddIH0pOiBJUmVqZWN0IHtcblx0XHRyZXR1cm4ge1xuXHRcdFx0dHlwZTogJ1JlamVjdCcsXG5cdFx0XHRhY3RvcjogdGhpcy51c2VyRW50aXR5U2VydmljZS5nZW5Mb2NhbFVzZXJVcmkodXNlci5pZCksXG5cdFx0XHRvYmplY3QsXG5cdFx0fTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgcmVuZGVyUmVtb3ZlKHVzZXI6IHsgaWQ6IE1pVXNlclsnaWQnXSB9LCB0YXJnZXQ6IHN0cmluZyB8IElPYmplY3QgfCB1bmRlZmluZWQsIG9iamVjdDogc3RyaW5nIHwgSU9iamVjdCk6IElSZW1vdmUge1xuXHRcdHJldHVybiB7XG5cdFx0XHR0eXBlOiAnUmVtb3ZlJyxcblx0XHRcdGFjdG9yOiB0aGlzLnVzZXJFbnRpdHlTZXJ2aWNlLmdlbkxvY2FsVXNlclVyaSh1c2VyLmlkKSxcblx0XHRcdHRhcmdldCxcblx0XHRcdG9iamVjdCxcblx0XHR9O1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyByZW5kZXJUb21ic3RvbmUoaWQ6IHN0cmluZyk6IElUb21ic3RvbmUge1xuXHRcdHJldHVybiB7XG5cdFx0XHRpZCxcblx0XHRcdHR5cGU6ICdUb21ic3RvbmUnLFxuXHRcdH07XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIHJlbmRlclVuZG8ob2JqZWN0OiBzdHJpbmcgfCBJT2JqZWN0LCB1c2VyOiB7IGlkOiBNaVVzZXJbJ2lkJ10gfSk6IElVbmRvIHtcblx0XHRjb25zdCBpZCA9IHR5cGVvZiBvYmplY3QgIT09ICdzdHJpbmcnICYmIHR5cGVvZiBvYmplY3QuaWQgPT09ICdzdHJpbmcnICYmIHRoaXMudXRpbGl0eVNlcnZpY2UuaXNVcmlMb2NhbChvYmplY3QuaWQpID8gYCR7b2JqZWN0LmlkfS91bmRvYCA6IHVuZGVmaW5lZDtcblxuXHRcdHJldHVybiB7XG5cdFx0XHR0eXBlOiAnVW5kbycsXG5cdFx0XHQuLi4oaWQgPyB7IGlkIH0gOiB7fSksXG5cdFx0XHRhY3RvcjogdGhpcy51c2VyRW50aXR5U2VydmljZS5nZW5Mb2NhbFVzZXJVcmkodXNlci5pZCksXG5cdFx0XHRvYmplY3QsXG5cdFx0XHRwdWJsaXNoZWQ6IG5ldyBEYXRlKCkudG9JU09TdHJpbmcoKSxcblx0XHR9O1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyByZW5kZXJVcGRhdGUob2JqZWN0OiBzdHJpbmcgfCBJT2JqZWN0LCB1c2VyOiB7IGlkOiBNaVVzZXJbJ2lkJ10gfSk6IElVcGRhdGUge1xuXHRcdHJldHVybiB7XG5cdFx0XHRpZDogYCR7dGhpcy5jb25maWcudXJsfS91c2Vycy8ke3VzZXIuaWR9I3VwZGF0ZXMvJHtuZXcgRGF0ZSgpLmdldFRpbWUoKX1gLFxuXHRcdFx0YWN0b3I6IHRoaXMudXNlckVudGl0eVNlcnZpY2UuZ2VuTG9jYWxVc2VyVXJpKHVzZXIuaWQpLFxuXHRcdFx0dHlwZTogJ1VwZGF0ZScsXG5cdFx0XHR0bzogWydodHRwczovL3d3dy53My5vcmcvbnMvYWN0aXZpdHlzdHJlYW1zI1B1YmxpYyddLFxuXHRcdFx0b2JqZWN0LFxuXHRcdFx0cHVibGlzaGVkOiBuZXcgRGF0ZSgpLnRvSVNPU3RyaW5nKCksXG5cdFx0fTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgcmVuZGVyVm90ZSh1c2VyOiB7IGlkOiBNaVVzZXJbJ2lkJ10gfSwgdm90ZTogTWlQb2xsVm90ZSwgbm90ZTogTWlOb3RlLCBwb2xsOiBNaVBvbGwsIHBvbGxPd25lcjogTWlSZW1vdGVVc2VyKTogSUNyZWF0ZSB7XG5cdFx0cmV0dXJuIHtcblx0XHRcdGlkOiBgJHt0aGlzLmNvbmZpZy51cmx9L3VzZXJzLyR7dXNlci5pZH0jdm90ZXMvJHt2b3RlLmlkfS9hY3Rpdml0eWAsXG5cdFx0XHRhY3RvcjogdGhpcy51c2VyRW50aXR5U2VydmljZS5nZW5Mb2NhbFVzZXJVcmkodXNlci5pZCksXG5cdFx0XHR0eXBlOiAnQ3JlYXRlJyxcblx0XHRcdHRvOiBbcG9sbE93bmVyLnVyaV0sXG5cdFx0XHRwdWJsaXNoZWQ6IG5ldyBEYXRlKCkudG9JU09TdHJpbmcoKSxcblx0XHRcdG9iamVjdDoge1xuXHRcdFx0XHRpZDogYCR7dGhpcy5jb25maWcudXJsfS91c2Vycy8ke3VzZXIuaWR9I3ZvdGVzLyR7dm90ZS5pZH1gLFxuXHRcdFx0XHR0eXBlOiAnTm90ZScsXG5cdFx0XHRcdGF0dHJpYnV0ZWRUbzogdGhpcy51c2VyRW50aXR5U2VydmljZS5nZW5Mb2NhbFVzZXJVcmkodXNlci5pZCksXG5cdFx0XHRcdHRvOiBbcG9sbE93bmVyLnVyaV0sXG5cdFx0XHRcdGluUmVwbHlUbzogbm90ZS51cmksXG5cdFx0XHRcdG5hbWU6IHBvbGwuY2hvaWNlc1t2b3RlLmNob2ljZV0sXG5cdFx0XHR9LFxuXHRcdH07XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFkZENvbnRleHQ8VCBleHRlbmRzIElPYmplY3Q+KHg6IFQpOiBUICYgeyAnQGNvbnRleHQnOiBhbnk7IGlkOiBzdHJpbmc7IH0ge1xuXHRcdGlmICh0eXBlb2YgeCA9PT0gJ29iamVjdCcgJiYgeC5pZCA9PSBudWxsKSB7XG5cdFx0XHR4LmlkID0gYCR7dGhpcy5jb25maWcudXJsfS8ke3JhbmRvbVVVSUQoKX1gO1xuXHRcdH1cblxuXHRcdHJldHVybiBPYmplY3QuYXNzaWduKHsgJ0Bjb250ZXh0JzogQ09OVEVYVCB9LCB4IGFzIFQgJiB7IGlkOiBzdHJpbmcgfSk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIGF0dGFjaExkU2lnbmF0dXJlKGFjdGl2aXR5OiBhbnksIHVzZXI6IHsgaWQ6IE1pVXNlclsnaWQnXTsgaG9zdDogbnVsbDsgfSk6IFByb21pc2U8SUFjdGl2aXR5PiB7XG5cdFx0Y29uc3Qga2V5cGFpciA9IGF3YWl0IHRoaXMudXNlcktleXBhaXJTZXJ2aWNlLmdldFVzZXJLZXlwYWlyKHVzZXIuaWQpO1xuXG5cdFx0Y29uc3QganNvbkxkID0gdGhpcy5qc29uTGRTZXJ2aWNlLnVzZSgpO1xuXHRcdGpzb25MZC5kZWJ1ZyA9IGZhbHNlO1xuXHRcdGFjdGl2aXR5ID0gYXdhaXQganNvbkxkLnNpZ25Sc2FTaWduYXR1cmUyMDE3KGFjdGl2aXR5LCBrZXlwYWlyLnByaXZhdGVLZXksIGAke3RoaXMuY29uZmlnLnVybH0vdXNlcnMvJHt1c2VyLmlkfSNtYWluLWtleWApO1xuXG5cdFx0cmV0dXJuIGFjdGl2aXR5O1xuXHR9XG5cblx0LyoqXG5cdCAqIFJlbmRlciBPcmRlcmVkQ29sbGVjdGlvblBhZ2Vcblx0ICogQHBhcmFtIGlkIFVSTCBvZiBzZWxmXG5cdCAqIEBwYXJhbSB0b3RhbEl0ZW1zIE51bWJlciBvZiB0b3RhbCBpdGVtc1xuXHQgKiBAcGFyYW0gb3JkZXJlZEl0ZW1zIEl0ZW1zXG5cdCAqIEBwYXJhbSBwYXJ0T2YgVVJMIG9mIGJhc2Vcblx0ICogQHBhcmFtIHByZXYgVVJMIG9mIHByZXYgcGFnZSAob3B0aW9uYWwpXG5cdCAqIEBwYXJhbSBuZXh0IFVSTCBvZiBuZXh0IHBhZ2UgKG9wdGlvbmFsKVxuXHQgKi9cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyByZW5kZXJPcmRlcmVkQ29sbGVjdGlvblBhZ2UoaWQ6IHN0cmluZywgdG90YWxJdGVtczogYW55LCBvcmRlcmVkSXRlbXM6IGFueSwgcGFydE9mOiBzdHJpbmcsIHByZXY/OiBzdHJpbmcsIG5leHQ/OiBzdHJpbmcpIHtcblx0XHRjb25zdCBwYWdlOiBhbnkgPSB7XG5cdFx0XHRpZCxcblx0XHRcdHBhcnRPZixcblx0XHRcdHR5cGU6ICdPcmRlcmVkQ29sbGVjdGlvblBhZ2UnLFxuXHRcdFx0dG90YWxJdGVtcyxcblx0XHRcdG9yZGVyZWRJdGVtcyxcblx0XHR9O1xuXG5cdFx0aWYgKHByZXYpIHBhZ2UucHJldiA9IHByZXY7XG5cdFx0aWYgKG5leHQpIHBhZ2UubmV4dCA9IG5leHQ7XG5cblx0XHRyZXR1cm4gcGFnZTtcblx0fVxuXG5cdC8qKlxuXHQgKiBSZW5kZXIgT3JkZXJlZENvbGxlY3Rpb25cblx0ICogQHBhcmFtIGlkIFVSTCBvZiBzZWxmXG5cdCAqIEBwYXJhbSB0b3RhbEl0ZW1zIFRvdGFsIG51bWJlciBvZiBpdGVtc1xuXHQgKiBAcGFyYW0gZmlyc3QgVVJMIG9mIGZpcnN0IHBhZ2UgKG9wdGlvbmFsKVxuXHQgKiBAcGFyYW0gbGFzdCBVUkwgb2YgbGFzdCBwYWdlIChvcHRpb25hbClcblx0ICogQHBhcmFtIG9yZGVyZWRJdGVtcyBhdHRhY2hlZCBvYmplY3RzIChvcHRpb25hbClcblx0ICovXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgcmVuZGVyT3JkZXJlZENvbGxlY3Rpb24oaWQ6IHN0cmluZywgdG90YWxJdGVtczogbnVtYmVyLCBmaXJzdD86IHN0cmluZywgbGFzdD86IHN0cmluZywgb3JkZXJlZEl0ZW1zPzogSU9iamVjdFtdKSB7XG5cdFx0Y29uc3QgcGFnZTogYW55ID0ge1xuXHRcdFx0aWQsXG5cdFx0XHR0eXBlOiAnT3JkZXJlZENvbGxlY3Rpb24nLFxuXHRcdFx0dG90YWxJdGVtcyxcblx0XHR9O1xuXG5cdFx0aWYgKGZpcnN0KSBwYWdlLmZpcnN0ID0gZmlyc3Q7XG5cdFx0aWYgKGxhc3QpIHBhZ2UubGFzdCA9IGxhc3Q7XG5cdFx0aWYgKG9yZGVyZWRJdGVtcykgcGFnZS5vcmRlcmVkSXRlbXMgPSBvcmRlcmVkSXRlbXM7XG5cblx0XHRyZXR1cm4gcGFnZTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwcml2YXRlIGFzeW5jIGdldEVtb2ppcyhuYW1lczogc3RyaW5nW10pOiBQcm9taXNlPE1pRW1vamlbXT4ge1xuXHRcdGlmIChuYW1lcy5sZW5ndGggPT09IDApIHJldHVybiBbXTtcblxuXHRcdGNvbnN0IGFsbEVtb2ppcyA9IGF3YWl0IHRoaXMuY3VzdG9tRW1vamlTZXJ2aWNlLmxvY2FsRW1vamlzQ2FjaGUuZmV0Y2goKTtcblx0XHRjb25zdCBlbW9qaXMgPSBuYW1lcy5tYXAobmFtZSA9PiBhbGxFbW9qaXMuZ2V0KG5hbWUpKS5maWx0ZXIoeCA9PiB4ICE9IG51bGwpO1xuXG5cdFx0cmV0dXJuIGVtb2ppcztcblx0fVxufVxuIl0sIm5hbWVzIjpbImNyZWF0ZVB1YmxpY0tleSIsInJhbmRvbVVVSUQiLCJJbmplY3QiLCJJbmplY3RhYmxlIiwiSW4iLCJtZm0iLCJESSIsIlVzZXJLZXlwYWlyU2VydmljZSIsIk1mbVNlcnZpY2UiLCJVc2VyRW50aXR5U2VydmljZSIsIkRyaXZlRmlsZUVudGl0eVNlcnZpY2UiLCJiaW5kVGhpcyIsIkN1c3RvbUVtb2ppU2VydmljZSIsIklkU2VydmljZSIsIlV0aWxpdHlTZXJ2aWNlIiwiZXNjYXBlSHRtbCIsIkpzb25MZFNlcnZpY2UiLCJBcE1mbVNlcnZpY2UiLCJDT05URVhUIiwiQXBSZW5kZXJlclNlcnZpY2UiLCJjb25maWciLCJtZXRhIiwidXNlcnNSZXBvc2l0b3J5IiwidXNlclByb2ZpbGVzUmVwb3NpdG9yeSIsIm5vdGVzUmVwb3NpdG9yeSIsImRyaXZlRmlsZXNSZXBvc2l0b3J5IiwicG9sbHNSZXBvc2l0b3J5IiwiY3VzdG9tRW1vamlTZXJ2aWNlIiwidXNlckVudGl0eVNlcnZpY2UiLCJkcml2ZUZpbGVFbnRpdHlTZXJ2aWNlIiwianNvbkxkU2VydmljZSIsInVzZXJLZXlwYWlyU2VydmljZSIsImFwTWZtU2VydmljZSIsIm1mbVNlcnZpY2UiLCJpZFNlcnZpY2UiLCJ1dGlsaXR5U2VydmljZSIsInJlbmRlckFjY2VwdCIsIm9iamVjdCIsInVzZXIiLCJ0eXBlIiwiYWN0b3IiLCJnZW5Mb2NhbFVzZXJVcmkiLCJpZCIsInJlbmRlckFkZCIsInRhcmdldCIsInJlbmRlckFubm91bmNlIiwibm90ZSIsImF0dHJpYnV0ZWRUbyIsInVzZXJJZCIsInRvIiwiY2MiLCJ2aXNpYmlsaXR5IiwiRXJyb3IiLCJ1cmwiLCJwdWJsaXNoZWQiLCJwYXJzZSIsImRhdGUiLCJ0b0lTT1N0cmluZyIsInJlbmRlckJsb2NrIiwiYmxvY2siLCJibG9ja2VlIiwidXJpIiwiYmxvY2tlcklkIiwicmVuZGVyQ3JlYXRlIiwiYWN0aXZpdHkiLCJyZW5kZXJEZWxldGUiLCJEYXRlIiwicmVuZGVyRG9jdW1lbnQiLCJmaWxlIiwibWVkaWFUeXBlIiwid2VicHVibGljVHlwZSIsImdldFB1YmxpY1VybCIsIm5hbWUiLCJjb21tZW50Iiwic2Vuc2l0aXZlIiwiaXNTZW5zaXRpdmUiLCJyZW5kZXJFbW9qaSIsImVtb2ppIiwidXBkYXRlZCIsInVwZGF0ZWRBdCIsImljb24iLCJwdWJsaWNVcmwiLCJvcmlnaW5hbFVybCIsIl9taXNza2V5X2xpY2Vuc2UiLCJmcmVlVGV4dCIsImxpY2Vuc2UiLCJyZW5kZXJGbGFnIiwiY29udGVudCIsInJlbmRlckZvbGxvd1JlbGF5IiwicmVsYXkiLCJyZWxheUFjdG9yIiwicmVuZGVyRm9sbG93VXNlciIsImZpbmRPbmVCeU9yRmFpbCIsImdldFVzZXJVcmkiLCJyZW5kZXJGb2xsb3ciLCJmb2xsb3dlciIsImZvbGxvd2VlIiwicmVxdWVzdElkIiwicmVuZGVySGFzaHRhZyIsInRhZyIsImhyZWYiLCJlbmNvZGVVUklDb21wb25lbnQiLCJyZW5kZXJJbWFnZSIsInJlbmRlcklkZW50aWNvbiIsImdldElkZW50aWNvblVybCIsInJlbmRlclN5c3RlbUF2YXRhciIsImljb25VcmwiLCJyZW5kZXJTeXN0ZW1CYW5uZXIiLCJiYW5uZXJVcmwiLCJyZW5kZXJLZXkiLCJrZXkiLCJwb3N0Zml4Iiwib3duZXIiLCJwdWJsaWNLZXlQZW0iLCJwdWJsaWNLZXkiLCJleHBvcnQiLCJmb3JtYXQiLCJyZW5kZXJMaWtlIiwibm90ZVJlYWN0aW9uIiwicmVhY3Rpb24iLCJub3RlSWQiLCJfbWlzc2tleV9yZWFjdGlvbiIsInN0YXJ0c1dpdGgiLCJyZXBsYWNlQWxsIiwibG9jYWxFbW9qaXNDYWNoZSIsImZldGNoIiwiZ2V0IiwibG9jYWxPbmx5IiwicmVuZGVyTWVudGlvbiIsIm1lbnRpb24iLCJpc1JlbW90ZVVzZXIiLCJ1c2VybmFtZSIsImhvc3QiLCJyZW5kZXJNb3ZlIiwic3JjIiwiZHN0IiwicmVuZGVyTm90ZSIsImRpdmUiLCJnZXRQcm9taXNlZEZpbGVzIiwiaWRzIiwibGVuZ3RoIiwiaXRlbXMiLCJmaW5kQnkiLCJtYXAiLCJmaW5kIiwiaXRlbSIsImZpbHRlciIsIngiLCJpblJlcGx5VG8iLCJpblJlcGx5VG9Ob3RlIiwicmVwbHlJZCIsImZpbmRPbmVCeSIsImluUmVwbHlUb1VzZXJFeGlzdCIsImV4aXN0cyIsIndoZXJlIiwicXVvdGUiLCJyZW5vdGVJZCIsInJlbm90ZSIsIm1lbnRpb25zIiwiSlNPTiIsIm1lbnRpb25lZFJlbW90ZVVzZXJzIiwiY29uY2F0IiwibWVudGlvbmVkVXNlcnMiLCJoYXNodGFnVGFncyIsInRhZ3MiLCJtZW50aW9uVGFncyIsInUiLCJmaWxlcyIsImZpbGVJZHMiLCJ0ZXh0IiwicG9sbCIsImhhc1BvbGwiLCJleHRyYUh0bWwiLCJzdW1tYXJ5IiwiY3ciLCJTdHJpbmciLCJmcm9tQ2hhckNvZGUiLCJub01pc3NrZXlDb250ZW50IiwiZ2V0Tm90ZUh0bWwiLCJlbW9qaXMiLCJnZXRFbW9qaXMiLCJhcGVtb2ppcyIsImFzUG9sbCIsImV4cGlyZXNBdCIsIm11bHRpcGxlIiwiY2hvaWNlcyIsImkiLCJyZXBsaWVzIiwidG90YWxJdGVtcyIsInZvdGVzIiwidW5kZWZpbmVkIiwiX21pc3NrZXlfY29udGVudCIsInNvdXJjZSIsIl9taXNza2V5X3F1b3RlIiwicXVvdGVVcmwiLCJhdHRhY2htZW50Iiwic29tZSIsInJlbmRlclBlcnNvbiIsImlzU3lzdGVtIiwiaW5jbHVkZXMiLCJhdmF0YXIiLCJiYW5uZXIiLCJwcm9maWxlIiwiUHJvbWlzZSIsImFsbCIsImF2YXRhcklkIiwiYmFubmVySWQiLCJ0cnlSZXdyaXRlVXJsIiwibWF5YmVVcmwiLCJ1cmxTYWZlUmVnZXgiLCJtYXRjaCIsInVybFBhcnQiLCJ1cmxQYXJ0UGFyc2VkIiwiVVJMIiwicmVzdFBhcnQiLCJzbGljZSIsIl8iLCJmaWVsZHMiLCJmaWVsZCIsInZhbHVlIiwia2V5cGFpciIsImdldFVzZXJLZXlwYWlyIiwicGVyc29uIiwiaXNCb3QiLCJpbmJveCIsIm91dGJveCIsImZvbGxvd2VycyIsImZvbGxvd2luZyIsImZlYXR1cmVkIiwic2hhcmVkSW5ib3giLCJlbmRwb2ludHMiLCJwcmVmZXJyZWRVc2VybmFtZSIsImRlc2NyaXB0aW9uIiwidG9IdG1sIiwiX21pc3NrZXlfc3VtbWFyeSIsIl9taXNza2V5X2ZvbGxvd2VkTWVzc2FnZSIsImZvbGxvd2VkTWVzc2FnZSIsIl9taXNza2V5X3JlcXVpcmVTaWduaW5Ub1ZpZXdDb250ZW50cyIsInJlcXVpcmVTaWduaW5Ub1ZpZXdDb250ZW50cyIsIl9taXNza2V5X21ha2VOb3Rlc0ZvbGxvd2Vyc09ubHlCZWZvcmUiLCJtYWtlTm90ZXNGb2xsb3dlcnNPbmx5QmVmb3JlIiwiX21pc3NrZXlfbWFrZU5vdGVzSGlkZGVuQmVmb3JlIiwibWFrZU5vdGVzSGlkZGVuQmVmb3JlIiwiaW1hZ2UiLCJtYW51YWxseUFwcHJvdmVzRm9sbG93ZXJzIiwiaXNMb2NrZWQiLCJkaXNjb3ZlcmFibGUiLCJpc0V4cGxvcmFibGUiLCJpc0NhdCIsIm1vdmVkVG9VcmkiLCJtb3ZlZFRvIiwiYWxzb0tub3duQXMiLCJiaXJ0aGRheSIsImxvY2F0aW9uIiwicmVuZGVyUXVlc3Rpb24iLCJfbWlzc2tleV92b3RlcyIsInJlbmRlclJlamVjdCIsInJlbmRlclJlbW92ZSIsInJlbmRlclRvbWJzdG9uZSIsInJlbmRlclVuZG8iLCJpc1VyaUxvY2FsIiwicmVuZGVyVXBkYXRlIiwiZ2V0VGltZSIsInJlbmRlclZvdGUiLCJ2b3RlIiwicG9sbE93bmVyIiwiY2hvaWNlIiwiYWRkQ29udGV4dCIsIk9iamVjdCIsImFzc2lnbiIsImF0dGFjaExkU2lnbmF0dXJlIiwianNvbkxkIiwidXNlIiwiZGVidWciLCJzaWduUnNhU2lnbmF0dXJlMjAxNyIsInByaXZhdGVLZXkiLCJyZW5kZXJPcmRlcmVkQ29sbGVjdGlvblBhZ2UiLCJvcmRlcmVkSXRlbXMiLCJwYXJ0T2YiLCJwcmV2IiwibmV4dCIsInBhZ2UiLCJyZW5kZXJPcmRlcmVkQ29sbGVjdGlvbiIsImZpcnN0IiwibGFzdCIsIm5hbWVzIiwiYWxsRW1vamlzIl0sIm1hcHBpbmdzIjoiOzs7Ozs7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LENBQUMvUCxNQUFNLENBQUNpQyxHQUFHLENBQUMsT0FBTyxFQUFFZixLQUFLSSxFQUFFLENBQUMsU0FBUyxDQUFDO1FBRXpILE9BQU9zQjtJQUNSO0lBRUE7Ozs7Ozs7O0VBUUMsR0FDRCxBQUNPb04sNEJBQTRCMU8sRUFBVSxFQUFFa0osVUFBZSxFQUFFeUYsWUFBaUIsRUFBRUMsTUFBYyxFQUFFQyxJQUFhLEVBQUVDLElBQWEsRUFBRTtRQUNoSSxNQUFNQyxPQUFZO1lBQ2pCL087WUFDQTRPO1lBQ0EvTyxNQUFNO1lBQ05xSjtZQUNBeUY7UUFDRDtRQUVBLElBQUlFLE1BQU1FLEtBQUtGLElBQUksR0FBR0E7UUFDdEIsSUFBSUMsTUFBTUMsS0FBS0QsSUFBSSxHQUFHQTtRQUV0QixPQUFPQztJQUNSO0lBRUE7Ozs7Ozs7RUFPQyxHQUNELEFBQ09DLHdCQUF3QmhQLEVBQVUsRUFBRWtKLFVBQWtCLEVBQUUrRixLQUFjLEVBQUVDLElBQWEsRUFBRVAsWUFBd0IsRUFBRTtRQUN2SCxNQUFNSSxPQUFZO1lBQ2pCL087WUFDQUgsTUFBTTtZQUNOcUo7UUFDRDtRQUVBLElBQUkrRixPQUFPRixLQUFLRSxLQUFLLEdBQUdBO1FBQ3hCLElBQUlDLE1BQU1ILEtBQUtHLElBQUksR0FBR0E7UUFDdEIsSUFBSVAsY0FBY0ksS0FBS0osWUFBWSxHQUFHQTtRQUV0QyxPQUFPSTtJQUNSO0lBRUEsTUFDY3JHLFVBQVV5RyxLQUFlLEVBQXNCO1FBQzVELElBQUlBLE1BQU1qSixNQUFNLEtBQUssR0FBRyxPQUFPLEVBQUU7UUFFakMsTUFBTWtKLFlBQVksTUFBTSxJQUFJLENBQUNuUSxrQkFBa0IsQ0FBQ2lHLGdCQUFnQixDQUFDQyxLQUFLO1FBQ3RFLE1BQU1zRCxTQUFTMEcsTUFBTTlJLEdBQUcsQ0FBQ3ZFLENBQUFBLE9BQVFzTixVQUFVaEssR0FBRyxDQUFDdEQsT0FBTzBFLE1BQU0sQ0FBQ0MsQ0FBQUEsSUFBS0EsS0FBSztRQUV2RSxPQUFPZ0M7SUFDUjtBQUNEOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7MkJBN3NCYS9KOzJCQUdBQzsyQkFHQUM7MkJBR0FDOzJCQUdBQzsyQkFHQUM7MkJBR0FDIn0=