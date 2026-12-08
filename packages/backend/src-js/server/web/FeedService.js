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
import { In, IsNull } from "typeorm";
import { Feed } from "feed";
import { DI } from "../../di-symbols.js";
import { UserEntityService } from "../../core/entities/UserEntityService.js";
import { DriveFileEntityService } from "../../core/entities/DriveFileEntityService.js";
import { bindThis } from "../../decorators.js";
import { IdService } from "../../core/IdService.js";
import { MfmService } from "../../core/MfmService.js";
import { parse as mfmParse } from "mfm-js";
export class FeedService {
    config;
    userProfilesRepository;
    notesRepository;
    driveFilesRepository;
    userEntityService;
    driveFileEntityService;
    idService;
    mfmService;
    constructor(config, userProfilesRepository, notesRepository, driveFilesRepository, userEntityService, driveFileEntityService, idService, mfmService){
        this.config = config;
        this.userProfilesRepository = userProfilesRepository;
        this.notesRepository = notesRepository;
        this.driveFilesRepository = driveFilesRepository;
        this.userEntityService = userEntityService;
        this.driveFileEntityService = driveFileEntityService;
        this.idService = idService;
        this.mfmService = mfmService;
    }
    async packFeed(user) {
        const author = {
            link: `${this.config.url}/@${user.username}`,
            name: user.name ?? user.username
        };
        const profile = await this.userProfilesRepository.findOneByOrFail({
            userId: user.id
        });
        const notes = await this.notesRepository.find({
            where: {
                userId: user.id,
                renoteId: IsNull(),
                visibility: In([
                    'public',
                    'home'
                ])
            },
            order: {
                id: -1
            },
            take: 20
        });
        const feed = new Feed({
            id: author.link,
            title: `${author.name} (@${user.username}@${this.config.host})`,
            updated: notes.length !== 0 ? this.idService.parse(notes[0].id).date : undefined,
            generator: 'Misskey',
            description: `${user.notesCount} Notes, ${profile.followingVisibility === 'public' ? user.followingCount : '?'} Following, ${profile.followersVisibility === 'public' ? user.followersCount : '?'} Followers${profile.description ? ` · ${profile.description}` : ''}`,
            link: author.link,
            image: (user.avatarId == null ? null : user.avatarUrl) ?? this.userEntityService.getIdenticonUrl(user),
            feedLinks: {
                json: `${author.link}.json`,
                atom: `${author.link}.atom`
            },
            author,
            copyright: user.name ?? user.username
        });
        for (const note of notes){
            const files = note.fileIds.length > 0 ? await this.driveFilesRepository.findBy({
                id: In(note.fileIds)
            }) : [];
            const file = files.find((file)=>file.type.startsWith('image/'));
            const text = note.text;
            feed.addItem({
                title: `New note by ${author.name}`,
                link: `${this.config.url}/notes/${note.id}`,
                date: this.idService.parse(note.id).date,
                description: note.cw ?? undefined,
                content: text ? this.mfmService.toHtml(mfmParse(text), JSON.parse(note.mentionedRemoteUsers)) ?? undefined : undefined,
                image: file ? this.driveFileEntityService.getPublicUrl(file) : undefined
            });
        }
        return feed;
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiUser === "undefined" ? Object : MiUser
    ]),
    _ts_metadata("design:returntype", Promise)
], FeedService.prototype, "packFeed", null);
FeedService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.config)),
    _ts_param(1, Inject(DI.userProfilesRepository)),
    _ts_param(2, Inject(DI.notesRepository)),
    _ts_param(3, Inject(DI.driveFilesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Config === "undefined" ? Object : Config,
        typeof UserProfilesRepository === "undefined" ? Object : UserProfilesRepository,
        typeof NotesRepository === "undefined" ? Object : NotesRepository,
        typeof DriveFilesRepository === "undefined" ? Object : DriveFilesRepository,
        typeof UserEntityService === "undefined" ? Object : UserEntityService,
        typeof DriveFileEntityService === "undefined" ? Object : DriveFileEntityService,
        typeof IdService === "undefined" ? Object : IdService,
        typeof MfmService === "undefined" ? Object : MfmService
    ])
], FeedService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9zZXJ2ZXIvd2ViL0ZlZWRTZXJ2aWNlLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBJbiwgSXNOdWxsIH0gZnJvbSAndHlwZW9ybSc7XG5pbXBvcnQgeyBGZWVkIH0gZnJvbSAnZmVlZCc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgdHlwZSB7IERyaXZlRmlsZXNSZXBvc2l0b3J5LCBOb3Rlc1JlcG9zaXRvcnksIFVzZXJQcm9maWxlc1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB0eXBlIHsgQ29uZmlnIH0gZnJvbSAnQC9jb25maWcuanMnO1xuaW1wb3J0IHR5cGUgeyBNaVVzZXIgfSBmcm9tICdAL21vZGVscy9Vc2VyLmpzJztcbmltcG9ydCB7IFVzZXJFbnRpdHlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL2VudGl0aWVzL1VzZXJFbnRpdHlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IERyaXZlRmlsZUVudGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvZW50aXRpZXMvRHJpdmVGaWxlRW50aXR5U2VydmljZS5qcyc7XG5pbXBvcnQgeyBiaW5kVGhpcyB9IGZyb20gJ0AvZGVjb3JhdG9ycy5qcyc7XG5pbXBvcnQgeyBJZFNlcnZpY2UgfSBmcm9tICdAL2NvcmUvSWRTZXJ2aWNlLmpzJztcbmltcG9ydCB7IE1mbVNlcnZpY2UgfSBmcm9tIFwiQC9jb3JlL01mbVNlcnZpY2UuanNcIjtcbmltcG9ydCB7IHBhcnNlIGFzIG1mbVBhcnNlIH0gZnJvbSAnbWZtLWpzJztcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGNsYXNzIEZlZWRTZXJ2aWNlIHtcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5jb25maWcpXG5cdFx0cHJpdmF0ZSBjb25maWc6IENvbmZpZyxcblxuXHRcdEBJbmplY3QoREkudXNlclByb2ZpbGVzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIHVzZXJQcm9maWxlc1JlcG9zaXRvcnk6IFVzZXJQcm9maWxlc1JlcG9zaXRvcnksXG5cblx0XHRASW5qZWN0KERJLm5vdGVzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIG5vdGVzUmVwb3NpdG9yeTogTm90ZXNSZXBvc2l0b3J5LFxuXG5cdFx0QEluamVjdChESS5kcml2ZUZpbGVzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIGRyaXZlRmlsZXNSZXBvc2l0b3J5OiBEcml2ZUZpbGVzUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgdXNlckVudGl0eVNlcnZpY2U6IFVzZXJFbnRpdHlTZXJ2aWNlLFxuXHRcdHByaXZhdGUgZHJpdmVGaWxlRW50aXR5U2VydmljZTogRHJpdmVGaWxlRW50aXR5U2VydmljZSxcblx0XHRwcml2YXRlIGlkU2VydmljZTogSWRTZXJ2aWNlLFxuXHRcdHByaXZhdGUgbWZtU2VydmljZTogTWZtU2VydmljZSxcblx0KSB7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIHBhY2tGZWVkKHVzZXI6IE1pVXNlcikge1xuXHRcdGNvbnN0IGF1dGhvciA9IHtcblx0XHRcdGxpbms6IGAke3RoaXMuY29uZmlnLnVybH0vQCR7dXNlci51c2VybmFtZX1gLFxuXHRcdFx0bmFtZTogdXNlci5uYW1lID8/IHVzZXIudXNlcm5hbWUsXG5cdFx0fTtcblxuXHRcdGNvbnN0IHByb2ZpbGUgPSBhd2FpdCB0aGlzLnVzZXJQcm9maWxlc1JlcG9zaXRvcnkuZmluZE9uZUJ5T3JGYWlsKHsgdXNlcklkOiB1c2VyLmlkIH0pO1xuXG5cdFx0Y29uc3Qgbm90ZXMgPSBhd2FpdCB0aGlzLm5vdGVzUmVwb3NpdG9yeS5maW5kKHtcblx0XHRcdHdoZXJlOiB7XG5cdFx0XHRcdHVzZXJJZDogdXNlci5pZCxcblx0XHRcdFx0cmVub3RlSWQ6IElzTnVsbCgpLFxuXHRcdFx0XHR2aXNpYmlsaXR5OiBJbihbJ3B1YmxpYycsICdob21lJ10pLFxuXHRcdFx0fSxcblx0XHRcdG9yZGVyOiB7IGlkOiAtMSB9LFxuXHRcdFx0dGFrZTogMjAsXG5cdFx0fSk7XG5cblx0XHRjb25zdCBmZWVkID0gbmV3IEZlZWQoe1xuXHRcdFx0aWQ6IGF1dGhvci5saW5rLFxuXHRcdFx0dGl0bGU6IGAke2F1dGhvci5uYW1lfSAoQCR7dXNlci51c2VybmFtZX1AJHt0aGlzLmNvbmZpZy5ob3N0fSlgLFxuXHRcdFx0dXBkYXRlZDogbm90ZXMubGVuZ3RoICE9PSAwID8gdGhpcy5pZFNlcnZpY2UucGFyc2Uobm90ZXNbMF0uaWQpLmRhdGUgOiB1bmRlZmluZWQsXG5cdFx0XHRnZW5lcmF0b3I6ICdNaXNza2V5Jyxcblx0XHRcdGRlc2NyaXB0aW9uOiBgJHt1c2VyLm5vdGVzQ291bnR9IE5vdGVzLCAke3Byb2ZpbGUuZm9sbG93aW5nVmlzaWJpbGl0eSA9PT0gJ3B1YmxpYycgPyB1c2VyLmZvbGxvd2luZ0NvdW50IDogJz8nfSBGb2xsb3dpbmcsICR7cHJvZmlsZS5mb2xsb3dlcnNWaXNpYmlsaXR5ID09PSAncHVibGljJyA/IHVzZXIuZm9sbG93ZXJzQ291bnQgOiAnPyd9IEZvbGxvd2VycyR7cHJvZmlsZS5kZXNjcmlwdGlvbiA/IGAgwrcgJHtwcm9maWxlLmRlc2NyaXB0aW9ufWAgOiAnJ31gLFxuXHRcdFx0bGluazogYXV0aG9yLmxpbmssXG5cdFx0XHRpbWFnZTogKHVzZXIuYXZhdGFySWQgPT0gbnVsbCA/IG51bGwgOiB1c2VyLmF2YXRhclVybCkgPz8gdGhpcy51c2VyRW50aXR5U2VydmljZS5nZXRJZGVudGljb25VcmwodXNlciksXG5cdFx0XHRmZWVkTGlua3M6IHtcblx0XHRcdFx0anNvbjogYCR7YXV0aG9yLmxpbmt9Lmpzb25gLFxuXHRcdFx0XHRhdG9tOiBgJHthdXRob3IubGlua30uYXRvbWAsXG5cdFx0XHR9LFxuXHRcdFx0YXV0aG9yLFxuXHRcdFx0Y29weXJpZ2h0OiB1c2VyLm5hbWUgPz8gdXNlci51c2VybmFtZSxcblx0XHR9KTtcblxuXHRcdGZvciAoY29uc3Qgbm90ZSBvZiBub3Rlcykge1xuXHRcdFx0Y29uc3QgZmlsZXMgPSBub3RlLmZpbGVJZHMubGVuZ3RoID4gMCA/IGF3YWl0IHRoaXMuZHJpdmVGaWxlc1JlcG9zaXRvcnkuZmluZEJ5KHtcblx0XHRcdFx0aWQ6IEluKG5vdGUuZmlsZUlkcyksXG5cdFx0XHR9KSA6IFtdO1xuXHRcdFx0Y29uc3QgZmlsZSA9IGZpbGVzLmZpbmQoZmlsZSA9PiBmaWxlLnR5cGUuc3RhcnRzV2l0aCgnaW1hZ2UvJykpO1xuXHRcdFx0Y29uc3QgdGV4dCA9IG5vdGUudGV4dDtcblxuXHRcdFx0ZmVlZC5hZGRJdGVtKHtcblx0XHRcdFx0dGl0bGU6IGBOZXcgbm90ZSBieSAke2F1dGhvci5uYW1lfWAsXG5cdFx0XHRcdGxpbms6IGAke3RoaXMuY29uZmlnLnVybH0vbm90ZXMvJHtub3RlLmlkfWAsXG5cdFx0XHRcdGRhdGU6IHRoaXMuaWRTZXJ2aWNlLnBhcnNlKG5vdGUuaWQpLmRhdGUsXG5cdFx0XHRcdGRlc2NyaXB0aW9uOiBub3RlLmN3ID8/IHVuZGVmaW5lZCxcblx0XHRcdFx0Y29udGVudDogdGV4dCA/IHRoaXMubWZtU2VydmljZS50b0h0bWwobWZtUGFyc2UodGV4dCksIEpTT04ucGFyc2Uobm90ZS5tZW50aW9uZWRSZW1vdGVVc2VycykpID8/IHVuZGVmaW5lZCA6IHVuZGVmaW5lZCxcblx0XHRcdFx0aW1hZ2U6IGZpbGUgPyB0aGlzLmRyaXZlRmlsZUVudGl0eVNlcnZpY2UuZ2V0UHVibGljVXJsKGZpbGUpIDogdW5kZWZpbmVkLFxuXHRcdFx0fSk7XG5cdFx0fVxuXG5cdFx0cmV0dXJuIGZlZWQ7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwiSW4iLCJJc051bGwiLCJGZWVkIiwiREkiLCJVc2VyRW50aXR5U2VydmljZSIsIkRyaXZlRmlsZUVudGl0eVNlcnZpY2UiLCJiaW5kVGhpcyIsIklkU2VydmljZSIsIk1mbVNlcnZpY2UiLCJwYXJzZSIsIm1mbVBhcnNlIiwiRmVlZFNlcnZpY2UiLCJjb25maWciLCJ1c2VyUHJvZmlsZXNSZXBvc2l0b3J5Iiwibm90ZXNSZXBvc2l0b3J5IiwiZHJpdmVGaWxlc1JlcG9zaXRvcnkiLCJ1c2VyRW50aXR5U2VydmljZSIsImRyaXZlRmlsZUVudGl0eVNlcnZpY2UiLCJpZFNlcnZpY2UiLCJtZm1TZXJ2aWNlIiwicGFja0ZlZWQiLCJ1c2VyIiwiYXV0aG9yIiwibGluayIsInVybCIsInVzZXJuYW1lIiwibmFtZSIsInByb2ZpbGUiLCJmaW5kT25lQnlPckZhaWwiLCJ1c2VySWQiLCJpZCIsIm5vdGVzIiwiZmluZCIsIndoZXJlIiwicmVub3RlSWQiLCJ2aXNpYmlsaXR5Iiwib3JkZXIiLCJ0YWtlIiwiZmVlZCIsInRpdGxlIiwiaG9zdCIsInVwZGF0ZWQiLCJsZW5ndGgiLCJkYXRlIiwidW5kZWZpbmVkIiwiZ2VuZXJhdG9yIiwiZGVzY3JpcHRpb24iLCJub3Rlc0NvdW50IiwiZm9sbG93aW5nVmlzaWJpbGl0eSIsImZvbGxvd2luZ0NvdW50IiwiZm9sbG93ZXJzVmlzaWJpbGl0eSIsImZvbGxvd2Vyc0NvdW50IiwiaW1hZ2UiLCJhdmF0YXJJZCIsImF2YXRhclVybCIsImdldElkZW50aWNvblVybCIsImZlZWRMaW5rcyIsImpzb24iLCJhdG9tIiwiY29weXJpZ2h0Iiwibm90ZSIsImZpbGVzIiwiZmlsZUlkcyIsImZpbmRCeSIsImZpbGUiLCJ0eXBlIiwic3RhcnRzV2l0aCIsInRleHQiLCJhZGRJdGVtIiwiY3ciLCJjb250ZW50IiwidG9IdG1sIiwiSlNPTiIsIm1lbnRpb25lZFJlbW90ZVVzZXJzIiwiZ2V0UHVibGljVXJsIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUNwRCxTQUFTQyxFQUFFLEVBQUVDLE1BQU0sUUFBUSxVQUFVO0FBQ3JDLFNBQVNDLElBQUksUUFBUSxPQUFPO0FBQzVCLFNBQVNDLEVBQUUsUUFBUSxzQkFBa0I7QUFJckMsU0FBU0MsaUJBQWlCLFFBQVEsMkNBQXVDO0FBQ3pFLFNBQVNDLHNCQUFzQixRQUFRLGdEQUE0QztBQUNuRixTQUFTQyxRQUFRLFFBQVEsc0JBQWtCO0FBQzNDLFNBQVNDLFNBQVMsUUFBUSwwQkFBc0I7QUFDaEQsU0FBU0MsVUFBVSxRQUFRLDJCQUF1QjtBQUNsRCxTQUFTQyxTQUFTQyxRQUFRLFFBQVEsU0FBUztBQUczQyxPQUFPLE1BQU1DOzs7Ozs7Ozs7SUFDWixZQUNDLEFBQ1FDLE1BQWMsRUFFdEIsQUFDUUMsc0JBQThDLEVBRXRELEFBQ1FDLGVBQWdDLEVBRXhDLEFBQ1FDLG9CQUEwQyxFQUVsRCxBQUFRQyxpQkFBb0MsRUFDNUMsQUFBUUMsc0JBQThDLEVBQ3RELEFBQVFDLFNBQW9CLEVBQzVCLEFBQVFDLFVBQXNCLENBQzdCO2FBZk9QLFNBQUFBO2FBR0FDLHlCQUFBQTthQUdBQyxrQkFBQUE7YUFHQUMsdUJBQUFBO2FBRUFDLG9CQUFBQTthQUNBQyx5QkFBQUE7YUFDQUMsWUFBQUE7YUFDQUMsYUFBQUE7SUFFVDtJQUVBLE1BQ2FDLFNBQVNDLElBQVksRUFBRTtRQUNuQyxNQUFNQyxTQUFTO1lBQ2RDLE1BQU0sR0FBRyxJQUFJLENBQUNYLE1BQU0sQ0FBQ1ksR0FBRyxDQUFDLEVBQUUsRUFBRUgsS0FBS0ksUUFBUSxFQUFFO1lBQzVDQyxNQUFNTCxLQUFLSyxJQUFJLElBQUlMLEtBQUtJLFFBQVE7UUFDakM7UUFFQSxNQUFNRSxVQUFVLE1BQU0sSUFBSSxDQUFDZCxzQkFBc0IsQ0FBQ2UsZUFBZSxDQUFDO1lBQUVDLFFBQVFSLEtBQUtTLEVBQUU7UUFBQztRQUVwRixNQUFNQyxRQUFRLE1BQU0sSUFBSSxDQUFDakIsZUFBZSxDQUFDa0IsSUFBSSxDQUFDO1lBQzdDQyxPQUFPO2dCQUNOSixRQUFRUixLQUFLUyxFQUFFO2dCQUNmSSxVQUFVakM7Z0JBQ1ZrQyxZQUFZbkMsR0FBRztvQkFBQztvQkFBVTtpQkFBTztZQUNsQztZQUNBb0MsT0FBTztnQkFBRU4sSUFBSSxDQUFDO1lBQUU7WUFDaEJPLE1BQU07UUFDUDtRQUVBLE1BQU1DLE9BQU8sSUFBSXBDLEtBQUs7WUFDckI0QixJQUFJUixPQUFPQyxJQUFJO1lBQ2ZnQixPQUFPLEdBQUdqQixPQUFPSSxJQUFJLENBQUMsR0FBRyxFQUFFTCxLQUFLSSxRQUFRLENBQUMsQ0FBQyxFQUFFLElBQUksQ0FBQ2IsTUFBTSxDQUFDNEIsSUFBSSxDQUFDLENBQUMsQ0FBQztZQUMvREMsU0FBU1YsTUFBTVcsTUFBTSxLQUFLLElBQUksSUFBSSxDQUFDeEIsU0FBUyxDQUFDVCxLQUFLLENBQUNzQixLQUFLLENBQUMsRUFBRSxDQUFDRCxFQUFFLEVBQUVhLElBQUksR0FBR0M7WUFDdkVDLFdBQVc7WUFDWEMsYUFBYSxHQUFHekIsS0FBSzBCLFVBQVUsQ0FBQyxRQUFRLEVBQUVwQixRQUFRcUIsbUJBQW1CLEtBQUssV0FBVzNCLEtBQUs0QixjQUFjLEdBQUcsSUFBSSxZQUFZLEVBQUV0QixRQUFRdUIsbUJBQW1CLEtBQUssV0FBVzdCLEtBQUs4QixjQUFjLEdBQUcsSUFBSSxVQUFVLEVBQUV4QixRQUFRbUIsV0FBVyxHQUFHLENBQUMsR0FBRyxFQUFFbkIsUUFBUW1CLFdBQVcsRUFBRSxHQUFHLElBQUk7WUFDdFF2QixNQUFNRCxPQUFPQyxJQUFJO1lBQ2pCNkIsT0FBTyxBQUFDL0IsQ0FBQUEsS0FBS2dDLFFBQVEsSUFBSSxPQUFPLE9BQU9oQyxLQUFLaUMsU0FBUyxBQUFELEtBQU0sSUFBSSxDQUFDdEMsaUJBQWlCLENBQUN1QyxlQUFlLENBQUNsQztZQUNqR21DLFdBQVc7Z0JBQ1ZDLE1BQU0sR0FBR25DLE9BQU9DLElBQUksQ0FBQyxLQUFLLENBQUM7Z0JBQzNCbUMsTUFBTSxHQUFHcEMsT0FBT0MsSUFBSSxDQUFDLEtBQUssQ0FBQztZQUM1QjtZQUNBRDtZQUNBcUMsV0FBV3RDLEtBQUtLLElBQUksSUFBSUwsS0FBS0ksUUFBUTtRQUN0QztRQUVBLEtBQUssTUFBTW1DLFFBQVE3QixNQUFPO1lBQ3pCLE1BQU04QixRQUFRRCxLQUFLRSxPQUFPLENBQUNwQixNQUFNLEdBQUcsSUFBSSxNQUFNLElBQUksQ0FBQzNCLG9CQUFvQixDQUFDZ0QsTUFBTSxDQUFDO2dCQUM5RWpDLElBQUk5QixHQUFHNEQsS0FBS0UsT0FBTztZQUNwQixLQUFLLEVBQUU7WUFDUCxNQUFNRSxPQUFPSCxNQUFNN0IsSUFBSSxDQUFDZ0MsQ0FBQUEsT0FBUUEsS0FBS0MsSUFBSSxDQUFDQyxVQUFVLENBQUM7WUFDckQsTUFBTUMsT0FBT1AsS0FBS08sSUFBSTtZQUV0QjdCLEtBQUs4QixPQUFPLENBQUM7Z0JBQ1o3QixPQUFPLENBQUMsWUFBWSxFQUFFakIsT0FBT0ksSUFBSSxFQUFFO2dCQUNuQ0gsTUFBTSxHQUFHLElBQUksQ0FBQ1gsTUFBTSxDQUFDWSxHQUFHLENBQUMsT0FBTyxFQUFFb0MsS0FBSzlCLEVBQUUsRUFBRTtnQkFDM0NhLE1BQU0sSUFBSSxDQUFDekIsU0FBUyxDQUFDVCxLQUFLLENBQUNtRCxLQUFLOUIsRUFBRSxFQUFFYSxJQUFJO2dCQUN4Q0csYUFBYWMsS0FBS1MsRUFBRSxJQUFJekI7Z0JBQ3hCMEIsU0FBU0gsT0FBTyxJQUFJLENBQUNoRCxVQUFVLENBQUNvRCxNQUFNLENBQUM3RCxTQUFTeUQsT0FBT0ssS0FBSy9ELEtBQUssQ0FBQ21ELEtBQUthLG9CQUFvQixNQUFNN0IsWUFBWUE7Z0JBQzdHUSxPQUFPWSxPQUFPLElBQUksQ0FBQy9DLHNCQUFzQixDQUFDeUQsWUFBWSxDQUFDVixRQUFRcEI7WUFDaEU7UUFDRDtRQUVBLE9BQU9OO0lBQ1I7QUFDRDs7Ozs7Ozs7Ozs7MkJBekVhMUI7MkJBR0FDOzJCQUdBQzsyQkFHQUMifQ==