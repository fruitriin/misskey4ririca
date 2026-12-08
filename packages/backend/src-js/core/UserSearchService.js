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
import { Brackets, SelectQueryBuilder } from "typeorm";
import { DI } from "../di-symbols.js";
import { MiUser } from "../models/_.js";
import { bindThis } from "../decorators.js";
import { sqlLikeEscape } from "../misc/sql-like-escape.js";
import { UserEntityService } from "./entities/UserEntityService.js";
function defaultActiveThreshold() {
    return new Date(Date.now() - 1000 * 60 * 60 * 24 * 30);
}
export class UserSearchService {
    config;
    usersRepository;
    userProfilesRepository;
    followingsRepository;
    mutingsRepository;
    userEntityService;
    constructor(config, usersRepository, userProfilesRepository, followingsRepository, mutingsRepository, userEntityService){
        this.config = config;
        this.usersRepository = usersRepository;
        this.userProfilesRepository = userProfilesRepository;
        this.followingsRepository = followingsRepository;
        this.mutingsRepository = mutingsRepository;
        this.userEntityService = userEntityService;
    }
    /**
	 * ユーザ名とホスト名によるユーザ検索を行う.
	 *
	 * - 検索結果には優先順位がつけられており、以下の順序で検索が行われる.
	 *   1. フォローしているユーザのうち、一定期間以内（※）に更新されたユーザ
	 *   2. フォローしているユーザのうち、一定期間以内に更新されていないユーザ
	 *   3. フォローしていないユーザのうち、一定期間以内に更新されたユーザ
	 *   4. フォローしていないユーザのうち、一定期間以内に更新されていないユーザ
	 * - ログインしていない場合は、以下の順序で検索が行われる.
	 *   1. 一定期間以内に更新されたユーザ
	 *   2. 一定期間以内に更新されていないユーザ
	 * - それぞれの検索結果はユーザ名の昇順でソートされる.
	 * - 動作的には先に登場した検索結果の登場位置が優先される(条件的にユーザIDが重複することはないが).
	 *   （1で既にヒットしていた場合、2, 3, 4でヒットしても無視される）
	 * - ユーザ名とホスト名の検索条件はそれぞれ前方一致で検索される.
	 * - ユーザ名の検索は大文字小文字を区別しない.
	 * - ホスト名の検索は大文字小文字を区別しない.
	 * - 検索結果は最大で {@link opts.limit} 件までとなる.
	 *
	 * ※一定期間とは {@link params.activeThreshold} で指定された日時から現在までの期間を指す.
	 *
	 * @param params 検索条件.
	 * @param opts 関数の動作を制御するオプション.
	 * @param me 検索を実行するユーザの情報. 未ログインの場合は指定しない.
	 * @see {@link UserSearchService#buildSearchUserQueries}
	 * @see {@link UserSearchService#buildSearchUserNoLoginQueries}
	 */ async searchByUsernameAndHost(params, opts, me) {
        const queries = me ? this.buildSearchUserQueries(me, params) : this.buildSearchUserNoLoginQueries(params);
        let resultSet = new Set();
        const limit = opts?.limit ?? 10;
        for (const query of queries){
            const ids = await query.select('user.id').limit(limit - resultSet.size).orderBy('user.usernameLower', 'ASC').getRawMany().then((res)=>res.map((x)=>x.user_id));
            resultSet = new Set([
                ...resultSet,
                ...ids
            ]);
            if (resultSet.size >= limit) {
                break;
            }
        }
        return this.userEntityService.packMany([
            ...resultSet
        ].slice(0, limit), me, {
            schema: opts?.detail ? 'UserDetailed' : 'UserLite'
        });
    }
    /**
	 * ログイン済みユーザによる検索実行時のクエリ一覧を構築する.
	 * @param me
	 * @param params
	 * @private
	 */ buildSearchUserQueries(me, params) {
        // デフォルト30日以内に更新されたユーザーをアクティブユーザーとする
        const activeThreshold = params.activeThreshold ?? defaultActiveThreshold();
        const followingUserQuery = this.followingsRepository.createQueryBuilder('following').select('following.followeeId').where('following.followerId = :followerId', {
            followerId: me.id
        });
        const activeFollowingUsersQuery = this.generateUserQueryBuilder(params).andWhere(`user.id IN (${followingUserQuery.getQuery()})`).andWhere('user.updatedAt > :activeThreshold', {
            activeThreshold
        });
        activeFollowingUsersQuery.setParameters(followingUserQuery.getParameters());
        const inactiveFollowingUsersQuery = this.generateUserQueryBuilder(params).andWhere(`user.id IN (${followingUserQuery.getQuery()})`).andWhere(new Brackets((qb)=>{
            qb.where('user.updatedAt IS NULL').orWhere('user.updatedAt <= :activeThreshold', {
                activeThreshold
            });
        }));
        inactiveFollowingUsersQuery.setParameters(followingUserQuery.getParameters());
        // 自分自身がヒットするとしたらここ
        const activeUserQuery = this.generateUserQueryBuilder(params).andWhere(`user.id NOT IN (${followingUserQuery.getQuery()})`).andWhere('user.updatedAt > :activeThreshold', {
            activeThreshold
        });
        activeUserQuery.setParameters(followingUserQuery.getParameters());
        const inactiveUserQuery = this.generateUserQueryBuilder(params).andWhere(`user.id NOT IN (${followingUserQuery.getQuery()})`).andWhere('user.updatedAt <= :activeThreshold', {
            activeThreshold
        });
        inactiveUserQuery.setParameters(followingUserQuery.getParameters());
        return [
            activeFollowingUsersQuery,
            inactiveFollowingUsersQuery,
            activeUserQuery,
            inactiveUserQuery
        ];
    }
    /**
	 * ログインしていないユーザによる検索実行時のクエリ一覧を構築する.
	 * @param params
	 * @private
	 */ buildSearchUserNoLoginQueries(params) {
        // デフォルト30日以内に更新されたユーザーをアクティブユーザーとする
        const activeThreshold = params.activeThreshold ?? defaultActiveThreshold();
        const activeUserQuery = this.generateUserQueryBuilder(params).andWhere(new Brackets((qb)=>{
            qb.where('user.updatedAt IS NULL').orWhere('user.updatedAt > :activeThreshold', {
                activeThreshold
            });
        }));
        const inactiveUserQuery = this.generateUserQueryBuilder(params).andWhere('user.updatedAt <= :activeThreshold', {
            activeThreshold
        });
        return [
            activeUserQuery,
            inactiveUserQuery
        ];
    }
    /**
	 * ユーザ検索クエリで共通する抽出条件をあらかじめ設定したクエリビルダを生成する.
	 * @param params
	 * @private
	 */ generateUserQueryBuilder(params) {
        const userQuery = this.usersRepository.createQueryBuilder('user');
        if (params.username) {
            userQuery.andWhere('user.usernameLower LIKE :username', {
                username: sqlLikeEscape(params.username.toLowerCase()) + '%'
            });
        }
        if (params.host) {
            if (params.host === this.config.hostname || params.host === '.') {
                userQuery.andWhere('user.host IS NULL');
            } else {
                userQuery.andWhere('user.host LIKE :host', {
                    host: sqlLikeEscape(params.host.toLowerCase()) + '%'
                });
            }
        }
        userQuery.andWhere('user.isSuspended = FALSE');
        return userQuery;
    }
    async search(query, meId, options = {}) {
        const activeThreshold = new Date(Date.now() - 1000 * 60 * 60 * 24 * 30); // 30日
        const isUsername = query.startsWith('@') && !query.includes(' ') && query.indexOf('@', 1) === -1;
        let users = [];
        const mutingQuery = meId == null ? null : this.mutingsRepository.createQueryBuilder('muting').select('muting.muteeId').where('muting.muterId = :muterId', {
            muterId: meId
        });
        const nameQuery = this.usersRepository.createQueryBuilder('user').where(new Brackets((qb)=>{
            qb.where('user.name ILIKE :query', {
                query: '%' + sqlLikeEscape(query) + '%'
            });
            if (isUsername) {
                qb.orWhere('user.usernameLower LIKE :username', {
                    username: sqlLikeEscape(query.replace('@', '').toLowerCase()) + '%'
                });
            } else if (this.userEntityService.validateLocalUsername(query)) {
                qb.orWhere('user.usernameLower LIKE :username', {
                    username: '%' + sqlLikeEscape(query.toLowerCase()) + '%'
                });
            }
        })).andWhere(new Brackets((qb)=>{
            qb.where('user.updatedAt IS NULL').orWhere('user.updatedAt > :activeThreshold', {
                activeThreshold: activeThreshold
            });
        })).andWhere('user.isSuspended = FALSE');
        if (mutingQuery) {
            nameQuery.andWhere(`user.id NOT IN (${mutingQuery.getQuery()})`);
            nameQuery.setParameters(mutingQuery.getParameters());
        }
        if (options.origin === 'local') {
            nameQuery.andWhere('user.host IS NULL');
        } else if (options.origin === 'remote') {
            nameQuery.andWhere('user.host IS NOT NULL');
        }
        users = await nameQuery.orderBy('user.updatedAt', 'DESC', 'NULLS LAST').limit(options.limit).offset(options.offset).getMany();
        if (users.length < (options.limit ?? 30)) {
            const profQuery = this.userProfilesRepository.createQueryBuilder('prof').select('prof.userId').where('prof.description ILIKE :query', {
                query: '%' + sqlLikeEscape(query) + '%'
            });
            if (mutingQuery) {
                profQuery.andWhere(`prof.userId NOT IN (${mutingQuery.getQuery()})`);
                profQuery.setParameters(mutingQuery.getParameters());
            }
            if (options.origin === 'local') {
                profQuery.andWhere('prof.userHost IS NULL');
            } else if (options.origin === 'remote') {
                profQuery.andWhere('prof.userHost IS NOT NULL');
            }
            const userQuery = this.usersRepository.createQueryBuilder('user').where(`user.id IN (${profQuery.getQuery()})`).andWhere(new Brackets((qb)=>{
                qb.where('user.updatedAt IS NULL').orWhere('user.updatedAt > :activeThreshold', {
                    activeThreshold: activeThreshold
                });
            })).andWhere('user.isSuspended = FALSE').setParameters(profQuery.getParameters());
            users = users.concat(await userQuery.orderBy('user.updatedAt', 'DESC', 'NULLS LAST').limit(options.limit).offset(options.offset).getMany());
        }
        return users;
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
], UserSearchService.prototype, "searchByUsernameAndHost", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiUser === "undefined" ? Object : MiUser,
        Object
    ]),
    _ts_metadata("design:returntype", void 0)
], UserSearchService.prototype, "buildSearchUserQueries", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", void 0)
], UserSearchService.prototype, "buildSearchUserNoLoginQueries", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", typeof SelectQueryBuilder === "undefined" ? Object : SelectQueryBuilder)
], UserSearchService.prototype, "generateUserQueryBuilder", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String,
        Object,
        typeof Partial === "undefined" ? Object : Partial
    ]),
    _ts_metadata("design:returntype", Promise)
], UserSearchService.prototype, "search", null);
UserSearchService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.config)),
    _ts_param(1, Inject(DI.usersRepository)),
    _ts_param(2, Inject(DI.userProfilesRepository)),
    _ts_param(3, Inject(DI.followingsRepository)),
    _ts_param(4, Inject(DI.mutingsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Config === "undefined" ? Object : Config,
        typeof UsersRepository === "undefined" ? Object : UsersRepository,
        typeof UserProfilesRepository === "undefined" ? Object : UserProfilesRepository,
        typeof FollowingsRepository === "undefined" ? Object : FollowingsRepository,
        typeof MutingsRepository === "undefined" ? Object : MutingsRepository,
        typeof UserEntityService === "undefined" ? Object : UserEntityService
    ])
], UserSearchService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9jb3JlL1VzZXJTZWFyY2hTZXJ2aWNlLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBCcmFja2V0cywgU2VsZWN0UXVlcnlCdWlsZGVyIH0gZnJvbSAndHlwZW9ybSc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgeyB0eXBlIEZvbGxvd2luZ3NSZXBvc2l0b3J5LCBNaVVzZXIsIHR5cGUgTXV0aW5nc1JlcG9zaXRvcnksIHR5cGUgVXNlclByb2ZpbGVzUmVwb3NpdG9yeSwgdHlwZSBVc2Vyc1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB7IGJpbmRUaGlzIH0gZnJvbSAnQC9kZWNvcmF0b3JzLmpzJztcbmltcG9ydCB7IHNxbExpa2VFc2NhcGUgfSBmcm9tICdAL21pc2Mvc3FsLWxpa2UtZXNjYXBlLmpzJztcbmltcG9ydCB0eXBlIHsgQ29uZmlnIH0gZnJvbSAnQC9jb25maWcuanMnO1xuaW1wb3J0IHsgVXNlckVudGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvZW50aXRpZXMvVXNlckVudGl0eVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgUGFja2VkIH0gZnJvbSAnQC9taXNjL2pzb24tc2NoZW1hLmpzJztcblxuZnVuY3Rpb24gZGVmYXVsdEFjdGl2ZVRocmVzaG9sZCgpIHtcblx0cmV0dXJuIG5ldyBEYXRlKERhdGUubm93KCkgLSAxMDAwICogNjAgKiA2MCAqIDI0ICogMzApO1xufVxuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgY2xhc3MgVXNlclNlYXJjaFNlcnZpY2Uge1xuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLmNvbmZpZylcblx0XHRwcml2YXRlIGNvbmZpZzogQ29uZmlnLFxuXG5cdFx0QEluamVjdChESS51c2Vyc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSB1c2Vyc1JlcG9zaXRvcnk6IFVzZXJzUmVwb3NpdG9yeSxcblxuXHRcdEBJbmplY3QoREkudXNlclByb2ZpbGVzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIHVzZXJQcm9maWxlc1JlcG9zaXRvcnk6IFVzZXJQcm9maWxlc1JlcG9zaXRvcnksXG5cblx0XHRASW5qZWN0KERJLmZvbGxvd2luZ3NSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgZm9sbG93aW5nc1JlcG9zaXRvcnk6IEZvbGxvd2luZ3NSZXBvc2l0b3J5LFxuXG5cdFx0QEluamVjdChESS5tdXRpbmdzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIG11dGluZ3NSZXBvc2l0b3J5OiBNdXRpbmdzUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgdXNlckVudGl0eVNlcnZpY2U6IFVzZXJFbnRpdHlTZXJ2aWNlLFxuXHQpIHtcblx0fVxuXG5cdC8qKlxuXHQgKiDjg6bjg7zjgrblkI3jgajjg5vjgrnjg4jlkI3jgavjgojjgovjg6bjg7zjgrbmpJzntKLjgpLooYzjgYYuXG5cdCAqXG5cdCAqIC0g5qSc57Si57WQ5p6c44Gr44Gv5YSq5YWI6aCG5L2N44GM44Gk44GR44KJ44KM44Gm44GK44KK44CB5Lul5LiL44Gu6aCG5bqP44Gn5qSc57Si44GM6KGM44KP44KM44KLLlxuXHQgKiAgIDEuIOODleOCqeODreODvOOBl+OBpuOBhOOCi+ODpuODvOOCtuOBruOBhuOBoeOAgeS4gOWumuacn+mWk+S7peWGhe+8iOKAu++8ieOBq+abtOaWsOOBleOCjOOBn+ODpuODvOOCtlxuXHQgKiAgIDIuIOODleOCqeODreODvOOBl+OBpuOBhOOCi+ODpuODvOOCtuOBruOBhuOBoeOAgeS4gOWumuacn+mWk+S7peWGheOBq+abtOaWsOOBleOCjOOBpuOBhOOBquOBhOODpuODvOOCtlxuXHQgKiAgIDMuIOODleOCqeODreODvOOBl+OBpuOBhOOBquOBhOODpuODvOOCtuOBruOBhuOBoeOAgeS4gOWumuacn+mWk+S7peWGheOBq+abtOaWsOOBleOCjOOBn+ODpuODvOOCtlxuXHQgKiAgIDQuIOODleOCqeODreODvOOBl+OBpuOBhOOBquOBhOODpuODvOOCtuOBruOBhuOBoeOAgeS4gOWumuacn+mWk+S7peWGheOBq+abtOaWsOOBleOCjOOBpuOBhOOBquOBhOODpuODvOOCtlxuXHQgKiAtIOODreOCsOOCpOODs+OBl+OBpuOBhOOBquOBhOWgtOWQiOOBr+OAgeS7peS4i+OBrumghuW6j+OBp+aknOe0ouOBjOihjOOCj+OCjOOCiy5cblx0ICogICAxLiDkuIDlrprmnJ/plpPku6XlhoXjgavmm7TmlrDjgZXjgozjgZ/jg6bjg7zjgrZcblx0ICogICAyLiDkuIDlrprmnJ/plpPku6XlhoXjgavmm7TmlrDjgZXjgozjgabjgYTjgarjgYTjg6bjg7zjgrZcblx0ICogLSDjgZ3jgozjgZ7jgozjga7mpJzntKLntZDmnpzjga/jg6bjg7zjgrblkI3jga7mmIfpoIbjgafjgr3jg7zjg4jjgZXjgozjgosuXG5cdCAqIC0g5YuV5L2c55qE44Gr44Gv5YWI44Gr55m75aC044GX44Gf5qSc57Si57WQ5p6c44Gu55m75aC05L2N572u44GM5YSq5YWI44GV44KM44KLKOadoeS7tueahOOBq+ODpuODvOOCtklE44GM6YeN6KSH44GZ44KL44GT44Go44Gv44Gq44GE44GMKS5cblx0ICogICDvvIgx44Gn5pei44Gr44OS44OD44OI44GX44Gm44GE44Gf5aC05ZCI44CBMiwgMywgNOOBp+ODkuODg+ODiOOBl+OBpuOCgueEoeimluOBleOCjOOCi++8iVxuXHQgKiAtIOODpuODvOOCtuWQjeOBqOODm+OCueODiOWQjeOBruaknOe0ouadoeS7tuOBr+OBneOCjOOBnuOCjOWJjeaWueS4gOiHtOOBp+aknOe0ouOBleOCjOOCiy5cblx0ICogLSDjg6bjg7zjgrblkI3jga7mpJzntKLjga/lpKfmloflrZflsI/mloflrZfjgpLljLrliKXjgZfjgarjgYQuXG5cdCAqIC0g44Ob44K544OI5ZCN44Gu5qSc57Si44Gv5aSn5paH5a2X5bCP5paH5a2X44KS5Yy65Yil44GX44Gq44GELlxuXHQgKiAtIOaknOe0oue1kOaenOOBr+acgOWkp+OBpyB7QGxpbmsgb3B0cy5saW1pdH0g5Lu244G+44Gn44Go44Gq44KLLlxuXHQgKlxuXHQgKiDigLvkuIDlrprmnJ/plpPjgajjga8ge0BsaW5rIHBhcmFtcy5hY3RpdmVUaHJlc2hvbGR9IOOBp+aMh+WumuOBleOCjOOBn+aXpeaZguOBi+OCieePvuWcqOOBvuOBp+OBruacn+mWk+OCkuaMh+OBmS5cblx0ICpcblx0ICogQHBhcmFtIHBhcmFtcyDmpJzntKLmnaHku7YuXG5cdCAqIEBwYXJhbSBvcHRzIOmWouaVsOOBruWLleS9nOOCkuWItuW+oeOBmeOCi+OCquODl+OCt+ODp+ODsy5cblx0ICogQHBhcmFtIG1lIOaknOe0ouOCkuWun+ihjOOBmeOCi+ODpuODvOOCtuOBruaDheWgsS4g5pyq44Ot44Kw44Kk44Oz44Gu5aC05ZCI44Gv5oyH5a6a44GX44Gq44GELlxuXHQgKiBAc2VlIHtAbGluayBVc2VyU2VhcmNoU2VydmljZSNidWlsZFNlYXJjaFVzZXJRdWVyaWVzfVxuXHQgKiBAc2VlIHtAbGluayBVc2VyU2VhcmNoU2VydmljZSNidWlsZFNlYXJjaFVzZXJOb0xvZ2luUXVlcmllc31cblx0ICovXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgc2VhcmNoQnlVc2VybmFtZUFuZEhvc3QoXG5cdFx0cGFyYW1zOiB7XG5cdFx0XHR1c2VybmFtZT86IHN0cmluZyB8IG51bGwsXG5cdFx0XHRob3N0Pzogc3RyaW5nIHwgbnVsbCxcblx0XHRcdGFjdGl2ZVRocmVzaG9sZD86IERhdGUsXG5cdFx0fSxcblx0XHRvcHRzPzoge1xuXHRcdFx0bGltaXQ/OiBudW1iZXIsXG5cdFx0XHRkZXRhaWw/OiBib29sZWFuLFxuXHRcdH0sXG5cdFx0bWU/OiBNaVVzZXIgfCBudWxsLFxuXHQpOiBQcm9taXNlPFBhY2tlZDwnVXNlcic+W10+IHtcblx0XHRjb25zdCBxdWVyaWVzID0gbWUgPyB0aGlzLmJ1aWxkU2VhcmNoVXNlclF1ZXJpZXMobWUsIHBhcmFtcykgOiB0aGlzLmJ1aWxkU2VhcmNoVXNlck5vTG9naW5RdWVyaWVzKHBhcmFtcyk7XG5cblx0XHRsZXQgcmVzdWx0U2V0ID0gbmV3IFNldDxNaVVzZXJbJ2lkJ10+KCk7XG5cdFx0Y29uc3QgbGltaXQgPSBvcHRzPy5saW1pdCA/PyAxMDtcblx0XHRmb3IgKGNvbnN0IHF1ZXJ5IG9mIHF1ZXJpZXMpIHtcblx0XHRcdGNvbnN0IGlkcyA9IGF3YWl0IHF1ZXJ5XG5cdFx0XHRcdC5zZWxlY3QoJ3VzZXIuaWQnKVxuXHRcdFx0XHQubGltaXQobGltaXQgLSByZXN1bHRTZXQuc2l6ZSlcblx0XHRcdFx0Lm9yZGVyQnkoJ3VzZXIudXNlcm5hbWVMb3dlcicsICdBU0MnKVxuXHRcdFx0XHQuZ2V0UmF3TWFueTx7IHVzZXJfaWQ6IE1pVXNlclsnaWQnXSB9PigpXG5cdFx0XHRcdC50aGVuKHJlcyA9PiByZXMubWFwKHggPT4geC51c2VyX2lkKSk7XG5cblx0XHRcdHJlc3VsdFNldCA9IG5ldyBTZXQoWy4uLnJlc3VsdFNldCwgLi4uaWRzXSk7XG5cdFx0XHRpZiAocmVzdWx0U2V0LnNpemUgPj0gbGltaXQpIHtcblx0XHRcdFx0YnJlYWs7XG5cdFx0XHR9XG5cdFx0fVxuXG5cdFx0cmV0dXJuIHRoaXMudXNlckVudGl0eVNlcnZpY2UucGFja01hbnk8J1VzZXJMaXRlJyB8ICdVc2VyRGV0YWlsZWQnPihcblx0XHRcdFsuLi5yZXN1bHRTZXRdLnNsaWNlKDAsIGxpbWl0KSxcblx0XHRcdG1lLFxuXHRcdFx0eyBzY2hlbWE6IG9wdHM/LmRldGFpbCA/ICdVc2VyRGV0YWlsZWQnIDogJ1VzZXJMaXRlJyB9LFxuXHRcdCk7XG5cdH1cblxuXHQvKipcblx0ICog44Ot44Kw44Kk44Oz5riI44G/44Om44O844K244Gr44KI44KL5qSc57Si5a6f6KGM5pmC44Gu44Kv44Ko44Oq5LiA6Kan44KS5qeL56+J44GZ44KLLlxuXHQgKiBAcGFyYW0gbWVcblx0ICogQHBhcmFtIHBhcmFtc1xuXHQgKiBAcHJpdmF0ZVxuXHQgKi9cblx0QGJpbmRUaGlzXG5cdHByaXZhdGUgYnVpbGRTZWFyY2hVc2VyUXVlcmllcyhcblx0XHRtZTogTWlVc2VyLFxuXHRcdHBhcmFtczoge1xuXHRcdFx0dXNlcm5hbWU/OiBzdHJpbmcgfCBudWxsLFxuXHRcdFx0aG9zdD86IHN0cmluZyB8IG51bGwsXG5cdFx0XHRhY3RpdmVUaHJlc2hvbGQ/OiBEYXRlLFxuXHRcdH0sXG5cdCkge1xuXHRcdC8vIOODh+ODleOCqeODq+ODiDMw5pel5Lul5YaF44Gr5pu05paw44GV44KM44Gf44Om44O844K244O844KS44Ki44Kv44OG44Kj44OW44Om44O844K244O844Go44GZ44KLXG5cdFx0Y29uc3QgYWN0aXZlVGhyZXNob2xkID0gcGFyYW1zLmFjdGl2ZVRocmVzaG9sZCA/PyBkZWZhdWx0QWN0aXZlVGhyZXNob2xkKCk7XG5cblx0XHRjb25zdCBmb2xsb3dpbmdVc2VyUXVlcnkgPSB0aGlzLmZvbGxvd2luZ3NSZXBvc2l0b3J5LmNyZWF0ZVF1ZXJ5QnVpbGRlcignZm9sbG93aW5nJylcblx0XHRcdC5zZWxlY3QoJ2ZvbGxvd2luZy5mb2xsb3dlZUlkJylcblx0XHRcdC53aGVyZSgnZm9sbG93aW5nLmZvbGxvd2VySWQgPSA6Zm9sbG93ZXJJZCcsIHsgZm9sbG93ZXJJZDogbWUuaWQgfSk7XG5cblx0XHRjb25zdCBhY3RpdmVGb2xsb3dpbmdVc2Vyc1F1ZXJ5ID0gdGhpcy5nZW5lcmF0ZVVzZXJRdWVyeUJ1aWxkZXIocGFyYW1zKVxuXHRcdFx0LmFuZFdoZXJlKGB1c2VyLmlkIElOICgke2ZvbGxvd2luZ1VzZXJRdWVyeS5nZXRRdWVyeSgpfSlgKVxuXHRcdFx0LmFuZFdoZXJlKCd1c2VyLnVwZGF0ZWRBdCA+IDphY3RpdmVUaHJlc2hvbGQnLCB7IGFjdGl2ZVRocmVzaG9sZCB9KTtcblx0XHRhY3RpdmVGb2xsb3dpbmdVc2Vyc1F1ZXJ5LnNldFBhcmFtZXRlcnMoZm9sbG93aW5nVXNlclF1ZXJ5LmdldFBhcmFtZXRlcnMoKSk7XG5cblx0XHRjb25zdCBpbmFjdGl2ZUZvbGxvd2luZ1VzZXJzUXVlcnkgPSB0aGlzLmdlbmVyYXRlVXNlclF1ZXJ5QnVpbGRlcihwYXJhbXMpXG5cdFx0XHQuYW5kV2hlcmUoYHVzZXIuaWQgSU4gKCR7Zm9sbG93aW5nVXNlclF1ZXJ5LmdldFF1ZXJ5KCl9KWApXG5cdFx0XHQuYW5kV2hlcmUobmV3IEJyYWNrZXRzKHFiID0+IHtcblx0XHRcdFx0cWJcblx0XHRcdFx0XHQud2hlcmUoJ3VzZXIudXBkYXRlZEF0IElTIE5VTEwnKVxuXHRcdFx0XHRcdC5vcldoZXJlKCd1c2VyLnVwZGF0ZWRBdCA8PSA6YWN0aXZlVGhyZXNob2xkJywgeyBhY3RpdmVUaHJlc2hvbGQgfSk7XG5cdFx0XHR9KSk7XG5cdFx0aW5hY3RpdmVGb2xsb3dpbmdVc2Vyc1F1ZXJ5LnNldFBhcmFtZXRlcnMoZm9sbG93aW5nVXNlclF1ZXJ5LmdldFBhcmFtZXRlcnMoKSk7XG5cblx0XHQvLyDoh6rliIboh6rouqvjgYzjg5Ljg4Pjg4jjgZnjgovjgajjgZfjgZ/jgonjgZPjgZNcblx0XHRjb25zdCBhY3RpdmVVc2VyUXVlcnkgPSB0aGlzLmdlbmVyYXRlVXNlclF1ZXJ5QnVpbGRlcihwYXJhbXMpXG5cdFx0XHQuYW5kV2hlcmUoYHVzZXIuaWQgTk9UIElOICgke2ZvbGxvd2luZ1VzZXJRdWVyeS5nZXRRdWVyeSgpfSlgKVxuXHRcdFx0LmFuZFdoZXJlKCd1c2VyLnVwZGF0ZWRBdCA+IDphY3RpdmVUaHJlc2hvbGQnLCB7IGFjdGl2ZVRocmVzaG9sZCB9KTtcblx0XHRhY3RpdmVVc2VyUXVlcnkuc2V0UGFyYW1ldGVycyhmb2xsb3dpbmdVc2VyUXVlcnkuZ2V0UGFyYW1ldGVycygpKTtcblxuXHRcdGNvbnN0IGluYWN0aXZlVXNlclF1ZXJ5ID0gdGhpcy5nZW5lcmF0ZVVzZXJRdWVyeUJ1aWxkZXIocGFyYW1zKVxuXHRcdFx0LmFuZFdoZXJlKGB1c2VyLmlkIE5PVCBJTiAoJHtmb2xsb3dpbmdVc2VyUXVlcnkuZ2V0UXVlcnkoKX0pYClcblx0XHRcdC5hbmRXaGVyZSgndXNlci51cGRhdGVkQXQgPD0gOmFjdGl2ZVRocmVzaG9sZCcsIHsgYWN0aXZlVGhyZXNob2xkIH0pO1xuXHRcdGluYWN0aXZlVXNlclF1ZXJ5LnNldFBhcmFtZXRlcnMoZm9sbG93aW5nVXNlclF1ZXJ5LmdldFBhcmFtZXRlcnMoKSk7XG5cblx0XHRyZXR1cm4gW2FjdGl2ZUZvbGxvd2luZ1VzZXJzUXVlcnksIGluYWN0aXZlRm9sbG93aW5nVXNlcnNRdWVyeSwgYWN0aXZlVXNlclF1ZXJ5LCBpbmFjdGl2ZVVzZXJRdWVyeV07XG5cdH1cblxuXHQvKipcblx0ICog44Ot44Kw44Kk44Oz44GX44Gm44GE44Gq44GE44Om44O844K244Gr44KI44KL5qSc57Si5a6f6KGM5pmC44Gu44Kv44Ko44Oq5LiA6Kan44KS5qeL56+J44GZ44KLLlxuXHQgKiBAcGFyYW0gcGFyYW1zXG5cdCAqIEBwcml2YXRlXG5cdCAqL1xuXHRAYmluZFRoaXNcblx0cHJpdmF0ZSBidWlsZFNlYXJjaFVzZXJOb0xvZ2luUXVlcmllcyhwYXJhbXM6IHtcblx0XHR1c2VybmFtZT86IHN0cmluZyB8IG51bGwsXG5cdFx0aG9zdD86IHN0cmluZyB8IG51bGwsXG5cdFx0YWN0aXZlVGhyZXNob2xkPzogRGF0ZSxcblx0fSkge1xuXHRcdC8vIOODh+ODleOCqeODq+ODiDMw5pel5Lul5YaF44Gr5pu05paw44GV44KM44Gf44Om44O844K244O844KS44Ki44Kv44OG44Kj44OW44Om44O844K244O844Go44GZ44KLXG5cdFx0Y29uc3QgYWN0aXZlVGhyZXNob2xkID0gcGFyYW1zLmFjdGl2ZVRocmVzaG9sZCA/PyBkZWZhdWx0QWN0aXZlVGhyZXNob2xkKCk7XG5cblx0XHRjb25zdCBhY3RpdmVVc2VyUXVlcnkgPSB0aGlzLmdlbmVyYXRlVXNlclF1ZXJ5QnVpbGRlcihwYXJhbXMpXG5cdFx0XHQuYW5kV2hlcmUobmV3IEJyYWNrZXRzKHFiID0+IHtcblx0XHRcdFx0cWJcblx0XHRcdFx0XHQud2hlcmUoJ3VzZXIudXBkYXRlZEF0IElTIE5VTEwnKVxuXHRcdFx0XHRcdC5vcldoZXJlKCd1c2VyLnVwZGF0ZWRBdCA+IDphY3RpdmVUaHJlc2hvbGQnLCB7IGFjdGl2ZVRocmVzaG9sZCB9KTtcblx0XHRcdH0pKTtcblxuXHRcdGNvbnN0IGluYWN0aXZlVXNlclF1ZXJ5ID0gdGhpcy5nZW5lcmF0ZVVzZXJRdWVyeUJ1aWxkZXIocGFyYW1zKVxuXHRcdFx0LmFuZFdoZXJlKCd1c2VyLnVwZGF0ZWRBdCA8PSA6YWN0aXZlVGhyZXNob2xkJywgeyBhY3RpdmVUaHJlc2hvbGQgfSk7XG5cblx0XHRyZXR1cm4gW2FjdGl2ZVVzZXJRdWVyeSwgaW5hY3RpdmVVc2VyUXVlcnldO1xuXHR9XG5cblx0LyoqXG5cdCAqIOODpuODvOOCtuaknOe0ouOCr+OCqOODquOBp+WFsemAmuOBmeOCi+aKveWHuuadoeS7tuOCkuOBguOCieOBi+OBmOOCgeioreWumuOBl+OBn+OCr+OCqOODquODk+ODq+ODgOOCkueUn+aIkOOBmeOCiy5cblx0ICogQHBhcmFtIHBhcmFtc1xuXHQgKiBAcHJpdmF0ZVxuXHQgKi9cblx0QGJpbmRUaGlzXG5cdHByaXZhdGUgZ2VuZXJhdGVVc2VyUXVlcnlCdWlsZGVyKHBhcmFtczoge1xuXHRcdHVzZXJuYW1lPzogc3RyaW5nIHwgbnVsbCxcblx0XHRob3N0Pzogc3RyaW5nIHwgbnVsbCxcblx0fSk6IFNlbGVjdFF1ZXJ5QnVpbGRlcjxNaVVzZXI+IHtcblx0XHRjb25zdCB1c2VyUXVlcnkgPSB0aGlzLnVzZXJzUmVwb3NpdG9yeS5jcmVhdGVRdWVyeUJ1aWxkZXIoJ3VzZXInKTtcblxuXHRcdGlmIChwYXJhbXMudXNlcm5hbWUpIHtcblx0XHRcdHVzZXJRdWVyeS5hbmRXaGVyZSgndXNlci51c2VybmFtZUxvd2VyIExJS0UgOnVzZXJuYW1lJywgeyB1c2VybmFtZTogc3FsTGlrZUVzY2FwZShwYXJhbXMudXNlcm5hbWUudG9Mb3dlckNhc2UoKSkgKyAnJScgfSk7XG5cdFx0fVxuXG5cdFx0aWYgKHBhcmFtcy5ob3N0KSB7XG5cdFx0XHRpZiAocGFyYW1zLmhvc3QgPT09IHRoaXMuY29uZmlnLmhvc3RuYW1lIHx8IHBhcmFtcy5ob3N0ID09PSAnLicpIHtcblx0XHRcdFx0dXNlclF1ZXJ5LmFuZFdoZXJlKCd1c2VyLmhvc3QgSVMgTlVMTCcpO1xuXHRcdFx0fSBlbHNlIHtcblx0XHRcdFx0dXNlclF1ZXJ5LmFuZFdoZXJlKCd1c2VyLmhvc3QgTElLRSA6aG9zdCcsIHtcblx0XHRcdFx0XHRob3N0OiBzcWxMaWtlRXNjYXBlKHBhcmFtcy5ob3N0LnRvTG93ZXJDYXNlKCkpICsgJyUnLFxuXHRcdFx0XHR9KTtcblx0XHRcdH1cblx0XHR9XG5cblx0XHR1c2VyUXVlcnkuYW5kV2hlcmUoJ3VzZXIuaXNTdXNwZW5kZWQgPSBGQUxTRScpO1xuXG5cdFx0cmV0dXJuIHVzZXJRdWVyeTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgc2VhcmNoKHF1ZXJ5OiBzdHJpbmcsIG1lSWQ6IE1pVXNlclsnaWQnXSB8IG51bGwsIG9wdGlvbnM6IFBhcnRpYWw8e1xuXHRcdGxpbWl0OiBudW1iZXI7XG5cdFx0b2Zmc2V0OiBudW1iZXI7XG5cdFx0b3JpZ2luOiAnbG9jYWwnIHwgJ3JlbW90ZScgfCAnY29tYmluZWQnO1xuXHR9PiA9IHt9KSB7XG5cdFx0Y29uc3QgYWN0aXZlVGhyZXNob2xkID0gbmV3IERhdGUoRGF0ZS5ub3coKSAtICgxMDAwICogNjAgKiA2MCAqIDI0ICogMzApKTsgLy8gMzDml6VcblxuXHRcdGNvbnN0IGlzVXNlcm5hbWUgPSBxdWVyeS5zdGFydHNXaXRoKCdAJykgJiYgIXF1ZXJ5LmluY2x1ZGVzKCcgJykgJiYgcXVlcnkuaW5kZXhPZignQCcsIDEpID09PSAtMTtcblxuXHRcdGxldCB1c2VyczogTWlVc2VyW10gPSBbXTtcblxuXHRcdGNvbnN0IG11dGluZ1F1ZXJ5ID0gbWVJZCA9PSBudWxsID8gbnVsbCA6IHRoaXMubXV0aW5nc1JlcG9zaXRvcnkuY3JlYXRlUXVlcnlCdWlsZGVyKCdtdXRpbmcnKVxuXHRcdFx0LnNlbGVjdCgnbXV0aW5nLm11dGVlSWQnKVxuXHRcdFx0LndoZXJlKCdtdXRpbmcubXV0ZXJJZCA9IDptdXRlcklkJywgeyBtdXRlcklkOiBtZUlkIH0pO1xuXG5cdFx0Y29uc3QgbmFtZVF1ZXJ5ID0gdGhpcy51c2Vyc1JlcG9zaXRvcnkuY3JlYXRlUXVlcnlCdWlsZGVyKCd1c2VyJylcblx0XHRcdC53aGVyZShuZXcgQnJhY2tldHMocWIgPT4ge1xuXHRcdFx0XHRxYi53aGVyZSgndXNlci5uYW1lIElMSUtFIDpxdWVyeScsIHsgcXVlcnk6ICclJyArIHNxbExpa2VFc2NhcGUocXVlcnkpICsgJyUnIH0pO1xuXG5cdFx0XHRcdGlmIChpc1VzZXJuYW1lKSB7XG5cdFx0XHRcdFx0cWIub3JXaGVyZSgndXNlci51c2VybmFtZUxvd2VyIExJS0UgOnVzZXJuYW1lJywgeyB1c2VybmFtZTogc3FsTGlrZUVzY2FwZShxdWVyeS5yZXBsYWNlKCdAJywgJycpLnRvTG93ZXJDYXNlKCkpICsgJyUnIH0pO1xuXHRcdFx0XHR9IGVsc2UgaWYgKHRoaXMudXNlckVudGl0eVNlcnZpY2UudmFsaWRhdGVMb2NhbFVzZXJuYW1lKHF1ZXJ5KSkgeyAvLyBBbHNvIHNlYXJjaCB1c2VybmFtZSBpZiBpdCBxdWFsaWZpZXMgYXMgdXNlcm5hbWVcblx0XHRcdFx0XHRxYi5vcldoZXJlKCd1c2VyLnVzZXJuYW1lTG93ZXIgTElLRSA6dXNlcm5hbWUnLCB7IHVzZXJuYW1lOiAnJScgKyBzcWxMaWtlRXNjYXBlKHF1ZXJ5LnRvTG93ZXJDYXNlKCkpICsgJyUnIH0pO1xuXHRcdFx0XHR9XG5cdFx0XHR9KSlcblx0XHRcdC5hbmRXaGVyZShuZXcgQnJhY2tldHMocWIgPT4ge1xuXHRcdFx0XHRxYlxuXHRcdFx0XHRcdC53aGVyZSgndXNlci51cGRhdGVkQXQgSVMgTlVMTCcpXG5cdFx0XHRcdFx0Lm9yV2hlcmUoJ3VzZXIudXBkYXRlZEF0ID4gOmFjdGl2ZVRocmVzaG9sZCcsIHsgYWN0aXZlVGhyZXNob2xkOiBhY3RpdmVUaHJlc2hvbGQgfSk7XG5cdFx0XHR9KSlcblx0XHRcdC5hbmRXaGVyZSgndXNlci5pc1N1c3BlbmRlZCA9IEZBTFNFJyk7XG5cblx0XHRpZiAobXV0aW5nUXVlcnkpIHtcblx0XHRcdG5hbWVRdWVyeS5hbmRXaGVyZShgdXNlci5pZCBOT1QgSU4gKCR7bXV0aW5nUXVlcnkuZ2V0UXVlcnkoKX0pYCk7XG5cdFx0XHRuYW1lUXVlcnkuc2V0UGFyYW1ldGVycyhtdXRpbmdRdWVyeS5nZXRQYXJhbWV0ZXJzKCkpO1xuXHRcdH1cblxuXHRcdGlmIChvcHRpb25zLm9yaWdpbiA9PT0gJ2xvY2FsJykge1xuXHRcdFx0bmFtZVF1ZXJ5LmFuZFdoZXJlKCd1c2VyLmhvc3QgSVMgTlVMTCcpO1xuXHRcdH0gZWxzZSBpZiAob3B0aW9ucy5vcmlnaW4gPT09ICdyZW1vdGUnKSB7XG5cdFx0XHRuYW1lUXVlcnkuYW5kV2hlcmUoJ3VzZXIuaG9zdCBJUyBOT1QgTlVMTCcpO1xuXHRcdH1cblxuXHRcdHVzZXJzID0gYXdhaXQgbmFtZVF1ZXJ5XG5cdFx0XHQub3JkZXJCeSgndXNlci51cGRhdGVkQXQnLCAnREVTQycsICdOVUxMUyBMQVNUJylcblx0XHRcdC5saW1pdChvcHRpb25zLmxpbWl0KVxuXHRcdFx0Lm9mZnNldChvcHRpb25zLm9mZnNldClcblx0XHRcdC5nZXRNYW55KCk7XG5cblx0XHRpZiAodXNlcnMubGVuZ3RoIDwgKG9wdGlvbnMubGltaXQgPz8gMzApKSB7XG5cdFx0XHRjb25zdCBwcm9mUXVlcnkgPSB0aGlzLnVzZXJQcm9maWxlc1JlcG9zaXRvcnkuY3JlYXRlUXVlcnlCdWlsZGVyKCdwcm9mJylcblx0XHRcdFx0LnNlbGVjdCgncHJvZi51c2VySWQnKVxuXHRcdFx0XHQud2hlcmUoJ3Byb2YuZGVzY3JpcHRpb24gSUxJS0UgOnF1ZXJ5JywgeyBxdWVyeTogJyUnICsgc3FsTGlrZUVzY2FwZShxdWVyeSkgKyAnJScgfSk7XG5cblx0XHRcdGlmIChtdXRpbmdRdWVyeSkge1xuXHRcdFx0XHRwcm9mUXVlcnkuYW5kV2hlcmUoYHByb2YudXNlcklkIE5PVCBJTiAoJHttdXRpbmdRdWVyeS5nZXRRdWVyeSgpfSlgKTtcblx0XHRcdFx0cHJvZlF1ZXJ5LnNldFBhcmFtZXRlcnMobXV0aW5nUXVlcnkuZ2V0UGFyYW1ldGVycygpKTtcblx0XHRcdH1cblxuXHRcdFx0aWYgKG9wdGlvbnMub3JpZ2luID09PSAnbG9jYWwnKSB7XG5cdFx0XHRcdHByb2ZRdWVyeS5hbmRXaGVyZSgncHJvZi51c2VySG9zdCBJUyBOVUxMJyk7XG5cdFx0XHR9IGVsc2UgaWYgKG9wdGlvbnMub3JpZ2luID09PSAncmVtb3RlJykge1xuXHRcdFx0XHRwcm9mUXVlcnkuYW5kV2hlcmUoJ3Byb2YudXNlckhvc3QgSVMgTk9UIE5VTEwnKTtcblx0XHRcdH1cblxuXHRcdFx0Y29uc3QgdXNlclF1ZXJ5ID0gdGhpcy51c2Vyc1JlcG9zaXRvcnkuY3JlYXRlUXVlcnlCdWlsZGVyKCd1c2VyJylcblx0XHRcdFx0LndoZXJlKGB1c2VyLmlkIElOICgkeyBwcm9mUXVlcnkuZ2V0UXVlcnkoKSB9KWApXG5cdFx0XHRcdC5hbmRXaGVyZShuZXcgQnJhY2tldHMocWIgPT4ge1xuXHRcdFx0XHRcdHFiXG5cdFx0XHRcdFx0XHQud2hlcmUoJ3VzZXIudXBkYXRlZEF0IElTIE5VTEwnKVxuXHRcdFx0XHRcdFx0Lm9yV2hlcmUoJ3VzZXIudXBkYXRlZEF0ID4gOmFjdGl2ZVRocmVzaG9sZCcsIHsgYWN0aXZlVGhyZXNob2xkOiBhY3RpdmVUaHJlc2hvbGQgfSk7XG5cdFx0XHRcdH0pKVxuXHRcdFx0XHQuYW5kV2hlcmUoJ3VzZXIuaXNTdXNwZW5kZWQgPSBGQUxTRScpXG5cdFx0XHRcdC5zZXRQYXJhbWV0ZXJzKHByb2ZRdWVyeS5nZXRQYXJhbWV0ZXJzKCkpO1xuXG5cdFx0XHR1c2VycyA9IHVzZXJzLmNvbmNhdChhd2FpdCB1c2VyUXVlcnlcblx0XHRcdFx0Lm9yZGVyQnkoJ3VzZXIudXBkYXRlZEF0JywgJ0RFU0MnLCAnTlVMTFMgTEFTVCcpXG5cdFx0XHRcdC5saW1pdChvcHRpb25zLmxpbWl0KVxuXHRcdFx0XHQub2Zmc2V0KG9wdGlvbnMub2Zmc2V0KVxuXHRcdFx0XHQuZ2V0TWFueSgpLFxuXHRcdFx0KTtcblx0XHR9XG5cblx0XHRyZXR1cm4gdXNlcnM7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwiQnJhY2tldHMiLCJTZWxlY3RRdWVyeUJ1aWxkZXIiLCJESSIsIk1pVXNlciIsImJpbmRUaGlzIiwic3FsTGlrZUVzY2FwZSIsIlVzZXJFbnRpdHlTZXJ2aWNlIiwiZGVmYXVsdEFjdGl2ZVRocmVzaG9sZCIsIkRhdGUiLCJub3ciLCJVc2VyU2VhcmNoU2VydmljZSIsImNvbmZpZyIsInVzZXJzUmVwb3NpdG9yeSIsInVzZXJQcm9maWxlc1JlcG9zaXRvcnkiLCJmb2xsb3dpbmdzUmVwb3NpdG9yeSIsIm11dGluZ3NSZXBvc2l0b3J5IiwidXNlckVudGl0eVNlcnZpY2UiLCJzZWFyY2hCeVVzZXJuYW1lQW5kSG9zdCIsInBhcmFtcyIsIm9wdHMiLCJtZSIsInF1ZXJpZXMiLCJidWlsZFNlYXJjaFVzZXJRdWVyaWVzIiwiYnVpbGRTZWFyY2hVc2VyTm9Mb2dpblF1ZXJpZXMiLCJyZXN1bHRTZXQiLCJTZXQiLCJsaW1pdCIsInF1ZXJ5IiwiaWRzIiwic2VsZWN0Iiwic2l6ZSIsIm9yZGVyQnkiLCJnZXRSYXdNYW55IiwidGhlbiIsInJlcyIsIm1hcCIsIngiLCJ1c2VyX2lkIiwicGFja01hbnkiLCJzbGljZSIsInNjaGVtYSIsImRldGFpbCIsImFjdGl2ZVRocmVzaG9sZCIsImZvbGxvd2luZ1VzZXJRdWVyeSIsImNyZWF0ZVF1ZXJ5QnVpbGRlciIsIndoZXJlIiwiZm9sbG93ZXJJZCIsImlkIiwiYWN0aXZlRm9sbG93aW5nVXNlcnNRdWVyeSIsImdlbmVyYXRlVXNlclF1ZXJ5QnVpbGRlciIsImFuZFdoZXJlIiwiZ2V0UXVlcnkiLCJzZXRQYXJhbWV0ZXJzIiwiZ2V0UGFyYW1ldGVycyIsImluYWN0aXZlRm9sbG93aW5nVXNlcnNRdWVyeSIsInFiIiwib3JXaGVyZSIsImFjdGl2ZVVzZXJRdWVyeSIsImluYWN0aXZlVXNlclF1ZXJ5IiwidXNlclF1ZXJ5IiwidXNlcm5hbWUiLCJ0b0xvd2VyQ2FzZSIsImhvc3QiLCJob3N0bmFtZSIsInNlYXJjaCIsIm1lSWQiLCJvcHRpb25zIiwiaXNVc2VybmFtZSIsInN0YXJ0c1dpdGgiLCJpbmNsdWRlcyIsImluZGV4T2YiLCJ1c2VycyIsIm11dGluZ1F1ZXJ5IiwibXV0ZXJJZCIsIm5hbWVRdWVyeSIsInJlcGxhY2UiLCJ2YWxpZGF0ZUxvY2FsVXNlcm5hbWUiLCJvcmlnaW4iLCJvZmZzZXQiLCJnZXRNYW55IiwibGVuZ3RoIiwicHJvZlF1ZXJ5IiwiY29uY2F0Il0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUNwRCxTQUFTQyxRQUFRLEVBQUVDLGtCQUFrQixRQUFRLFVBQVU7QUFDdkQsU0FBU0MsRUFBRSxRQUFRLG1CQUFrQjtBQUNyQyxTQUFvQ0MsTUFBTSxRQUFtRixpQkFBZ0I7QUFDN0ksU0FBU0MsUUFBUSxRQUFRLG1CQUFrQjtBQUMzQyxTQUFTQyxhQUFhLFFBQVEsNkJBQTRCO0FBRTFELFNBQVNDLGlCQUFpQixRQUFRLGtDQUF1QztBQUd6RSxTQUFTQztJQUNSLE9BQU8sSUFBSUMsS0FBS0EsS0FBS0MsR0FBRyxLQUFLLE9BQU8sS0FBSyxLQUFLLEtBQUs7QUFDcEQ7QUFHQSxPQUFPLE1BQU1DOzs7Ozs7O0lBQ1osWUFDQyxBQUNRQyxNQUFjLEVBRXRCLEFBQ1FDLGVBQWdDLEVBRXhDLEFBQ1FDLHNCQUE4QyxFQUV0RCxBQUNRQyxvQkFBMEMsRUFFbEQsQUFDUUMsaUJBQW9DLEVBRTVDLEFBQVFDLGlCQUFvQyxDQUMzQzthQWZPTCxTQUFBQTthQUdBQyxrQkFBQUE7YUFHQUMseUJBQUFBO2FBR0FDLHVCQUFBQTthQUdBQyxvQkFBQUE7YUFFQUMsb0JBQUFBO0lBRVQ7SUFFQTs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7RUEwQkMsR0FDRCxNQUNhQyx3QkFDWkMsTUFJQyxFQUNEQyxJQUdDLEVBQ0RDLEVBQWtCLEVBQ1U7UUFDNUIsTUFBTUMsVUFBVUQsS0FBSyxJQUFJLENBQUNFLHNCQUFzQixDQUFDRixJQUFJRixVQUFVLElBQUksQ0FBQ0ssNkJBQTZCLENBQUNMO1FBRWxHLElBQUlNLFlBQVksSUFBSUM7UUFDcEIsTUFBTUMsUUFBUVAsTUFBTU8sU0FBUztRQUM3QixLQUFLLE1BQU1DLFNBQVNOLFFBQVM7WUFDNUIsTUFBTU8sTUFBTSxNQUFNRCxNQUNoQkUsTUFBTSxDQUFDLFdBQ1BILEtBQUssQ0FBQ0EsUUFBUUYsVUFBVU0sSUFBSSxFQUM1QkMsT0FBTyxDQUFDLHNCQUFzQixPQUM5QkMsVUFBVSxHQUNWQyxJQUFJLENBQUNDLENBQUFBLE1BQU9BLElBQUlDLEdBQUcsQ0FBQ0MsQ0FBQUEsSUFBS0EsRUFBRUMsT0FBTztZQUVwQ2IsWUFBWSxJQUFJQyxJQUFJO21CQUFJRDttQkFBY0k7YUFBSTtZQUMxQyxJQUFJSixVQUFVTSxJQUFJLElBQUlKLE9BQU87Z0JBQzVCO1lBQ0Q7UUFDRDtRQUVBLE9BQU8sSUFBSSxDQUFDVixpQkFBaUIsQ0FBQ3NCLFFBQVEsQ0FDckM7ZUFBSWQ7U0FBVSxDQUFDZSxLQUFLLENBQUMsR0FBR2IsUUFDeEJOLElBQ0E7WUFBRW9CLFFBQVFyQixNQUFNc0IsU0FBUyxpQkFBaUI7UUFBVztJQUV2RDtJQUVBOzs7OztFQUtDLEdBQ0QsQUFDUW5CLHVCQUNQRixFQUFVLEVBQ1ZGLE1BSUMsRUFDQTtRQUNELG9DQUFvQztRQUNwQyxNQUFNd0Isa0JBQWtCeEIsT0FBT3dCLGVBQWUsSUFBSW5DO1FBRWxELE1BQU1vQyxxQkFBcUIsSUFBSSxDQUFDN0Isb0JBQW9CLENBQUM4QixrQkFBa0IsQ0FBQyxhQUN0RWYsTUFBTSxDQUFDLHdCQUNQZ0IsS0FBSyxDQUFDLHNDQUFzQztZQUFFQyxZQUFZMUIsR0FBRzJCLEVBQUU7UUFBQztRQUVsRSxNQUFNQyw0QkFBNEIsSUFBSSxDQUFDQyx3QkFBd0IsQ0FBQy9CLFFBQzlEZ0MsUUFBUSxDQUFDLENBQUMsWUFBWSxFQUFFUCxtQkFBbUJRLFFBQVEsR0FBRyxDQUFDLENBQUMsRUFDeERELFFBQVEsQ0FBQyxxQ0FBcUM7WUFBRVI7UUFBZ0I7UUFDbEVNLDBCQUEwQkksYUFBYSxDQUFDVCxtQkFBbUJVLGFBQWE7UUFFeEUsTUFBTUMsOEJBQThCLElBQUksQ0FBQ0wsd0JBQXdCLENBQUMvQixRQUNoRWdDLFFBQVEsQ0FBQyxDQUFDLFlBQVksRUFBRVAsbUJBQW1CUSxRQUFRLEdBQUcsQ0FBQyxDQUFDLEVBQ3hERCxRQUFRLENBQUMsSUFBSWxELFNBQVN1RCxDQUFBQTtZQUN0QkEsR0FDRVYsS0FBSyxDQUFDLDBCQUNOVyxPQUFPLENBQUMsc0NBQXNDO2dCQUFFZDtZQUFnQjtRQUNuRTtRQUNEWSw0QkFBNEJGLGFBQWEsQ0FBQ1QsbUJBQW1CVSxhQUFhO1FBRTFFLG1CQUFtQjtRQUNuQixNQUFNSSxrQkFBa0IsSUFBSSxDQUFDUix3QkFBd0IsQ0FBQy9CLFFBQ3BEZ0MsUUFBUSxDQUFDLENBQUMsZ0JBQWdCLEVBQUVQLG1CQUFtQlEsUUFBUSxHQUFHLENBQUMsQ0FBQyxFQUM1REQsUUFBUSxDQUFDLHFDQUFxQztZQUFFUjtRQUFnQjtRQUNsRWUsZ0JBQWdCTCxhQUFhLENBQUNULG1CQUFtQlUsYUFBYTtRQUU5RCxNQUFNSyxvQkFBb0IsSUFBSSxDQUFDVCx3QkFBd0IsQ0FBQy9CLFFBQ3REZ0MsUUFBUSxDQUFDLENBQUMsZ0JBQWdCLEVBQUVQLG1CQUFtQlEsUUFBUSxHQUFHLENBQUMsQ0FBQyxFQUM1REQsUUFBUSxDQUFDLHNDQUFzQztZQUFFUjtRQUFnQjtRQUNuRWdCLGtCQUFrQk4sYUFBYSxDQUFDVCxtQkFBbUJVLGFBQWE7UUFFaEUsT0FBTztZQUFDTDtZQUEyQk07WUFBNkJHO1lBQWlCQztTQUFrQjtJQUNwRztJQUVBOzs7O0VBSUMsR0FDRCxBQUNRbkMsOEJBQThCTCxNQUlyQyxFQUFFO1FBQ0Ysb0NBQW9DO1FBQ3BDLE1BQU13QixrQkFBa0J4QixPQUFPd0IsZUFBZSxJQUFJbkM7UUFFbEQsTUFBTWtELGtCQUFrQixJQUFJLENBQUNSLHdCQUF3QixDQUFDL0IsUUFDcERnQyxRQUFRLENBQUMsSUFBSWxELFNBQVN1RCxDQUFBQTtZQUN0QkEsR0FDRVYsS0FBSyxDQUFDLDBCQUNOVyxPQUFPLENBQUMscUNBQXFDO2dCQUFFZDtZQUFnQjtRQUNsRTtRQUVELE1BQU1nQixvQkFBb0IsSUFBSSxDQUFDVCx3QkFBd0IsQ0FBQy9CLFFBQ3REZ0MsUUFBUSxDQUFDLHNDQUFzQztZQUFFUjtRQUFnQjtRQUVuRSxPQUFPO1lBQUNlO1lBQWlCQztTQUFrQjtJQUM1QztJQUVBOzs7O0VBSUMsR0FDRCxBQUNRVCx5QkFBeUIvQixNQUdoQyxFQUE4QjtRQUM5QixNQUFNeUMsWUFBWSxJQUFJLENBQUMvQyxlQUFlLENBQUNnQyxrQkFBa0IsQ0FBQztRQUUxRCxJQUFJMUIsT0FBTzBDLFFBQVEsRUFBRTtZQUNwQkQsVUFBVVQsUUFBUSxDQUFDLHFDQUFxQztnQkFBRVUsVUFBVXZELGNBQWNhLE9BQU8wQyxRQUFRLENBQUNDLFdBQVcsTUFBTTtZQUFJO1FBQ3hIO1FBRUEsSUFBSTNDLE9BQU80QyxJQUFJLEVBQUU7WUFDaEIsSUFBSTVDLE9BQU80QyxJQUFJLEtBQUssSUFBSSxDQUFDbkQsTUFBTSxDQUFDb0QsUUFBUSxJQUFJN0MsT0FBTzRDLElBQUksS0FBSyxLQUFLO2dCQUNoRUgsVUFBVVQsUUFBUSxDQUFDO1lBQ3BCLE9BQU87Z0JBQ05TLFVBQVVULFFBQVEsQ0FBQyx3QkFBd0I7b0JBQzFDWSxNQUFNekQsY0FBY2EsT0FBTzRDLElBQUksQ0FBQ0QsV0FBVyxNQUFNO2dCQUNsRDtZQUNEO1FBQ0Q7UUFFQUYsVUFBVVQsUUFBUSxDQUFDO1FBRW5CLE9BQU9TO0lBQ1I7SUFFQSxNQUNhSyxPQUFPckMsS0FBYSxFQUFFc0MsSUFBeUIsRUFBRUMsVUFJekQsQ0FBQyxDQUFDLEVBQUU7UUFDUixNQUFNeEIsa0JBQWtCLElBQUlsQyxLQUFLQSxLQUFLQyxHQUFHLEtBQU0sT0FBTyxLQUFLLEtBQUssS0FBSyxLQUFNLE1BQU07UUFFakYsTUFBTTBELGFBQWF4QyxNQUFNeUMsVUFBVSxDQUFDLFFBQVEsQ0FBQ3pDLE1BQU0wQyxRQUFRLENBQUMsUUFBUTFDLE1BQU0yQyxPQUFPLENBQUMsS0FBSyxPQUFPLENBQUM7UUFFL0YsSUFBSUMsUUFBa0IsRUFBRTtRQUV4QixNQUFNQyxjQUFjUCxRQUFRLE9BQU8sT0FBTyxJQUFJLENBQUNsRCxpQkFBaUIsQ0FBQzZCLGtCQUFrQixDQUFDLFVBQ2xGZixNQUFNLENBQUMsa0JBQ1BnQixLQUFLLENBQUMsNkJBQTZCO1lBQUU0QixTQUFTUjtRQUFLO1FBRXJELE1BQU1TLFlBQVksSUFBSSxDQUFDOUQsZUFBZSxDQUFDZ0Msa0JBQWtCLENBQUMsUUFDeERDLEtBQUssQ0FBQyxJQUFJN0MsU0FBU3VELENBQUFBO1lBQ25CQSxHQUFHVixLQUFLLENBQUMsMEJBQTBCO2dCQUFFbEIsT0FBTyxNQUFNdEIsY0FBY3NCLFNBQVM7WUFBSTtZQUU3RSxJQUFJd0MsWUFBWTtnQkFDZlosR0FBR0MsT0FBTyxDQUFDLHFDQUFxQztvQkFBRUksVUFBVXZELGNBQWNzQixNQUFNZ0QsT0FBTyxDQUFDLEtBQUssSUFBSWQsV0FBVyxNQUFNO2dCQUFJO1lBQ3ZILE9BQU8sSUFBSSxJQUFJLENBQUM3QyxpQkFBaUIsQ0FBQzRELHFCQUFxQixDQUFDakQsUUFBUTtnQkFDL0Q0QixHQUFHQyxPQUFPLENBQUMscUNBQXFDO29CQUFFSSxVQUFVLE1BQU12RCxjQUFjc0IsTUFBTWtDLFdBQVcsTUFBTTtnQkFBSTtZQUM1RztRQUNELElBQ0NYLFFBQVEsQ0FBQyxJQUFJbEQsU0FBU3VELENBQUFBO1lBQ3RCQSxHQUNFVixLQUFLLENBQUMsMEJBQ05XLE9BQU8sQ0FBQyxxQ0FBcUM7Z0JBQUVkLGlCQUFpQkE7WUFBZ0I7UUFDbkYsSUFDQ1EsUUFBUSxDQUFDO1FBRVgsSUFBSXNCLGFBQWE7WUFDaEJFLFVBQVV4QixRQUFRLENBQUMsQ0FBQyxnQkFBZ0IsRUFBRXNCLFlBQVlyQixRQUFRLEdBQUcsQ0FBQyxDQUFDO1lBQy9EdUIsVUFBVXRCLGFBQWEsQ0FBQ29CLFlBQVluQixhQUFhO1FBQ2xEO1FBRUEsSUFBSWEsUUFBUVcsTUFBTSxLQUFLLFNBQVM7WUFDL0JILFVBQVV4QixRQUFRLENBQUM7UUFDcEIsT0FBTyxJQUFJZ0IsUUFBUVcsTUFBTSxLQUFLLFVBQVU7WUFDdkNILFVBQVV4QixRQUFRLENBQUM7UUFDcEI7UUFFQXFCLFFBQVEsTUFBTUcsVUFDWjNDLE9BQU8sQ0FBQyxrQkFBa0IsUUFBUSxjQUNsQ0wsS0FBSyxDQUFDd0MsUUFBUXhDLEtBQUssRUFDbkJvRCxNQUFNLENBQUNaLFFBQVFZLE1BQU0sRUFDckJDLE9BQU87UUFFVCxJQUFJUixNQUFNUyxNQUFNLEdBQUlkLENBQUFBLFFBQVF4QyxLQUFLLElBQUksRUFBQyxHQUFJO1lBQ3pDLE1BQU11RCxZQUFZLElBQUksQ0FBQ3BFLHNCQUFzQixDQUFDK0Isa0JBQWtCLENBQUMsUUFDL0RmLE1BQU0sQ0FBQyxlQUNQZ0IsS0FBSyxDQUFDLGlDQUFpQztnQkFBRWxCLE9BQU8sTUFBTXRCLGNBQWNzQixTQUFTO1lBQUk7WUFFbkYsSUFBSTZDLGFBQWE7Z0JBQ2hCUyxVQUFVL0IsUUFBUSxDQUFDLENBQUMsb0JBQW9CLEVBQUVzQixZQUFZckIsUUFBUSxHQUFHLENBQUMsQ0FBQztnQkFDbkU4QixVQUFVN0IsYUFBYSxDQUFDb0IsWUFBWW5CLGFBQWE7WUFDbEQ7WUFFQSxJQUFJYSxRQUFRVyxNQUFNLEtBQUssU0FBUztnQkFDL0JJLFVBQVUvQixRQUFRLENBQUM7WUFDcEIsT0FBTyxJQUFJZ0IsUUFBUVcsTUFBTSxLQUFLLFVBQVU7Z0JBQ3ZDSSxVQUFVL0IsUUFBUSxDQUFDO1lBQ3BCO1lBRUEsTUFBTVMsWUFBWSxJQUFJLENBQUMvQyxlQUFlLENBQUNnQyxrQkFBa0IsQ0FBQyxRQUN4REMsS0FBSyxDQUFDLENBQUMsWUFBWSxFQUFHb0MsVUFBVTlCLFFBQVEsR0FBSSxDQUFDLENBQUMsRUFDOUNELFFBQVEsQ0FBQyxJQUFJbEQsU0FBU3VELENBQUFBO2dCQUN0QkEsR0FDRVYsS0FBSyxDQUFDLDBCQUNOVyxPQUFPLENBQUMscUNBQXFDO29CQUFFZCxpQkFBaUJBO2dCQUFnQjtZQUNuRixJQUNDUSxRQUFRLENBQUMsNEJBQ1RFLGFBQWEsQ0FBQzZCLFVBQVU1QixhQUFhO1lBRXZDa0IsUUFBUUEsTUFBTVcsTUFBTSxDQUFDLE1BQU12QixVQUN6QjVCLE9BQU8sQ0FBQyxrQkFBa0IsUUFBUSxjQUNsQ0wsS0FBSyxDQUFDd0MsUUFBUXhDLEtBQUssRUFDbkJvRCxNQUFNLENBQUNaLFFBQVFZLE1BQU0sRUFDckJDLE9BQU87UUFFVjtRQUVBLE9BQU9SO0lBQ1I7QUFDRDs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OzJCQXRSYTVEOzJCQUdBQzsyQkFHQUM7MkJBR0FDOzJCQUdBQyJ9