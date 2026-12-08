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
import { awaitAll } from "../../misc/prelude/await-all.js";
import { bindThis } from "../../decorators.js";
import { IdService } from "../IdService.js";
import { In } from "typeorm";
import { uniqueByKey } from "../../misc/unique-by-key.js";
import { splitIdAndObjects } from "../../misc/split-id-and-objects.js";
export class DriveFolderEntityService {
    driveFoldersRepository;
    driveFilesRepository;
    idService;
    constructor(driveFoldersRepository, driveFilesRepository, idService){
        this.driveFoldersRepository = driveFoldersRepository;
        this.driveFilesRepository = driveFilesRepository;
        this.idService = idService;
    }
    async pack(src, options, hint) {
        const opts = Object.assign({
            detail: false
        }, options);
        const folder = typeof src === 'object' ? src : hint?.folderMap?.get(src) ?? await this.driveFoldersRepository.findOneByOrFail({
            id: src
        });
        return await awaitAll({
            id: folder.id,
            createdAt: this.idService.parse(folder.id).date.toISOString(),
            name: folder.name,
            parentId: folder.parentId,
            ...opts.detail ? {
                foldersCount: hint?.foldersCountMap?.get(folder.id) ?? this.driveFoldersRepository.countBy({
                    parentId: folder.id
                }),
                filesCount: hint?.filesCountMap?.get(folder.id) ?? this.driveFilesRepository.countBy({
                    folderId: folder.id
                }),
                ...folder.parentId ? {
                    parent: hint?.parentPacker ? hint.parentPacker(folder.parentId) : this.pack(folder.parentId, {
                        detail: true
                    }, hint)
                } : {}
            } : {}
        });
    }
    async packMany(src, options) {
        /**
		 * 重複を除去しつつ、必要なDriveFolderオブジェクトをすべて取得する
		 */ const collectUniqueObjects = async (src)=>{
            const uniqueSrc = uniqueByKey(src, (s)=>typeof s === 'string' ? s : s.id);
            const { ids, objects } = splitIdAndObjects(uniqueSrc);
            const uniqueObjects = new Map(objects.map((s)=>[
                    s.id,
                    s
                ]));
            const needsFetchIds = ids.filter((id)=>!uniqueObjects.has(id));
            if (needsFetchIds.length > 0) {
                const fetchedObjects = await this.driveFoldersRepository.find({
                    where: {
                        id: In(needsFetchIds)
                    }
                });
                for (const obj of fetchedObjects){
                    uniqueObjects.set(obj.id, obj);
                }
            }
            return uniqueObjects;
        };
        /**
		 * 親フォルダーを再帰的に収集する
		 */ const collectAncestors = async (folderMap)=>{
            for(;;){
                const parentIds = new Set();
                for (const folder of folderMap.values()){
                    if (folder.parentId != null && !folderMap.has(folder.parentId)) {
                        parentIds.add(folder.parentId);
                    }
                }
                if (parentIds.size === 0) break;
                const fetchedParents = await this.driveFoldersRepository.find({
                    where: {
                        id: In([
                            ...parentIds
                        ])
                    }
                });
                if (fetchedParents.length === 0) break;
                for (const parent of fetchedParents){
                    folderMap.set(parent.id, parent);
                }
            }
        };
        const opts = Object.assign({
            detail: false
        }, options);
        const folderMap = await collectUniqueObjects(src);
        let foldersCountMap = null;
        let filesCountMap = null;
        if (opts.detail) {
            await collectAncestors(folderMap);
            const ids = [
                ...folderMap.keys()
            ];
            if (ids.length > 0) {
                const folderCounts = await this.driveFoldersRepository.createQueryBuilder('folder').select('folder.parentId', 'parentId').addSelect('COUNT(*)', 'count').where('folder.parentId IN (:...ids)', {
                    ids
                }).groupBy('folder.parentId').getRawMany();
                const fileCounts = await this.driveFilesRepository.createQueryBuilder('file').select('file.folderId', 'folderId').addSelect('COUNT(*)', 'count').where('file.folderId IN (:...ids)', {
                    ids
                }).groupBy('file.folderId').getRawMany();
                foldersCountMap = new Map(folderCounts.map((row)=>[
                        row.parentId,
                        Number(row.count)
                    ]));
                filesCountMap = new Map(fileCounts.map((row)=>[
                        row.folderId,
                        Number(row.count)
                    ]));
            } else {
                foldersCountMap = new Map();
                filesCountMap = new Map();
            }
        }
        const packedMap = new Map();
        const packFromId = (id)=>{
            const cached = packedMap.get(id);
            if (cached) return cached;
            const folder = folderMap.get(id);
            if (!folder) {
                throw new Error(`DriveFolder not found: ${id}`);
            }
            const packedPromise = this.pack(folder, options, {
                folderMap,
                foldersCountMap,
                filesCountMap,
                parentPacker: packFromId
            });
            packedMap.set(id, packedPromise);
            return packedPromise;
        };
        return Promise.all(src.map((s)=>packFromId(typeof s === 'string' ? s : s.id)));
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
], DriveFolderEntityService.prototype, "pack", null);
DriveFolderEntityService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.driveFoldersRepository)),
    _ts_param(1, Inject(DI.driveFilesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof DriveFoldersRepository === "undefined" ? Object : DriveFoldersRepository,
        typeof DriveFilesRepository === "undefined" ? Object : DriveFilesRepository,
        typeof IdService === "undefined" ? Object : IdService
    ])
], DriveFolderEntityService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9jb3JlL2VudGl0aWVzL0RyaXZlRm9sZGVyRW50aXR5U2VydmljZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHR5cGUgeyBEcml2ZUZpbGVzUmVwb3NpdG9yeSwgRHJpdmVGb2xkZXJzUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHsgYXdhaXRBbGwgfSBmcm9tICdAL21pc2MvcHJlbHVkZS9hd2FpdC1hbGwuanMnO1xuaW1wb3J0IHR5cGUgeyBQYWNrZWQgfSBmcm9tICdAL21pc2MvanNvbi1zY2hlbWEuanMnO1xuaW1wb3J0IHR5cGUgeyB9IGZyb20gJ0AvbW9kZWxzL0Jsb2NraW5nLmpzJztcbmltcG9ydCB0eXBlIHsgTWlEcml2ZUZvbGRlciB9IGZyb20gJ0AvbW9kZWxzL0RyaXZlRm9sZGVyLmpzJztcbmltcG9ydCB7IGJpbmRUaGlzIH0gZnJvbSAnQC9kZWNvcmF0b3JzLmpzJztcbmltcG9ydCB7IElkU2VydmljZSB9IGZyb20gJ0AvY29yZS9JZFNlcnZpY2UuanMnO1xuaW1wb3J0IHsgSW4gfSBmcm9tICd0eXBlb3JtJztcbmltcG9ydCB7IHVuaXF1ZUJ5S2V5IH0gZnJvbSAnQC9taXNjL3VuaXF1ZS1ieS1rZXkuanMnO1xuaW1wb3J0IHsgc3BsaXRJZEFuZE9iamVjdHMgfSBmcm9tICdAL21pc2Mvc3BsaXQtaWQtYW5kLW9iamVjdHMuanMnO1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgY2xhc3MgRHJpdmVGb2xkZXJFbnRpdHlTZXJ2aWNlIHtcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5kcml2ZUZvbGRlcnNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgZHJpdmVGb2xkZXJzUmVwb3NpdG9yeTogRHJpdmVGb2xkZXJzUmVwb3NpdG9yeSxcblxuXHRcdEBJbmplY3QoREkuZHJpdmVGaWxlc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBkcml2ZUZpbGVzUmVwb3NpdG9yeTogRHJpdmVGaWxlc1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIGlkU2VydmljZTogSWRTZXJ2aWNlLFxuXHQpIHtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgcGFjayhcblx0XHRzcmM6IE1pRHJpdmVGb2xkZXJbJ2lkJ10gfCBNaURyaXZlRm9sZGVyLFxuXHRcdG9wdGlvbnM/OiB7XG5cdFx0XHRkZXRhaWw6IGJvb2xlYW5cblx0XHR9LFxuXHRcdGhpbnQ/OiB7XG5cdFx0XHRmb2xkZXJNYXA/OiBNYXA8c3RyaW5nLCBNaURyaXZlRm9sZGVyPjtcblx0XHRcdGZvbGRlcnNDb3VudE1hcD86IE1hcDxzdHJpbmcsIG51bWJlcj4gfCBudWxsO1xuXHRcdFx0ZmlsZXNDb3VudE1hcD86IE1hcDxzdHJpbmcsIG51bWJlcj4gfCBudWxsO1xuXHRcdFx0cGFyZW50UGFja2VyPzogKGlkOiBzdHJpbmcpID0+IFByb21pc2U8UGFja2VkPCdEcml2ZUZvbGRlcic+Pjtcblx0XHR9LFxuXHQpOiBQcm9taXNlPFBhY2tlZDwnRHJpdmVGb2xkZXInPj4ge1xuXHRcdGNvbnN0IG9wdHMgPSBPYmplY3QuYXNzaWduKHtcblx0XHRcdGRldGFpbDogZmFsc2UsXG5cdFx0fSwgb3B0aW9ucyk7XG5cblx0XHRjb25zdCBmb2xkZXIgPSB0eXBlb2Ygc3JjID09PSAnb2JqZWN0J1xuXHRcdFx0PyBzcmNcblx0XHRcdDogaGludD8uZm9sZGVyTWFwPy5nZXQoc3JjKSA/PyBhd2FpdCB0aGlzLmRyaXZlRm9sZGVyc1JlcG9zaXRvcnkuZmluZE9uZUJ5T3JGYWlsKHsgaWQ6IHNyYyB9KTtcblxuXHRcdHJldHVybiBhd2FpdCBhd2FpdEFsbCh7XG5cdFx0XHRpZDogZm9sZGVyLmlkLFxuXHRcdFx0Y3JlYXRlZEF0OiB0aGlzLmlkU2VydmljZS5wYXJzZShmb2xkZXIuaWQpLmRhdGUudG9JU09TdHJpbmcoKSxcblx0XHRcdG5hbWU6IGZvbGRlci5uYW1lLFxuXHRcdFx0cGFyZW50SWQ6IGZvbGRlci5wYXJlbnRJZCxcblxuXHRcdFx0Li4uKG9wdHMuZGV0YWlsID8ge1xuXHRcdFx0XHRmb2xkZXJzQ291bnQ6IGhpbnQ/LmZvbGRlcnNDb3VudE1hcD8uZ2V0KGZvbGRlci5pZClcblx0XHRcdFx0XHQ/PyB0aGlzLmRyaXZlRm9sZGVyc1JlcG9zaXRvcnkuY291bnRCeSh7XG5cdFx0XHRcdFx0XHRwYXJlbnRJZDogZm9sZGVyLmlkLFxuXHRcdFx0XHRcdH0pLFxuXHRcdFx0XHRmaWxlc0NvdW50OiBoaW50Py5maWxlc0NvdW50TWFwPy5nZXQoZm9sZGVyLmlkKVxuXHRcdFx0XHRcdD8/IHRoaXMuZHJpdmVGaWxlc1JlcG9zaXRvcnkuY291bnRCeSh7XG5cdFx0XHRcdFx0XHRmb2xkZXJJZDogZm9sZGVyLmlkLFxuXHRcdFx0XHRcdH0pLFxuXG5cdFx0XHRcdC4uLihmb2xkZXIucGFyZW50SWQgPyB7XG5cdFx0XHRcdFx0cGFyZW50OiBoaW50Py5wYXJlbnRQYWNrZXJcblx0XHRcdFx0XHRcdD8gaGludC5wYXJlbnRQYWNrZXIoZm9sZGVyLnBhcmVudElkKVxuXHRcdFx0XHRcdFx0OiB0aGlzLnBhY2soZm9sZGVyLnBhcmVudElkLCB7IGRldGFpbDogdHJ1ZSB9LCBoaW50KSxcblx0XHRcdFx0fSA6IHt9KSxcblx0XHRcdH0gOiB7fSksXG5cdFx0fSk7XG5cdH1cblxuXHRwdWJsaWMgYXN5bmMgcGFja01hbnkoXG5cdFx0c3JjOiBBcnJheTxNaURyaXZlRm9sZGVyWydpZCddIHwgTWlEcml2ZUZvbGRlcj4sXG5cdFx0b3B0aW9ucz86IHtcblx0XHRcdGRldGFpbDogYm9vbGVhblxuXHRcdH0sXG5cdCk6IFByb21pc2U8QXJyYXk8UGFja2VkPCdEcml2ZUZvbGRlcic+Pj4ge1xuXHRcdC8qKlxuXHRcdCAqIOmHjeikh+OCkumZpOWOu+OBl+OBpOOBpOOAgeW/heimgeOBqkRyaXZlRm9sZGVy44Kq44OW44K444Kn44Kv44OI44KS44GZ44G544Gm5Y+W5b6X44GZ44KLXG5cdFx0ICovXG5cdFx0Y29uc3QgY29sbGVjdFVuaXF1ZU9iamVjdHMgPSBhc3luYyAoc3JjOiBBcnJheTxNaURyaXZlRm9sZGVyWydpZCddIHwgTWlEcml2ZUZvbGRlcj4pID0+IHtcblx0XHRcdGNvbnN0IHVuaXF1ZVNyYyA9IHVuaXF1ZUJ5S2V5KFxuXHRcdFx0XHRzcmMsXG5cdFx0XHRcdChzKSA9PiB0eXBlb2YgcyA9PT0gJ3N0cmluZycgPyBzIDogcy5pZCxcblx0XHRcdCk7XG5cdFx0XHRjb25zdCB7IGlkcywgb2JqZWN0cyB9ID0gc3BsaXRJZEFuZE9iamVjdHModW5pcXVlU3JjKTtcblxuXHRcdFx0Y29uc3QgdW5pcXVlT2JqZWN0cyA9IG5ldyBNYXA8c3RyaW5nLCBNaURyaXZlRm9sZGVyPihvYmplY3RzLm1hcChzID0+IFtzLmlkLCBzXSkpO1xuXHRcdFx0Y29uc3QgbmVlZHNGZXRjaElkcyA9IGlkcy5maWx0ZXIoaWQgPT4gIXVuaXF1ZU9iamVjdHMuaGFzKGlkKSk7XG5cblx0XHRcdGlmIChuZWVkc0ZldGNoSWRzLmxlbmd0aCA+IDApIHtcblx0XHRcdFx0Y29uc3QgZmV0Y2hlZE9iamVjdHMgPSBhd2FpdCB0aGlzLmRyaXZlRm9sZGVyc1JlcG9zaXRvcnkuZmluZCh7XG5cdFx0XHRcdFx0d2hlcmU6IHtcblx0XHRcdFx0XHRcdGlkOiBJbihuZWVkc0ZldGNoSWRzKSxcblx0XHRcdFx0XHR9LFxuXHRcdFx0XHR9KTtcblx0XHRcdFx0Zm9yIChjb25zdCBvYmogb2YgZmV0Y2hlZE9iamVjdHMpIHtcblx0XHRcdFx0XHR1bmlxdWVPYmplY3RzLnNldChvYmouaWQsIG9iaik7XG5cdFx0XHRcdH1cblx0XHRcdH1cblxuXHRcdFx0cmV0dXJuIHVuaXF1ZU9iamVjdHM7XG5cdFx0fTtcblxuXHRcdC8qKlxuXHRcdCAqIOimquODleOCqeODq+ODgOODvOOCkuWGjeW4sOeahOOBq+WPjumbhuOBmeOCi1xuXHRcdCAqL1xuXHRcdGNvbnN0IGNvbGxlY3RBbmNlc3RvcnMgPSBhc3luYyAoZm9sZGVyTWFwOiBNYXA8c3RyaW5nLCBNaURyaXZlRm9sZGVyPikgPT4ge1xuXHRcdFx0Zm9yICg7Oykge1xuXHRcdFx0XHRjb25zdCBwYXJlbnRJZHMgPSBuZXcgU2V0PHN0cmluZz4oKTtcblx0XHRcdFx0Zm9yIChjb25zdCBmb2xkZXIgb2YgZm9sZGVyTWFwLnZhbHVlcygpKSB7XG5cdFx0XHRcdFx0aWYgKGZvbGRlci5wYXJlbnRJZCAhPSBudWxsICYmICFmb2xkZXJNYXAuaGFzKGZvbGRlci5wYXJlbnRJZCkpIHtcblx0XHRcdFx0XHRcdHBhcmVudElkcy5hZGQoZm9sZGVyLnBhcmVudElkKTtcblx0XHRcdFx0XHR9XG5cdFx0XHRcdH1cblxuXHRcdFx0XHRpZiAocGFyZW50SWRzLnNpemUgPT09IDApIGJyZWFrO1xuXG5cdFx0XHRcdGNvbnN0IGZldGNoZWRQYXJlbnRzID0gYXdhaXQgdGhpcy5kcml2ZUZvbGRlcnNSZXBvc2l0b3J5LmZpbmQoe1xuXHRcdFx0XHRcdHdoZXJlOiB7XG5cdFx0XHRcdFx0XHRpZDogSW4oWy4uLnBhcmVudElkc10pLFxuXHRcdFx0XHRcdH0sXG5cdFx0XHRcdH0pO1xuXG5cdFx0XHRcdGlmIChmZXRjaGVkUGFyZW50cy5sZW5ndGggPT09IDApIGJyZWFrO1xuXG5cdFx0XHRcdGZvciAoY29uc3QgcGFyZW50IG9mIGZldGNoZWRQYXJlbnRzKSB7XG5cdFx0XHRcdFx0Zm9sZGVyTWFwLnNldChwYXJlbnQuaWQsIHBhcmVudCk7XG5cdFx0XHRcdH1cblx0XHRcdH1cblx0XHR9O1xuXG5cdFx0Y29uc3Qgb3B0cyA9IE9iamVjdC5hc3NpZ24oe1xuXHRcdFx0ZGV0YWlsOiBmYWxzZSxcblx0XHR9LCBvcHRpb25zKTtcblxuXHRcdGNvbnN0IGZvbGRlck1hcCA9IGF3YWl0IGNvbGxlY3RVbmlxdWVPYmplY3RzKHNyYyk7XG5cblx0XHRsZXQgZm9sZGVyc0NvdW50TWFwOiBNYXA8c3RyaW5nLCBudW1iZXI+IHwgbnVsbCA9IG51bGw7XG5cdFx0bGV0IGZpbGVzQ291bnRNYXA6IE1hcDxzdHJpbmcsIG51bWJlcj4gfCBudWxsID0gbnVsbDtcblx0XHRpZiAob3B0cy5kZXRhaWwpIHtcblx0XHRcdGF3YWl0IGNvbGxlY3RBbmNlc3RvcnMoZm9sZGVyTWFwKTtcblxuXHRcdFx0Y29uc3QgaWRzID0gWy4uLmZvbGRlck1hcC5rZXlzKCldO1xuXHRcdFx0aWYgKGlkcy5sZW5ndGggPiAwKSB7XG5cdFx0XHRcdGNvbnN0IGZvbGRlckNvdW50cyA9IGF3YWl0IHRoaXMuZHJpdmVGb2xkZXJzUmVwb3NpdG9yeS5jcmVhdGVRdWVyeUJ1aWxkZXIoJ2ZvbGRlcicpXG5cdFx0XHRcdFx0LnNlbGVjdCgnZm9sZGVyLnBhcmVudElkJywgJ3BhcmVudElkJylcblx0XHRcdFx0XHQuYWRkU2VsZWN0KCdDT1VOVCgqKScsICdjb3VudCcpXG5cdFx0XHRcdFx0LndoZXJlKCdmb2xkZXIucGFyZW50SWQgSU4gKDouLi5pZHMpJywgeyBpZHMgfSlcblx0XHRcdFx0XHQuZ3JvdXBCeSgnZm9sZGVyLnBhcmVudElkJylcblx0XHRcdFx0XHQuZ2V0UmF3TWFueTx7IHBhcmVudElkOiBzdHJpbmc7IGNvdW50OiBzdHJpbmcgfT4oKTtcblxuXHRcdFx0XHRjb25zdCBmaWxlQ291bnRzID0gYXdhaXQgdGhpcy5kcml2ZUZpbGVzUmVwb3NpdG9yeS5jcmVhdGVRdWVyeUJ1aWxkZXIoJ2ZpbGUnKVxuXHRcdFx0XHRcdC5zZWxlY3QoJ2ZpbGUuZm9sZGVySWQnLCAnZm9sZGVySWQnKVxuXHRcdFx0XHRcdC5hZGRTZWxlY3QoJ0NPVU5UKCopJywgJ2NvdW50Jylcblx0XHRcdFx0XHQud2hlcmUoJ2ZpbGUuZm9sZGVySWQgSU4gKDouLi5pZHMpJywgeyBpZHMgfSlcblx0XHRcdFx0XHQuZ3JvdXBCeSgnZmlsZS5mb2xkZXJJZCcpXG5cdFx0XHRcdFx0LmdldFJhd01hbnk8eyBmb2xkZXJJZDogc3RyaW5nOyBjb3VudDogc3RyaW5nIH0+KCk7XG5cblx0XHRcdFx0Zm9sZGVyc0NvdW50TWFwID0gbmV3IE1hcChmb2xkZXJDb3VudHMubWFwKHJvdyA9PiBbcm93LnBhcmVudElkLCBOdW1iZXIocm93LmNvdW50KV0pKTtcblx0XHRcdFx0ZmlsZXNDb3VudE1hcCA9IG5ldyBNYXAoZmlsZUNvdW50cy5tYXAocm93ID0+IFtyb3cuZm9sZGVySWQsIE51bWJlcihyb3cuY291bnQpXSkpO1xuXHRcdFx0fSBlbHNlIHtcblx0XHRcdFx0Zm9sZGVyc0NvdW50TWFwID0gbmV3IE1hcCgpO1xuXHRcdFx0XHRmaWxlc0NvdW50TWFwID0gbmV3IE1hcCgpO1xuXHRcdFx0fVxuXHRcdH1cblxuXHRcdGNvbnN0IHBhY2tlZE1hcCA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPFBhY2tlZDwnRHJpdmVGb2xkZXInPj4+KCk7XG5cdFx0Y29uc3QgcGFja0Zyb21JZCA9IChpZDogc3RyaW5nKTogUHJvbWlzZTxQYWNrZWQ8J0RyaXZlRm9sZGVyJz4+ID0+IHtcblx0XHRcdGNvbnN0IGNhY2hlZCA9IHBhY2tlZE1hcC5nZXQoaWQpO1xuXHRcdFx0aWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcblxuXHRcdFx0Y29uc3QgZm9sZGVyID0gZm9sZGVyTWFwLmdldChpZCk7XG5cdFx0XHRpZiAoIWZvbGRlcikge1xuXHRcdFx0XHR0aHJvdyBuZXcgRXJyb3IoYERyaXZlRm9sZGVyIG5vdCBmb3VuZDogJHtpZH1gKTtcblx0XHRcdH1cblxuXHRcdFx0Y29uc3QgcGFja2VkUHJvbWlzZSA9IHRoaXMucGFjayhmb2xkZXIsIG9wdGlvbnMsIHtcblx0XHRcdFx0Zm9sZGVyTWFwLFxuXHRcdFx0XHRmb2xkZXJzQ291bnRNYXAsXG5cdFx0XHRcdGZpbGVzQ291bnRNYXAsXG5cdFx0XHRcdHBhcmVudFBhY2tlcjogcGFja0Zyb21JZCxcblx0XHRcdH0pO1xuXHRcdFx0cGFja2VkTWFwLnNldChpZCwgcGFja2VkUHJvbWlzZSk7XG5cblx0XHRcdHJldHVybiBwYWNrZWRQcm9taXNlO1xuXHRcdH07XG5cblx0XHRyZXR1cm4gUHJvbWlzZS5hbGwoc3JjLm1hcChzID0+IHBhY2tGcm9tSWQodHlwZW9mIHMgPT09ICdzdHJpbmcnID8gcyA6IHMuaWQpKSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwiREkiLCJhd2FpdEFsbCIsImJpbmRUaGlzIiwiSWRTZXJ2aWNlIiwiSW4iLCJ1bmlxdWVCeUtleSIsInNwbGl0SWRBbmRPYmplY3RzIiwiRHJpdmVGb2xkZXJFbnRpdHlTZXJ2aWNlIiwiZHJpdmVGb2xkZXJzUmVwb3NpdG9yeSIsImRyaXZlRmlsZXNSZXBvc2l0b3J5IiwiaWRTZXJ2aWNlIiwicGFjayIsInNyYyIsIm9wdGlvbnMiLCJoaW50Iiwib3B0cyIsIk9iamVjdCIsImFzc2lnbiIsImRldGFpbCIsImZvbGRlciIsImZvbGRlck1hcCIsImdldCIsImZpbmRPbmVCeU9yRmFpbCIsImlkIiwiY3JlYXRlZEF0IiwicGFyc2UiLCJkYXRlIiwidG9JU09TdHJpbmciLCJuYW1lIiwicGFyZW50SWQiLCJmb2xkZXJzQ291bnQiLCJmb2xkZXJzQ291bnRNYXAiLCJjb3VudEJ5IiwiZmlsZXNDb3VudCIsImZpbGVzQ291bnRNYXAiLCJmb2xkZXJJZCIsInBhcmVudCIsInBhcmVudFBhY2tlciIsInBhY2tNYW55IiwiY29sbGVjdFVuaXF1ZU9iamVjdHMiLCJ1bmlxdWVTcmMiLCJzIiwiaWRzIiwib2JqZWN0cyIsInVuaXF1ZU9iamVjdHMiLCJNYXAiLCJtYXAiLCJuZWVkc0ZldGNoSWRzIiwiZmlsdGVyIiwiaGFzIiwibGVuZ3RoIiwiZmV0Y2hlZE9iamVjdHMiLCJmaW5kIiwid2hlcmUiLCJvYmoiLCJzZXQiLCJjb2xsZWN0QW5jZXN0b3JzIiwicGFyZW50SWRzIiwiU2V0IiwidmFsdWVzIiwiYWRkIiwic2l6ZSIsImZldGNoZWRQYXJlbnRzIiwia2V5cyIsImZvbGRlckNvdW50cyIsImNyZWF0ZVF1ZXJ5QnVpbGRlciIsInNlbGVjdCIsImFkZFNlbGVjdCIsImdyb3VwQnkiLCJnZXRSYXdNYW55IiwiZmlsZUNvdW50cyIsInJvdyIsIk51bWJlciIsImNvdW50IiwicGFja2VkTWFwIiwicGFja0Zyb21JZCIsImNhY2hlZCIsIkVycm9yIiwicGFja2VkUHJvbWlzZSIsIlByb21pc2UiLCJhbGwiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsTUFBTSxFQUFFQyxVQUFVLFFBQVEsaUJBQWlCO0FBQ3BELFNBQVNDLEVBQUUsUUFBUSxzQkFBa0I7QUFFckMsU0FBU0MsUUFBUSxRQUFRLGtDQUE4QjtBQUl2RCxTQUFTQyxRQUFRLFFBQVEsc0JBQWtCO0FBQzNDLFNBQVNDLFNBQVMsUUFBUSxrQkFBc0I7QUFDaEQsU0FBU0MsRUFBRSxRQUFRLFVBQVU7QUFDN0IsU0FBU0MsV0FBVyxRQUFRLDhCQUEwQjtBQUN0RCxTQUFTQyxpQkFBaUIsUUFBUSxxQ0FBaUM7QUFHbkUsT0FBTyxNQUFNQzs7OztJQUNaLFlBQ0MsQUFDUUMsc0JBQThDLEVBRXRELEFBQ1FDLG9CQUEwQyxFQUVsRCxBQUFRQyxTQUFvQixDQUMzQjthQU5PRix5QkFBQUE7YUFHQUMsdUJBQUFBO2FBRUFDLFlBQUFBO0lBRVQ7SUFFQSxNQUNhQyxLQUNaQyxHQUF3QyxFQUN4Q0MsT0FFQyxFQUNEQyxJQUtDLEVBQ2dDO1FBQ2pDLE1BQU1DLE9BQU9DLE9BQU9DLE1BQU0sQ0FBQztZQUMxQkMsUUFBUTtRQUNULEdBQUdMO1FBRUgsTUFBTU0sU0FBUyxPQUFPUCxRQUFRLFdBQzNCQSxNQUNBRSxNQUFNTSxXQUFXQyxJQUFJVCxRQUFRLE1BQU0sSUFBSSxDQUFDSixzQkFBc0IsQ0FBQ2MsZUFBZSxDQUFDO1lBQUVDLElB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