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
import promiseLimit from "promise-limit";
import { DataSource } from "typeorm";
import { ModuleRef } from "@nestjs/core";
import { DI } from "../../../di-symbols.js";
import { MiUser } from "../../../models/User.js";
import { truncate } from "../../../misc/truncate.js";
import { normalizeForSearch } from "../../../misc/normalize-for-search.js";
import { isDuplicateKeyValueError } from "../../../misc/is-duplicate-key-value-error.js";
import { toArray } from "../../../misc/prelude/array.js";
import { MiUserProfile } from "../../../models/UserProfile.js";
import { MiUserPublickey } from "../../../models/UserPublickey.js";
import { MiUserNotePining } from "../../../models/UserNotePining.js";
import { StatusError } from "../../../misc/status-error.js";
import { bindThis } from "../../../decorators.js";
import { RoleService } from "../../RoleService.js";
import { checkHttps } from "../../../misc/check-https.js";
import { getApId, getApType, getOneApHrefNullable, isActor, isCollection, isCollectionOrOrderedCollection, isPropertyValue } from "../type.js";
import { extractApHashtags } from "./tag.js";
const nameLength = 128;
const summaryLength = 2048;
export class ApPersonService {
    moduleRef;
    config;
    meta;
    db;
    usersRepository;
    userProfilesRepository;
    userPublickeysRepository;
    instancesRepository;
    followingsRepository;
    roleService;
    utilityService;
    userEntityService;
    driveFileEntityService;
    idService;
    globalEventService;
    federatedInstanceService;
    fetchInstanceMetadataService;
    cacheService;
    apResolverService;
    apNoteService;
    apImageService;
    apMfmService;
    mfmService;
    hashtagService;
    usersChart;
    instanceChart;
    apLoggerService;
    accountMoveService;
    logger;
    constructor(moduleRef, config, meta, db, usersRepository, userProfilesRepository, userPublickeysRepository, instancesRepository, followingsRepository, roleService){
        this.moduleRef = moduleRef;
        this.config = config;
        this.meta = meta;
        this.db = db;
        this.usersRepository = usersRepository;
        this.userProfilesRepository = userProfilesRepository;
        this.userPublickeysRepository = userPublickeysRepository;
        this.instancesRepository = instancesRepository;
        this.followingsRepository = followingsRepository;
        this.roleService = roleService;
    }
    onModuleInit() {
        this.utilityService = this.moduleRef.get('UtilityService');
        this.userEntityService = this.moduleRef.get('UserEntityService');
        this.driveFileEntityService = this.moduleRef.get('DriveFileEntityService');
        this.idService = this.moduleRef.get('IdService');
        this.globalEventService = this.moduleRef.get('GlobalEventService');
        this.federatedInstanceService = this.moduleRef.get('FederatedInstanceService');
        this.fetchInstanceMetadataService = this.moduleRef.get('FetchInstanceMetadataService');
        this.cacheService = this.moduleRef.get('CacheService');
        this.apResolverService = this.moduleRef.get('ApResolverService');
        this.apNoteService = this.moduleRef.get('ApNoteService');
        this.apImageService = this.moduleRef.get('ApImageService');
        this.apMfmService = this.moduleRef.get('ApMfmService');
        this.mfmService = this.moduleRef.get('MfmService');
        this.hashtagService = this.moduleRef.get('HashtagService');
        this.usersChart = this.moduleRef.get('UsersChart');
        this.instanceChart = this.moduleRef.get('InstanceChart');
        this.apLoggerService = this.moduleRef.get('ApLoggerService');
        this.accountMoveService = this.moduleRef.get('AccountMoveService');
        this.logger = this.apLoggerService.logger;
    }
    /**
	 * Validate and convert to actor object
	 * @param x Fetched object
	 * @param uri Fetch target URI
	 */ validateActor(x, uri) {
        const expectHost = this.utilityService.punyHost(uri);
        if (!isActor(x)) {
            throw new Error(`invalid Actor type '${x.type}'`);
        }
        if (!(typeof x.id === 'string' && x.id.length > 0)) {
            throw new Error('invalid Actor: wrong id');
        }
        if (!(typeof x.inbox === 'string' && x.inbox.length > 0)) {
            throw new Error('invalid Actor: wrong inbox');
        }
        if (this.utilityService.punyHost(x.inbox) !== expectHost) {
            throw new Error('invalid Actor: inbox has different host');
        }
        const sharedInboxObject = x.sharedInbox ?? (x.endpoints ? x.endpoints.sharedInbox : undefined);
        if (sharedInboxObject != null) {
            const sharedInbox = getApId(sharedInboxObject);
            if (!(typeof sharedInbox === 'string' && sharedInbox.length > 0 && new URL(sharedInbox).host === expectHost)) {
                this.logger.warn(`invalid Actor: skipping wrong shared inbox, expected host: ${expectHost}, actual URL: ${sharedInbox}`);
                x.sharedInbox = undefined;
                if (x.endpoints?.sharedInbox) {
                    x.endpoints.sharedInbox = undefined;
                }
            }
        }
        for (const collection of [
            'outbox',
            'followers',
            'following'
        ]){
            const xCollection = x[collection];
            if (xCollection != null) {
                const collectionUri = getApId(xCollection);
                if (typeof collectionUri === 'string' && collectionUri.length > 0) {
                    if (this.utilityService.punyHost(collectionUri) !== expectHost) {
                        throw new Error(`invalid Actor: ${collection} has different host`);
                    }
                } else if (collectionUri != null) {
                    throw new Error(`invalid Actor: wrong ${collection}`);
                }
            }
        }
        if (!(typeof x.preferredUsername === 'string' && x.preferredUsername.length > 0 && x.preferredUsername.length <= 128 && /^\w([\w-.]*\w)?$/.test(x.preferredUsername))) {
            throw new Error('invalid Actor: wrong username');
        }
        // These fields are only informational, and some AP software allows these
        // fields to be very long. If they are too long, we cut them off. This way
        // we can at least see these users and their activities.
        if (x.name) {
            if (!(typeof x.name === 'string' && x.name.length > 0)) {
                throw new Error('invalid Actor: wrong name');
            }
            x.name = truncate(x.name, nameLength);
        } else if (x.name === '') {
            // Mastodon emits empty string when the name is not set.
            x.name = undefined;
        }
        if (x.summary) {
            if (!(typeof x.summary === 'string' && x.summary.length > 0)) {
                throw new Error('invalid Actor: wrong summary');
            }
            x.summary = truncate(x.summary, summaryLength);
        }
        const idHost = this.utilityService.punyHost(x.id);
        if (idHost !== expectHost) {
            throw new Error('invalid Actor: id has different host');
        }
        if (x.publicKey) {
            if (typeof x.publicKey.id !== 'string') {
                throw new Error('invalid Actor: publicKey.id is not a string');
            }
            const publicKeyIdHost = this.utilityService.punyHost(x.publicKey.id);
            if (publicKeyIdHost !== expectHost) {
                throw new Error('invalid Actor: publicKey.id has different host');
            }
        }
        return x;
    }
    /**
	 * uriからUser(Person)をフェッチします。
	 *
	 * Misskeyに対象のPersonが登録されていればそれを返し、登録がなければnullを返します。
	 */ async fetchPerson(uri) {
        const cached = this.cacheService.uriPersonCache.get(uri);
        if (cached) return cached;
        // URIがこのサーバーを指しているならデータベースからフェッチ
        if (uri.startsWith(`${this.config.url}/`)) {
            const id = uri.split('/').pop();
            const u = await this.usersRepository.findOneBy({
                id
            });
            if (u) this.cacheService.uriPersonCache.set(uri, u);
            return u;
        }
        //#region このサーバーに既に登録されていたらそれを返す
        const exist = await this.usersRepository.findOneBy({
            uri
        });
        if (exist) {
            this.cacheService.uriPersonCache.set(uri, exist);
            return exist;
        }
        //#endregion
        return null;
    }
    async resolveAvatarAndBanner(user, icon, image) {
        if (user == null) throw new Error('failed to create user: user is null');
        const [avatar, banner] = await Promise.all([
            icon,
            image
        ].map((img)=>{
            // icon and image may be arrays
            // see https://www.w3.org/TR/activitystreams-vocabulary/#dfn-icon
            if (Array.isArray(img)) {
                img = img.find((item)=>item && item.url) ?? null;
            }
            // if we have an explicitly missing image, return an
            // explicitly-null set of values
            if (img == null || typeof img === 'object' && img.url == null) {
                return {
                    id: null,
                    url: null,
                    blurhash: null
                };
            }
            return this.apImageService.resolveImage(user, img).catch(()=>null);
        }));
        if ((avatar != null && avatar.id != null || banner != null && banner.id != null) && !(await this.roleService.getUserPolicies(user.id)).canUpdateBioMedia) {
            return {};
        }
        /*
			we don't want to return nulls on errors! if the database fields
			are already null, nothing changes; if the database has old
			values, we should keep those. The exception is if the remote has
			actually removed the images: in that case, the block above
			returns the special {id:null}&c value, and we return those
		*/ return {
            ...avatar ? {
                avatarId: avatar.id,
                avatarUrl: avatar.url ? this.driveFileEntityService.getPublicUrl(avatar, 'avatar') : null,
                avatarBlurhash: avatar.blurhash
            } : {},
            ...banner ? {
                bannerId: banner.id,
                bannerUrl: banner.url ? this.driveFileEntityService.getPublicUrl(banner) : null,
                bannerBlurhash: banner.blurhash
            } : {}
        };
    }
    /**
	 * Personを作成します。
	 */ async createPerson(uri, resolver) {
        if (typeof uri !== 'string') throw new Error('uri is not string');
        const host = this.utilityService.punyHost(uri);
        if (host === this.utilityService.toPuny(this.config.host)) {
            throw new StatusError('cannot resolve local user', 400, 'cannot resolve local user');
        }
        // eslint-disable-next-line no-param-reassign
        if (resolver == null) resolver = await this.apResolverService.createResolver();
        const object = await resolver.resolve(uri);
        if (object.id == null) throw new Error('invalid object.id: ' + object.id);
        const person = this.validateActor(object, uri);
        this.logger.info(`Creating the Person: ${person.id}`);
        const fields = this.analyzeAttachments(person.attachment ?? []);
        const tags = extractApHashtags(person.tag).map(normalizeForSearch).splice(0, 32);
        const isBot = getApType(object) === 'Service' || getApType(object) === 'Application';
        const [followingVisibility, followersVisibility] = await Promise.all([
            this.isPublicCollection(person.following, resolver),
            this.isPublicCollection(person.followers, resolver)
        ].map((p)=>p.then((isPublic)=>isPublic ? 'public' : 'private').catch((err)=>{
                if (!(err instanceof StatusError) || err.isRetryable) {
                    this.logger.error('error occurred while fetching following/followers collection', {
                        stack: err
                    });
                }
                return 'private';
            })));
        const bday = person['vcard:bday']?.match(/^\d{4}-\d{2}-\d{2}/);
        const url = getOneApHrefNullable(person.url);
        if (person.id == null) {
            throw new Error('Refusing to create person without id');
        }
        if (url && !checkHttps(url)) {
            throw new Error('unexpected schema of person url: ' + url);
        }
        // Create user
        let user = null;
        //#region カスタム絵文字取得
        const emojis = await this.apNoteService.extractEmojis(person.tag ?? [], host).then((_emojis)=>_emojis.map((emoji)=>emoji.name)).catch((err)=>{
            this.logger.error('error occurred while fetching user emojis', {
                stack: err
            });
            return [];
        });
        //#endregion
        try {
            // Start transaction
            await this.db.transaction(async (transactionalEntityManager)=>{
                user = await transactionalEntityManager.save(new MiUser({
                    id: this.idService.gen(),
                    avatarId: null,
                    bannerId: null,
                    lastFetchedAt: new Date(),
                    name: truncate(person.name, nameLength),
                    isLocked: person.manuallyApprovesFollowers,
                    movedToUri: person.movedTo,
                    movedAt: person.movedTo ? new Date() : null,
                    alsoKnownAs: person.alsoKnownAs,
                    isExplorable: person.discoverable,
                    username: person.preferredUsername,
                    usernameLower: person.preferredUsername?.toLowerCase(),
                    host,
                    inbox: person.inbox,
                    sharedInbox: person.sharedInbox ?? person.endpoints?.sharedInbox ?? null,
                    followersUri: person.followers ? getApId(person.followers) : undefined,
                    featured: person.featured ? getApId(person.featured) : undefined,
                    uri: person.id,
                    tags,
                    isBot,
                    isCat: person.isCat === true,
                    requireSigninToViewContents: person.requireSigninToViewContents === true,
                    makeNotesFollowersOnlyBefore: person.makeNotesFollowersOnlyBefore ?? null,
                    makeNotesHiddenBefore: person.makeNotesHiddenBefore ?? null,
                    emojis
                }));
                let _description = null;
                if (person._misskey_summary) {
                    _description = truncate(person._misskey_summary, summaryLength);
                } else if (person.summary) {
                    _description = this.apMfmService.htmlToMfm(truncate(person.summary, summaryLength), person.tag);
                }
                await transactionalEntityManager.save(new MiUserProfile({
                    userId: user.id,
                    description: _description,
                    followedMessage: person._misskey_followedMessage != null ? truncate(person._misskey_followedMessage, 256) : null,
                    url,
                    fields,
                    followingVisibility,
                    followersVisibility,
                    birthday: bday?.[0] ?? null,
                    location: person['vcard:Address'] ?? null,
                    userHost: host
                }));
                if (person.publicKey) {
                    await transactionalEntityManager.save(new MiUserPublickey({
                        userId: user.id,
                        keyId: person.publicKey.id,
                        keyPem: person.publicKey.publicKeyPem
                    }));
                }
            });
        } catch (e) {
            // duplicate key error
            if (isDuplicateKeyValueError(e)) {
                // /users/@a => /users/:id のように入力がaliasなときにエラーになることがあるのを対応
                const u = await this.usersRepository.findOneBy({
                    uri: person.id
                });
                if (u == null) throw new Error('already registered');
                user = u;
            } else {
                this.logger.error(e instanceof Error ? e : new Error(e));
                throw e;
            }
        }
        if (user == null) throw new Error('failed to create user: user is null');
        // Register to the cache
        this.cacheService.uriPersonCache.set(user.uri, user);
        // Register host
        if (this.meta.enableStatsForFederatedInstances) {
            this.federatedInstanceService.fetchOrRegister(host).then((i)=>{
                this.instancesRepository.increment({
                    id: i.id
                }, 'usersCount', 1);
                if (this.meta.enableChartsForFederatedInstances) {
                    this.instanceChart.newUser(i.host);
                }
                this.fetchInstanceMetadataService.fetchInstanceMetadata(i);
            });
        }
        this.usersChart.update(user, true);
        // ハッシュタグ更新
        this.hashtagService.updateUsertags(user, tags);
        //#region アバターとヘッダー画像をフェッチ
        try {
            const updates = await this.resolveAvatarAndBanner(user, person.icon, person.image);
            await this.usersRepository.update(user.id, updates);
            user = {
                ...user,
                ...updates
            };
            // Register to the cache
            this.cacheService.uriPersonCache.set(user.uri, user);
        } catch (err) {
            this.logger.error('error occurred while fetching user avatar/banner', {
                stack: err
            });
        }
        //#endregion
        await this.updateFeatured(user.id, resolver).catch((err)=>this.logger.error(err));
        return user;
    }
    /**
	 * Personの情報を更新します。
	 * Misskeyに対象のPersonが登録されていなければ無視します。
	 * もしアカウントの移行が確認された場合、アカウント移行処理を行います。
	 *
	 * @param uri URI of Person
	 * @param resolver Resolver
	 * @param hint Hint of Person object (この値が正当なPersonの場合、Remote resolveをせずに更新に利用します)
	 * @param movePreventUris ここに指定されたURIがPersonのmovedToに指定されていたり10回より多く回っている場合これ以上アカウント移行を行わない（無限ループ防止）
	 */ async updatePerson(uri, resolver, hint, movePreventUris = []) {
        if (typeof uri !== 'string') throw new Error('uri is not string');
        // URIがこのサーバーを指しているならスキップ
        if (this.utilityService.isUriLocal(uri)) return;
        //#region このサーバーに既に登録されているか
        const exist = await this.fetchPerson(uri);
        if (exist === null) return;
        //#endregion
        // eslint-disable-next-line no-param-reassign
        if (resolver == null) resolver = await this.apResolverService.createResolver();
        const object = hint ?? await resolver.resolve(uri);
        const person = this.validateActor(object, uri);
        this.logger.info(`Updating the Person: ${person.id}`);
        // カスタム絵文字取得
        const emojis = await this.apNoteService.extractEmojis(person.tag ?? [], exist.host).catch((e)=>{
            this.logger.info(`extractEmojis: ${e}`);
            return [];
        });
        const emojiNames = emojis.map((emoji)=>emoji.name);
        const fields = this.analyzeAttachments(person.attachment ?? []);
        const tags = extractApHashtags(person.tag).map(normalizeForSearch).splice(0, 32);
        const [followingVisibility, followersVisibility] = await Promise.all([
            this.isPublicCollection(person.following, resolver),
            this.isPublicCollection(person.followers, resolver)
        ].map((p)=>p.then((isPublic)=>isPublic ? 'public' : 'private').catch((err)=>{
                if (!(err instanceof StatusError) || err.isRetryable) {
                    this.logger.error('error occurred while fetching following/followers collection', {
                        stack: err
                    });
                    // Do not update the visibiility on transient errors.
                    return undefined;
                }
                return 'private';
            })));
        const bday = person['vcard:bday']?.match(/^\d{4}-\d{2}-\d{2}/);
        const url = getOneApHrefNullable(person.url);
        if (person.id == null) {
            throw new Error('Refusing to update person without id');
        }
        if (url != null) {
            if (!checkHttps(url)) {
                throw new Error('unexpected schema of person url: ' + url);
            }
            if (this.utilityService.punyHost(url) !== this.utilityService.punyHost(person.id)) {
                throw new Error(`person url <> uri host mismatch: ${url} <> ${person.id}`);
            }
        }
        const updates = {
            lastFetchedAt: new Date(),
            inbox: person.inbox,
            sharedInbox: person.sharedInbox ?? person.endpoints?.sharedInbox ?? null,
            followersUri: person.followers ? getApId(person.followers) : undefined,
            featured: person.featured ? getApId(person.featured) : undefined,
            emojis: emojiNames,
            name: truncate(person.name, nameLength),
            tags,
            isBot: getApType(object) === 'Service' || getApType(object) === 'Application',
            isCat: person.isCat === true,
            isLocked: person.manuallyApprovesFollowers,
            movedToUri: person.movedTo ?? null,
            alsoKnownAs: person.alsoKnownAs ?? null,
            isExplorable: person.discoverable,
            ...await this.resolveAvatarAndBanner(exist, person.icon, person.image).catch(()=>({}))
        };
        const moving = (()=>{
            // 移行先がない→ある
            if (exist.movedToUri === null && updates.movedToUri) return true;
            // 移行先がある→別のもの
            if (exist.movedToUri !== null && updates.movedToUri !== null && exist.movedToUri !== updates.movedToUri) return true;
            // 移行先がある→ない、ない→ないは無視
            return false;
        })();
        if (moving) updates.movedAt = new Date();
        // Update user
        if (!(await this.usersRepository.update({
            id: exist.id,
            isDeleted: false
        }, updates)).affected) {
            return 'skip';
        }
        if (person.publicKey) {
            await this.userPublickeysRepository.update({
                userId: exist.id
            }, {
                keyId: person.publicKey.id,
                keyPem: person.publicKey.publicKeyPem
            });
        }
        let _description = null;
        if (person._misskey_summary) {
            _description = truncate(person._misskey_summary, summaryLength);
        } else if (person.summary) {
            _description = this.apMfmService.htmlToMfm(truncate(person.summary, summaryLength), person.tag);
        }
        await this.userProfilesRepository.update({
            userId: exist.id
        }, {
            url,
            fields,
            description: _description,
            followedMessage: person._misskey_followedMessage != null ? truncate(person._misskey_followedMessage, 256) : null,
            followingVisibility,
            followersVisibility,
            birthday: bday?.[0] ?? null,
            location: person['vcard:Address'] ?? null
        });
        this.globalEventService.publishInternalEvent('remoteUserUpdated', {
            id: exist.id
        });
        // ハッシュタグ更新
        this.hashtagService.updateUsertags(exist, tags);
        // 該当ユーザーが既にフォロワーになっていた場合はFollowingもアップデートする
        await this.followingsRepository.update({
            followerId: exist.id
        }, {
            followerSharedInbox: person.sharedInbox ?? person.endpoints?.sharedInbox ?? null
        });
        await this.updateFeatured(exist.id, resolver).catch((err)=>this.logger.error(err));
        const updated = {
            ...exist,
            ...updates
        };
        this.cacheService.uriPersonCache.set(uri, updated);
        // 移行処理を行う
        if (updated.movedAt && // 初めて移行する場合はmovedAtがnullなので移行処理を許可
        (exist.movedAt == null || // 以前のmovingから14日以上経過した場合のみ移行処理を許可
        // （Mastodonのクールダウン期間は30日だが若干緩めに設定しておく）
        exist.movedAt.getTime() + 1000 * 60 * 60 * 24 * 14 < updated.movedAt.getTime())) {
            this.logger.info(`Start to process Move of @${updated.username}@${updated.host} (${uri})`);
            return this.processRemoteMove(updated, movePreventUris).then((result)=>{
                this.logger.info(`Processing Move Finished [${result}] @${updated.username}@${updated.host} (${uri})`);
                return result;
            }).catch((e)=>{
                this.logger.info(`Processing Move Failed @${updated.username}@${updated.host} (${uri})`, {
                    stack: e
                });
            });
        }
        return 'skip';
    }
    /**
	 * Personを解決します。
	 *
	 * Misskeyに対象のPersonが登録されていればそれを返し、そうでなければ
	 * リモートサーバーからフェッチしてMisskeyに登録しそれを返します。
	 */ async resolvePerson(uri, resolver) {
        //#region このサーバーに既に登録されていたらそれを返す
        const exist = await this.fetchPerson(uri);
        if (exist) return exist;
        //#endregion
        // リモートサーバーからフェッチしてきて登録
        // eslint-disable-next-line no-param-reassign
        if (resolver == null) resolver = await this.apResolverService.createResolver();
        return await this.createPerson(uri, resolver);
    }
    analyzeAttachments(attachments) {
        const fields = [];
        if (Array.isArray(attachments)) {
            for (const attachment of attachments.filter(isPropertyValue)){
                fields.push({
                    name: attachment.name,
                    value: this.mfmService.fromHtml(attachment.value)
                });
            }
        }
        return fields;
    }
    async updateFeatured(userId, resolver) {
        const user = await this.usersRepository.findOneByOrFail({
            id: userId,
            isDeleted: false
        });
        if (!this.userEntityService.isRemoteUser(user)) return;
        if (!user.featured) return;
        this.logger.info(`Updating the featured: ${user.uri}`);
        const _resolver = resolver ?? await this.apResolverService.createResolver();
        // Resolve to (Ordered)Collection Object
        const collection = await _resolver.resolveCollection(user.featured);
        if (!isCollectionOrOrderedCollection(collection)) throw new Error('Object is not Collection or OrderedCollection');
        // Resolve to Object(may be Note) arrays
        const unresolvedItems = isCollection(collection) ? collection.items : collection.orderedItems;
        const items = await Promise.all(toArray(unresolvedItems).map((x)=>_resolver.resolve(x)));
        // Resolve and regist Notes
        const limit = promiseLimit(2);
        const featuredNotes = await Promise.all(items.filter((item)=>getApType(item) === 'Note') // TODO: Noteでなくてもいいかも
        .slice(0, 5).map((item)=>limit(()=>this.apNoteService.resolveNote(item, {
                    resolver: _resolver,
                    sentFrom: new URL(user.uri)
                }))));
        await this.db.transaction(async (transactionalEntityManager)=>{
            await transactionalEntityManager.delete(MiUserNotePining, {
                userId: user.id
            });
            // とりあえずidを別の時間で生成して順番を維持
            let td = 0;
            for (const note of featuredNotes.filter((x)=>x != null)){
                td -= 1000;
                transactionalEntityManager.insert(MiUserNotePining, {
                    id: this.idService.gen(Date.now() + td),
                    userId: user.id,
                    noteId: note.id
                });
            }
        });
    }
    /**
	 * リモート由来のアカウント移行処理を行います
	 * @param src 移行元アカウント（リモートかつupdatePerson後である必要がある、というかこれ自体がupdatePersonで呼ばれる前提）
	 * @param movePreventUris ここに列挙されたURIにsrc.movedToUriが含まれる場合、移行処理はしない（無限ループ防止）
	 */ async processRemoteMove(src, movePreventUris = []) {
        if (!src.movedToUri) return 'skip: no movedToUri';
        if (src.uri === src.movedToUri) return 'skip: movedTo itself (src)'; // ？？？
        if (movePreventUris.length > 10) return 'skip: too many moves';
        // まずサーバー内で検索して様子見
        let dst = await this.fetchPerson(src.movedToUri);
        if (dst && this.userEntityService.isLocalUser(dst)) {
            // targetがローカルユーザーだった場合データベースから引っ張ってくる
            dst = await this.usersRepository.findOneByOrFail({
                uri: src.movedToUri
            });
        } else if (dst) {
            if (movePreventUris.includes(src.movedToUri)) return 'skip: circular move';
            // targetを見つけたことがあるならtargetをupdatePersonする
            await this.updatePerson(src.movedToUri, undefined, undefined, [
                ...movePreventUris,
                src.uri
            ]);
            dst = await this.fetchPerson(src.movedToUri) ?? dst;
        } else {
            if (this.utilityService.isUriLocal(src.movedToUri)) {
                // ローカルユーザーっぽいのにfetchPersonで見つからないということはmovedToUriが間違っている
                return 'failed: movedTo is local but not found';
            }
            // targetが知らない人だったらresolvePerson
            // (uriが存在しなかったり応答がなかったりする場合resolvePersonはthrow Errorする)
            dst = await this.resolvePerson(src.movedToUri);
        }
        if (dst.movedToUri === dst.uri) return 'skip: movedTo itself (dst)'; // ？？？
        if (src.movedToUri !== dst.uri) return 'skip: missmatch uri'; // ？？？
        if (dst.movedToUri === src.uri) return 'skip: dst.movedToUri === src.uri';
        if (!dst.alsoKnownAs || dst.alsoKnownAs.length === 0) {
            return 'skip: dst.alsoKnownAs is empty';
        }
        if (!dst.alsoKnownAs.includes(src.uri)) {
            return 'skip: alsoKnownAs does not include from.uri';
        }
        await this.accountMoveService.postMoveProcess(src, dst);
        return 'ok';
    }
    async isPublicCollection(collection, resolver) {
        if (collection) {
            const resolved = await resolver.resolveCollection(collection);
            if (resolved.first || resolved.items || resolved.orderedItems) {
                return true;
            }
        }
        return false;
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof IObject === "undefined" ? Object : IObject,
        String
    ]),
    _ts_metadata("design:returntype", typeof IActor === "undefined" ? Object : IActor)
], ApPersonService.prototype, "validateActor", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String
    ]),
    _ts_metadata("design:returntype", Promise)
], ApPersonService.prototype, "fetchPerson", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String,
        typeof Resolver === "undefined" ? Object : Resolver
    ]),
    _ts_metadata("design:returntype", Promise)
], ApPersonService.prototype, "createPerson", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String,
        Object,
        typeof IObject === "undefined" ? Object : IObject,
        Array
    ]),
    _ts_metadata("design:returntype", Promise)
], ApPersonService.prototype, "updatePerson", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String,
        typeof Resolver === "undefined" ? Object : Resolver
    ]),
    _ts_metadata("design:returntype", Promise)
], ApPersonService.prototype, "resolvePerson", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", Array)
], ApPersonService.prototype, "analyzeAttachments", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        typeof Resolver === "undefined" ? Object : Resolver
    ]),
    _ts_metadata("design:returntype", Promise)
], ApPersonService.prototype, "updateFeatured", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiRemoteUser === "undefined" ? Object : MiRemoteUser,
        Array
    ]),
    _ts_metadata("design:returntype", Promise)
], ApPersonService.prototype, "processRemoteMove", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        typeof Resolver === "undefined" ? Object : Resolver
    ]),
    _ts_metadata("design:returntype", Promise)
], ApPersonService.prototype, "isPublicCollection", null);
ApPersonService = _ts_decorate([
    Injectable(),
    _ts_param(1, Inject(DI.config)),
    _ts_param(2, Inject(DI.meta)),
    _ts_param(3, Inject(DI.db)),
    _ts_param(4, Inject(DI.usersRepository)),
    _ts_param(5, Inject(DI.userProfilesRepository)),
    _ts_param(6, Inject(DI.userPublickeysRepository)),
    _ts_param(7, Inject(DI.instancesRepository)),
    _ts_param(8, Inject(DI.followingsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof ModuleRef === "undefined" ? Object : ModuleRef,
        typeof Config === "undefined" ? Object : Config,
        typeof MiMeta === "undefined" ? Object : MiMeta,
        typeof DataSource === "undefined" ? Object : DataSource,
        typeof UsersRepository === "undefined" ? Object : UsersRepository,
        typeof UserProfilesRepository === "undefined" ? Object : UserProfilesRepository,
        typeof UserPublickeysRepository === "undefined" ? Object : UserPublickeysRepository,
        typeof InstancesRepository === "undefined" ? Object : InstancesRepository,
        typeof FollowingsRepository === "undefined" ? Object : FollowingsRepository,
        typeof RoleService === "undefined" ? Object : RoleService
    ])
], ApPersonService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9jb3JlL2FjdGl2aXR5cHViL21vZGVscy9BcFBlcnNvblNlcnZpY2UudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCBwcm9taXNlTGltaXQgZnJvbSAncHJvbWlzZS1saW1pdCc7XG5pbXBvcnQgeyBEYXRhU291cmNlIH0gZnJvbSAndHlwZW9ybSc7XG5pbXBvcnQgeyBNb2R1bGVSZWYgfSBmcm9tICdAbmVzdGpzL2NvcmUnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHR5cGUgeyBGb2xsb3dpbmdzUmVwb3NpdG9yeSwgSW5zdGFuY2VzUmVwb3NpdG9yeSwgTWlNZXRhLCBVc2VyUHJvZmlsZXNSZXBvc2l0b3J5LCBVc2VyUHVibGlja2V5c1JlcG9zaXRvcnksIFVzZXJzUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHR5cGUgeyBDb25maWcgfSBmcm9tICdAL2NvbmZpZy5qcyc7XG5pbXBvcnQgdHlwZSB7IE1pTG9jYWxVc2VyLCBNaVJlbW90ZVVzZXIgfSBmcm9tICdAL21vZGVscy9Vc2VyLmpzJztcbmltcG9ydCB7IE1pVXNlciB9IGZyb20gJ0AvbW9kZWxzL1VzZXIuanMnO1xuaW1wb3J0IHsgdHJ1bmNhdGUgfSBmcm9tICdAL21pc2MvdHJ1bmNhdGUuanMnO1xuaW1wb3J0IHR5cGUgeyBDYWNoZVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvQ2FjaGVTZXJ2aWNlLmpzJztcbmltcG9ydCB7IG5vcm1hbGl6ZUZvclNlYXJjaCB9IGZyb20gJ0AvbWlzYy9ub3JtYWxpemUtZm9yLXNlYXJjaC5qcyc7XG5pbXBvcnQgeyBpc0R1cGxpY2F0ZUtleVZhbHVlRXJyb3IgfSBmcm9tICdAL21pc2MvaXMtZHVwbGljYXRlLWtleS12YWx1ZS1lcnJvci5qcyc7XG5pbXBvcnQgdHlwZSBMb2dnZXIgZnJvbSAnQC9sb2dnZXIuanMnO1xuaW1wb3J0IHR5cGUgeyBNaU5vdGUgfSBmcm9tICdAL21vZGVscy9Ob3RlLmpzJztcbmltcG9ydCB0eXBlIHsgSWRTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0lkU2VydmljZS5qcyc7XG5pbXBvcnQgdHlwZSB7IE1mbVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvTWZtU2VydmljZS5qcyc7XG5pbXBvcnQgeyB0b0FycmF5IH0gZnJvbSAnQC9taXNjL3ByZWx1ZGUvYXJyYXkuanMnO1xuaW1wb3J0IHR5cGUgeyBHbG9iYWxFdmVudFNlcnZpY2UgfSBmcm9tICdAL2NvcmUvR2xvYmFsRXZlbnRTZXJ2aWNlLmpzJztcbmltcG9ydCB0eXBlIHsgRmVkZXJhdGVkSW5zdGFuY2VTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0ZlZGVyYXRlZEluc3RhbmNlU2VydmljZS5qcyc7XG5pbXBvcnQgdHlwZSB7IEZldGNoSW5zdGFuY2VNZXRhZGF0YVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvRmV0Y2hJbnN0YW5jZU1ldGFkYXRhU2VydmljZS5qcyc7XG5pbXBvcnQgeyBNaVVzZXJQcm9maWxlIH0gZnJvbSAnQC9tb2RlbHMvVXNlclByb2ZpbGUuanMnO1xuaW1wb3J0IHsgTWlVc2VyUHVibGlja2V5IH0gZnJvbSAnQC9tb2RlbHMvVXNlclB1YmxpY2tleS5qcyc7XG5pbXBvcnQgdHlwZSBVc2Vyc0NoYXJ0IGZyb20gJ0AvY29yZS9jaGFydC9jaGFydHMvdXNlcnMuanMnO1xuaW1wb3J0IHR5cGUgSW5zdGFuY2VDaGFydCBmcm9tICdAL2NvcmUvY2hhcnQvY2hhcnRzL2luc3RhbmNlLmpzJztcbmltcG9ydCB0eXBlIHsgSGFzaHRhZ1NlcnZpY2UgfSBmcm9tICdAL2NvcmUvSGFzaHRhZ1NlcnZpY2UuanMnO1xuaW1wb3J0IHsgTWlVc2VyTm90ZVBpbmluZyB9IGZyb20gJ0AvbW9kZWxzL1VzZXJOb3RlUGluaW5nLmpzJztcbmltcG9ydCB7IFN0YXR1c0Vycm9yIH0gZnJvbSAnQC9taXNjL3N0YXR1cy1lcnJvci5qcyc7XG5pbXBvcnQgdHlwZSB7IFV0aWxpdHlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1V0aWxpdHlTZXJ2aWNlLmpzJztcbmltcG9ydCB0eXBlIHsgVXNlckVudGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvZW50aXRpZXMvVXNlckVudGl0eVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgYmluZFRoaXMgfSBmcm9tICdAL2RlY29yYXRvcnMuanMnO1xuaW1wb3J0IHsgUm9sZVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvUm9sZVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgRHJpdmVGaWxlRW50aXR5U2VydmljZSB9IGZyb20gJ0AvY29yZS9lbnRpdGllcy9Ecml2ZUZpbGVFbnRpdHlTZXJ2aWNlLmpzJztcbmltcG9ydCB0eXBlIHsgQWNjb3VudE1vdmVTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0FjY291bnRNb3ZlU2VydmljZS5qcyc7XG5pbXBvcnQgeyBjaGVja0h0dHBzIH0gZnJvbSAnQC9taXNjL2NoZWNrLWh0dHBzLmpzJztcbmltcG9ydCB7IGdldEFwSWQsIGdldEFwVHlwZSwgZ2V0T25lQXBIcmVmTnVsbGFibGUsIGlzQWN0b3IsIGlzQ29sbGVjdGlvbiwgaXNDb2xsZWN0aW9uT3JPcmRlcmVkQ29sbGVjdGlvbiwgaXNQcm9wZXJ0eVZhbHVlIH0gZnJvbSAnLi4vdHlwZS5qcyc7XG5pbXBvcnQgeyBleHRyYWN0QXBIYXNodGFncyB9IGZyb20gJy4vdGFnLmpzJztcbmltcG9ydCB0eXBlIHsgT25Nb2R1bGVJbml0IH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHR5cGUgeyBBcE5vdGVTZXJ2aWNlIH0gZnJvbSAnLi9BcE5vdGVTZXJ2aWNlLmpzJztcbmltcG9ydCB0eXBlIHsgQXBNZm1TZXJ2aWNlIH0gZnJvbSAnLi4vQXBNZm1TZXJ2aWNlLmpzJztcbmltcG9ydCB0eXBlIHsgQXBSZXNvbHZlclNlcnZpY2UsIFJlc29sdmVyIH0gZnJvbSAnLi4vQXBSZXNvbHZlclNlcnZpY2UuanMnO1xuaW1wb3J0IHR5cGUgeyBBcExvZ2dlclNlcnZpY2UgfSBmcm9tICcuLi9BcExvZ2dlclNlcnZpY2UuanMnO1xuXG5pbXBvcnQgdHlwZSB7IEFwSW1hZ2VTZXJ2aWNlIH0gZnJvbSAnLi9BcEltYWdlU2VydmljZS5qcyc7XG5pbXBvcnQgdHlwZSB7IElBY3RvciwgSUNvbGxlY3Rpb24sIElPYmplY3QsIElPcmRlcmVkQ29sbGVjdGlvbiB9IGZyb20gJy4uL3R5cGUuanMnO1xuXG5jb25zdCBuYW1lTGVuZ3RoID0gMTI4O1xuY29uc3Qgc3VtbWFyeUxlbmd0aCA9IDIwNDg7XG5cbnR5cGUgRmllbGQgPSBSZWNvcmQ8J25hbWUnIHwgJ3ZhbHVlJywgc3RyaW5nPjtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGNsYXNzIEFwUGVyc29uU2VydmljZSBpbXBsZW1lbnRzIE9uTW9kdWxlSW5pdCB7XG5cdHByaXZhdGUgdXRpbGl0eVNlcnZpY2U6IFV0aWxpdHlTZXJ2aWNlO1xuXHRwcml2YXRlIHVzZXJFbnRpdHlTZXJ2aWNlOiBVc2VyRW50aXR5U2VydmljZTtcblx0cHJpdmF0ZSBkcml2ZUZpbGVFbnRpdHlTZXJ2aWNlOiBEcml2ZUZpbGVFbnRpdHlTZXJ2aWNlO1xuXHRwcml2YXRlIGlkU2VydmljZTogSWRTZXJ2aWNlO1xuXHRwcml2YXRlIGdsb2JhbEV2ZW50U2VydmljZTogR2xvYmFsRXZlbnRTZXJ2aWNlO1xuXHRwcml2YXRlIGZlZGVyYXRlZEluc3RhbmNlU2VydmljZTogRmVkZXJhdGVkSW5zdGFuY2VTZXJ2aWNlO1xuXHRwcml2YXRlIGZldGNoSW5zdGFuY2VNZXRhZGF0YVNlcnZpY2U6IEZldGNoSW5zdGFuY2VNZXRhZGF0YVNlcnZpY2U7XG5cdHByaXZhdGUgY2FjaGVTZXJ2aWNlOiBDYWNoZVNlcnZpY2U7XG5cdHByaXZhdGUgYXBSZXNvbHZlclNlcnZpY2U6IEFwUmVzb2x2ZXJTZXJ2aWNlO1xuXHRwcml2YXRlIGFwTm90ZVNlcnZpY2U6IEFwTm90ZVNlcnZpY2U7XG5cdHByaXZhdGUgYXBJbWFnZVNlcnZpY2U6IEFwSW1hZ2VTZXJ2aWNlO1xuXHRwcml2YXRlIGFwTWZtU2VydmljZTogQXBNZm1TZXJ2aWNlO1xuXHRwcml2YXRlIG1mbVNlcnZpY2U6IE1mbVNlcnZpY2U7XG5cdHByaXZhdGUgaGFzaHRhZ1NlcnZpY2U6IEhhc2h0YWdTZXJ2aWNlO1xuXHRwcml2YXRlIHVzZXJzQ2hhcnQ6IFVzZXJzQ2hhcnQ7XG5cdHByaXZhdGUgaW5zdGFuY2VDaGFydDogSW5zdGFuY2VDaGFydDtcblx0cHJpdmF0ZSBhcExvZ2dlclNlcnZpY2U6IEFwTG9nZ2VyU2VydmljZTtcblx0cHJpdmF0ZSBhY2NvdW50TW92ZVNlcnZpY2U6IEFjY291bnRNb3ZlU2VydmljZTtcblx0cHJpdmF0ZSBsb2dnZXI6IExvZ2dlcjtcblxuXHRjb25zdHJ1Y3Rvcihcblx0XHRwcml2YXRlIG1vZHVsZVJlZjogTW9kdWxlUmVmLFxuXG5cdFx0QEluamVjdChESS5jb25maWcpXG5cdFx0cHJpdmF0ZSBjb25maWc6IENvbmZpZyxcblxuXHRcdEBJbmplY3QoREkubWV0YSlcblx0XHRwcml2YXRlIG1ldGE6IE1pTWV0YSxcblxuXHRcdEBJbmplY3QoREkuZGIpXG5cdFx0cHJpdmF0ZSBkYjogRGF0YVNvdXJjZSxcblxuXHRcdEBJbmplY3QoREkudXNlcnNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgdXNlcnNSZXBvc2l0b3J5OiBVc2Vyc1JlcG9zaXRvcnksXG5cblx0XHRASW5qZWN0KERJLnVzZXJQcm9maWxlc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSB1c2VyUHJvZmlsZXNSZXBvc2l0b3J5OiBVc2VyUHJvZmlsZXNSZXBvc2l0b3J5LFxuXG5cdFx0QEluamVjdChESS51c2VyUHVibGlja2V5c1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSB1c2VyUHVibGlja2V5c1JlcG9zaXRvcnk6IFVzZXJQdWJsaWNrZXlzUmVwb3NpdG9yeSxcblxuXHRcdEBJbmplY3QoREkuaW5zdGFuY2VzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIGluc3RhbmNlc1JlcG9zaXRvcnk6IEluc3RhbmNlc1JlcG9zaXRvcnksXG5cblx0XHRASW5qZWN0KERJLmZvbGxvd2luZ3NSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgZm9sbG93aW5nc1JlcG9zaXRvcnk6IEZvbGxvd2luZ3NSZXBvc2l0b3J5LFxuXG5cdFx0cHJpdmF0ZSByb2xlU2VydmljZTogUm9sZVNlcnZpY2UsXG5cdCkge1xuXHR9XG5cblx0b25Nb2R1bGVJbml0KCk6IHZvaWQge1xuXHRcdHRoaXMudXRpbGl0eVNlcnZpY2UgPSB0aGlzLm1vZHVsZVJlZi5nZXQoJ1V0aWxpdHlTZXJ2aWNlJyk7XG5cdFx0dGhpcy51c2VyRW50aXR5U2VydmljZSA9IHRoaXMubW9kdWxlUmVmLmdldCgnVXNlckVudGl0eVNlcnZpY2UnKTtcblx0XHR0aGlzLmRyaXZlRmlsZUVudGl0eVNlcnZpY2UgPSB0aGlzLm1vZHVsZVJlZi5nZXQoJ0RyaXZlRmlsZUVudGl0eVNlcnZpY2UnKTtcblx0XHR0aGlzLmlkU2VydmljZSA9IHRoaXMubW9kdWxlUmVmLmdldCgnSWRTZXJ2aWNlJyk7XG5cdFx0dGhpcy5nbG9iYWxFdmVudFNlcnZpY2UgPSB0aGlzLm1vZHVsZVJlZi5nZXQoJ0dsb2JhbEV2ZW50U2VydmljZScpO1xuXHRcdHRoaXMuZmVkZXJhdGVkSW5zdGFuY2VTZXJ2aWNlID0gdGhpcy5tb2R1bGVSZWYuZ2V0KCdGZWRlcmF0ZWRJbnN0YW5jZVNlcnZpY2UnKTtcblx0XHR0aGlzLmZldGNoSW5zdGFuY2VNZXRhZGF0YVNlcnZpY2UgPSB0aGlzLm1vZHVsZVJlZi5nZXQoJ0ZldGNoSW5zdGFuY2VNZXRhZGF0YVNlcnZpY2UnKTtcblx0XHR0aGlzLmNhY2hlU2VydmljZSA9IHRoaXMubW9kdWxlUmVmLmdldCgnQ2FjaGVTZXJ2aWNlJyk7XG5cdFx0dGhpcy5hcFJlc29sdmVyU2VydmljZSA9IHRoaXMubW9kdWxlUmVmLmdldCgnQXBSZXNvbHZlclNlcnZpY2UnKTtcblx0XHR0aGlzLmFwTm90ZVNlcnZpY2UgPSB0aGlzLm1vZHVsZVJlZi5nZXQoJ0FwTm90ZVNlcnZpY2UnKTtcblx0XHR0aGlzLmFwSW1hZ2VTZXJ2aWNlID0gdGhpcy5tb2R1bGVSZWYuZ2V0KCdBcEltYWdlU2VydmljZScpO1xuXHRcdHRoaXMuYXBNZm1TZXJ2aWNlID0gdGhpcy5tb2R1bGVSZWYuZ2V0KCdBcE1mbVNlcnZpY2UnKTtcblx0XHR0aGlzLm1mbVNlcnZpY2UgPSB0aGlzLm1vZHVsZVJlZi5nZXQoJ01mbVNlcnZpY2UnKTtcblx0XHR0aGlzLmhhc2h0YWdTZXJ2aWNlID0gdGhpcy5tb2R1bGVSZWYuZ2V0KCdIYXNodGFnU2VydmljZScpO1xuXHRcdHRoaXMudXNlcnNDaGFydCA9IHRoaXMubW9kdWxlUmVmLmdldCgnVXNlcnNDaGFydCcpO1xuXHRcdHRoaXMuaW5zdGFuY2VDaGFydCA9IHRoaXMubW9kdWxlUmVmLmdldCgnSW5zdGFuY2VDaGFydCcpO1xuXHRcdHRoaXMuYXBMb2dnZXJTZXJ2aWNlID0gdGhpcy5tb2R1bGVSZWYuZ2V0KCdBcExvZ2dlclNlcnZpY2UnKTtcblx0XHR0aGlzLmFjY291bnRNb3ZlU2VydmljZSA9IHRoaXMubW9kdWxlUmVmLmdldCgnQWNjb3VudE1vdmVTZXJ2aWNlJyk7XG5cdFx0dGhpcy5sb2dnZXIgPSB0aGlzLmFwTG9nZ2VyU2VydmljZS5sb2dnZXI7XG5cdH1cblxuXHQvKipcblx0ICogVmFsaWRhdGUgYW5kIGNvbnZlcnQgdG8gYWN0b3Igb2JqZWN0XG5cdCAqIEBwYXJhbSB4IEZldGNoZWQgb2JqZWN0XG5cdCAqIEBwYXJhbSB1cmkgRmV0Y2ggdGFyZ2V0IFVSSVxuXHQgKi9cblx0QGJpbmRUaGlzXG5cdHByaXZhdGUgdmFsaWRhdGVBY3Rvcih4OiBJT2JqZWN0LCB1cmk6IHN0cmluZyk6IElBY3RvciB7XG5cdFx0Y29uc3QgZXhwZWN0SG9zdCA9IHRoaXMudXRpbGl0eVNlcnZpY2UucHVueUhvc3QodXJpKTtcblxuXHRcdGlmICghaXNBY3Rvcih4KSkge1xuXHRcdFx0dGhyb3cgbmV3IEVycm9yKGBpbnZhbGlkIEFjdG9yIHR5cGUgJyR7eC50eXBlfSdgKTtcblx0XHR9XG5cblx0XHRpZiAoISh0eXBlb2YgeC5pZCA9PT0gJ3N0cmluZycgJiYgeC5pZC5sZW5ndGggPiAwKSkge1xuXHRcdFx0dGhyb3cgbmV3IEVycm9yKCdpbnZhbGlkIEFjdG9yOiB3cm9uZyBpZCcpO1xuXHRcdH1cblxuXHRcdGlmICghKHR5cGVvZiB4LmluYm94ID09PSAnc3RyaW5nJyAmJiB4LmluYm94Lmxlbmd0aCA+IDApKSB7XG5cdFx0XHR0aHJvdyBuZXcgRXJyb3IoJ2ludmFsaWQgQWN0b3I6IHdyb25nIGluYm94Jyk7XG5cdFx0fVxuXG5cdFx0aWYgKHRoaXMudXRpbGl0eVNlcnZpY2UucHVueUhvc3QoeC5pbmJveCkgIT09IGV4cGVjdEhvc3QpIHtcblx0XHRcdHRocm93IG5ldyBFcnJvcignaW52YWxpZCBBY3RvcjogaW5ib3ggaGFzIGRpZmZlcmVudCBob3N0Jyk7XG5cdFx0fVxuXG5cdFx0Y29uc3Qgc2hhcmVkSW5ib3hPYmplY3QgPSB4LnNoYXJlZEluYm94ID8/ICh4LmVuZHBvaW50cyA/IHguZW5kcG9pbnRzLnNoYXJlZEluYm94IDogdW5kZWZpbmVkKTtcblx0XHRpZiAoc2hhcmVkSW5ib3hPYmplY3QgIT0gbnVsbCkge1xuXHRcdFx0Y29uc3Qgc2hhcmVkSW5ib3ggPSBnZXRBcElkKHNoYXJlZEluYm94T2JqZWN0KTtcblx0XHRcdGlmICghKHR5cGVvZiBzaGFyZWRJbmJveCA9PT0gJ3N0cmluZycgJiYgc2hhcmVkSW5ib3gubGVuZ3RoID4gMCAmJiBuZXcgVVJMKHNoYXJlZEluYm94KS5ob3N0ID09PSBleHBlY3RIb3N0KSkge1xuXHRcdFx0XHR0aGlzLmxvZ2dlci53YXJuKGBpbnZhbGlkIEFjdG9yOiBza2lwcGluZyB3cm9uZyBzaGFyZWQgaW5ib3gsIGV4cGVjdGVkIGhvc3Q6ICR7ZXhwZWN0SG9zdH0sIGFjdHVhbCBVUkw6ICR7c2hhcmVkSW5ib3h9YCk7XG5cdFx0XHRcdHguc2hhcmVkSW5ib3ggPSB1bmRlZmluZWQ7XG5cdFx0XHRcdGlmICh4LmVuZHBvaW50cz8uc2hhcmVkSW5ib3gpIHtcblx0XHRcdFx0XHR4LmVuZHBvaW50cy5zaGFyZWRJbmJveCA9IHVuZGVmaW5lZDtcblx0XHRcdFx0fVxuXHRcdFx0fVxuXHRcdH1cblxuXHRcdGZvciAoY29uc3QgY29sbGVjdGlvbiBvZiBbJ291dGJveCcsICdmb2xsb3dlcnMnLCAnZm9sbG93aW5nJ10gYXMgKGtleW9mIElBY3RvcilbXSkge1xuXHRcdFx0Y29uc3QgeENvbGxlY3Rpb24gPSAoeCBhcyBJQWN0b3IpW2NvbGxlY3Rpb25dO1xuXHRcdFx0aWYgKHhDb2xsZWN0aW9uICE9IG51bGwpIHtcblx0XHRcdFx0Y29uc3QgY29sbGVjdGlvblVyaSA9IGdldEFwSWQoeENvbGxlY3Rpb24pO1xuXHRcdFx0XHRpZiAodHlwZW9mIGNvbGxlY3Rpb25VcmkgPT09ICdzdHJpbmcnICYmIGNvbGxlY3Rpb25VcmkubGVuZ3RoID4gMCkge1xuXHRcdFx0XHRcdGlmICh0aGlzLnV0aWxpdHlTZXJ2aWNlLnB1bnlIb3N0KGNvbGxlY3Rpb25VcmkpICE9PSBleHBlY3RIb3N0KSB7XG5cdFx0XHRcdFx0XHR0aHJvdyBuZXcgRXJyb3IoYGludmFsaWQgQWN0b3I6ICR7Y29sbGVjdGlvbn0gaGFzIGRpZmZlcmVudCBob3N0YCk7XG5cdFx0XHRcdFx0fVxuXHRcdFx0XHR9IGVsc2UgaWYgKGNvbGxlY3Rpb25VcmkgIT0gbnVsbCkge1xuXHRcdFx0XHRcdHRocm93IG5ldyBFcnJvcihgaW52YWxpZCBBY3Rvcjogd3JvbmcgJHtjb2xsZWN0aW9ufWApO1xuXHRcdFx0XHR9XG5cdFx0XHR9XG5cdFx0fVxuXG5cdFx0aWYgKCEodHlwZW9mIHgucHJlZmVycmVkVXNlcm5hbWUgPT09ICdzdHJpbmcnICYmIHgucHJlZmVycmVkVXNlcm5hbWUubGVuZ3RoID4gMCAmJiB4LnByZWZlcnJlZFVzZXJuYW1lLmxlbmd0aCA8PSAxMjggJiYgL15cXHcoW1xcdy0uXSpcXHcpPyQvLnRlc3QoeC5wcmVmZXJyZWRVc2VybmFtZSkpKSB7XG5cdFx0XHR0aHJvdyBuZXcgRXJyb3IoJ2ludmFsaWQgQWN0b3I6IHdyb25nIHVzZXJuYW1lJyk7XG5cdFx0fVxuXG5cdFx0Ly8gVGhlc2UgZmllbGRzIGFyZSBvbmx5IGluZm9ybWF0aW9uYWwsIGFuZCBzb21lIEFQIHNvZnR3YXJlIGFsbG93cyB0aGVzZVxuXHRcdC8vIGZpZWxkcyB0byBiZSB2ZXJ5IGxvbmcuIElmIHRoZXkgYXJlIHRvbyBsb25nLCB3ZSBjdXQgdGhlbSBvZmYuIFRoaXMgd2F5XG5cdFx0Ly8gd2UgY2FuIGF0IGxlYXN0IHNlZSB0aGVzZSB1c2VycyBhbmQgdGhlaXIgYWN0aXZpdGllcy5cblx0XHRpZiAoeC5uYW1lKSB7XG5cdFx0XHRpZiAoISh0eXBlb2YgeC5uYW1lID09PSAnc3RyaW5nJyAmJiB4Lm5hbWUubGVuZ3RoID4gMCkpIHtcblx0XHRcdFx0dGhyb3cgbmV3IEVycm9yKCdpbnZhbGlkIEFjdG9yOiB3cm9uZyBuYW1lJyk7XG5cdFx0XHR9XG5cdFx0XHR4Lm5hbWUgPSB0cnVuY2F0ZSh4Lm5hbWUsIG5hbWVMZW5ndGgpO1xuXHRcdH0gZWxzZSBpZiAoeC5uYW1lID09PSAnJykge1xuXHRcdFx0Ly8gTWFzdG9kb24gZW1pdHMgZW1wdHkgc3RyaW5nIHdoZW4gdGhlIG5hbWUgaXMgbm90IHNldC5cblx0XHRcdHgubmFtZSA9IHVuZGVmaW5lZDtcblx0XHR9XG5cdFx0aWYgKHguc3VtbWFyeSkge1xuXHRcdFx0aWYgKCEodHlwZW9mIHguc3VtbWFyeSA9PT0gJ3N0cmluZycgJiYgeC5zdW1tYXJ5Lmxlbmd0aCA+IDApKSB7XG5cdFx0XHRcdHRocm93IG5ldyBFcnJvcignaW52YWxpZCBBY3Rvcjogd3Jvbmcgc3VtbWFyeScpO1xuXHRcdFx0fVxuXHRcdFx0eC5zdW1tYXJ5ID0gdHJ1bmNhdGUoeC5zdW1tYXJ5LCBzdW1tYXJ5TGVuZ3RoKTtcblx0XHR9XG5cblx0XHRjb25zdCBpZEhvc3QgPSB0aGlzLnV0aWxpdHlTZXJ2aWNlLnB1bnlIb3N0KHguaWQpO1xuXHRcdGlmIChpZEhvc3QgIT09IGV4cGVjdEhvc3QpIHtcblx0XHRcdHRocm93IG5ldyBFcnJvcignaW52YWxpZCBBY3RvcjogaWQgaGFzIGRpZmZlcmVudCBob3N0Jyk7XG5cdFx0fVxuXG5cdFx0aWYgKHgucHVibGljS2V5KSB7XG5cdFx0XHRpZiAodHlwZW9mIHgucHVibGljS2V5LmlkICE9PSAnc3RyaW5nJykge1xuXHRcdFx0XHR0aHJvdyBuZXcgRXJyb3IoJ2ludmFsaWQgQWN0b3I6IHB1YmxpY0tleS5pZCBpcyBub3QgYSBzdHJpbmcnKTtcblx0XHRcdH1cblxuXHRcdFx0Y29uc3QgcHVibGljS2V5SWRIb3N0ID0gdGhpcy51dGlsaXR5U2VydmljZS5wdW55SG9zdCh4LnB1YmxpY0tleS5pZCk7XG5cdFx0XHRpZiAocHVibGljS2V5SWRIb3N0ICE9PSBleHBlY3RIb3N0KSB7XG5cdFx0XHRcdHRocm93IG5ldyBFcnJvcignaW52YWxpZCBBY3RvcjogcHVibGljS2V5LmlkIGhhcyBkaWZmZXJlbnQgaG9zdCcpO1xuXHRcdFx0fVxuXHRcdH1cblxuXHRcdHJldHVybiB4O1xuXHR9XG5cblx0LyoqXG5cdCAqIHVyaeOBi+OCiVVzZXIoUGVyc29uKeOCkuODleOCp+ODg+ODgeOBl+OBvuOBmeOAglxuXHQgKlxuXHQgKiBNaXNza2V544Gr5a++6LGh44GuUGVyc29u44GM55m76Yyy44GV44KM44Gm44GE44KM44Gw44Gd44KM44KS6L+U44GX44CB55m76Yyy44GM44Gq44GR44KM44GwbnVsbOOCkui/lOOBl+OBvuOBmeOAglxuXHQgKi9cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBmZXRjaFBlcnNvbih1cmk6IHN0cmluZyk6IFByb21pc2U8TWlMb2NhbFVzZXIgfCBNaVJlbW90ZVVzZXIgfCBudWxsPiB7XG5cdFx0Y29uc3QgY2FjaGVkID0gdGhpcy5jYWNoZVNlcnZpY2UudXJpUGVyc29uQ2FjaGUuZ2V0KHVyaSkgYXMgTWlMb2NhbFVzZXIgfCBNaVJlbW90ZVVzZXIgfCBudWxsIHwgdW5kZWZpbmVkO1xuXHRcdGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG5cblx0XHQvLyBVUknjgYzjgZPjga7jgrXjg7zjg5Djg7zjgpLmjIfjgZfjgabjgYTjgovjgarjgonjg4fjg7zjgr/jg5njg7zjgrnjgYvjgonjg5Xjgqfjg4Pjg4Fcblx0XHRpZiAodXJpLnN0YXJ0c1dpdGgoYCR7dGhpcy5jb25maWcudXJsfS9gKSkge1xuXHRcdFx0Y29uc3QgaWQgPSB1cmkuc3BsaXQoJy8nKS5wb3AoKTtcblx0XHRcdGNvbnN0IHUgPSBhd2FpdCB0aGlzLnVzZXJzUmVwb3NpdG9yeS5maW5kT25lQnkoeyBpZCB9KSBhcyBNaUxvY2FsVXNlciB8IG51bGw7XG5cdFx0XHRpZiAodSkgdGhpcy5jYWNoZVNlcnZpY2UudXJpUGVyc29uQ2FjaGUuc2V0KHVyaSwgdSk7XG5cdFx0XHRyZXR1cm4gdTtcblx0XHR9XG5cblx0XHQvLyNyZWdpb24g44GT44Gu44K144O844OQ44O844Gr5pei44Gr55m76Yyy44GV44KM44Gm44GE44Gf44KJ44Gd44KM44KS6L+U44GZXG5cdFx0Y29uc3QgZXhpc3QgPSBhd2FpdCB0aGlzLnVzZXJzUmVwb3NpdG9yeS5maW5kT25lQnkoeyB1cmkgfSkgYXMgTWlMb2NhbFVzZXIgfCBNaVJlbW90ZVVzZXIgfCBudWxsO1xuXG5cdFx0aWYgKGV4aXN0KSB7XG5cdFx0XHR0aGlzLmNhY2hlU2VydmljZS51cmlQZXJzb25DYWNoZS5zZXQodXJpLCBleGlzdCk7XG5cdFx0XHRyZXR1cm4gZXhpc3Q7XG5cdFx0fVxuXHRcdC8vI2VuZHJlZ2lvblxuXG5cdFx0cmV0dXJuIG51bGw7XG5cdH1cblxuXHRwcml2YXRlIGFzeW5jIHJlc29sdmVBdmF0YXJBbmRCYW5uZXIodXNlcjogTWlSZW1vdGVVc2VyLCBpY29uOiBhbnksIGltYWdlOiBhbnkpOiBQcm9taXNlPFBhcnRpYWw8UGljazxNaVJlbW90ZVVzZXIsICdhdmF0YXJJZCcgfCAnYmFubmVySWQnIHwgJ2F2YXRhclVybCcgfCAnYmFubmVyVXJsJyB8ICdhdmF0YXJCbHVyaGFzaCcgfCAnYmFubmVyQmx1cmhhc2gnPj4+IHtcblx0XHRpZiAodXNlciA9PSBudWxsKSB0aHJvdyBuZXcgRXJyb3IoJ2ZhaWxlZCB0byBjcmVhdGUgdXNlcjogdXNlciBpcyBudWxsJyk7XG5cblx0XHRjb25zdCBbYXZhdGFyLCBiYW5uZXJdID0gYXdhaXQgUHJvbWlzZS5hbGwoW2ljb24sIGltYWdlXS5tYXAoaW1nID0+IHtcblx0XHRcdC8vIGljb24gYW5kIGltYWdlIG1heSBiZSBhcnJheXNcblx0XHRcdC8vIHNlZSBodHRwczovL3d3dy53My5vcmcvVFIvYWN0aXZpdHlzdHJlYW1zLXZvY2FidWxhcnkvI2Rmbi1pY29uXG5cdFx0XHRpZiAoQXJyYXkuaXNBcnJheShpbWcpKSB7XG5cdFx0XHRcdGltZyA9IGltZy5maW5kKGl0ZW0gPT4gaXRlbSAmJiBpdGVtLnVybCkgPz8gbnVsbDtcblx0XHRcdH1cblxuXHRcdFx0Ly8gaWYgd2UgaGF2ZSBhbiBleHBsaWNpdGx5IG1pc3NpbmcgaW1hZ2UsIHJldHVybiBhblxuXHRcdFx0Ly8gZXhwbGljaXRseS1udWxsIHNldCBvZiB2YWx1ZXNcblx0XHRcdGlmICgoaW1nID09IG51bGwpIHx8ICh0eXBlb2YgaW1nID09PSAnb2JqZWN0JyAmJiBpbWcudXJsID09IG51bGwpKSB7XG5cdFx0XHRcdHJldHVybiB7IGlkOiBudWxsLCB1cmw6IG51bGwsIGJsdXJoYXNoOiBudWxsIH07XG5cdFx0XHR9XG5cblx0XHRcdHJldHVybiB0aGlzLmFwSW1hZ2VTZXJ2aWNlLnJlc29sdmVJbWFnZSh1c2VyLCBpbWcpLmNhdGNoKCgpID0+IG51bGwpO1xuXHRcdH0pKTtcblxuXHRcdGlmICgoKGF2YXRhciAhPSBudWxsICYmIGF2YXRhci5pZCAhPSBudWxsKSB8fCAoYmFubmVyICE9IG51bGwgJiYgYmFubmVyLmlkICE9IG51bGwpKVxuXHRcdFx0XHQmJiAhKGF3YWl0IHRoaXMucm9sZVNlcnZpY2UuZ2V0VXNlclBvbGljaWVzKHVzZXIuaWQpKS5jYW5VcGRhdGVCaW9NZWRpYSkge1xuXHRcdFx0cmV0dXJuIHt9O1xuXHRcdH1cblxuXHRcdC8qXG5cdFx0XHR3ZSBkb24ndCB3YW50IHRvIHJldHVybiBudWxscyBvbiBlcnJvcnMhIGlmIHRoZSBkYXRhYmFzZSBmaWVsZHNcblx0XHRcdGFyZSBhbHJlYWR5IG51bGwsIG5vdGhpbmcgY2hhbmdlczsgaWYgdGhlIGRhdGFiYXNlIGhhcyBvbGRcblx0XHRcdHZhbHVlcywgd2Ugc2hvdWxkIGtlZXAgdGhvc2UuIFRoZSBleGNlcHRpb24gaXMgaWYgdGhlIHJlbW90ZSBoYXNcblx0XHRcdGFjdHVhbGx5IHJlbW92ZWQgdGhlIGltYWdlczogaW4gdGhhdCBjYXNlLCB0aGUgYmxvY2sgYWJvdmVcblx0XHRcdHJldHVybnMgdGhlIHNwZWNpYWwge2lkOm51bGx9JmMgdmFsdWUsIGFuZCB3ZSByZXR1cm4gdGhvc2Vcblx0XHQqL1xuXHRcdHJldHVybiB7XG5cdFx0XHQuLi4oIGF2YXRhciA/IHtcblx0XHRcdFx0YXZhdGFySWQ6IGF2YXRhci5pZCxcblx0XHRcdFx0YXZhdGFyVXJsOiBhdmF0YXIudXJsID8gdGhpcy5kcml2ZUZpbGVFbnRpdHlTZXJ2aWNlLmdldFB1YmxpY1VybChhdmF0YXIsICdhdmF0YXInKSA6IG51bGwsXG5cdFx0XHRcdGF2YXRhckJsdXJoYXNoOiBhdmF0YXIuYmx1cmhhc2gsXG5cdFx0XHR9IDoge30pLFxuXHRcdFx0Li4uKCBiYW5uZXIgPyB7XG5cdFx0XHRcdGJhbm5lcklkOiBiYW5uZXIuaWQsXG5cdFx0XHRcdGJhbm5lclVybDogYmFubmVyLnVybCA/IHRoaXMuZHJpdmVGaWxlRW50aXR5U2VydmljZS5nZXRQdWJsaWNVcmwoYmFubmVyKSA6IG51bGwsXG5cdFx0XHRcdGJhbm5lckJsdXJoYXNoOiBiYW5uZXIuYmx1cmhhc2gsXG5cdFx0XHR9IDoge30pLFxuXHRcdH07XG5cdH1cblxuXHQvKipcblx0ICogUGVyc29u44KS5L2c5oiQ44GX44G+44GZ44CCXG5cdCAqL1xuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIGNyZWF0ZVBlcnNvbih1cmk6IHN0cmluZywgcmVzb2x2ZXI/OiBSZXNvbHZlcik6IFByb21pc2U8TWlSZW1vdGVVc2VyPiB7XG5cdFx0aWYgKHR5cGVvZiB1cmkgIT09ICdzdHJpbmcnKSB0aHJvdyBuZXcgRXJyb3IoJ3VyaSBpcyBub3Qgc3RyaW5nJyk7XG5cblx0XHRjb25zdCBob3N0ID0gdGhpcy51dGlsaXR5U2VydmljZS5wdW55SG9zdCh1cmkpO1xuXHRcdGlmIChob3N0ID09PSB0aGlzLnV0aWxpdHlTZXJ2aWNlLnRvUHVueSh0aGlzLmNvbmZpZy5ob3N0KSkge1xuXHRcdFx0dGhyb3cgbmV3IFN0YXR1c0Vycm9yKCdjYW5ub3QgcmVzb2x2ZSBsb2NhbCB1c2VyJywgNDAwLCAnY2Fubm90IHJlc29sdmUgbG9jYWwgdXNlcicpO1xuXHRcdH1cblxuXHRcdC8vIGVzbGludC1kaXNhYmxlLW5leHQtbGluZSBuby1wYXJhbS1yZWFzc2lnblxuXHRcdGlmIChyZXNvbHZlciA9PSBudWxsKSByZXNvbHZlciA9IGF3YWl0IHRoaXMuYXBSZXNvbHZlclNlcnZpY2UuY3JlYXRlUmVzb2x2ZXIoKTtcblxuXHRcdGNvbnN0IG9iamVjdCA9IGF3YWl0IHJlc29sdmVyLnJlc29sdmUodXJpKTtcblx0XHRpZiAob2JqZWN0LmlkID09IG51bGwpIHRocm93IG5ldyBFcnJvcignaW52YWxpZCBvYmplY3QuaWQ6ICcgKyBvYmplY3QuaWQpO1xuXG5cdFx0Y29uc3QgcGVyc29uID0gdGhpcy52YWxpZGF0ZUFjdG9yKG9iamVjdCwgdXJpKTtcblxuXHRcdHRoaXMubG9nZ2VyLmluZm8oYENyZWF0aW5nIHRoZSBQZXJzb246ICR7cGVyc29uLmlkfWApO1xuXG5cdFx0Y29uc3QgZmllbGRzID0gdGhpcy5hbmFseXplQXR0YWNobWVudHMocGVyc29uLmF0dGFjaG1lbnQgPz8gW10pO1xuXG5cdFx0Y29uc3QgdGFncyA9IGV4dHJhY3RBcEhhc2h0YWdzKHBlcnNvbi50YWcpLm1hcChub3JtYWxpemVGb3JTZWFyY2gpLnNwbGljZSgwLCAzMik7XG5cblx0XHRjb25zdCBpc0JvdCA9IGdldEFwVHlwZShvYmplY3QpID09PSAnU2VydmljZScgfHwgZ2V0QXBUeXBlKG9iamVjdCkgPT09ICdBcHBsaWNhdGlvbic7XG5cblx0XHRjb25zdCBbZm9sbG93aW5nVmlzaWJpbGl0eSwgZm9sbG93ZXJzVmlzaWJpbGl0eV0gPSBhd2FpdCBQcm9taXNlLmFsbChcblx0XHRcdFtcblx0XHRcdFx0dGhpcy5pc1B1YmxpY0NvbGxlY3Rpb24ocGVyc29uLmZvbGxvd2luZywgcmVzb2x2ZXIpLFxuXHRcdFx0XHR0aGlzLmlzUHVibGljQ29sbGVjdGlvbihwZXJzb24uZm9sbG93ZXJzLCByZXNvbHZlciksXG5cdFx0XHRdLm1hcCgocCk6IFByb21pc2U8J3B1YmxpYycgfCAncHJpdmF0ZSc+ID0+IHBcblx0XHRcdFx0LnRoZW4oaXNQdWJsaWMgPT4gaXNQdWJsaWMgPyAncHVibGljJyA6ICdwcml2YXRlJylcblx0XHRcdFx0LmNhdGNoKGVyciA9PiB7XG5cdFx0XHRcdFx0aWYgKCEoZXJyIGluc3RhbmNlb2YgU3RhdHVzRXJyb3IpIHx8IGVyci5pc1JldHJ5YWJsZSkge1xuXHRcdFx0XHRcdFx0dGhpcy5sb2dnZXIuZXJyb3IoJ2Vycm9yIG9jY3VycmVkIHdoaWxlIGZldGNoaW5nIGZvbGxvd2luZy9mb2xsb3dlcnMgY29sbGVjdGlvbicsIHsgc3RhY2s6IGVyciB9KTtcblx0XHRcdFx0XHR9XG5cdFx0XHRcdFx0cmV0dXJuICdwcml2YXRlJztcblx0XHRcdFx0fSksXG5cdFx0XHQpLFxuXHRcdCk7XG5cblx0XHRjb25zdCBiZGF5ID0gcGVyc29uWyd2Y2FyZDpiZGF5J10/Lm1hdGNoKC9eXFxkezR9LVxcZHsyfS1cXGR7Mn0vKTtcblxuXHRcdGNvbnN0IHVybCA9IGdldE9uZUFwSHJlZk51bGxhYmxlKHBlcnNvbi51cmwpO1xuXG5cdFx0aWYgKHBlcnNvbi5pZCA9PSBudWxsKSB7XG5cdFx0XHR0aHJvdyBuZXcgRXJyb3IoJ1JlZnVzaW5nIHRvIGNyZWF0ZSBwZXJzb24gd2l0aG91dCBpZCcpO1xuXHRcdH1cblxuXHRcdGlmICh1cmwgJiYgIWNoZWNrSHR0cHModXJsKSkge1xuXHRcdFx0dGhyb3cgbmV3IEVycm9yKCd1bmV4cGVjdGVkIHNjaGVtYSBvZiBwZXJzb24gdXJsOiAnICsgdXJsKTtcblx0XHR9XG5cblx0XHQvLyBDcmVhdGUgdXNlclxuXHRcdGxldCB1c2VyOiBNaVJlbW90ZVVzZXIgfCBudWxsID0gbnVsbDtcblxuXHRcdC8vI3JlZ2lvbiDjgqvjgrnjgr/jg6DntbXmloflrZflj5blvpdcblx0XHRjb25zdCBlbW9qaXMgPSBhd2FpdCB0aGlzLmFwTm90ZVNlcnZpY2UuZXh0cmFjdEVtb2ppcyhwZXJzb24udGFnID8/IFtdLCBob3N0KVxuXHRcdFx0LnRoZW4oX2Vtb2ppcyA9PiBfZW1vamlzLm1hcChlbW9qaSA9PiBlbW9qaS5uYW1lKSlcblx0XHRcdC5jYXRjaChlcnIgPT4ge1xuXHRcdFx0XHR0aGlzLmxvZ2dlci5lcnJvcignZXJyb3Igb2NjdXJyZWQgd2hpbGUgZmV0Y2hpbmcgdXNlciBlbW9qaXMnLCB7IHN0YWNrOiBlcnIgfSk7XG5cdFx0XHRcdHJldHVybiBbXTtcblx0XHRcdH0pO1xuXHRcdC8vI2VuZHJlZ2lvblxuXG5cdFx0dHJ5IHtcblx0XHRcdC8vIFN0YXJ0IHRyYW5zYWN0aW9uXG5cdFx0XHRhd2FpdCB0aGlzLmRiLnRyYW5zYWN0aW9uKGFzeW5jIHRyYW5zYWN0aW9uYWxFbnRpdHlNYW5hZ2VyID0+IHtcblx0XHRcdFx0dXNlciA9IGF3YWl0IHRyYW5zYWN0aW9uYWxFbnRpdHlNYW5hZ2VyLnNhdmUobmV3IE1pVXNlcih7XG5cdFx0XHRcdFx0aWQ6IHRoaXMuaWRTZXJ2aWNlLmdlbigpLFxuXHRcdFx0XHRcdGF2YXRhcklkOiBudWxsLFxuXHRcdFx0XHRcdGJhbm5lcklkOiBudWxsLFxuXHRcdFx0XHRcdGxhc3RGZXRjaGVkQXQ6IG5ldyBEYXRlKCksXG5cdFx0XHRcdFx0bmFtZTogdHJ1bmNhdGUocGVyc29uLm5hbWUsIG5hbWVMZW5ndGgpLFxuXHRcdFx0XHRcdGlzTG9ja2VkOiBwZXJzb24ubWFudWFsbHlBcHByb3Zlc0ZvbGxvd2Vycyxcblx0XHRcdFx0XHRtb3ZlZFRvVXJpOiBwZXJzb24ubW92ZWRUbyxcblx0XHRcdFx0XHRtb3ZlZEF0OiBwZXJzb24ubW92ZWRUbyA/IG5ldyBEYXRlKCkgOiBudWxsLFxuXHRcdFx0XHRcdGFsc29Lbm93bkFzOiBwZXJzb24uYWxzb0tub3duQXMsXG5cdFx0XHRcdFx0aXNFeHBsb3JhYmxlOiBwZXJzb24uZGlzY292ZXJhYmxlLFxuXHRcdFx0XHRcdHVzZXJuYW1lOiBwZXJzb24ucHJlZmVycmVkVXNlcm5hbWUsXG5cdFx0XHRcdFx0dXNlcm5hbWVMb3dlcjogcGVyc29uLnByZWZlcnJlZFVzZXJuYW1lPy50b0xvd2VyQ2FzZSgpLFxuXHRcdFx0XHRcdGhvc3QsXG5cdFx0XHRcdFx0aW5ib3g6IHBlcnNvbi5pbmJveCxcblx0XHRcdFx0XHRzaGFyZWRJbmJveDogcGVyc29uLnNoYXJlZEluYm94ID8/IHBlcnNvbi5lbmRwb2ludHM/LnNoYXJlZEluYm94ID8/IG51bGwsXG5cdFx0XHRcdFx0Zm9sbG93ZXJzVXJpOiBwZXJzb24uZm9sbG93ZXJzID8gZ2V0QXBJZChwZXJzb24uZm9sbG93ZXJzKSA6IHVuZGVmaW5lZCxcblx0XHRcdFx0XHRmZWF0dXJlZDogcGVyc29uLmZlYXR1cmVkID8gZ2V0QXBJZChwZXJzb24uZmVhdHVyZWQpIDogdW5kZWZpbmVkLFxuXHRcdFx0XHRcdHVyaTogcGVyc29uLmlkLFxuXHRcdFx0XHRcdHRhZ3MsXG5cdFx0XHRcdFx0aXNCb3QsXG5cdFx0XHRcdFx0aXNDYXQ6IChwZXJzb24gYXMgYW55KS5pc0NhdCA9PT0gdHJ1ZSxcblx0XHRcdFx0XHRyZXF1aXJlU2lnbmluVG9WaWV3Q29udGVudHM6IChwZXJzb24gYXMgYW55KS5yZXF1aXJlU2lnbmluVG9WaWV3Q29udGVudHMgPT09IHRydWUsXG5cdFx0XHRcdFx0bWFrZU5vdGVzRm9sbG93ZXJzT25seUJlZm9yZTogKHBlcnNvbiBhcyBhbnkpLm1ha2VOb3Rlc0ZvbGxvd2Vyc09ubHlCZWZvcmUgPz8gbnVsbCxcblx0XHRcdFx0XHRtYWtlTm90ZXNIaWRkZW5CZWZvcmU6IChwZXJzb24gYXMgYW55KS5tYWtlTm90ZXNIaWRkZW5CZWZvcmUgPz8gbnVsbCxcblx0XHRcdFx0XHRlbW9qaXMsXG5cdFx0XHRcdH0pKSBhcyBNaVJlbW90ZVVzZXI7XG5cblx0XHRcdFx0bGV0IF9kZXNjcmlwdGlvbjogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG5cblx0XHRcdFx0aWYgKHBlcnNvbi5fbWlzc2tleV9zdW1tYXJ5KSB7XG5cdFx0XHRcdFx0X2Rlc2NyaXB0aW9uID0gdHJ1bmNhdGUocGVyc29uLl9taXNza2V5X3N1bW1hcnksIHN1bW1hcnlMZW5ndGgpO1xuXHRcdFx0XHR9IGVsc2UgaWYgKHBlcnNvbi5zdW1tYXJ5KSB7XG5cdFx0XHRcdFx0X2Rlc2NyaXB0aW9uID0gdGhpcy5hcE1mbVNlcnZpY2UuaHRtbFRvTWZtKHRydW5jYXRlKHBlcnNvbi5zdW1tYXJ5LCBzdW1tYXJ5TGVuZ3RoKSwgcGVyc29uLnRhZyk7XG5cdFx0XHRcdH1cblxuXHRcdFx0XHRhd2FpdCB0cmFuc2FjdGlvbmFsRW50aXR5TWFuYWdlci5zYXZlKG5ldyBNaVVzZXJQcm9maWxlKHtcblx0XHRcdFx0XHR1c2VySWQ6IHVzZXIuaWQsXG5cdFx0XHRcdFx0ZGVzY3JpcHRpb246IF9kZXNjcmlwdGlvbixcblx0XHRcdFx0XHRmb2xsb3dlZE1lc3NhZ2U6IHBlcnNvbi5fbWlzc2tleV9mb2xsb3dlZE1lc3NhZ2UgIT0gbnVsbCA/IHRydW5jYXRlKHBlcnNvbi5fbWlzc2tleV9mb2xsb3dlZE1lc3NhZ2UsIDI1NikgOiBudWxsLFxuXHRcdFx0XHRcdHVybCxcblx0XHRcdFx0XHRmaWVsZHMsXG5cdFx0XHRcdFx0Zm9sbG93aW5nVmlzaWJpbGl0eSxcblx0XHRcdFx0XHRmb2xsb3dlcnNWaXNpYmlsaXR5LFxuXHRcdFx0XHRcdGJpcnRoZGF5OiBiZGF5Py5bMF0gPz8gbnVsbCxcblx0XHRcdFx0XHRsb2NhdGlvbjogcGVyc29uWyd2Y2FyZDpBZGRyZXNzJ10gPz8gbnVsbCxcblx0XHRcdFx0XHR1c2VySG9zdDogaG9zdCxcblx0XHRcdFx0fSkpO1xuXG5cdFx0XHRcdGlmIChwZXJzb24ucHVibGljS2V5KSB7XG5cdFx0XHRcdFx0YXdhaXQgdHJhbnNhY3Rpb25hbEVudGl0eU1hbmFnZXIuc2F2ZShuZXcgTWlVc2VyUHVibGlja2V5KHtcblx0XHRcdFx0XHRcdHVzZXJJZDogdXNlci5pZCxcblx0XHRcdFx0XHRcdGtleUlkOiBwZXJzb24ucHVibGljS2V5LmlkLFxuXHRcdFx0XHRcdFx0a2V5UGVtOiBwZXJzb24ucHVibGljS2V5LnB1YmxpY0tleVBlbSxcblx0XHRcdFx0XHR9KSk7XG5cdFx0XHRcdH1cblx0XHRcdH0pO1xuXHRcdH0gY2F0Y2ggKGUpIHtcblx0XHRcdC8vIGR1cGxpY2F0ZSBrZXkgZXJyb3Jcblx0XHRcdGlmIChpc0R1cGxpY2F0ZUtleVZhbHVlRXJyb3IoZSkpIHtcblx0XHRcdFx0Ly8gL3VzZXJzL0BhID0+IC91c2Vycy86aWQg44Gu44KI44GG44Gr5YWl5Yqb44GMYWxpYXPjgarjgajjgY3jgavjgqjjg6njg7zjgavjgarjgovjgZPjgajjgYzjgYLjgovjga7jgpLlr77lv5xcblx0XHRcdFx0Y29uc3QgdSA9IGF3YWl0IHRoaXMudXNlcnNSZXBvc2l0b3J5LmZpbmRPbmVCeSh7IHVyaTogcGVyc29uLmlkIH0pO1xuXHRcdFx0XHRpZiAodSA9PSBudWxsKSB0aHJvdyBuZXcgRXJyb3IoJ2FscmVhZHkgcmVnaXN0ZXJlZCcpO1xuXG5cdFx0XHRcdHVzZXIgPSB1IGFzIE1pUmVtb3RlVXNlcjtcblx0XHRcdH0gZWxzZSB7XG5cdFx0XHRcdHRoaXMubG9nZ2VyLmVycm9yKGUgaW5zdGFuY2VvZiBFcnJvciA/IGUgOiBuZXcgRXJyb3IoZSBhcyBzdHJpbmcpKTtcblx0XHRcdFx0dGhyb3cgZTtcblx0XHRcdH1cblx0XHR9XG5cblx0XHRpZiAodXNlciA9PSBudWxsKSB0aHJvdyBuZXcgRXJyb3IoJ2ZhaWxlZCB0byBjcmVhdGUgdXNlcjogdXNlciBpcyBudWxsJyk7XG5cblx0XHQvLyBSZWdpc3RlciB0byB0aGUgY2FjaGVcblx0XHR0aGlzLmNhY2hlU2VydmljZS51cmlQZXJzb25DYWNoZS5zZXQodXNlci51cmksIHVzZXIpO1xuXG5cdFx0Ly8gUmVnaXN0ZXIgaG9zdFxuXHRcdGlmICh0aGlzLm1ldGEuZW5hYmxlU3RhdHNGb3JGZWRlcmF0ZWRJbnN0YW5jZXMpIHtcblx0XHRcdHRoaXMuZmVkZXJhdGVkSW5zdGFuY2VTZXJ2aWNlLmZldGNoT3JSZWdpc3Rlcihob3N0KS50aGVuKGkgPT4ge1xuXHRcdFx0XHR0aGlzLmluc3RhbmNlc1JlcG9zaXRvcnkuaW5jcmVtZW50KHsgaWQ6IGkuaWQgfSwgJ3VzZXJzQ291bnQnLCAxKTtcblx0XHRcdFx0aWYgKHRoaXMubWV0YS5lbmFibGVDaGFydHNGb3JGZWRlcmF0ZWRJbnN0YW5jZXMpIHtcblx0XHRcdFx0XHR0aGlzLmluc3RhbmNlQ2hhcnQubmV3VXNlcihpLmhvc3QpO1xuXHRcdFx0XHR9XG5cdFx0XHRcdHRoaXMuZmV0Y2hJbnN0YW5jZU1ldGFkYXRhU2VydmljZS5mZXRjaEluc3RhbmNlTWV0YWRhdGEoaSk7XG5cdFx0XHR9KTtcblx0XHR9XG5cblx0XHR0aGlzLnVzZXJzQ2hhcnQudXBkYXRlKHVzZXIsIHRydWUpO1xuXG5cdFx0Ly8g44OP44OD44K344Ol44K/44Kw5pu05pawXG5cdFx0dGhpcy5oYXNodGFnU2VydmljZS51cGRhdGVVc2VydGFncyh1c2VyLCB0YWdzKTtcblxuXHRcdC8vI3JlZ2lvbiDjgqLjg5Djgr/jg7zjgajjg5jjg4Pjg4Djg7znlLvlg4/jgpLjg5Xjgqfjg4Pjg4Fcblx0XHR0cnkge1xuXHRcdFx0Y29uc3QgdXBkYXRlcyA9IGF3YWl0IHRoaXMucmVzb2x2ZUF2YXRhckFuZEJhbm5lcih1c2VyLCBwZXJzb24uaWNvbiwgcGVyc29uLmltYWdlKTtcblx0XHRcdGF3YWl0IHRoaXMudXNlcnNSZXBvc2l0b3J5LnVwZGF0ZSh1c2VyLmlkLCB1cGRhdGVzKTtcblx0XHRcdHVzZXIgPSB7IC4uLnVzZXIsIC4uLnVwZGF0ZXMgfTtcblxuXHRcdFx0Ly8gUmVnaXN0ZXIgdG8gdGhlIGNhY2hlXG5cdFx0XHR0aGlzLmNhY2hlU2VydmljZS51cmlQZXJzb25DYWNoZS5zZXQodXNlci51cmksIHVzZXIpO1xuXHRcdH0gY2F0Y2ggKGVycikge1xuXHRcdFx0dGhpcy5sb2dnZXIuZXJyb3IoJ2Vycm9yIG9jY3VycmVkIHdoaWxlIGZldGNoaW5nIHVzZXIgYXZhdGFyL2Jhbm5lcicsIHsgc3RhY2s6IGVyciB9KTtcblx0XHR9XG5cdFx0Ly8jZW5kcmVnaW9uXG5cblx0XHRhd2FpdCB0aGlzLnVwZGF0ZUZlYXR1cmVkKHVzZXIuaWQsIHJlc29sdmVyKS5jYXRjaChlcnIgPT4gdGhpcy5sb2dnZXIuZXJyb3IoZXJyKSk7XG5cblx0XHRyZXR1cm4gdXNlcjtcblx0fVxuXG5cdC8qKlxuXHQgKiBQZXJzb27jga7mg4XloLHjgpLmm7TmlrDjgZfjgb7jgZnjgIJcblx0ICogTWlzc2tleeOBq+WvvuixoeOBrlBlcnNvbuOBjOeZu+mMsuOBleOCjOOBpuOBhOOBquOBkeOCjOOBsOeEoeimluOBl+OBvuOBmeOAglxuXHQgKiDjgoLjgZfjgqLjgqvjgqbjg7Pjg4jjga7np7vooYzjgYznorroqo3jgZXjgozjgZ/loLTlkIjjgIHjgqLjgqvjgqbjg7Pjg4jnp7vooYzlh6bnkIbjgpLooYzjgYTjgb7jgZnjgIJcblx0ICpcblx0ICogQHBhcmFtIHVyaSBVUkkgb2YgUGVyc29uXG5cdCAqIEBwYXJhbSByZXNvbHZlciBSZXNvbHZlclxuXHQgKiBAcGFyYW0gaGludCBIaW50IG9mIFBlcnNvbiBvYmplY3QgKOOBk+OBruWApOOBjOato+W9k+OBqlBlcnNvbuOBruWgtOWQiOOAgVJlbW90ZSByZXNvbHZl44KS44Gb44Ga44Gr5pu05paw44Gr5Yip55So44GX44G+44GZKVxuXHQgKiBAcGFyYW0gbW92ZVByZXZlbnRVcmlzIOOBk+OBk+OBq+aMh+WumuOBleOCjOOBn1VSSeOBjFBlcnNvbuOBrm1vdmVkVG/jgavmjIflrprjgZXjgozjgabjgYTjgZ/jgooxMOWbnuOCiOOCiuWkmuOBj+WbnuOBo+OBpuOBhOOCi+WgtOWQiOOBk+OCjOS7peS4iuOCouOCq+OCpuODs+ODiOenu+ihjOOCkuihjOOCj+OBquOBhO+8iOeEoemZkOODq+ODvOODl+mYsuatou+8iVxuXHQgKi9cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyB1cGRhdGVQZXJzb24odXJpOiBzdHJpbmcsIHJlc29sdmVyPzogUmVzb2x2ZXIgfCBudWxsLCBoaW50PzogSU9iamVjdCwgbW92ZVByZXZlbnRVcmlzOiBzdHJpbmdbXSA9IFtdKTogUHJvbWlzZTxzdHJpbmcgfCB2b2lkPiB7XG5cdFx0aWYgKHR5cGVvZiB1cmkgIT09ICdzdHJpbmcnKSB0aHJvdyBuZXcgRXJyb3IoJ3VyaSBpcyBub3Qgc3RyaW5nJyk7XG5cblx0XHQvLyBVUknjgYzjgZPjga7jgrXjg7zjg5Djg7zjgpLmjIfjgZfjgabjgYTjgovjgarjgonjgrnjgq3jg4Pjg5dcblx0XHRpZiAodGhpcy51dGlsaXR5U2VydmljZS5pc1VyaUxvY2FsKHVyaSkpIHJldHVybjtcblxuXHRcdC8vI3JlZ2lvbiDjgZPjga7jgrXjg7zjg5Djg7zjgavml6LjgavnmbvpjLLjgZXjgozjgabjgYTjgovjgYtcblx0XHRjb25zdCBleGlzdCA9IGF3YWl0IHRoaXMuZmV0Y2hQZXJzb24odXJpKSBhcyBNaVJlbW90ZVVzZXIgfCBudWxsO1xuXHRcdGlmIChleGlzdCA9PT0gbnVsbCkgcmV0dXJuO1xuXHRcdC8vI2VuZHJlZ2lvblxuXG5cdFx0Ly8gZXNsaW50LWRpc2FibGUtbmV4dC1saW5lIG5vLXBhcmFtLXJlYXNzaWduXG5cdFx0aWYgKHJlc29sdmVyID09IG51bGwpIHJlc29sdmVyID0gYXdhaXQgdGhpcy5hcFJlc29sdmVyU2VydmljZS5jcmVhdGVSZXNvbHZlcigpO1xuXG5cdFx0Y29uc3Qgb2JqZWN0ID0gaGludCA/PyBhd2FpdCByZXNvbHZlci5yZXNvbHZlKHVyaSk7XG5cblx0XHRjb25zdCBwZXJzb24gPSB0aGlzLnZhbGlkYXRlQWN0b3Iob2JqZWN0LCB1cmkpO1xuXG5cdFx0dGhpcy5sb2dnZXIuaW5mbyhgVXBkYXRpbmcgdGhlIFBlcnNvbjogJHtwZXJzb24uaWR9YCk7XG5cblx0XHQvLyDjgqvjgrnjgr/jg6DntbXmloflrZflj5blvpdcblx0XHRjb25zdCBlbW9qaXMgPSBhd2FpdCB0aGlzLmFwTm90ZVNlcnZpY2UuZXh0cmFjdEVtb2ppcyhwZXJzb24udGFnID8/IFtdLCBleGlzdC5ob3N0KS5jYXRjaChlID0+IHtcblx0XHRcdHRoaXMubG9nZ2VyLmluZm8oYGV4dHJhY3RFbW9qaXM6ICR7ZX1gKTtcblx0XHRcdHJldHVybiBbXTtcblx0XHR9KTtcblxuXHRcdGNvbnN0IGVtb2ppTmFtZXMgPSBlbW9qaXMubWFwKGVtb2ppID0+IGVtb2ppLm5hbWUpO1xuXG5cdFx0Y29uc3QgZmllbGRzID0gdGhpcy5hbmFseXplQXR0YWNobWVudHMocGVyc29uLmF0dGFjaG1lbnQgPz8gW10pO1xuXG5cdFx0Y29uc3QgdGFncyA9IGV4dHJhY3RBcEhhc2h0YWdzKHBlcnNvbi50YWcpLm1hcChub3JtYWxpemVGb3JTZWFyY2gpLnNwbGljZSgwLCAzMik7XG5cblx0XHRjb25zdCBbZm9sbG93aW5nVmlzaWJpbGl0eSwgZm9sbG93ZXJzVmlzaWJpbGl0eV0gPSBhd2FpdCBQcm9taXNlLmFsbChcblx0XHRcdFtcblx0XHRcdFx0dGhpcy5pc1B1YmxpY0NvbGxlY3Rpb24ocGVyc29uLmZvbGxvd2luZywgcmVzb2x2ZXIpLFxuXHRcdFx0XHR0aGlzLmlzUHVibGljQ29sbGVjdGlvbihwZXJzb24uZm9sbG93ZXJzLCByZXNvbHZlciksXG5cdFx0XHRdLm1hcCgocCk6IFByb21pc2U8J3B1YmxpYycgfCAncHJpdmF0ZScgfCB1bmRlZmluZWQ+ID0+IHBcblx0XHRcdFx0LnRoZW4oaXNQdWJsaWMgPT4gaXNQdWJsaWMgPyAncHVibGljJyA6ICdwcml2YXRlJylcblx0XHRcdFx0LmNhdGNoKGVyciA9PiB7XG5cdFx0XHRcdFx0aWYgKCEoZXJyIGluc3RhbmNlb2YgU3RhdHVzRXJyb3IpIHx8IGVyci5pc1JldHJ5YWJsZSkge1xuXHRcdFx0XHRcdFx0dGhpcy5sb2dnZXIuZXJyb3IoJ2Vycm9yIG9jY3VycmVkIHdoaWxlIGZldGNoaW5nIGZvbGxvd2luZy9mb2xsb3dlcnMgY29sbGVjdGlvbicsIHsgc3RhY2s6IGVyciB9KTtcblx0XHRcdFx0XHRcdC8vIERvIG5vdCB1cGRhdGUgdGhlIHZpc2liaWlsaXR5IG9uIHRyYW5zaWVudCBlcnJvcnMuXG5cdFx0XHRcdFx0XHRyZXR1cm4gdW5kZWZpbmVkO1xuXHRcdFx0XHRcdH1cblx0XHRcdFx0XHRyZXR1cm4gJ3ByaXZhdGUnO1xuXHRcdFx0XHR9KSxcblx0XHRcdCksXG5cdFx0KTtcblxuXHRcdGNvbnN0IGJkYXkgPSBwZXJzb25bJ3ZjYXJkOmJkYXknXT8ubWF0Y2goL15cXGR7NH0tXFxkezJ9LVxcZHsyfS8pO1xuXG5cdFx0Y29uc3QgdXJsID0gZ2V0T25lQXBIcmVmTnVsbGFibGUocGVyc29uLnVybCk7XG5cblx0XHRpZiAocGVyc29uLmlkID09IG51bGwpIHtcblx0XHRcdHRocm93IG5ldyBFcnJvcignUmVmdXNpbmcgdG8gdXBkYXRlIHBlcnNvbiB3aXRob3V0IGlkJyk7XG5cdFx0fVxuXG5cdFx0aWYgKHVybCAhPSBudWxsKSB7XG5cdFx0XHRpZiAoIWNoZWNrSHR0cHModXJsKSkge1xuXHRcdFx0XHR0aHJvdyBuZXcgRXJyb3IoJ3VuZXhwZWN0ZWQgc2NoZW1hIG9mIHBlcnNvbiB1cmw6ICcgKyB1cmwpO1xuXHRcdFx0fVxuXG5cdFx0XHRpZiAodGhpcy51dGlsaXR5U2VydmljZS5wdW55SG9zdCh1cmwpICE9PSB0aGlzLnV0aWxpdHlTZXJ2aWNlLnB1bnlIb3N0KHBlcnNvbi5pZCkpIHtcblx0XHRcdFx0dGhyb3cgbmV3IEVycm9yKGBwZXJzb24gdXJsIDw+IHVyaSBob3N0IG1pc21hdGNoOiAke3VybH0gPD4gJHtwZXJzb24uaWR9YCk7XG5cdFx0XHR9XG5cdFx0fVxuXG5cdFx0Y29uc3QgdXBkYXRlcyA9IHtcblx0XHRcdGxhc3RGZXRjaGVkQXQ6IG5ldyBEYXRlKCksXG5cdFx0XHRpbmJveDogcGVyc29uLmluYm94LFxuXHRcdFx0c2hhcmVkSW5ib3g6IHBlcnNvbi5zaGFyZWRJbmJveCA/PyBwZXJzb24uZW5kcG9pbnRzPy5zaGFyZWRJbmJveCA/PyBudWxsLFxuXHRcdFx0Zm9sbG93ZXJzVXJpOiBwZXJzb24uZm9sbG93ZXJzID8gZ2V0QXBJZChwZXJzb24uZm9sbG93ZXJzKSA6IHVuZGVmaW5lZCxcblx0XHRcdGZlYXR1cmVkOiBwZXJzb24uZmVhdHVyZWQgPyBnZXRBcElkKHBlcnNvbi5mZWF0dXJlZCkgOiB1bmRlZmluZWQsXG5cdFx0XHRlbW9qaXM6IGVtb2ppTmFtZXMsXG5cdFx0XHRuYW1lOiB0cnVuY2F0ZShwZXJzb24ubmFtZSwgbmFtZUxlbmd0aCksXG5cdFx0XHR0YWdzLFxuXHRcdFx0aXNCb3Q6IGdldEFwVHlwZShvYmplY3QpID09PSAnU2VydmljZScgfHwgZ2V0QXBUeXBlKG9iamVjdCkgPT09ICdBcHBsaWNhdGlvbicsXG5cdFx0XHRpc0NhdDogKHBlcnNvbiBhcyBhbnkpLmlzQ2F0ID09PSB0cnVlLFxuXHRcdFx0aXNMb2NrZWQ6IHBlcnNvbi5tYW51YWxseUFwcHJvdmVzRm9sbG93ZXJzLFxuXHRcdFx0bW92ZWRUb1VyaTogcGVyc29uLm1vdmVkVG8gPz8gbnVsbCxcblx0XHRcdGFsc29Lbm93bkFzOiBwZXJzb24uYWxzb0tub3duQXMgPz8gbnVsbCxcblx0XHRcdGlzRXhwbG9yYWJsZTogcGVyc29uLmRpc2NvdmVyYWJsZSxcblx0XHRcdC4uLihhd2FpdCB0aGlzLnJlc29sdmVBdmF0YXJBbmRCYW5uZXIoZXhpc3QsIHBlcnNvbi5pY29uLCBwZXJzb24uaW1hZ2UpLmNhdGNoKCgpID0+ICh7fSkpKSxcblx0XHR9IGFzIFBhcnRpYWw8TWlSZW1vdGVVc2VyPiAmIFBpY2s8TWlSZW1vdGVVc2VyLCAnaXNCb3QnIHwgJ2lzQ2F0JyB8ICdpc0xvY2tlZCcgfCAnbW92ZWRUb1VyaScgfCAnYWxzb0tub3duQXMnIHwgJ2lzRXhwbG9yYWJsZSc+O1xuXG5cdFx0Y29uc3QgbW92aW5nID0gKCgpOiBib29sZWFuID0+IHtcblx0XHRcdC8vIOenu+ihjOWFiOOBjOOBquOBhOKGkuOBguOCi1xuXHRcdFx0aWYgKFxuXHRcdFx0XHRleGlzdC5tb3ZlZFRvVXJpID09PSBudWxsICYmXG5cdFx0XHRcdHVwZGF0ZXMubW92ZWRUb1VyaVxuXHRcdFx0KSByZXR1cm4gdHJ1ZTtcblxuXHRcdFx0Ly8g56e76KGM5YWI44GM44GC44KL4oaS5Yil44Gu44KC44GuXG5cdFx0XHRpZiAoXG5cdFx0XHRcdGV4aXN0Lm1vdmVkVG9VcmkgIT09IG51bGwgJiZcblx0XHRcdFx0dXBkYXRlcy5tb3ZlZFRvVXJpICE9PSBudWxsICYmXG5cdFx0XHRcdGV4aXN0Lm1vdmVkVG9VcmkgIT09IHVwZGF0ZXMubW92ZWRUb1VyaVxuXHRcdFx0KSByZXR1cm4gdHJ1ZTtcblxuXHRcdFx0Ly8g56e76KGM5YWI44GM44GC44KL4oaS44Gq44GE44CB44Gq44GE4oaS44Gq44GE44Gv54Sh6KaWXG5cdFx0XHRyZXR1cm4gZmFsc2U7XG5cdFx0fSkoKTtcblxuXHRcdGlmIChtb3ZpbmcpIHVwZGF0ZXMubW92ZWRBdCA9IG5ldyBEYXRlKCk7XG5cblx0XHQvLyBVcGRhdGUgdXNlclxuXHRcdGlmICghKGF3YWl0IHRoaXMudXNlcnNSZXBvc2l0b3J5LnVwZGF0ZSh7IGlkOiBleGlzdC5pZCwgaXNEZWxldGVkOiBmYWxzZSB9LCB1cGRhdGVzKSkuYWZmZWN0ZWQpIHtcblx0XHRcdHJldHVybiAnc2tpcCc7XG5cdFx0fVxuXG5cdFx0aWYgKHBlcnNvbi5wdWJsaWNLZXkpIHtcblx0XHRcdGF3YWl0IHRoaXMudXNlclB1YmxpY2tleXNSZXBvc2l0b3J5LnVwZGF0ZSh7IHVzZXJJZDogZXhpc3QuaWQgfSwge1xuXHRcdFx0XHRrZXlJZDogcGVyc29uLnB1YmxpY0tleS5pZCxcblx0XHRcdFx0a2V5UGVtOiBwZXJzb24ucHVibGljS2V5LnB1YmxpY0tleVBlbSxcblx0XHRcdH0pO1xuXHRcdH1cblxuXHRcdGxldCBfZGVzY3JpcHRpb246IHN0cmluZyB8IG51bGwgPSBudWxsO1xuXG5cdFx0aWYgKHBlcnNvbi5fbWlzc2tleV9zdW1tYXJ5KSB7XG5cdFx0XHRfZGVzY3JpcHRpb24gPSB0cnVuY2F0ZShwZXJzb24uX21pc3NrZXlfc3VtbWFyeSwgc3VtbWFyeUxlbmd0aCk7XG5cdFx0fSBlbHNlIGlmIChwZXJzb24uc3VtbWFyeSkge1xuXHRcdFx0X2Rlc2NyaXB0aW9uID0gdGhpcy5hcE1mbVNlcnZpY2UuaHRtbFRvTWZtKHRydW5jYXRlKHBlcnNvbi5zdW1tYXJ5LCBzdW1tYXJ5TGVuZ3RoKSwgcGVyc29uLnRhZyk7XG5cdFx0fVxuXG5cdFx0YXdhaXQgdGhpcy51c2VyUHJvZmlsZXNSZXBvc2l0b3J5LnVwZGF0ZSh7IHVzZXJJZDogZXhpc3QuaWQgfSwge1xuXHRcdFx0dXJsLFxuXHRcdFx0ZmllbGRzLFxuXHRcdFx0ZGVzY3JpcHRpb246IF9kZXNjcmlwdGlvbixcblx0XHRcdGZvbGxvd2VkTWVzc2FnZTogcGVyc29uLl9taXNza2V5X2ZvbGxvd2VkTWVzc2FnZSAhPSBudWxsID8gdHJ1bmNhdGUocGVyc29uLl9taXNza2V5X2ZvbGxvd2VkTWVzc2FnZSwgMjU2KSA6IG51bGwsXG5cdFx0XHRmb2xsb3dpbmdWaXNpYmlsaXR5LFxuXHRcdFx0Zm9sbG93ZXJzVmlzaWJpbGl0eSxcblx0XHRcdGJpcnRoZGF5OiBiZGF5Py5bMF0gPz8gbnVsbCxcblx0XHRcdGxvY2F0aW9uOiBwZXJzb25bJ3ZjYXJkOkFkZHJlc3MnXSA/PyBudWxsLFxuXHRcdH0pO1xuXG5cdFx0dGhpcy5nbG9iYWxFdmVudFNlcnZpY2UucHVibGlzaEludGVybmFsRXZlbnQoJ3JlbW90ZVVzZXJVcGRhdGVkJywgeyBpZDogZXhpc3QuaWQgfSk7XG5cblx0XHQvLyDjg4/jg4Pjgrfjg6Xjgr/jgrDmm7TmlrBcblx0XHR0aGlzLmhhc2h0YWdTZXJ2aWNlLnVwZGF0ZVVzZXJ0YWdzKGV4aXN0LCB0YWdzKTtcblxuXHRcdC8vIOipsuW9k+ODpuODvOOCtuODvOOBjOaXouOBq+ODleOCqeODreODr+ODvOOBq+OBquOBo+OBpuOBhOOBn+WgtOWQiOOBr0ZvbGxvd2luZ+OCguOCouODg+ODl+ODh+ODvOODiOOBmeOCi1xuXHRcdGF3YWl0IHRoaXMuZm9sbG93aW5nc1JlcG9zaXRvcnkudXBkYXRlKFxuXHRcdFx0eyBmb2xsb3dlcklkOiBleGlzdC5pZCB9LFxuXHRcdFx0eyBmb2xsb3dlclNoYXJlZEluYm94OiBwZXJzb24uc2hhcmVkSW5ib3ggPz8gcGVyc29uLmVuZHBvaW50cz8uc2hhcmVkSW5ib3ggPz8gbnVsbCB9LFxuXHRcdCk7XG5cblx0XHRhd2FpdCB0aGlzLnVwZGF0ZUZlYXR1cmVkKGV4aXN0LmlkLCByZXNvbHZlcikuY2F0Y2goZXJyID0+IHRoaXMubG9nZ2VyLmVycm9yKGVycikpO1xuXG5cdFx0Y29uc3QgdXBkYXRlZCA9IHsgLi4uZXhpc3QsIC4uLnVwZGF0ZXMgfTtcblxuXHRcdHRoaXMuY2FjaGVTZXJ2aWNlLnVyaVBlcnNvbkNhY2hlLnNldCh1cmksIHVwZGF0ZWQpO1xuXG5cdFx0Ly8g56e76KGM5Yem55CG44KS6KGM44GGXG5cdFx0aWYgKHVwZGF0ZWQubW92ZWRBdCAmJiAoXG5cdFx0XHQvLyDliJ3jgoHjgabnp7vooYzjgZnjgovloLTlkIjjga9tb3ZlZEF044GMbnVsbOOBquOBruOBp+enu+ihjOWHpueQhuOCkuioseWPr1xuXHRcdFx0ZXhpc3QubW92ZWRBdCA9PSBudWxsIHx8XG5cdFx0XHQvLyDku6XliY3jga5tb3ZpbmfjgYvjgokxNOaXpeS7peS4iue1jOmBjuOBl+OBn+WgtOWQiOOBruOBv+enu+ihjOWHpueQhuOCkuioseWPr1xuXHRcdFx0Ly8g77yITWFzdG9kb27jga7jgq/jg7zjg6vjg4Djgqbjg7PmnJ/plpPjga8zMOaXpeOBoOOBjOiLpeW5sue3qeOCgeOBq+ioreWumuOBl+OBpuOBiuOBj++8iVxuXHRcdFx0ZXhpc3QubW92ZWRBdC5nZXRUaW1lKCkgKyAxMDAwICogNjAgKiA2MCAqIDI0ICogMTQgPCB1cGRhdGVkLm1vdmVkQXQuZ2V0VGltZSgpXG5cdFx0KSkge1xuXHRcdFx0dGhpcy5sb2dnZXIuaW5mbyhgU3RhcnQgdG8gcHJvY2VzcyBNb3ZlIG9mIEAke3VwZGF0ZWQudXNlcm5hbWV9QCR7dXBkYXRlZC5ob3N0fSAoJHt1cml9KWApO1xuXHRcdFx0cmV0dXJuIHRoaXMucHJvY2Vzc1JlbW90ZU1vdmUodXBkYXRlZCwgbW92ZVByZXZlbnRVcmlzKVxuXHRcdFx0XHQudGhlbihyZXN1bHQgPT4ge1xuXHRcdFx0XHRcdHRoaXMubG9nZ2VyLmluZm8oYFByb2Nlc3NpbmcgTW92ZSBGaW5pc2hlZCBbJHtyZXN1bHR9XSBAJHt1cGRhdGVkLnVzZXJuYW1lfUAke3VwZGF0ZWQuaG9zdH0gKCR7dXJpfSlgKTtcblx0XHRcdFx0XHRyZXR1cm4gcmVzdWx0O1xuXHRcdFx0XHR9KVxuXHRcdFx0XHQuY2F0Y2goZSA9PiB7XG5cdFx0XHRcdFx0dGhpcy5sb2dnZXIuaW5mbyhgUHJvY2Vzc2luZyBNb3ZlIEZhaWxlZCBAJHt1cGRhdGVkLnVzZXJuYW1lfUAke3VwZGF0ZWQuaG9zdH0gKCR7dXJpfSlgLCB7IHN0YWNrOiBlIH0pO1xuXHRcdFx0XHR9KTtcblx0XHR9XG5cblx0XHRyZXR1cm4gJ3NraXAnO1xuXHR9XG5cblx0LyoqXG5cdCAqIFBlcnNvbuOCkuino+axuuOBl+OBvuOBmeOAglxuXHQgKlxuXHQgKiBNaXNza2V544Gr5a++6LGh44GuUGVyc29u44GM55m76Yyy44GV44KM44Gm44GE44KM44Gw44Gd44KM44KS6L+U44GX44CB44Gd44GG44Gn44Gq44GR44KM44GwXG5cdCAqIOODquODouODvOODiOOCteODvOODkOODvOOBi+OCieODleOCp+ODg+ODgeOBl+OBpk1pc3NrZXnjgavnmbvpjLLjgZfjgZ3jgozjgpLov5TjgZfjgb7jgZnjgIJcblx0ICovXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgcmVzb2x2ZVBlcnNvbih1cmk6IHN0cmluZywgcmVzb2x2ZXI/OiBSZXNvbHZlcik6IFByb21pc2U8TWlMb2NhbFVzZXIgfCBNaVJlbW90ZVVzZXI+IHtcblx0XHQvLyNyZWdpb24g44GT44Gu44K144O844OQ44O844Gr5pei44Gr55m76Yyy44GV44KM44Gm44GE44Gf44KJ44Gd44KM44KS6L+U44GZXG5cdFx0Y29uc3QgZXhpc3QgPSBhd2FpdCB0aGlzLmZldGNoUGVyc29uKHVyaSk7XG5cdFx0aWYgKGV4aXN0KSByZXR1cm4gZXhpc3Q7XG5cdFx0Ly8jZW5kcmVnaW9uXG5cblx0XHQvLyDjg6rjg6Ljg7zjg4jjgrXjg7zjg5Djg7zjgYvjgonjg5Xjgqfjg4Pjg4HjgZfjgabjgY3jgabnmbvpjLJcblx0XHQvLyBlc2xpbnQtZGlzYWJsZS1uZXh0LWxpbmUgbm8tcGFyYW0tcmVhc3NpZ25cblx0XHRpZiAocmVzb2x2ZXIgPT0gbnVsbCkgcmVzb2x2ZXIgPSBhd2FpdCB0aGlzLmFwUmVzb2x2ZXJTZXJ2aWNlLmNyZWF0ZVJlc29sdmVyKCk7XG5cdFx0cmV0dXJuIGF3YWl0IHRoaXMuY3JlYXRlUGVyc29uKHVyaSwgcmVzb2x2ZXIpO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdC8vIFRPRE86IGBhdHRhY2htZW50c2DjgYxgSU9iamVjdGDjgaDjgaPjgZ/loLTlkIjjgIHov5TjgorlgKTjgYxgW11g44Gr44Gq44KL44KI44GG44Gg44GM5qeL44KP44Gq44GE44Gu44GL77yfXG5cdHB1YmxpYyBhbmFseXplQXR0YWNobWVudHMoYXR0YWNobWVudHM6IElPYmplY3QgfCBJT2JqZWN0W10gfCB1bmRlZmluZWQpOiBGaWVsZFtdIHtcblx0XHRjb25zdCBmaWVsZHM6IEZpZWxkW10gPSBbXTtcblxuXHRcdGlmIChBcnJheS5pc0FycmF5KGF0dGFjaG1lbnRzKSkge1xuXHRcdFx0Zm9yIChjb25zdCBhdHRhY2htZW50IG9mIGF0dGFjaG1lbnRzLmZpbHRlcihpc1Byb3BlcnR5VmFsdWUpKSB7XG5cdFx0XHRcdGZpZWxkcy5wdXNoKHtcblx0XHRcdFx0XHRuYW1lOiBhdHRhY2htZW50Lm5hbWUsXG5cdFx0XHRcdFx0dmFsdWU6IHRoaXMubWZtU2VydmljZS5mcm9tSHRtbChhdHRhY2htZW50LnZhbHVlKSxcblx0XHRcdFx0fSk7XG5cdFx0XHR9XG5cdFx0fVxuXG5cdFx0cmV0dXJuIGZpZWxkcztcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgdXBkYXRlRmVhdHVyZWQodXNlcklkOiBNaVVzZXJbJ2lkJ10sIHJlc29sdmVyPzogUmVzb2x2ZXIpOiBQcm9taXNlPHZvaWQ+IHtcblx0XHRjb25zdCB1c2VyID0gYXdhaXQgdGhpcy51c2Vyc1JlcG9zaXRvcnkuZmluZE9uZUJ5T3JGYWlsKHsgaWQ6IHVzZXJJZCwgaXNEZWxldGVkOiBmYWxzZSB9KTtcblx0XHRpZiAoIXRoaXMudXNlckVudGl0eVNlcnZpY2UuaXNSZW1vdGVVc2VyKHVzZXIpKSByZXR1cm47XG5cdFx0aWYgKCF1c2VyLmZlYXR1cmVkKSByZXR1cm47XG5cblx0XHR0aGlzLmxvZ2dlci5pbmZvKGBVcGRhdGluZyB0aGUgZmVhdHVyZWQ6ICR7dXNlci51cml9YCk7XG5cblx0XHRjb25zdCBfcmVzb2x2ZXIgPSByZXNvbHZlciA/PyBhd2FpdCB0aGlzLmFwUmVzb2x2ZXJTZXJ2aWNlLmNyZWF0ZVJlc29sdmVyKCk7XG5cblx0XHQvLyBSZXNvbHZlIHRvIChPcmRlcmVkKUNvbGxlY3Rpb24gT2JqZWN0XG5cdFx0Y29uc3QgY29sbGVjdGlvbiA9IGF3YWl0IF9yZXNvbHZlci5yZXNvbHZlQ29sbGVjdGlvbih1c2VyLmZlYXR1cmVkKTtcblx0XHRpZiAoIWlzQ29sbGVjdGlvbk9yT3JkZXJlZENvbGxlY3Rpb24oY29sbGVjdGlvbikpIHRocm93IG5ldyBFcnJvcignT2JqZWN0IGlzIG5vdCBDb2xsZWN0aW9uIG9yIE9yZGVyZWRDb2xsZWN0aW9uJyk7XG5cblx0XHQvLyBSZXNvbHZlIHRvIE9iamVjdChtYXkgYmUgTm90ZSkgYXJyYXlzXG5cdFx0Y29uc3QgdW5yZXNvbHZlZEl0ZW1zID0gaXNDb2xsZWN0aW9uKGNvbGxlY3Rpb24pID8gY29sbGVjdGlvbi5pdGVtcyA6IGNvbGxlY3Rpb24ub3JkZXJlZEl0ZW1zO1xuXHRcdGNvbnN0IGl0ZW1zID0gYXdhaXQgUHJvbWlzZS5hbGwodG9BcnJheSh1bnJlc29sdmVkSXRlbXMpLm1hcCh4ID0+IF9yZXNvbHZlci5yZXNvbHZlKHgpKSk7XG5cblx0XHQvLyBSZXNvbHZlIGFuZCByZWdpc3QgTm90ZXNcblx0XHRjb25zdCBsaW1pdCA9IHByb21pc2VMaW1pdDxNaU5vdGUgfCBudWxsPigyKTtcblx0XHRjb25zdCBmZWF0dXJlZE5vdGVzID0gYXdhaXQgUHJvbWlzZS5hbGwoaXRlbXNcblx0XHRcdC5maWx0ZXIoaXRlbSA9PiBnZXRBcFR5cGUoaXRlbSkgPT09ICdOb3RlJylcdC8vIFRPRE86IE5vdGXjgafjgarjgY/jgabjgoLjgYTjgYTjgYvjgoJcblx0XHRcdC5zbGljZSgwLCA1KVxuXHRcdFx0Lm1hcChpdGVtID0+IGxpbWl0KCgpID0+IHRoaXMuYXBOb3RlU2VydmljZS5yZXNvbHZlTm90ZShpdGVtLCB7XG5cdFx0XHRcdHJlc29sdmVyOiBfcmVzb2x2ZXIsXG5cdFx0XHRcdHNlbnRGcm9tOiBuZXcgVVJMKHVzZXIudXJpKSxcblx0XHRcdH0pKSkpO1xuXG5cdFx0YXdhaXQgdGhpcy5kYi50cmFuc2FjdGlvbihhc3luYyB0cmFuc2FjdGlvbmFsRW50aXR5TWFuYWdlciA9PiB7XG5cdFx0XHRhd2FpdCB0cmFuc2FjdGlvbmFsRW50aXR5TWFuYWdlci5kZWxldGUoTWlVc2VyTm90ZVBpbmluZywgeyB1c2VySWQ6IHVzZXIuaWQgfSk7XG5cblx0XHRcdC8vIOOBqOOCiuOBguOBiOOBmmlk44KS5Yil44Gu5pmC6ZaT44Gn55Sf5oiQ44GX44Gm6aCG55Wq44KS57at5oyBXG5cdFx0XHRsZXQgdGQgPSAwO1xuXHRcdFx0Zm9yIChjb25zdCBub3RlIG9mIGZlYXR1cmVkTm90ZXMuZmlsdGVyKHggPT4geCAhPSBudWxsKSkge1xuXHRcdFx0XHR0ZCAtPSAxMDAwO1xuXHRcdFx0XHR0cmFuc2FjdGlvbmFsRW50aXR5TWFuYWdlci5pbnNlcnQoTWlVc2VyTm90ZVBpbmluZywge1xuXHRcdFx0XHRcdGlkOiB0aGlzLmlkU2VydmljZS5nZW4oRGF0ZS5ub3coKSArIHRkKSxcblx0XHRcdFx0XHR1c2VySWQ6IHVzZXIuaWQsXG5cdFx0XHRcdFx0bm90ZUlkOiBub3RlLmlkLFxuXHRcdFx0XHR9KTtcblx0XHRcdH1cblx0XHR9KTtcblx0fVxuXG5cdC8qKlxuXHQgKiDjg6rjg6Ljg7zjg4jnlLHmnaXjga7jgqLjgqvjgqbjg7Pjg4jnp7vooYzlh6bnkIbjgpLooYzjgYTjgb7jgZlcblx0ICogQHBhcmFtIHNyYyDnp7vooYzlhYPjgqLjgqvjgqbjg7Pjg4jvvIjjg6rjg6Ljg7zjg4jjgYvjgaR1cGRhdGVQZXJzb27lvozjgafjgYLjgovlv4XopoHjgYzjgYLjgovjgIHjgajjgYTjgYbjgYvjgZPjgozoh6rkvZPjgYx1cGRhdGVQZXJzb27jgaflkbzjgbDjgozjgovliY3mj5DvvIlcblx0ICogQHBhcmFtIG1vdmVQcmV2ZW50VXJpcyDjgZPjgZPjgavliJfmjJnjgZXjgozjgZ9VUknjgatzcmMubW92ZWRUb1VyaeOBjOWQq+OBvuOCjOOCi+WgtOWQiOOAgeenu+ihjOWHpueQhuOBr+OBl+OBquOBhO+8iOeEoemZkOODq+ODvOODl+mYsuatou+8iVxuXHQgKi9cblx0QGJpbmRUaGlzXG5cdHByaXZhdGUgYXN5bmMgcHJvY2Vzc1JlbW90ZU1vdmUoc3JjOiBNaVJlbW90ZVVzZXIsIG1vdmVQcmV2ZW50VXJpczogc3RyaW5nW10gPSBbXSk6IFByb21pc2U8c3RyaW5nPiB7XG5cdFx0aWYgKCFzcmMubW92ZWRUb1VyaSkgcmV0dXJuICdza2lwOiBubyBtb3ZlZFRvVXJpJztcblx0XHRpZiAoc3JjLnVyaSA9PT0gc3JjLm1vdmVkVG9VcmkpIHJldHVybiAnc2tpcDogbW92ZWRUbyBpdHNlbGYgKHNyYyknOyAvLyDvvJ/vvJ/vvJ9cblx0XHRpZiAobW92ZVByZXZlbnRVcmlzLmxlbmd0aCA+IDEwKSByZXR1cm4gJ3NraXA6IHRvbyBtYW55IG1vdmVzJztcblxuXHRcdC8vIOOBvuOBmuOCteODvOODkOODvOWGheOBp+aknOe0ouOBl+OBpuanmOWtkOimi1xuXHRcdGxldCBkc3QgPSBhd2FpdCB0aGlzLmZldGNoUGVyc29uKHNyYy5tb3ZlZFRvVXJpKTtcblxuXHRcdGlmIChkc3QgJiYgdGhpcy51c2VyRW50aXR5U2VydmljZS5pc0xvY2FsVXNlcihkc3QpKSB7XG5cdFx0XHQvLyB0YXJnZXTjgYzjg63jg7zjgqvjg6vjg6bjg7zjgrbjg7zjgaDjgaPjgZ/loLTlkIjjg4fjg7zjgr/jg5njg7zjgrnjgYvjgonlvJXjgaPlvLXjgaPjgabjgY/jgotcblx0XHRcdGRzdCA9IGF3YWl0IHRoaXMudXNlcnNSZXBvc2l0b3J5LmZpbmRPbmVCeU9yRmFpbCh7IHVyaTogc3JjLm1vdmVkVG9VcmkgfSkgYXMgTWlMb2NhbFVzZXI7XG5cdFx0fSBlbHNlIGlmIChkc3QpIHtcblx0XHRcdGlmIChtb3ZlUHJldmVudFVyaXMuaW5jbHVkZXMoc3JjLm1vdmVkVG9VcmkpKSByZXR1cm4gJ3NraXA6IGNpcmN1bGFyIG1vdmUnO1xuXG5cdFx0XHQvLyB0YXJnZXTjgpLopovjgaTjgZHjgZ/jgZPjgajjgYzjgYLjgovjgarjgol0YXJnZXTjgpJ1cGRhdGVQZXJzb27jgZnjgotcblx0XHRcdGF3YWl0IHRoaXMudXBkYXRlUGVyc29uKHNyYy5tb3ZlZFRvVXJpLCB1bmRlZmluZWQsIHVuZGVmaW5lZCwgWy4uLm1vdmVQcmV2ZW50VXJpcywgc3JjLnVyaV0pO1xuXHRcdFx0ZHN0ID0gYXdhaXQgdGhpcy5mZXRjaFBlcnNvbihzcmMubW92ZWRUb1VyaSkgPz8gZHN0O1xuXHRcdH0gZWxzZSB7XG5cdFx0XHRpZiAodGhpcy51dGlsaXR5U2VydmljZS5pc1VyaUxvY2FsKHNyYy5tb3ZlZFRvVXJpKSkge1xuXHRcdFx0XHQvLyDjg63jg7zjgqvjg6vjg6bjg7zjgrbjg7zjgaPjgb3jgYTjga7jgatmZXRjaFBlcnNvbuOBp+imi+OBpOOBi+OCieOBquOBhOOBqOOBhOOBhuOBk+OBqOOBr21vdmVkVG9VcmnjgYzplpPpgZXjgaPjgabjgYTjgotcblx0XHRcdFx0cmV0dXJuICdmYWlsZWQ6IG1vdmVkVG8gaXMgbG9jYWwgYnV0IG5vdCBmb3VuZCc7XG5cdFx0XHR9XG5cblx0XHRcdC8vIHRhcmdldOOBjOefpeOCieOBquOBhOS6uuOBoOOBo+OBn+OCiXJlc29sdmVQZXJzb25cblx0XHRcdC8vICh1cmnjgYzlrZjlnKjjgZfjgarjgYvjgaPjgZ/jgorlv5znrZTjgYzjgarjgYvjgaPjgZ/jgorjgZnjgovloLTlkIhyZXNvbHZlUGVyc29u44GvdGhyb3cgRXJyb3LjgZnjgospXG5cdFx0XHRkc3QgPSBhd2FpdCB0aGlzLnJlc29sdmVQZXJzb24oc3JjLm1vdmVkVG9VcmkpO1xuXHRcdH1cblxuXHRcdGlmIChkc3QubW92ZWRUb1VyaSA9PT0gZHN0LnVyaSkgcmV0dXJuICdza2lwOiBtb3ZlZFRvIGl0c2VsZiAoZHN0KSc7IC8vIO+8n++8n++8n1xuXHRcdGlmIChzcmMubW92ZWRUb1VyaSAhPT0gZHN0LnVyaSkgcmV0dXJuICdza2lwOiBtaXNzbWF0Y2ggdXJpJzsgLy8g77yf77yf77yfXG5cdFx0aWYgKGRzdC5tb3ZlZFRvVXJpID09PSBzcmMudXJpKSByZXR1cm4gJ3NraXA6IGRzdC5tb3ZlZFRvVXJpID09PSBzcmMudXJpJztcblx0XHRpZiAoIWRzdC5hbHNvS25vd25BcyB8fCBkc3QuYWxzb0tub3duQXMubGVuZ3RoID09PSAwKSB7XG5cdFx0XHRyZXR1cm4gJ3NraXA6IGRzdC5hbHNvS25vd25BcyBpcyBlbXB0eSc7XG5cdFx0fVxuXHRcdGlmICghZHN0LmFsc29Lbm93bkFzLmluY2x1ZGVzKHNyYy51cmkpKSB7XG5cdFx0XHRyZXR1cm4gJ3NraXA6IGFsc29Lbm93bkFzIGRvZXMgbm90IGluY2x1ZGUgZnJvbS51cmknO1xuXHRcdH1cblxuXHRcdGF3YWl0IHRoaXMuYWNjb3VudE1vdmVTZXJ2aWNlLnBvc3RNb3ZlUHJvY2VzcyhzcmMsIGRzdCk7XG5cblx0XHRyZXR1cm4gJ29rJztcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwcml2YXRlIGFzeW5jIGlzUHVibGljQ29sbGVjdGlvbihjb2xsZWN0aW9uOiBzdHJpbmcgfCBJQ29sbGVjdGlvbiB8IElPcmRlcmVkQ29sbGVjdGlvbiB8IHVuZGVmaW5lZCwgcmVzb2x2ZXI6IFJlc29sdmVyKTogUHJvbWlzZTxib29sZWFuPiB7XG5cdFx0aWYgKGNvbGxlY3Rpb24pIHtcblx0XHRcdGNvbnN0IHJlc29sdmVkID0gYXdhaXQgcmVzb2x2ZXIucmVzb2x2ZUNvbGxlY3Rpb24oY29sbGVjdGlvbik7XG5cdFx0XHRpZiAocmVzb2x2ZWQuZmlyc3QgfHwgKHJlc29sdmVkIGFzIElDb2xsZWN0aW9uKS5pdGVtcyB8fCAocmVzb2x2ZWQgYXMgSU9yZGVyZWRDb2xsZWN0aW9uKS5vcmRlcmVkSXRlbXMpIHtcblx0XHRcdFx0cmV0dXJuIHRydWU7XG5cdFx0XHR9XG5cdFx0fVxuXG5cdFx0cmV0dXJuIGZhbHNlO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsInByb21pc2VMaW1pdCIsIkRhdGFTb3VyY2UiLCJNb2R1bGVSZWYiLCJESSIsIk1pVXNlciIsInRydW5jYXRlIiwibm9ybWFsaXplRm9yU2VhcmNoIiwiaXNEdXBsaWNhdGVLZXlWYWx1ZUVycm9yIiwidG9BcnJheSIsIk1pVXNlclByb2ZpbGUiLCJNaVVzZXJQdWJsaWNrZXkiLCJNaVVzZXJOb3RlUGluaW5nIiwiU3RhdHVzRXJyb3IiLCJiaW5kVGhpcyIsIlJvbGVTZXJ2aWNlIiwiY2hlY2tIdHRwcyIsImdldEFwSWQiLCJnZXRBcFR5cGUiLCJnZXRPbmVBcEhyZWZOdWxsYWJsZSIsImlzQWN0b3IiLCJpc0NvbGxlY3Rpb24iLCJpc0NvbGxlY3Rpb25Pck9yZGVyZWRDb2xsZWN0aW9uIiwiaXNQcm9wZXJ0eVZhbHVlIiwiZXh0cmFjdEFwSGFzaHRhZ3MiLCJuYW1lTGVuZ3RoIiwic3VtbWFyeUxlbmd0aCIsIkFwUGVyc29uU2VydmljZSIsInV0aWxpdHlTZXJ2aWNlIiwidXNlckVudGl0eVNlcnZpY2UiLCJkcml2ZUZpbGVFbnRpdHlTZXJ2aWNlIiwiaWRTZXJ2aWNlIiwiZ2xvYmFsRXZlbnRTZXJ2aWNlIiwiZmVkZXJhdGVkSW5zdGFuY2VTZXJ2aWNlIiwiZmV0Y2hJbnN0YW5jZU1ldGFkYXRhU2VydmljZSIsImNhY2hlU2VydmljZSIsImFwUmVzb2x2ZXJTZXJ2aWNlIiwiYXBOb3RlU2VydmljZSIsImFwSW1hZ2VTZXJ2aWNlIiwiYXBNZm1TZXJ2aWNlIiwibWZtU2VydmljZSIsImhhc2h0YWdTZXJ2aWNlIiwidXNlcnNDaGFydCIsImluc3RhbmNlQ2hhcnQiLCJhcExvZ2dlclNlcnZpY2UiLCJhY2NvdW50TW92ZVNlcnZpY2UiLCJsb2dnZXIiLCJtb2R1bGVSZWYiLCJjb25maWciLCJtZXRhIiwiZGIiLCJ1c2Vyc1JlcG9zaXRvcnkiLCJ1c2VyUHJvZmlsZXNSZXBvc2l0b3J5IiwidXNlclB1YmxpY2tleXNSZXBvc2l0b3J5IiwiaW5zdGFuY2VzUmVwb3NpdG9yeSIsImZvbGxvd2luZ3NSZXBvc2l0b3J5Iiwicm9sZVNlcnZpY2UiLCJvbk1vZHVsZUluaXQiLCJnZXQiLCJ2YWxpZGF0ZUFjdG9yIiwieCIsInVyaSIsImV4cGVjdEhvc3QiLCJwdW55SG9zdCIsIkVycm9yIiwidHlwZSIsImlkIiwibGVuZ3RoIiwiaW5ib3giLCJzaGFyZWRJbmJveE9iamVjdCIsInNoYXJlZEluYm94IiwiZW5kcG9pbnRzIiwidW5kZWZpbmVkIiwiVVJMIiwiaG9zdCIsIndhcm4iLCJjb2xsZWN0aW9uIiwieENvbGxlY3Rpb24iLCJjb2xsZWN0aW9uVXJpIiwicHJlZmVycmVkVXNlcm5hbWUiLCJ0ZXN0IiwibmFtZSIsInN1bW1hcnkiLCJpZEhvc3QiLCJwdWJsaWNLZXkiLCJwdWJsaWNLZXlJZEhvc3QiLCJmZXRjaFBlcnNvbiIsImNhY2hlZCIsInVyaVBlcnNvbkNhY2hlIiwic3RhcnRzV2l0aCIsInVybCIsInNwbGl0IiwicG9wIiwidSIsImZpbmRPbmVCeSIsInNldCIsImV4aXN0IiwicmVzb2x2ZUF2YXRhckFuZEJhbm5lciIsInVzZXIiLCJpY29uIiwiaW1hZ2UiLCJhdmF0YXIiLCJiYW5uZXIiLCJQcm9taXNlIiwiYWxsIiwibWFwIiwiaW1nIiwiQXJyYXkiLCJpc0FycmF5IiwiZmluZCIsIml0ZW0iLCJibHVyaGFzaCIsInJlc29sdmVJbWFnZSIsImNhdGNoIiwiZ2V0VXNlclBvbGljaWVzIiwiY2FuVXBkYXRlQmlvTWVkaWEiLCJhdmF0YXJJZCIsImF2YXRhclVybCIsImdldFB1YmxpY1VybCIsImF2YXRhckJsdXJoYXNoIiwiYmFubmVySWQiLCJiYW5uZXJVcmwiLCJiYW5uZXJCbHVyaGFzaCIsImNyZWF0ZVBlcnNvbiIsInJlc29sdmVyIiwidG9QdW55IiwiY3JlYXRlUmVzb2x2ZXIiLCJvYmplY3QiLCJyZXNvbHZlIiwicGVyc29uIiwiaW5mbyIsImZpZWxkcyIsImFuYWx5emVBdHRhY2htZW50cyIsImF0dGFjaG1lbnQiLCJ0YWdzIiwidGFnIiwic3BsaWNlIiwiaXNCb3QiLCJmb2xsb3dpbmdWaXNpYmlsaXR5IiwiZm9sbG93ZXJzVmlzaWJpbGl0eSIsImlzUHVibGljQ29sbGVjdGlvbiIsImZvbGxvd2luZyIsImZvbGxvd2VycyIsInAiLCJ0aGVuIiwiaXNQdWJsaWMiLCJlcnIiLCJpc1JldHJ5YWJsZSIsImVycm9yIiwic3RhY2siLCJiZGF5IiwibWF0Y2giLCJlbW9qaXMiLCJleHRyYWN0RW1vamlzIiwiX2Vtb2ppcyIsImVtb2ppIiwidHJhbnNhY3Rpb24iLCJ0cmFuc2FjdGlvbmFsRW50aXR5TWFuYWdlciIsInNhdmUiLCJnZW4iLCJsYXN0RmV0Y2hlZEF0IiwiRGF0ZSIsImlzTG9ja2VkIiwibWFudWFsbHlBcHByb3Zlc0ZvbGxvd2VycyIsIm1vdmVkVG9VcmkiLCJtb3ZlZFRvIiwibW92ZWRBdCIsImFsc29Lbm93bkFzIiwiaXNFeHBsb3JhYmxlIiwiZGlzY292ZXJhYmxlIiwidXNlcm5hbWUiLCJ1c2VybmFtZUxvd2VyIiwidG9Mb3dlckNhc2UiLCJmb2xsb3dlcnNVcmkiLCJmZWF0dXJlZCIsImlzQ2F0IiwicmVxdWlyZVNpZ25pblRvVmlld0NvbnRlbnRzIiwibWFrZU5vdGVzRm9sbG93ZXJzT25seUJlZm9yZSIsIm1ha2VOb3Rlc0hpZGRlbkJlZm9yZSIsIl9kZXNjcmlwdGlvbiIsIl9taXNza2V5X3N1bW1hcnkiLCJodG1sVG9NZm0iLCJ1c2VySWQiLCJkZXNjcmlwdGlvbiIsImZvbGxvd2VkTWVzc2FnZSIsIl9taXNza2V5X2ZvbGxvd2VkTWVzc2FnZSIsImJpcnRoZGF5IiwibG9jYXRpb24iLCJ1c2VySG9zdCIsImtleUlkIiwia2V5UGVtIiwicHVibGljS2V5UGVtIiwiZSIsImVuYWJsZVN0YXRzRm9yRmVkZXJhdGVkSW5zdGFuY2VzIiwiZmV0Y2hPclJlZ2lzdGVyIiwiaSIsImluY3JlbWVudCIsImVuYWJsZUNoYXJ0c0ZvckZlZGVyYXRlZEluc3RhbmNlcyIsIm5ld1VzZXIiLCJmZXRjaEluc3RhbmNlTWV0YWRhdGEiLCJ1cGRhdGUiLCJ1cGRhdGVVc2VydGFncyIsInVwZGF0ZXMiLCJ1cGRhdGVGZWF0dXJlZCIsInVwZGF0ZVBlcnNvbiIsImhpbnQiLCJtb3ZlUHJldmVudFVyaXMiLCJpc1VyaUxvY2FsIiwiZW1vamlOYW1lcyIsIm1vdmluZyIsImlzRGVsZXRlZCIsImFmZmVjdGVkIiwicHVibGlzaEludGVybmFsRXZlbnQiLCJmb2xsb3dlcklkIiwiZm9sbG93ZXJTaGFyZWRJbmJveCIsInVwZGF0ZWQiLCJnZXRUaW1lIiwicHJvY2Vzc1JlbW90ZU1vdmUiLCJyZXN1bHQiLCJyZXNvbHZlUGVyc29uIiwiYXR0YWNobWVudHMiLCJmaWx0ZXIiLCJwdXNoIiwidmFsdWUiLCJmcm9tSHRtbCIsImZpbmRPbmVCeU9yRmFpbCIsImlzUmVtb3RlVXNlciIsIl9yZXNvbHZlciIsInJlc29sdmVDb2xsZWN0aW9uIiwidW5yZXNvbHZlZEl0ZW1zIiwiaXRlbXMiLCJvcmRlcmVkSXRlbXMiLCJsaW1pdCIsImZlYXR1cmVkTm90ZXMiLCJzbGljZSIsInJlc29sdmVOb3RlIiwic2VudEZyb20iLCJkZWxldGUiLCJ0ZCIsIm5vdGUiLCJpbnNlcnQiLCJub3ciLCJub3RlSWQiLCJzcmMiLCJkc3QiLCJpc0xvY2FsVXNlciIsImluY2x1ZGVzIiwicG9zdE1vdmVQcm9jZXNzIiwicmVzb2x2ZWQiLCJmaXJzdCJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsT0FBT0Msa0JBQWtCLGdCQUFnQjtBQUN6QyxTQUFTQyxVQUFVLFFBQVEsVUFBVTtBQUNyQyxTQUFTQyxTQUFTLFFBQVEsZUFBZTtBQUN6QyxTQUFTQyxFQUFFLFFBQVEseUJBQWtCO0FBSXJDLFNBQVNDLE1BQU0sUUFBUSwwQkFBbUI7QUFDMUMsU0FBU0MsUUFBUSxRQUFRLDRCQUFxQjtBQUU5QyxTQUFTQyxrQkFBa0IsUUFBUSx3Q0FBaUM7QUFDcEUsU0FBU0Msd0JBQXdCLFFBQVEsZ0RBQXlDO0FBS2xGLFNBQVNDLE9BQU8sUUFBUSxpQ0FBMEI7QUFJbEQsU0FBU0MsYUFBYSxRQUFRLGlDQUEwQjtBQUN4RCxTQUFTQyxlQUFlLFFBQVEsbUNBQTRCO0FBSTVELFNBQVNDLGdCQUFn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