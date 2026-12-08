function _ts_decorate(decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for(var i = decorators.length - 1; i >= 0; i--)if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
}
function _ts_metadata(k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
}
/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ /**
 * チャートエンジン
 *
 * Tests located in test/chart
 */ import * as nestedProperty from "nested-property";
import { EntitySchema, LessThan, Between } from "typeorm";
import { dateUTC, isTimeSame, isTimeBefore, subtractTime, addTime } from "../../misc/prelude/time.js";
import { bindThis } from "../../decorators.js";
import { miRepository } from "../../models/_.js";
const COLUMN_PREFIX = '___';
const UNIQUE_TEMP_COLUMN_PREFIX = 'unique_temp___';
const COLUMN_DELIMITER = '_';
const camelToSnake = (str)=>{
    return str.replace(/([A-Z])/g, (s)=>'_' + s.charAt(0).toLowerCase());
};
const removeDuplicates = (array)=>Array.from(new Set(array));
export function getJsonSchema(schema) {
    const unflatten = (str, parent)=>{
        const keys = str.split('.');
        const key = keys.shift();
        const nextKey = keys[0];
        if (key == null) return;
        if (parent.properties[key] == null) {
            parent.properties[key] = nextKey ? {
                type: 'object',
                properties: {},
                required: []
            } : {
                type: 'array',
                items: {
                    type: 'number'
                }
            };
        }
        if (nextKey) unflatten(keys.join('.'), parent.properties[key]);
    };
    const jsonSchema = {
        type: 'object',
        properties: {},
        required: []
    };
    for(const k in schema){
        unflatten(k, jsonSchema);
    }
    return jsonSchema;
}
/**
 * 様々なチャートの管理を司るクラス
 */ // eslint-disable-next-line import/no-default-export
export default class Chart {
    logger;
    schema;
    name;
    buffer = [];
    // ↓にしたいけどfindOneとかで型エラーになる
    //private repositoryForHour: Repository<RawRecord<T>> & MiRepository<RawRecord<T>>;
    //private repositoryForDay: Repository<RawRecord<T>> & MiRepository<RawRecord<T>>;
    repositoryForHour;
    repositoryForDay;
    static convertSchemaToColumnDefinitions(schema) {
        const columns = {};
        for (const [k, v] of Object.entries(schema)){
            const name = k.replaceAll('.', COLUMN_DELIMITER);
            const type = v.range === 'big' ? 'bigint' : v.range === 'small' ? 'smallint' : 'integer';
            if (v.uniqueIncrement) {
                columns[UNIQUE_TEMP_COLUMN_PREFIX + name] = {
                    type: 'varchar',
                    array: true,
                    default: '{}'
                };
                columns[COLUMN_PREFIX + name] = {
                    type,
                    default: 0
                };
            } else {
                columns[COLUMN_PREFIX + name] = {
                    type,
                    default: 0
                };
            }
        }
        return columns;
    }
    static dateToTimestamp(x) {
        return Math.floor(x.getTime() / 1000);
    }
    static parseDate(date) {
        const y = date.getUTCFullYear();
        const m = date.getUTCMonth();
        const d = date.getUTCDate();
        const h = date.getUTCHours();
        const _m = date.getUTCMinutes();
        const _s = date.getUTCSeconds();
        const _ms = date.getUTCMilliseconds();
        return [
            y,
            m,
            d,
            h,
            _m,
            _s,
            _ms
        ];
    }
    static getCurrentDate() {
        return Chart.parseDate(new Date());
    }
    static schemaToEntity(name, schema, grouped = false) {
        const createEntity = (span)=>new EntitySchema({
                name: span === 'hour' ? `ChartX${name}` : span === 'day' ? `ChartDayX${name}` : new Error('not happen'),
                tableName: span === 'hour' ? `__chart__${camelToSnake(name)}` : span === 'day' ? `__chart_day__${camelToSnake(name)}` : new Error('not happen'),
                columns: {
                    id: {
                        type: 'integer',
                        primary: true,
                        generated: true
                    },
                    date: {
                        type: 'integer'
                    },
                    ...grouped ? {
                        group: {
                            type: 'varchar',
                            length: 128
                        }
                    } : {},
                    ...Chart.convertSchemaToColumnDefinitions(schema)
                },
                indices: [
                    {
                        columns: grouped ? [
                            'date',
                            'group'
                        ] : [
                            'date'
                        ],
                        unique: true
                    }
                ],
                uniques: [
                    {
                        columns: grouped ? [
                            'date',
                            'group'
                        ] : [
                            'date'
                        ]
                    }
                ],
                relations: {
                }
            });
        return {
            hour: createEntity('hour'),
            day: createEntity('day')
        };
    }
    lock;
    constructor(db, lock, logger, name, schema, grouped = false){
        this.name = name;
        this.schema = schema;
        this.lock = lock;
        this.logger = logger;
        const { hour, day } = Chart.schemaToEntity(name, schema, grouped);
        this.repositoryForHour = db.getRepository(hour).extend(miRepository);
        this.repositoryForDay = db.getRepository(day).extend(miRepository);
    }
    convertRawRecord(x) {
        const kvs = {};
        for (const k of Object.keys(x).filter((k)=>k.startsWith(COLUMN_PREFIX))){
            kvs[k.substring(COLUMN_PREFIX.length).split(COLUMN_DELIMITER).join('.')] = x[k];
        }
        return kvs;
    }
    getNewLog(latest) {
        const log = {};
        for (const [k, v] of Object.entries(this.schema)){
            if (v.accumulate && latest) {
                log[k] = latest[k];
            } else {
                log[k] = 0;
            }
        }
        return log;
    }
    getLatestLog(group, span) {
        const repository = span === 'hour' ? this.repositoryForHour : span === 'day' ? this.repositoryForDay : new Error('not happen');
        return repository.findOne({
            where: group ? {
                group: group
            } : {},
            order: {
                date: -1
            }
        }).then((x)=>x ?? null);
    }
    /**
	 * 現在(=今のHour or Day)のログをデータベースから探して、あればそれを返し、なければ作成して返します。
	 */ async claimCurrentLog(group, span) {
        const [y, m, d, h] = Chart.getCurrentDate();
        const current = dateUTC(span === 'hour' ? [
            y,
            m,
            d,
            h
        ] : span === 'day' ? [
            y,
            m,
            d
        ] : new Error('not happen'));
        const repository = span === 'hour' ? this.repositoryForHour : span === 'day' ? this.repositoryForDay : new Error('not happen');
        // 現在(=今のHour or Day)のログ
        const currentLog = await repository.findOneBy({
            date: Chart.dateToTimestamp(current),
            ...group ? {
                group: group
            } : {}
        });
        // ログがあればそれを返して終了
        if (currentLog != null) {
            return currentLog;
        }
        let log;
        let data;
        // 集計期間が変わってから、初めてのチャート更新なら
        // 最も最近のログを持ってくる
        // * 例えば集計期間が「日」である場合で考えると、
        // * 昨日何もチャートを更新するような出来事がなかった場合は、
        // * ログがそもそも作られずドキュメントが存在しないということがあり得るため、
        // * 「昨日の」と決め打ちせずに「もっとも最近の」とします
        const latest = await this.getLatestLog(group, span);
        if (latest != null) {
            // 空ログデータを作成
            data = this.getNewLog(this.convertRawRecord(latest));
        } else {
            // ログが存在しなかったら
            // (Misskeyインスタンスを建てて初めてのチャート更新時など)
            // 初期ログデータを作成
            data = this.getNewLog(null);
            this.logger.info(`${this.name + (group ? `:${group}` : '')}(${span}): Initial commit created`);
        }
        const date = Chart.dateToTimestamp(current);
        const lockKey = group ? `${this.name}:${date}:${span}:${group}` : `${this.name}:${date}:${span}`;
        const unlock = await this.lock(lockKey);
        try {
            // ロック内でもう1回チェックする
            const currentLog = await repository.findOneBy({
                date: date,
                ...group ? {
                    group: group
                } : {}
            });
            // ログがあればそれを返して終了
            if (currentLog != null) return currentLog;
            const columns = {};
            for (const [k, v] of Object.entries(data)){
                const name = k.replaceAll('.', COLUMN_DELIMITER);
                columns[COLUMN_PREFIX + name] = v;
            }
            // 新規ログ挿入
            log = await repository.insertOne({
                date: date,
                ...group ? {
                    group: group
                } : {},
                ...columns
            });
            this.logger.info(`${this.name + (group ? `:${group}` : '')}(${span}): New commit created`);
            return log;
        } finally{
            unlock();
        }
    }
    commit(diff, group = null) {
        for (const [k, v] of Object.entries(diff)){
            if (v == null || v === 0 || Array.isArray(v) && v.length === 0) delete diff[k];
        }
        this.buffer.push({
            diff,
            group
        });
    }
    async save() {
        if (this.buffer.length === 0) {
            this.logger.info(`${this.name}: Write skipped`);
            return;
        }
        // TODO: 前の時間のログがbufferにあった場合のハンドリング
        // 例えば、save が20分ごとに行われるとして、前回行われたのは 01:50 だったとする。
        // 次に save が行われるのは 02:10 ということになるが、もし 01:55 に新規ログが buffer に追加されたとすると、
        // そのログは本来は 01:00~ のログとしてDBに保存されて欲しいのに、02:00~ のログ扱いになってしまう。
        // これを回避するための実装は複雑になりそうなため、一旦保留。
        const update = async (logHour, logDay)=>{
            const finalDiffs = {};
            for (const diff of this.buffer.filter((q)=>q.group == null || q.group === logHour.group).map((q)=>q.diff)){
                for (const [k, v] of Object.entries(diff)){
                    if (finalDiffs[k] == null) {
                        finalDiffs[k] = v;
                    } else {
                        if (typeof finalDiffs[k] === 'number') {
                            finalDiffs[k] += v;
                        } else {
                            finalDiffs[k] = finalDiffs[k].concat(v);
                        }
                    }
                }
            }
            const queryForHour = {};
            const queryForDay = {};
            for (const [k, v] of Object.entries(finalDiffs)){
                if (typeof v === 'number') {
                    const name = COLUMN_PREFIX + k.replaceAll('.', COLUMN_DELIMITER);
                    if (v > 0) queryForHour[name] = ()=>`"${name}" + ${v}`;
                    if (v < 0) queryForHour[name] = ()=>`"${name}" - ${Math.abs(v)}`;
                    if (v > 0) queryForDay[name] = ()=>`"${name}" + ${v}`;
                    if (v < 0) queryForDay[name] = ()=>`"${name}" - ${Math.abs(v)}`;
                } else if (Array.isArray(v) && v.length > 0) {
                    const tempColumnName = UNIQUE_TEMP_COLUMN_PREFIX + k.replaceAll('.', COLUMN_DELIMITER);
                    // TODO: item をSQLエスケープ
                    const itemsForHour = v.filter((item)=>!logHour[tempColumnName].includes(item)).map((item)=>`"${item}"`);
                    const itemsForDay = v.filter((item)=>!logDay[tempColumnName].includes(item)).map((item)=>`"${item}"`);
                    if (itemsForHour.length > 0) queryForHour[tempColumnName] = ()=>`array_cat("${tempColumnName}", '{${itemsForHour.join(',')}}'::varchar[])`;
                    if (itemsForDay.length > 0) queryForDay[tempColumnName] = ()=>`array_cat("${tempColumnName}", '{${itemsForDay.join(',')}}'::varchar[])`;
                }
            }
            // bake cardinality
            for (const [k, v] of Object.entries(finalDiffs)){
                if (this.schema[k].uniqueIncrement) {
                    const name = COLUMN_PREFIX + k.replaceAll('.', COLUMN_DELIMITER);
                    const tempColumnName = UNIQUE_TEMP_COLUMN_PREFIX + k.replaceAll('.', COLUMN_DELIMITER);
                    const cardinalityOfHour = new Set([
                        ...v,
                        ...logHour[tempColumnName]
                    ]).size;
                    const cardinalityOfDay = new Set([
                        ...v,
                        ...logDay[tempColumnName]
                    ]).size;
                    queryForHour[name] = cardinalityOfHour;
                    queryForDay[name] = cardinalityOfDay;
                }
            }
            // compute intersection
            // TODO: intersectionに指定されたカラムがintersectionだった場合の対応
            for (const [k, v] of Object.entries(this.schema)){
                const intersection = v.intersection;
                if (intersection) {
                    const name = COLUMN_PREFIX + k.replaceAll('.', COLUMN_DELIMITER);
                    const firstKey = intersection[0];
                    const firstTempColumnName = UNIQUE_TEMP_COLUMN_PREFIX + firstKey.replaceAll('.', COLUMN_DELIMITER);
                    const firstValues = finalDiffs[firstKey];
                    const currentValuesForHour = new Set([
                        ...firstValues ?? [],
                        ...logHour[firstTempColumnName]
                    ]);
                    const currentValuesForDay = new Set([
                        ...firstValues ?? [],
                        ...logDay[firstTempColumnName]
                    ]);
                    for(let i = 1; i < intersection.length; i++){
                        const targetKey = intersection[i];
                        const targetTempColumnName = UNIQUE_TEMP_COLUMN_PREFIX + targetKey.replaceAll('.', COLUMN_DELIMITER);
                        const targetValues = finalDiffs[targetKey];
                        const targetValuesForHour = new Set([
                            ...targetValues ?? [],
                            ...logHour[targetTempColumnName]
                        ]);
                        const targetValuesForDay = new Set([
                            ...targetValues ?? [],
                            ...logDay[targetTempColumnName]
                        ]);
                        currentValuesForHour.forEach((v)=>{
                            if (!targetValuesForHour.has(v)) currentValuesForHour.delete(v);
                        });
                        currentValuesForDay.forEach((v)=>{
                            if (!targetValuesForDay.has(v)) currentValuesForDay.delete(v);
                        });
                    }
                    queryForHour[name] = currentValuesForHour.size;
                    queryForDay[name] = currentValuesForDay.size;
                }
            }
            // ログ更新
            await Promise.all([
                this.repositoryForHour.createQueryBuilder().update().set(queryForHour).where('id = :id', {
                    id: logHour.id
                }).execute(),
                this.repositoryForDay.createQueryBuilder().update().set(queryForDay).where('id = :id', {
                    id: logDay.id
                }).execute()
            ]);
            this.logger.info(`${this.name + (logHour.group ? `:${logHour.group}` : '')}: Updated`);
            // TODO: この一連の処理が始まった後に新たにbufferに入ったものは消さないようにする
            this.buffer = this.buffer.filter((q)=>q.group != null && q.group !== logHour.group);
        };
        const groups = removeDuplicates(this.buffer.map((log)=>log.group));
        await Promise.all(groups.map((group)=>Promise.all([
                this.claimCurrentLog(group, 'hour'),
                this.claimCurrentLog(group, 'day')
            ]).then(([logHour, logDay])=>update(logHour, logDay))));
    }
    async tick(major, group = null) {
        const data = major ? await this.tickMajor(group) : await this.tickMinor(group);
        const columns = {};
        for (const [k, v] of Object.entries(data)){
            const name = COLUMN_PREFIX + k.replaceAll('.', COLUMN_DELIMITER);
            columns[name] = v;
        }
        if (Object.keys(columns).length === 0) {
            return;
        }
        const update = async (logHour, logDay)=>{
            await Promise.all([
                this.repositoryForHour.createQueryBuilder().update().set(columns).where('id = :id', {
                    id: logHour.id
                }).execute(),
                this.repositoryForDay.createQueryBuilder().update().set(columns).where('id = :id', {
                    id: logDay.id
                }).execute()
            ]);
        };
        return Promise.all([
            this.claimCurrentLog(group, 'hour'),
            this.claimCurrentLog(group, 'day')
        ]).then(([logHour, logDay])=>update(logHour, logDay));
    }
    resync(group = null) {
        return this.tick(true, group);
    }
    async clean() {
        const current = dateUTC(Chart.getCurrentDate());
        // 一日以上前かつ三日以内
        const gt = Chart.dateToTimestamp(current) - 60 * 60 * 24 * 3;
        const lt = Chart.dateToTimestamp(current) - 60 * 60 * 24;
        const columns = {};
        for (const [k, v] of Object.entries(this.schema)){
            if (v.uniqueIncrement) {
                const name = UNIQUE_TEMP_COLUMN_PREFIX + k.replaceAll('.', COLUMN_DELIMITER);
                columns[name] = [];
            }
        }
        if (Object.keys(columns).length === 0) {
            return;
        }
        await Promise.all([
            this.repositoryForHour.createQueryBuilder().update().set(columns).where('date > :gt', {
                gt
            }).andWhere('date < :lt', {
                lt
            }).execute(),
            this.repositoryForDay.createQueryBuilder().update().set(columns).where('date > :gt', {
                gt
            }).andWhere('date < :lt', {
                lt
            }).execute()
        ]);
    }
    async getChartRaw(span, amount, cursor, group = null) {
        const [y, m, d, h, _m, _s, _ms] = cursor ? Chart.parseDate(subtractTime(addTime(cursor, 1, span), 1)) : Chart.getCurrentDate();
        const [y2, m2, d2, h2] = cursor ? Chart.parseDate(addTime(cursor, 1, span)) : [];
        const lt = dateUTC([
            y,
            m,
            d,
            h,
            _m,
            _s,
            _ms
        ]);
        const gt = span === 'day' ? subtractTime(cursor ? dateUTC([
            y2,
            m2,
            d2,
            0
        ]) : dateUTC([
            y,
            m,
            d,
            0
        ]), amount - 1, 'day') : span === 'hour' ? subtractTime(cursor ? dateUTC([
            y2,
            m2,
            d2,
            h2
        ]) : dateUTC([
            y,
            m,
            d,
            h
        ]), amount - 1, 'hour') : new Error('not happen');
        const repository = span === 'hour' ? this.repositoryForHour : span === 'day' ? this.repositoryForDay : new Error('not happen');
        // ログ取得
        let logs = await repository.find({
            where: {
                date: Between(Chart.dateToTimestamp(gt), Chart.dateToTimestamp(lt)),
                ...group ? {
                    group: group
                } : {}
            },
            order: {
                date: -1
            }
        });
        // 要求された範囲にログがひとつもなかったら
        if (logs.length === 0) {
            // もっとも新しいログを持ってくる
            // (すくなくともひとつログが無いと補間できないため)
            const recentLog = await repository.findOne({
                where: group ? {
                    group: group
                } : {},
                order: {
                    date: -1
                }
            });
            if (recentLog) {
                logs = [
                    recentLog
                ];
            }
        // 要求された範囲の最も古い箇所に位置するログが存在しなかったら
        } else if (!isTimeSame(new Date(logs.at(-1).date * 1000), gt)) {
            // 要求された範囲の最も古い箇所時点での最も新しいログを持ってきて末尾に追加する
            // (補間できないため)
            const outdatedLog = await repository.findOne({
                where: {
                    date: LessThan(Chart.dateToTimestamp(gt)),
                    ...group ? {
                        group: group
                    } : {}
                },
                order: {
                    date: -1
                }
            });
            if (outdatedLog) {
                logs.push(outdatedLog);
            }
        }
        const chart = [];
        for(let i = amount - 1; i >= 0; i--){
            const current = span === 'hour' ? subtractTime(dateUTC([
                y,
                m,
                d,
                h
            ]), i, 'hour') : span === 'day' ? subtractTime(dateUTC([
                y,
                m,
                d
            ]), i, 'day') : new Error('not happen');
            const log = logs.find((l)=>isTimeSame(new Date(l.date * 1000), current));
            if (log) {
                chart.unshift(this.convertRawRecord(log));
            } else {
                // 補間
                const latest = logs.find((l)=>isTimeBefore(new Date(l.date * 1000), current));
                const data = latest ? this.convertRawRecord(latest) : null;
                chart.unshift(this.getNewLog(data));
            }
        }
        const res = {};
        /**
		 * [{ foo: 1, bar: 5 }, { foo: 2, bar: 6 }, { foo: 3, bar: 7 }]
		 * を
		 * { foo: [1, 2, 3], bar: [5, 6, 7] }
		 * にする
		 */ for (const record of chart){
            for (const [k, v] of Object.entries(record)){
                if (res[k]) {
                    res[k].push(v);
                } else {
                    res[k] = [
                        v
                    ];
                }
            }
        }
        return res;
    }
    async getChart(span, amount, cursor, group = null) {
        const result = await this.getChartRaw(span, amount, cursor, group);
        const object = {};
        for (const [k, v] of Object.entries(result)){
            nestedProperty.set(object, k, v);
        }
        return object;
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof RawRecord === "undefined" ? Object : RawRecord
    ]),
    _ts_metadata("design:returntype", typeof KVs === "undefined" ? Object : KVs)
], Chart.prototype, "convertRawRecord", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", typeof KVs === "undefined" ? Object : KVs)
], Chart.prototype, "getNewLog", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        String
    ]),
    _ts_metadata("design:returntype", typeof Promise === "undefined" ? Object : Promise)
], Chart.prototype, "getLatestLog", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        String
    ]),
    _ts_metadata("design:returntype", Promise)
], Chart.prototype, "claimCurrentLog", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", Promise)
], Chart.prototype, "save", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Boolean,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], Chart.prototype, "tick", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", typeof Promise === "undefined" ? Object : Promise)
], Chart.prototype, "resync", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", Promise)
], Chart.prototype, "clean", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String,
        Number,
        Object,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], Chart.prototype, "getChartRaw", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String,
        Number,
        Object,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], Chart.prototype, "getChart", null);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9jb3JlL2NoYXJ0L2NvcmUudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbi8qKlxuICog44OB44Oj44O844OI44Ko44Oz44K444OzXG4gKlxuICogVGVzdHMgbG9jYXRlZCBpbiB0ZXN0L2NoYXJ0XG4gKi9cblxuaW1wb3J0ICogYXMgbmVzdGVkUHJvcGVydHkgZnJvbSAnbmVzdGVkLXByb3BlcnR5JztcbmltcG9ydCB7IEVudGl0eVNjaGVtYSwgTGVzc1RoYW4sIEJldHdlZW4gfSBmcm9tICd0eXBlb3JtJztcbmltcG9ydCB7IGRhdGVVVEMsIGlzVGltZVNhbWUsIGlzVGltZUJlZm9yZSwgc3VidHJhY3RUaW1lLCBhZGRUaW1lIH0gZnJvbSAnQC9taXNjL3ByZWx1ZGUvdGltZS5qcyc7XG5pbXBvcnQgdHlwZSBMb2dnZXIgZnJvbSAnQC9sb2dnZXIuanMnO1xuaW1wb3J0IHsgYmluZFRoaXMgfSBmcm9tICdAL2RlY29yYXRvcnMuanMnO1xuaW1wb3J0IHsgTWlSZXBvc2l0b3J5LCBtaVJlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB0eXBlIHsgRGF0YVNvdXJjZSwgUmVwb3NpdG9yeSB9IGZyb20gJ3R5cGVvcm0nO1xuXG5jb25zdCBDT0xVTU5fUFJFRklYID0gJ19fXycgYXMgY29uc3Q7XG5jb25zdCBVTklRVUVfVEVNUF9DT0xVTU5fUFJFRklYID0gJ3VuaXF1ZV90ZW1wX19fJyBhcyBjb25zdDtcbmNvbnN0IENPTFVNTl9ERUxJTUlURVIgPSAnXycgYXMgY29uc3Q7XG5cbnR5cGUgU2NoZW1hID0gUmVjb3JkPHN0cmluZywge1xuXHR1bmlxdWVJbmNyZW1lbnQ/OiBib29sZWFuO1xuXG5cdGludGVyc2VjdGlvbj86IHN0cmluZ1tdIHwgUmVhZG9ubHlBcnJheTxzdHJpbmc+O1xuXG5cdHJhbmdlPzogJ2JpZycgfCAnc21hbGwnIHwgJ21lZGl1bSc7XG5cblx0Ly8gcHJldmlvdXPjgarlgKTjgpLlvJXjgY3ntpnjgZDjgYvjganjgYbjgYtcblx0YWNjdW11bGF0ZT86IGJvb2xlYW47XG59PjtcblxudHlwZSBLZXlUb0NvbHVtbk5hbWU8VCBleHRlbmRzIHN0cmluZz4gPSBUIGV4dGVuZHMgYCR7aW5mZXIgUjF9LiR7aW5mZXIgUjJ9YCA/IGAke1IxfSR7dHlwZW9mIENPTFVNTl9ERUxJTUlURVJ9JHtLZXlUb0NvbHVtbk5hbWU8UjI+fWAgOiBUO1xuXG50eXBlIENvbHVtbnM8UyBleHRlbmRzIFNjaGVtYT4gPSB7XG5cdFtLIGluIGtleW9mIFMgYXMgYCR7dHlwZW9mIENPTFVNTl9QUkVGSVh9JHtLZXlUb0NvbHVtbk5hbWU8c3RyaW5nICYgSz59YF06IG51bWJlcjtcbn07XG5cbnR5cGUgVGVtcENvbHVtbnNGb3JVbmlxdWU8UyBleHRlbmRzIFNjaGVtYT4gPSB7XG5cdFtLIGluIGtleW9mIFMgYXMgYCR7dHlwZW9mIFVOSVFVRV9URU1QX0NPTFVNTl9QUkVGSVh9JHtLZXlUb0NvbHVtbk5hbWU8c3RyaW5nICYgSz59YF06IFNbS11bJ3VuaXF1ZUluY3JlbWVudCddIGV4dGVuZHMgdHJ1ZSA/IHN0cmluZ1tdIDogbmV2ZXI7XG59O1xuXG50eXBlIFJhd1JlY29yZDxTIGV4dGVuZHMgU2NoZW1hPiA9IHtcblx0aWQ6IG51bWJlcjtcblxuXHQvKipcblx0ICog6ZuG6KiI44Gu44Kw44Or44O844OXXG5cdCAqL1xuXHRncm91cD86IHN0cmluZyB8IG51bGw7XG5cblx0LyoqXG5cdCAqIOmbhuioiOaXpeaZguOBrlVuaXjjgr/jgqTjg6Djgrnjgr/jg7Pjg5co56eSKVxuXHQgKi9cblx0ZGF0ZTogbnVtYmVyO1xufSAmIFRlbXBDb2x1bW5zRm9yVW5pcXVlPFM+ICYgQ29sdW1uczxTPjtcblxuY29uc3QgY2FtZWxUb1NuYWtlID0gKHN0cjogc3RyaW5nKTogc3RyaW5nID0+IHtcblx0cmV0dXJuIHN0ci5yZXBsYWNlKC8oW0EtWl0pL2csIHMgPT4gJ18nICsgcy5jaGFyQXQoMCkudG9Mb3dlckNhc2UoKSk7XG59O1xuXG5jb25zdCByZW1vdmVEdXBsaWNhdGVzID0gKGFycmF5OiBhbnlbXSkgPT4gQXJyYXkuZnJvbShuZXcgU2V0KGFycmF5KSk7XG5cbnR5cGUgQ29tbWl0PFMgZXh0ZW5kcyBTY2hlbWE+ID0ge1xuXHRbSyBpbiBrZXlvZiBTXT86IFNbS11bJ3VuaXF1ZUluY3JlbWVudCddIGV4dGVuZHMgdHJ1ZSA/IHN0cmluZ1tdIDogbnVtYmVyO1xufTtcblxuZXhwb3J0IHR5cGUgS1ZzPFMgZXh0ZW5kcyBTY2hlbWE+ID0ge1xuXHRbSyBpbiBrZXlvZiBTXTogbnVtYmVyO1xufTtcblxudHlwZSBDaGFydFJlc3VsdDxUIGV4dGVuZHMgU2NoZW1hPiA9IHtcblx0W1AgaW4ga2V5b2YgVF06IG51bWJlcltdO1xufTtcblxudHlwZSBVbmlvblRvSW50ZXJzZWN0aW9uPFQ+ID0gKFQgZXh0ZW5kcyBhbnkgPyAoeDogVCkgPT4gYW55IDogbmV2ZXIpIGV4dGVuZHMgKHg6IGluZmVyIFIpID0+IGFueSA/IFIgOiBuZXZlcjtcblxudHlwZSBVbmZsYXR0ZW5TaW5nbGV0b248SyBleHRlbmRzIHN0cmluZywgVj4gPSBLIGV4dGVuZHMgYCR7aW5mZXIgQX0uJHtpbmZlciBCfWBcblx0PyB7IFtfIGluIEFdOiBVbmZsYXR0ZW5TaW5nbGV0b248QiwgVj47IH1cblx0OiB7IFtfIGluIEtdOiBWOyB9O1xuXG50eXBlIFVuZmxhdHRlbjxUIGV4dGVuZHMgUmVjb3JkPHN0cmluZywgYW55Pj4gPSBVbmlvblRvSW50ZXJzZWN0aW9uPFxuXHR7XG5cdFx0W0sgaW4gRXh0cmFjdDxrZXlvZiBULCBzdHJpbmc+XTogVW5mbGF0dGVuU2luZ2xldG9uPEssIFRbS10+O1xuXHR9W0V4dHJhY3Q8a2V5b2YgVCwgc3RyaW5nPl1cbj47XG5cbnR5cGUgVG9Kc29uU2NoZW1hPFM+ID0ge1xuXHR0eXBlOiAnb2JqZWN0Jztcblx0cHJvcGVydGllczoge1xuXHRcdFtLIGluIGtleW9mIFNdOiBTW0tdIGV4dGVuZHMgbnVtYmVyW10gPyB7IHR5cGU6ICdhcnJheSc7IGl0ZW1zOiB7IHR5cGU6ICdudW1iZXInOyB9OyB9IDogVG9Kc29uU2NoZW1hPFNbS10+O1xuXHR9LFxuXHRyZXF1aXJlZDogKGtleW9mIFMpW107XG59O1xuXG5leHBvcnQgZnVuY3Rpb24gZ2V0SnNvblNjaGVtYTxTIGV4dGVuZHMgU2NoZW1hPihzY2hlbWE6IFMpOiBUb0pzb25TY2hlbWE8VW5mbGF0dGVuPENoYXJ0UmVzdWx0PFM+Pj4ge1xuXHRjb25zdCB1bmZsYXR0ZW4gPSAoc3RyOiBzdHJpbmcsIHBhcmVudDogUmVjb3JkPHN0cmluZywgYW55PikgPT4ge1xuXHRcdGNvbnN0IGtleXMgPSBzdHIuc3BsaXQoJy4nKTtcblx0XHRjb25zdCBrZXkgPSBrZXlzLnNoaWZ0KCk7XG5cdFx0Y29uc3QgbmV4dEtleSA9IGtleXNbMF07XG5cblx0XHRpZiAoa2V5ID09IG51bGwpIHJldHVybjtcblxuXHRcdGlmIChwYXJlbnQucHJvcGVydGllc1trZXldID09IG51bGwpIHtcblx0XHRcdHBhcmVudC5wcm9wZXJ0aWVzW2tleV0gPSBuZXh0S2V5ID8ge1xuXHRcdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdFx0cHJvcGVydGllczoge30sXG5cdFx0XHRcdHJlcXVpcmVkOiBbXSxcblx0XHRcdH0gOiB7XG5cdFx0XHRcdHR5cGU6ICdhcnJheScsXG5cdFx0XHRcdGl0ZW1zOiB7XG5cdFx0XHRcdFx0dHlwZTogJ251bWJlcicsXG5cdFx0XHRcdH0sXG5cdFx0XHR9O1xuXHRcdH1cblxuXHRcdGlmIChuZXh0S2V5KSB1bmZsYXR0ZW4oa2V5cy5qb2luKCcuJyksIHBhcmVudC5wcm9wZXJ0aWVzW2tleV0gYXMgUmVjb3JkPHN0cmluZywgYW55Pik7XG5cdH07XG5cblx0Y29uc3QganNvblNjaGVtYSA9IHtcblx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRwcm9wZXJ0aWVzOiB7fSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPixcblx0XHRyZXF1aXJlZDogW10sXG5cdH07XG5cblx0Zm9yIChjb25zdCBrIGluIHNjaGVtYSkge1xuXHRcdHVuZmxhdHRlbihrLCBqc29uU2NoZW1hKTtcblx0fVxuXG5cdHJldHVybiBqc29uU2NoZW1hIGFzIFRvSnNvblNjaGVtYTxVbmZsYXR0ZW48Q2hhcnRSZXN1bHQ8Uz4+Pjtcbn1cblxuLyoqXG4gKiDmp5jjgIXjgarjg4Hjg6Pjg7zjg4jjga7nrqHnkIbjgpLlj7jjgovjgq/jg6njgrlcbiAqL1xuLy8gZXNsaW50LWRpc2FibGUtbmV4dC1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuZXhwb3J0IGRlZmF1bHQgYWJzdHJhY3QgY2xhc3MgQ2hhcnQ8VCBleHRlbmRzIFNjaGVtYT4ge1xuXHRwcml2YXRlIGxvZ2dlcjogTG9nZ2VyO1xuXG5cdHB1YmxpYyBzY2hlbWE6IFQ7XG5cblx0cHJpdmF0ZSBuYW1lOiBzdHJpbmc7XG5cdHByaXZhdGUgYnVmZmVyOiB7XG5cdFx0ZGlmZjogQ29tbWl0PFQ+O1xuXHRcdGdyb3VwOiBzdHJpbmcgfCBudWxsO1xuXHR9W10gPSBbXTtcblx0Ly8g4oaT44Gr44GX44Gf44GE44GR44GpZmluZE9uZeOBqOOBi+OBp+Wei+OCqOODqeODvOOBq+OBquOCi1xuXHQvL3ByaXZhdGUgcmVwb3NpdG9yeUZvckhvdXI6IFJlcG9zaXRvcnk8UmF3UmVjb3JkPFQ+PiAmIE1pUmVwb3NpdG9yeTxSYXdSZWNvcmQ8VD4+O1xuXHQvL3ByaXZhdGUgcmVwb3NpdG9yeUZvckRheTogUmVwb3NpdG9yeTxSYXdSZWNvcmQ8VD4+ICYgTWlSZXBvc2l0b3J5PFJhd1JlY29yZDxUPj47XG5cdHByaXZhdGUgcmVwb3NpdG9yeUZvckhvdXI6IFJlcG9zaXRvcnk8eyBpZDogbnVtYmVyOyBncm91cD86IHN0cmluZyB8IG51bGw7IGRhdGU6IG51bWJlcjsgfT4gJiBNaVJlcG9zaXRvcnk8eyBpZDogbnVtYmVyOyBncm91cD86IHN0cmluZyB8IG51bGw7IGRhdGU6IG51bWJlcjsgfT47XG5cdHByaXZhdGUgcmVwb3NpdG9yeUZvckRheTogUmVwb3NpdG9yeTx7IGlkOiBudW1iZXI7IGdyb3VwPzogc3RyaW5nIHwgbnVsbDsgZGF0ZTogbnVtYmVyOyB9PiAmIE1pUmVwb3NpdG9yeTx7IGlkOiBudW1iZXI7IGdyb3VwPzogc3RyaW5nIHwgbnVsbDsgZGF0ZTogbnVtYmVyOyB9PjtcblxuXHQvKipcblx0ICogMeaXpeOBq+S4gOWbnueoi+W6puWun+ihjOOBleOCjOOCjOOBsOiJr+OBhOOCiOOBhuOBquioiOeul+WHpueQhuOCkuWFpeOCjOOCiyjkuLvjgatDQVNDQURF5YmK6Zmk44Gq44Gp44Ki44OX44Oq44Kx44O844K344On44Oz5YG044Gn5oSf55+l44Gn44GN44Gq44GE5aSJ5YuV44Gr44KI44KL44K644Os44Gu5L+u5q2j55SoKVxuXHQgKi9cblx0cHJvdGVjdGVkIGFic3RyYWN0IHRpY2tNYWpvcihncm91cDogc3RyaW5nIHwgbnVsbCk6IFByb21pc2U8UGFydGlhbDxLVnM8VD4+PjtcblxuXHQvKipcblx0ICog5bCR44Gq44GP44Go44KC5pyA5bCP44K544OR44Oz5YaF44GrMeWbnuOBr+Wun+ihjOOBleOCjOOBpuassuOBl+OBhOioiOeul+WHpueQhuOCkuWFpeOCjOOCi1xuXHQgKi9cblx0cHJvdGVjdGVkIGFic3RyYWN0IHRpY2tNaW5vcihncm91cDogc3RyaW5nIHwgbnVsbCk6IFByb21pc2U8UGFydGlhbDxLVnM8VD4+PjtcblxuXHRwcml2YXRlIHN0YXRpYyBjb252ZXJ0U2NoZW1hVG9Db2x1bW5EZWZpbml0aW9ucyhzY2hlbWE6IFNjaGVtYSk6IFJlY29yZDxzdHJpbmcsIHsgdHlwZTogc3RyaW5nOyBhcnJheT86IGJvb2xlYW47IGRlZmF1bHQ/OiBhbnk7IH0+IHtcblx0XHRjb25zdCBjb2x1bW5zID0ge30gYXMgUmVjb3JkPHN0cmluZywgeyB0eXBlOiBzdHJpbmc7IGFycmF5PzogYm9vbGVhbjsgZGVmYXVsdD86IGFueTsgfT47XG5cdFx0Zm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoc2NoZW1hKSkge1xuXHRcdFx0Y29uc3QgbmFtZSA9IGsucmVwbGFjZUFsbCgnLicsIENPTFVNTl9ERUxJTUlURVIpO1xuXHRcdFx0Y29uc3QgdHlwZSA9IHYucmFuZ2UgPT09ICdiaWcnID8gJ2JpZ2ludCcgOiB2LnJhbmdlID09PSAnc21hbGwnID8gJ3NtYWxsaW50JyA6ICdpbnRlZ2VyJztcblx0XHRcdGlmICh2LnVuaXF1ZUluY3JlbWVudCkge1xuXHRcdFx0XHRjb2x1bW5zW1VOSVFVRV9URU1QX0NPTFVNTl9QUkVGSVggKyBuYW1lXSA9IHtcblx0XHRcdFx0XHR0eXBlOiAndmFyY2hhcicsXG5cdFx0XHRcdFx0YXJyYXk6IHRydWUsXG5cdFx0XHRcdFx0ZGVmYXVsdDogJ3t9Jyxcblx0XHRcdFx0fTtcblx0XHRcdFx0Y29sdW1uc1tDT0xVTU5fUFJFRklYICsgbmFtZV0gPSB7XG5cdFx0XHRcdFx0dHlwZSxcblx0XHRcdFx0XHRkZWZhdWx0OiAwLFxuXHRcdFx0XHR9O1xuXHRcdFx0fSBlbHNlIHtcblx0XHRcdFx0Y29sdW1uc1tDT0xVTU5fUFJFRklYICsgbmFtZV0gPSB7XG5cdFx0XHRcdFx0dHlwZSxcblx0XHRcdFx0XHRkZWZhdWx0OiAwLFxuXHRcdFx0XHR9O1xuXHRcdFx0fVxuXHRcdH1cblx0XHRyZXR1cm4gY29sdW1ucztcblx0fVxuXG5cdHByaXZhdGUgc3RhdGljIGRhdGVUb1RpbWVzdGFtcCh4OiBEYXRlKTogbnVtYmVyIHtcblx0XHRyZXR1cm4gTWF0aC5mbG9vcih4LmdldFRpbWUoKSAvIDEwMDApO1xuXHR9XG5cblx0cHJpdmF0ZSBzdGF0aWMgcGFyc2VEYXRlKGRhdGU6IERhdGUpOiBbbnVtYmVyLCBudW1iZXIsIG51bWJlciwgbnVtYmVyLCBudW1iZXIsIG51bWJlciwgbnVtYmVyXSB7XG5cdFx0Y29uc3QgeSA9IGRhdGUuZ2V0VVRDRnVsbFllYXIoKTtcblx0XHRjb25zdCBtID0gZGF0ZS5nZXRVVENNb250aCgpO1xuXHRcdGNvbnN0IGQgPSBkYXRlLmdldFVUQ0RhdGUoKTtcblx0XHRjb25zdCBoID0gZGF0ZS5nZXRVVENIb3VycygpO1xuXHRcdGNvbnN0IF9tID0gZGF0ZS5nZXRVVENNaW51dGVzKCk7XG5cdFx0Y29uc3QgX3MgPSBkYXRlLmdldFVUQ1NlY29uZHMoKTtcblx0XHRjb25zdCBfbXMgPSBkYXRlLmdldFVUQ01pbGxpc2Vjb25kcygpO1xuXG5cdFx0cmV0dXJuIFt5LCBtLCBkLCBoLCBfbSwgX3MsIF9tc107XG5cdH1cblxuXHRwcml2YXRlIHN0YXRpYyBnZXRDdXJyZW50RGF0ZSgpIHtcblx0XHRyZXR1cm4gQ2hhcnQucGFyc2VEYXRlKG5ldyBEYXRlKCkpO1xuXHR9XG5cblx0cHVibGljIHN0YXRpYyBzY2hlbWFUb0VudGl0eShuYW1lOiBzdHJpbmcsIHNjaGVtYTogU2NoZW1hLCBncm91cGVkID0gZmFsc2UpOiB7XG5cdFx0aG91cjogRW50aXR5U2NoZW1hLFxuXHRcdGRheTogRW50aXR5U2NoZW1hLFxuXHR9IHtcblx0XHRjb25zdCBjcmVhdGVFbnRpdHkgPSAoc3BhbjogJ2hvdXInIHwgJ2RheScpOiBFbnRpdHlTY2hlbWEgPT4gbmV3IEVudGl0eVNjaGVtYSh7XG5cdFx0XHRuYW1lOlxuXHRcdFx0XHRzcGFuID09PSAnaG91cicgPyBgQ2hhcnRYJHtuYW1lfWAgOlxuXHRcdFx0XHRzcGFuID09PSAnZGF5JyA/IGBDaGFydERheVgke25hbWV9YCA6XG5cdFx0XHRcdG5ldyBFcnJvcignbm90IGhhcHBlbicpIGFzIG5ldmVyLFxuXHRcdFx0dGFibGVOYW1lOlxuXHRcdFx0XHRzcGFuID09PSAnaG91cicgPyBgX19jaGFydF9fJHtjYW1lbFRvU25ha2UobmFtZSl9YCA6XG5cdFx0XHRcdHNwYW4gPT09ICdkYXknID8gYF9fY2hhcnRfZGF5X18ke2NhbWVsVG9TbmFrZShuYW1lKX1gIDpcblx0XHRcdFx0bmV3IEVycm9yKCdub3QgaGFwcGVuJykgYXMgbmV2ZXIsXG5cdFx0XHRjb2x1bW5zOiB7XG5cdFx0XHRcdGlkOiB7XG5cdFx0XHRcdFx0dHlwZTogJ2ludGVnZXInLFxuXHRcdFx0XHRcdHByaW1hcnk6IHRydWUsXG5cdFx0XHRcdFx0Z2VuZXJhdGVkOiB0cnVlLFxuXHRcdFx0XHR9LFxuXHRcdFx0XHRkYXRlOiB7XG5cdFx0XHRcdFx0dHlwZTogJ2ludGVnZXInLFxuXHRcdFx0XHR9LFxuXHRcdFx0XHQuLi4oZ3JvdXBlZCA/IHtcblx0XHRcdFx0XHRncm91cDoge1xuXHRcdFx0XHRcdFx0dHlwZTogJ3ZhcmNoYXInLFxuXHRcdFx0XHRcdFx0bGVuZ3RoOiAxMjgsXG5cdFx0XHRcdFx0fSxcblx0XHRcdFx0fSA6IHt9KSxcblx0XHRcdFx0Li4uQ2hhcnQuY29udmVydFNjaGVtYVRvQ29sdW1uRGVmaW5pdGlvbnMoc2NoZW1hKSxcblx0XHRcdH0sXG5cdFx0XHRpbmRpY2VzOiBbe1xuXHRcdFx0XHRjb2x1bW5zOiBncm91cGVkID8gWydkYXRlJywgJ2dyb3VwJ10gOiBbJ2RhdGUnXSxcblx0XHRcdFx0dW5pcXVlOiB0cnVlLFxuXHRcdFx0fV0sXG5cdFx0XHR1bmlxdWVzOiBbe1xuXHRcdFx0XHRjb2x1bW5zOiBncm91cGVkID8gWydkYXRlJywgJ2dyb3VwJ10gOiBbJ2RhdGUnXSxcblx0XHRcdH1dLFxuXHRcdFx0cmVsYXRpb25zOiB7XG5cdFx0XHRcdC8qIFRPRE9cblx0XHRcdFx0XHRncm91cDoge1xuXHRcdFx0XHRcdFx0dGFyZ2V0OiAoKSA9PiBGb28sXG5cdFx0XHRcdFx0XHR0eXBlOiAnbWFueS10by1vbmUnLFxuXHRcdFx0XHRcdFx0b25EZWxldGU6ICdDQVNDQURFJyxcblx0XHRcdFx0XHR9LFxuXHRcdFx0XHQqL1xuXHRcdFx0fSxcblx0XHR9KTtcblxuXHRcdHJldHVybiB7XG5cdFx0XHRob3VyOiBjcmVhdGVFbnRpdHkoJ2hvdXInKSxcblx0XHRcdGRheTogY3JlYXRlRW50aXR5KCdkYXknKSxcblx0XHR9O1xuXHR9XG5cblx0cHJpdmF0ZSBsb2NrOiAoa2V5OiBzdHJpbmcpID0+IFByb21pc2U8KCkgPT4gdm9pZD47XG5cblx0Y29uc3RydWN0b3IoXG5cdFx0ZGI6IERhdGFTb3VyY2UsXG5cdFx0bG9jazogKGtleTogc3RyaW5nKSA9PiBQcm9taXNlPCgpID0+IHZvaWQ+LFxuXHRcdGxvZ2dlcjogTG9nZ2VyLFxuXHRcdG5hbWU6IHN0cmluZyxcblx0XHRzY2hlbWE6IFQsXG5cdFx0Z3JvdXBlZCA9IGZhbHNlLFxuXHQpIHtcblx0XHR0aGlzLm5hbWUgPSBuYW1lO1xuXHRcdHRoaXMuc2NoZW1hID0gc2NoZW1hO1xuXHRcdHRoaXMubG9jayA9IGxvY2s7XG5cdFx0dGhpcy5sb2dnZXIgPSBsb2dnZXI7XG5cblx0XHRjb25zdCB7IGhvdXIsIGRheSB9ID0gQ2hhcnQuc2NoZW1hVG9FbnRpdHkobmFtZSwgc2NoZW1hLCBncm91cGVkKTtcblx0XHR0aGlzLnJlcG9zaXRvcnlGb3JIb3VyID0gZGIuZ2V0UmVwb3NpdG9yeTx7IGlkOiBudW1iZXI7IGdyb3VwPzogc3RyaW5nIHwgbnVsbDsgZGF0ZTogbnVtYmVyOyB9Pihob3VyKS5leHRlbmQobWlSZXBvc2l0b3J5IGFzIE1pUmVwb3NpdG9yeTx7IGlkOiBudW1iZXI7IGdyb3VwPzogc3RyaW5nIHwgbnVsbDsgZGF0ZTogbnVtYmVyOyB9Pik7XG5cdFx0dGhpcy5yZXBvc2l0b3J5Rm9yRGF5ID0gZGIuZ2V0UmVwb3NpdG9yeTx7IGlkOiBudW1iZXI7IGdyb3VwPzogc3RyaW5nIHwgbnVsbDsgZGF0ZTogbnVtYmVyOyB9PihkYXkpLmV4dGVuZChtaVJlcG9zaXRvcnkgYXMgTWlSZXBvc2l0b3J5PHsgaWQ6IG51bWJlcjsgZ3JvdXA/OiBzdHJpbmcgfCBudWxsOyBkYXRlOiBudW1iZXI7IH0+KTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwcml2YXRlIGNvbnZlcnRSYXdSZWNvcmQoeDogUmF3UmVjb3JkPFQ+KTogS1ZzPFQ+IHtcblx0XHRjb25zdCBrdnMgPSB7fSBhcyBSZWNvcmQ8c3RyaW5nLCBudW1iZXI+O1xuXHRcdGZvciAoY29uc3QgayBvZiBPYmplY3Qua2V5cyh4KS5maWx0ZXIoKGspID0+IGsuc3RhcnRzV2l0aChDT0xVTU5fUFJFRklYKSkgYXMgKGtleW9mIENvbHVtbnM8VD4pW10pIHtcblx0XHRcdGt2c1soayBhcyBzdHJpbmcpLnN1YnN0cmluZyhDT0xVTU5fUFJFRklYLmxlbmd0aCkuc3BsaXQoQ09MVU1OX0RFTElNSVRFUikuam9pbignLicpXSA9IHhba10gYXMgdW5rbm93biBhcyBudW1iZXI7XG5cdFx0fVxuXHRcdHJldHVybiBrdnMgYXMgS1ZzPFQ+O1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHByaXZhdGUgZ2V0TmV3TG9nKGxhdGVzdDogS1ZzPFQ+IHwgbnVsbCk6IEtWczxUPiB7XG5cdFx0Y29uc3QgbG9nID0ge30gYXMgUmVjb3JkPGtleW9mIFQsIG51bWJlcj47XG5cdFx0Zm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXModGhpcy5zY2hlbWEpIGFzIChba2V5b2YgdHlwZW9mIHRoaXNbJ3NjaGVtYSddLCB0aGlzWydzY2hlbWEnXVtzdHJpbmddXSlbXSkge1xuXHRcdFx0aWYgKHYuYWNjdW11bGF0ZSAmJiBsYXRlc3QpIHtcblx0XHRcdFx0bG9nW2tdID0gbGF0ZXN0W2tdO1xuXHRcdFx0fSBlbHNlIHtcblx0XHRcdFx0bG9nW2tdID0gMDtcblx0XHRcdH1cblx0XHR9XG5cdFx0cmV0dXJuIGxvZyBhcyBLVnM8VD47XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHJpdmF0ZSBnZXRMYXRlc3RMb2coZ3JvdXA6IHN0cmluZyB8IG51bGwsIHNwYW46ICdob3VyJyB8ICdkYXknKTogUHJvbWlzZTxSYXdSZWNvcmQ8VD4gfCBudWxsPiB7XG5cdFx0Y29uc3QgcmVwb3NpdG9yeSA9XG5cdFx0XHRzcGFuID09PSAnaG91cicgPyB0aGlzLnJlcG9zaXRvcnlGb3JIb3VyIDpcblx0XHRcdHNwYW4gPT09ICdkYXknID8gdGhpcy5yZXBvc2l0b3J5Rm9yRGF5IDpcblx0XHRcdG5ldyBFcnJvcignbm90IGhhcHBlbicpIGFzIG5ldmVyO1xuXG5cdFx0cmV0dXJuIHJlcG9zaXRvcnkuZmluZE9uZSh7XG5cdFx0XHR3aGVyZTogZ3JvdXAgPyB7XG5cdFx0XHRcdGdyb3VwOiBncm91cCxcblx0XHRcdH0gOiB7fSxcblx0XHRcdG9yZGVyOiB7XG5cdFx0XHRcdGRhdGU6IC0xLFxuXHRcdFx0fSxcblx0XHR9KS50aGVuKHggPT4geCA/PyBudWxsKSBhcyBQcm9taXNlPFJhd1JlY29yZDxUPiB8IG51bGw+O1xuXHR9XG5cblx0LyoqXG5cdCAqIOePvuWcqCg95LuK44GuSG91ciBvciBEYXkp44Gu44Ot44Kw44KS44OH44O844K/44OZ44O844K544GL44KJ5o6i44GX44Gm44CB44GC44KM44Gw44Gd44KM44KS6L+U44GX44CB44Gq44GR44KM44Gw5L2c5oiQ44GX44Gm6L+U44GX44G+44GZ44CCXG5cdCAqL1xuXHRAYmluZFRoaXNcblx0cHJpdmF0ZSBhc3luYyBjbGFpbUN1cnJlbnRMb2coZ3JvdXA6IHN0cmluZyB8IG51bGwsIHNwYW46ICdob3VyJyB8ICdkYXknKTogUHJvbWlzZTxSYXdSZWNvcmQ8VD4+IHtcblx0XHRjb25zdCBbeSwgbSwgZCwgaF0gPSBDaGFydC5nZXRDdXJyZW50RGF0ZSgpO1xuXG5cdFx0Y29uc3QgY3VycmVudCA9IGRhdGVVVEMoXG5cdFx0XHRzcGFuID09PSAnaG91cicgPyBbeSwgbSwgZCwgaF0gOlxuXHRcdFx0c3BhbiA9PT0gJ2RheScgPyBbeSwgbSwgZF0gOlxuXHRcdFx0bmV3IEVycm9yKCdub3QgaGFwcGVuJykgYXMgbmV2ZXIpO1xuXG5cdFx0Y29uc3QgcmVwb3NpdG9yeSA9XG5cdFx0XHRzcGFuID09PSAnaG91cicgPyB0aGlzLnJlcG9zaXRvcnlGb3JIb3VyIDpcblx0XHRcdHNwYW4gPT09ICdkYXknID8gdGhpcy5yZXBvc2l0b3J5Rm9yRGF5IDpcblx0XHRcdG5ldyBFcnJvcignbm90IGhhcHBlbicpIGFzIG5ldmVyO1xuXG5cdFx0Ly8g54++5ZyoKD3ku4rjga5Ib3VyIG9yIERheSnjga7jg63jgrBcblx0XHRjb25zdCBjdXJyZW50TG9nID0gYXdhaXQgcmVwb3NpdG9yeS5maW5kT25lQnkoe1xuXHRcdFx0ZGF0ZTogQ2hhcnQuZGF0ZVRvVGltZXN0YW1wKGN1cnJlbnQpLFxuXHRcdFx0Li4uKGdyb3VwID8geyBncm91cDogZ3JvdXAgfSA6IHt9KSxcblx0XHR9KSBhcyBSYXdSZWNvcmQ8VD4gfCB1bmRlZmluZWQ7XG5cblx0XHQvLyDjg63jgrDjgYzjgYLjgozjgbDjgZ3jgozjgpLov5TjgZfjgabntYLkuoZcblx0XHRpZiAoY3VycmVudExvZyAhPSBudWxsKSB7XG5cdFx0XHRyZXR1cm4gY3VycmVudExvZztcblx0XHR9XG5cblx0XHRsZXQgbG9nOiBSYXdSZWNvcmQ8VD47XG5cdFx0bGV0IGRhdGE6IEtWczxUPjtcblxuXHRcdC8vIOmbhuioiOacn+mWk+OBjOWkieOCj+OBo+OBpuOBi+OCieOAgeWIneOCgeOBpuOBruODgeODo+ODvOODiOabtOaWsOOBquOCiVxuXHRcdC8vIOacgOOCguacgOi/keOBruODreOCsOOCkuaMgeOBo+OBpuOBj+OCi1xuXHRcdC8vICog5L6L44GI44Gw6ZuG6KiI5pyf6ZaT44GM44CM5pel44CN44Gn44GC44KL5aC05ZCI44Gn6ICD44GI44KL44Go44CBXG5cdFx0Ly8gKiDmmKjml6XkvZXjgoLjg4Hjg6Pjg7zjg4jjgpLmm7TmlrDjgZnjgovjgojjgYbjgarlh7rmnaXkuovjgYzjgarjgYvjgaPjgZ/loLTlkIjjga/jgIFcblx0XHQvLyAqIOODreOCsOOBjOOBneOCguOBneOCguS9nOOCieOCjOOBmuODieOCreODpeODoeODs+ODiOOBjOWtmOWcqOOBl+OBquOBhOOBqOOBhOOBhuOBk+OBqOOBjOOBguOCiuW+l+OCi+OBn+OCgeOAgVxuXHRcdC8vICog44CM5pio5pel44Gu44CN44Go5rG644KB5omT44Gh44Gb44Ga44Gr44CM44KC44Gj44Go44KC5pyA6L+R44Gu44CN44Go44GX44G+44GZXG5cdFx0Y29uc3QgbGF0ZXN0ID0gYXdhaXQgdGhpcy5nZXRMYXRlc3RMb2coZ3JvdXAsIHNwYW4pO1xuXG5cdFx0aWYgKGxhdGVzdCAhPSBudWxsKSB7XG5cdFx0XHQvLyDnqbrjg63jgrDjg4fjg7zjgr/jgpLkvZzmiJBcblx0XHRcdGRhdGEgPSB0aGlzLmdldE5ld0xvZyh0aGlzLmNvbnZlcnRSYXdSZWNvcmQobGF0ZXN0KSk7XG5cdFx0fSBlbHNlIHtcblx0XHRcdC8vIOODreOCsOOBjOWtmOWcqOOBl+OBquOBi+OBo+OBn+OCiVxuXHRcdFx0Ly8gKE1pc3NrZXnjgqTjg7Pjgrnjgr/jg7PjgrnjgpLlu7rjgabjgabliJ3jgoHjgabjga7jg4Hjg6Pjg7zjg4jmm7TmlrDmmYLjgarjgakpXG5cblx0XHRcdC8vIOWIneacn+ODreOCsOODh+ODvOOCv+OCkuS9nOaIkFxuXHRcdFx0ZGF0YSA9IHRoaXMuZ2V0TmV3TG9nKG51bGwpO1xuXG5cdFx0XHR0aGlzLmxvZ2dlci5pbmZvKGAke3RoaXMubmFtZSArIChncm91cCA/IGA6JHtncm91cH1gIDogJycpfSgke3NwYW59KTogSW5pdGlhbCBjb21taXQgY3JlYXRlZGApO1xuXHRcdH1cblxuXHRcdGNvbnN0IGRhdGUgPSBDaGFydC5kYXRlVG9UaW1lc3RhbXAoY3VycmVudCk7XG5cdFx0Y29uc3QgbG9ja0tleSA9IGdyb3VwID8gYCR7dGhpcy5uYW1lfToke2RhdGV9OiR7c3Bhbn06JHtncm91cH1gIDogYCR7dGhpcy5uYW1lfToke2RhdGV9OiR7c3Bhbn1gO1xuXG5cdFx0Y29uc3QgdW5sb2NrID0gYXdhaXQgdGhpcy5sb2NrKGxvY2tLZXkpO1xuXHRcdHRyeSB7XG5cdFx0XHQvLyDjg63jg4Pjgq/lhoXjgafjgoLjgYYx5Zue44OB44Kn44OD44Kv44GZ44KLXG5cdFx0XHRjb25zdCBjdXJyZW50TG9nID0gYXdhaXQgcmVwb3NpdG9yeS5maW5kT25lQnkoe1xuXHRcdFx0XHRkYXRlOiBkYXRlLFxuXHRcdFx0XHQuLi4oZ3JvdXAgPyB7IGdyb3VwOiBncm91cCB9IDoge30pLFxuXHRcdFx0fSkgYXMgUmF3UmVjb3JkPFQ+IHwgdW5kZWZpbmVkO1xuXG5cdFx0XHQvLyDjg63jgrDjgYzjgYLjgozjgbDjgZ3jgozjgpLov5TjgZfjgabntYLkuoZcblx0XHRcdGlmIChjdXJyZW50TG9nICE9IG51bGwpIHJldHVybiBjdXJyZW50TG9nO1xuXG5cdFx0XHRjb25zdCBjb2x1bW5zID0ge30gYXMgUmVjb3JkPHN0cmluZywgbnVtYmVyIHwgdW5rbm93bltdPjtcblx0XHRcdGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEpKSB7XG5cdFx0XHRcdGNvbnN0IG5hbWUgPSBrLnJlcGxhY2VBbGwoJy4nLCBDT0xVTU5fREVMSU1JVEVSKTtcblx0XHRcdFx0Y29sdW1uc1tDT0xVTU5fUFJFRklYICsgbmFtZV0gPSB2O1xuXHRcdFx0fVxuXG5cdFx0XHQvLyDmlrDopo/jg63jgrDmjL/lhaVcblx0XHRcdGxvZyA9IGF3YWl0IHJlcG9zaXRvcnkuaW5zZXJ0T25lKHtcblx0XHRcdFx0ZGF0ZTogZGF0ZSxcblx0XHRcdFx0Li4uKGdyb3VwID8geyBncm91cDogZ3JvdXAgfSA6IHt9KSxcblx0XHRcdFx0Li4uY29sdW1ucyxcblx0XHRcdH0pIGFzIFJhd1JlY29yZDxUPjtcblxuXHRcdFx0dGhpcy5sb2dnZXIuaW5mbyhgJHt0aGlzLm5hbWUgKyAoZ3JvdXAgPyBgOiR7Z3JvdXB9YCA6ICcnKX0oJHtzcGFufSk6IE5ldyBjb21taXQgY3JlYXRlZGApO1xuXG5cdFx0XHRyZXR1cm4gbG9nO1xuXHRcdH0gZmluYWxseSB7XG5cdFx0XHR1bmxvY2soKTtcblx0XHR9XG5cdH1cblxuXHRwcm90ZWN0ZWQgY29tbWl0KGRpZmY6IENvbW1pdDxUPiwgZ3JvdXA6IHN0cmluZyB8IG51bGwgPSBudWxsKTogdm9pZCB7XG5cdFx0Zm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGlmZikpIHtcblx0XHRcdGlmICh2ID09IG51bGwgfHwgdiA9PT0gMCB8fCAoQXJyYXkuaXNBcnJheSh2KSAmJiB2Lmxlbmd0aCA9PT0gMCkpIGRlbGV0ZSBkaWZmW2tdO1xuXHRcdH1cblx0XHR0aGlzLmJ1ZmZlci5wdXNoKHtcblx0XHRcdGRpZmYsIGdyb3VwLFxuXHRcdH0pO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBzYXZlKCk6IFByb21pc2U8dm9pZD4ge1xuXHRcdGlmICh0aGlzLmJ1ZmZlci5sZW5ndGggPT09IDApIHtcblx0XHRcdHRoaXMubG9nZ2VyLmluZm8oYCR7dGhpcy5uYW1lfTogV3JpdGUgc2tpcHBlZGApO1xuXHRcdFx0cmV0dXJuO1xuXHRcdH1cblxuXHRcdC8vIFRPRE86IOWJjeOBruaZgumWk+OBruODreOCsOOBjGJ1ZmZlcuOBq+OBguOBo+OBn+WgtOWQiOOBruODj+ODs+ODieODquODs+OCsFxuXHRcdC8vIOS+i+OBiOOBsOOAgXNhdmUg44GMMjDliIbjgZTjgajjgavooYzjgo/jgozjgovjgajjgZfjgabjgIHliY3lm57ooYzjgo/jgozjgZ/jga7jga8gMDE6NTAg44Gg44Gj44Gf44Go44GZ44KL44CCXG5cdFx0Ly8g5qyh44GrIHNhdmUg44GM6KGM44KP44KM44KL44Gu44GvIDAyOjEwIOOBqOOBhOOBhuOBk+OBqOOBq+OBquOCi+OBjOOAgeOCguOBlyAwMTo1NSDjgavmlrDopo/jg63jgrDjgYwgYnVmZmVyIOOBq+i/veWKoOOBleOCjOOBn+OBqOOBmeOCi+OBqOOAgVxuXHRcdC8vIOOBneOBruODreOCsOOBr+acrOadpeOBryAwMTowMH4g44Gu44Ot44Kw44Go44GX44GmRELjgavkv53lrZjjgZXjgozjgabmrLLjgZfjgYTjga7jgavjgIEwMjowMH4g44Gu44Ot44Kw5omx44GE44Gr44Gq44Gj44Gm44GX44G+44GG44CCXG5cdFx0Ly8g44GT44KM44KS5Zue6YG/44GZ44KL44Gf44KB44Gu5a6f6KOF44Gv6KSH6ZuR44Gr44Gq44KK44Gd44GG44Gq44Gf44KB44CB5LiA5pem5L+d55WZ44CCXG5cblx0XHRjb25zdCB1cGRhdGUgPSBhc3luYyAobG9nSG91cjogUmF3UmVjb3JkPFQ+LCBsb2dEYXk6IFJhd1JlY29yZDxUPik6IFByb21pc2U8dm9pZD4gPT4ge1xuXHRcdFx0Y29uc3QgZmluYWxEaWZmcyA9IHt9IGFzIFJlY29yZDxzdHJpbmcsIG51bWJlciB8IHN0cmluZ1tdPjtcblxuXHRcdFx0Zm9yIChjb25zdCBkaWZmIG9mIHRoaXMuYnVmZmVyLmZpbHRlcihxID0+IHEuZ3JvdXAgPT0gbnVsbCB8fCAocS5ncm91cCA9PT0gbG9nSG91ci5ncm91cCkpLm1hcChxID0+IHEuZGlmZikpIHtcblx0XHRcdFx0Zm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGlmZikpIHtcblx0XHRcdFx0XHRpZiAoZmluYWxEaWZmc1trXSA9PSBudWxsKSB7XG5cdFx0XHRcdFx0XHRmaW5hbERpZmZzW2tdID0gdjtcblx0XHRcdFx0XHR9IGVsc2Uge1xuXHRcdFx0XHRcdFx0aWYgKHR5cGVvZiBmaW5hbERpZmZzW2tdID09PSAnbnVtYmVyJykge1xuXHRcdFx0XHRcdFx0XHQoZmluYWxEaWZmc1trXSBhcyBudW1iZXIpICs9IHYgYXMgbnVtYmVyO1xuXHRcdFx0XHRcdFx0fSBlbHNlIHtcblx0XHRcdFx0XHRcdFx0KGZpbmFsRGlmZnNba10gYXMgc3RyaW5nW10pID0gKGZpbmFsRGlmZnNba10gYXMgc3RyaW5nW10pLmNvbmNhdCh2KTtcblx0XHRcdFx0XHRcdH1cblx0XHRcdFx0XHR9XG5cdFx0XHRcdH1cblx0XHRcdH1cblxuXHRcdFx0Y29uc3QgcXVlcnlGb3JIb3VyOiBSZWNvcmQ8a2V5b2YgUmF3UmVjb3JkPFQ+LCBudW1iZXIgfCAoKCkgPT4gc3RyaW5nKT4gPSB7fSBhcyBhbnk7XG5cdFx0XHRjb25zdCBxdWVyeUZvckRheTogUmVjb3JkPGtleW9mIFJhd1JlY29yZDxUPiwgbnVtYmVyIHwgKCgpID0+IHN0cmluZyk+ID0ge30gYXMgYW55O1xuXHRcdFx0Zm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZmluYWxEaWZmcykpIHtcblx0XHRcdFx0aWYgKHR5cGVvZiB2ID09PSAnbnVtYmVyJykge1xuXHRcdFx0XHRcdGNvbnN0IG5hbWUgPSBDT0xVTU5fUFJFRklYICsgay5yZXBsYWNlQWxsKCcuJywgQ09MVU1OX0RFTElNSVRFUikgYXMgc3RyaW5nICYga2V5b2YgQ29sdW1uczxUPjtcblx0XHRcdFx0XHRpZiAodiA+IDApIHF1ZXJ5Rm9ySG91cltuYW1lXSA9ICgpID0+IGBcIiR7bmFtZX1cIiArICR7dn1gO1xuXHRcdFx0XHRcdGlmICh2IDwgMCkgcXVlcnlGb3JIb3VyW25hbWVdID0gKCkgPT4gYFwiJHtuYW1lfVwiIC0gJHtNYXRoLmFicyh2KX1gO1xuXHRcdFx0XHRcdGlmICh2ID4gMCkgcXVlcnlGb3JEYXlbbmFtZV0gPSAoKSA9PiBgXCIke25hbWV9XCIgKyAke3Z9YDtcblx0XHRcdFx0XHRpZiAodiA8IDApIHF1ZXJ5Rm9yRGF5W25hbWVdID0gKCkgPT4gYFwiJHtuYW1lfVwiIC0gJHtNYXRoLmFicyh2KX1gO1xuXHRcdFx0XHR9IGVsc2UgaWYgKEFycmF5LmlzQXJyYXkodikgJiYgdi5sZW5ndGggPiAwKSB7IC8vIOODpuODi+ODvOOCr+OCpOODs+OCr+ODquODoeODs+ODiFxuXHRcdFx0XHRcdGNvbnN0IHRlbXBDb2x1bW5OYW1lID0gVU5JUVVFX1RFTVBfQ09MVU1OX1BSRUZJWCArIGsucmVwbGFjZUFsbCgnLicsIENPTFVNTl9ERUxJTUlURVIpIGFzIHN0cmluZyAmIGtleW9mIFRlbXBDb2x1bW5zRm9yVW5pcXVlPFQ+O1xuXHRcdFx0XHRcdC8vIFRPRE86IGl0ZW0g44KSU1FM44Ko44K544Kx44O844OXXG5cdFx0XHRcdFx0Y29uc3QgaXRlbXNGb3JIb3VyID0gdi5maWx0ZXIoaXRlbSA9PiAhKGxvZ0hvdXJbdGVtcENvbHVtbk5hbWVdIGFzIHVua25vd24gYXMgc3RyaW5nW10pLmluY2x1ZGVzKGl0ZW0pKS5tYXAoaXRlbSA9PiBgXCIke2l0ZW19XCJgKTtcblx0XHRcdFx0XHRjb25zdCBpdGVtc0ZvckRheSA9IHYuZmlsdGVyKGl0ZW0gPT4gIShsb2dEYXlbdGVtcENvbHVtbk5hbWVdIGFzIHVua25vd24gYXMgc3RyaW5nW10pLmluY2x1ZGVzKGl0ZW0pKS5tYXAoaXRlbSA9PiBgXCIke2l0ZW19XCJgKTtcblx0XHRcdFx0XHRpZiAoaXRlbXNGb3JIb3VyLmxlbmd0aCA+IDApIHF1ZXJ5Rm9ySG91clt0ZW1wQ29sdW1uTmFtZV0gPSAoKSA9PiBgYXJyYXlfY2F0KFwiJHt0ZW1wQ29sdW1uTmFtZX1cIiwgJ3ske2l0ZW1zRm9ySG91ci5qb2luKCcsJyl9fSc6OnZhcmNoYXJbXSlgO1xuXHRcdFx0XHRcdGlmIChpdGVtc0ZvckRheS5sZW5ndGggPiAwKSBxdWVyeUZvckRheVt0ZW1wQ29sdW1uTmFtZV0gPSAoKSA9PiBgYXJyYXlfY2F0KFwiJHt0ZW1wQ29sdW1uTmFtZX1cIiwgJ3ske2l0ZW1zRm9yRGF5LmpvaW4oJywnKX19Jzo6dmFyY2hhcltdKWA7XG5cdFx0XHRcdH1cblx0XHRcdH1cblxuXHRcdFx0Ly8gYmFrZSBjYXJkaW5hbGl0eVxuXHRcdFx0Zm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZmluYWxEaWZmcykpIHtcblx0XHRcdFx0aWYgKHRoaXMuc2NoZW1hW2tdLnVuaXF1ZUluY3JlbWVudCkge1xuXHRcdFx0XHRcdGNvbnN0IG5hbWUgPSBDT0xVTU5fUFJFRklYICsgay5yZXBsYWNlQWxsKCcuJywgQ09MVU1OX0RFTElNSVRFUikgYXMga2V5b2YgQ29sdW1uczxUPjtcblx0XHRcdFx0XHRjb25zdCB0ZW1wQ29sdW1uTmFtZSA9IFVOSVFVRV9URU1QX0NPTFVNTl9QUkVGSVggKyBrLnJlcGxhY2VBbGwoJy4nLCBDT0xVTU5fREVMSU1JVEVSKSBhcyBrZXlvZiBUZW1wQ29sdW1uc0ZvclVuaXF1ZTxUPjtcblx0XHRcdFx0XHRjb25zdCBjYXJkaW5hbGl0eU9mSG91ciA9IG5ldyBTZXQoWy4uLih2IGFzIHN0cmluZ1tdKSwgLi4uKGxvZ0hvdXJbdGVtcENvbHVtbk5hbWVdIGFzIHVua25vd24gYXMgc3RyaW5nW10pXSkuc2l6ZTtcblx0XHRcdFx0XHRjb25zdCBjYXJkaW5hbGl0eU9mRGF5ID0gbmV3IFNldChbLi4uKHYgYXMgc3RyaW5nW10pLCAuLi4obG9nRGF5W3RlbXBDb2x1bW5OYW1lXSBhcyB1bmtub3duIGFzIHN0cmluZ1tdKV0pLnNpemU7XG5cdFx0XHRcdFx0cXVlcnlGb3JIb3VyW25hbWVdID0gY2FyZGluYWxpdHlPZkhvdXI7XG5cdFx0XHRcdFx0cXVlcnlGb3JEYXlbbmFtZV0gPSBjYXJkaW5hbGl0eU9mRGF5O1xuXHRcdFx0XHR9XG5cdFx0XHR9XG5cblx0XHRcdC8vIGNvbXB1dGUgaW50ZXJzZWN0aW9uXG5cdFx0XHQvLyBUT0RPOiBpbnRlcnNlY3Rpb27jgavmjIflrprjgZXjgozjgZ/jgqvjg6njg6DjgYxpbnRlcnNlY3Rpb27jgaDjgaPjgZ/loLTlkIjjga7lr77lv5xcblx0XHRcdGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKHRoaXMuc2NoZW1hKSkge1xuXHRcdFx0XHRjb25zdCBpbnRlcnNlY3Rpb24gPSB2LmludGVyc2VjdGlvbjtcblx0XHRcdFx0aWYgKGludGVyc2VjdGlvbikge1xuXHRcdFx0XHRcdGNvbnN0IG5hbWUgPSBDT0xVTU5fUFJFRklYICsgay5yZXBsYWNlQWxsKCcuJywgQ09MVU1OX0RFTElNSVRFUikgYXMga2V5b2YgQ29sdW1uczxUPjtcblx0XHRcdFx0XHRjb25zdCBmaXJzdEtleSA9IGludGVyc2VjdGlvblswXTtcblx0XHRcdFx0XHRjb25zdCBmaXJzdFRlbXBDb2x1bW5OYW1lID0gVU5JUVVFX1RFTVBfQ09MVU1OX1BSRUZJWCArIGZpcnN0S2V5LnJlcGxhY2VBbGwoJy4nLCBDT0xVTU5fREVMSU1JVEVSKSBhcyBrZXlvZiBUZW1wQ29sdW1uc0ZvclVuaXF1ZTxUPjtcblx0XHRcdFx0XHRjb25zdCBmaXJzdFZhbHVlcyA9IGZpbmFsRGlmZnNbZmlyc3RLZXldIGFzIHN0cmluZ1tdIHwgdW5kZWZpbmVkO1xuXHRcdFx0XHRcdGNvbnN0IGN1cnJlbnRWYWx1ZXNGb3JIb3VyID0gbmV3IFNldChbLi4uKGZpcnN0VmFsdWVzID8/IFtdKSwgLi4uKGxvZ0hvdXJbZmlyc3RUZW1wQ29sdW1uTmFtZV0gYXMgdW5rbm93biBhcyBzdHJpbmdbXSldKTtcblx0XHRcdFx0XHRjb25zdCBjdXJyZW50VmFsdWVzRm9yRGF5ID0gbmV3IFNldChbLi4uKGZpcnN0VmFsdWVzID8/IFtdKSwgLi4uKGxvZ0RheVtmaXJzdFRlbXBDb2x1bW5OYW1lXSBhcyB1bmtub3duIGFzIHN0cmluZ1tdKV0pO1xuXHRcdFx0XHRcdGZvciAobGV0IGkgPSAxOyBpIDwgaW50ZXJzZWN0aW9uLmxlbmd0aDsgaSsrKSB7XG5cdFx0XHRcdFx0XHRjb25zdCB0YXJnZXRLZXkgPSBpbnRlcnNlY3Rpb25baV07XG5cdFx0XHRcdFx0XHRjb25zdCB0YXJnZXRUZW1wQ29sdW1uTmFtZSA9IFVOSVFVRV9URU1QX0NPTFVNTl9QUkVGSVggKyB0YXJnZXRLZXkucmVwbGFjZUFsbCgnLicsIENPTFVNTl9ERUxJTUlURVIpIGFzIGtleW9mIFRlbXBDb2x1bW5zRm9yVW5pcXVlPFQ+O1xuXHRcdFx0XHRcdFx0Y29uc3QgdGFyZ2V0VmFsdWVzID0gZmluYWxEaWZmc1t0YXJnZXRLZXldIGFzIHN0cmluZ1tdIHwgdW5kZWZpbmVkO1xuXHRcdFx0XHRcdFx0Y29uc3QgdGFyZ2V0VmFsdWVzRm9ySG91ciA9IG5ldyBTZXQoWy4uLih0YXJnZXRWYWx1ZXMgPz8gW10pLCAuLi4obG9nSG91clt0YXJnZXRUZW1wQ29sdW1uTmFtZV0gYXMgdW5rbm93biBhcyBzdHJpbmdbXSldKTtcblx0XHRcdFx0XHRcdGNvbnN0IHRhcmdldFZhbHVlc0ZvckRheSA9IG5ldyBTZXQoWy4uLih0YXJnZXRWYWx1ZXMgPz8gW10pLCAuLi4obG9nRGF5W3RhcmdldFRlbXBDb2x1bW5OYW1lXSBhcyB1bmtub3duIGFzIHN0cmluZ1tdKV0pO1xuXHRcdFx0XHRcdFx0Y3VycmVudFZhbHVlc0ZvckhvdXIuZm9yRWFjaCh2ID0+IHtcblx0XHRcdFx0XHRcdFx0aWYgKCF0YXJnZXRWYWx1ZXNGb3JIb3VyLmhhcyh2KSkgY3VycmVudFZhbHVlc0ZvckhvdXIuZGVsZXRlKHYpO1xuXHRcdFx0XHRcdFx0fSk7XG5cdFx0XHRcdFx0XHRjdXJyZW50VmFsdWVzRm9yRGF5LmZvckVhY2godiA9PiB7XG5cdFx0XHRcdFx0XHRcdGlmICghdGFyZ2V0VmFsdWVzRm9yRGF5Lmhhcyh2KSkgY3VycmVudFZhbHVlc0ZvckRheS5kZWxldGUodik7XG5cdFx0XHRcdFx0XHR9KTtcblx0XHRcdFx0XHR9XG5cdFx0XHRcdFx0cXVlcnlGb3JIb3VyW25hbWVdID0gY3VycmVudFZhbHVlc0ZvckhvdXIuc2l6ZTtcblx0XHRcdFx0XHRxdWVyeUZvckRheVtuYW1lXSA9IGN1cnJlbnRWYWx1ZXNGb3JEYXkuc2l6ZTtcblx0XHRcdFx0fVxuXHRcdFx0fVxuXG5cdFx0XHQvLyDjg63jgrDmm7TmlrBcblx0XHRcdGF3YWl0IFByb21pc2UuYWxsKFtcblx0XHRcdFx0dGhpcy5yZXBvc2l0b3J5Rm9ySG91ci5jcmVhdGVRdWVyeUJ1aWxkZXIoKVxuXHRcdFx0XHRcdC51cGRhdGUoKVxuXHRcdFx0XHRcdC5zZXQocXVlcnlGb3JIb3VyIGFzIGFueSlcblx0XHRcdFx0XHQud2hlcmUoJ2lkID0gOmlkJywgeyBpZDogbG9nSG91ci5pZCB9KVxuXHRcdFx0XHRcdC5leGVjdXRlKCksXG5cdFx0XHRcdHRoaXMucmVwb3NpdG9yeUZvckRheS5jcmVhdGVRdWVyeUJ1aWxkZXIoKVxuXHRcdFx0XHRcdC51cGRhdGUoKVxuXHRcdFx0XHRcdC5zZXQocXVlcnlGb3JEYXkgYXMgYW55KVxuXHRcdFx0XHRcdC53aGVyZSgnaWQgPSA6aWQnLCB7IGlkOiBsb2dEYXkuaWQgfSlcblx0XHRcdFx0XHQuZXhlY3V0ZSgpLFxuXHRcdFx0XSk7XG5cblx0XHRcdHRoaXMubG9nZ2VyLmluZm8oYCR7dGhpcy5uYW1lICsgKGxvZ0hvdXIuZ3JvdXAgPyBgOiR7bG9nSG91ci5ncm91cH1gIDogJycpfTogVXBkYXRlZGApO1xuXG5cdFx0XHQvLyBUT0RPOiDjgZPjga7kuIDpgKPjga7lh6bnkIbjgYzlp4vjgb7jgaPjgZ/lvozjgavmlrDjgZ/jgatidWZmZXLjgavlhaXjgaPjgZ/jgoLjga7jga/mtojjgZXjgarjgYTjgojjgYbjgavjgZnjgotcblx0XHRcdHRoaXMuYnVmZmVyID0gdGhpcy5idWZmZXIuZmlsdGVyKHEgPT4gcS5ncm91cCAhPSBudWxsICYmIChxLmdyb3VwICE9PSBsb2dIb3VyLmdyb3VwKSk7XG5cdFx0fTtcblxuXHRcdGNvbnN0IGdyb3VwcyA9IHJlbW92ZUR1cGxpY2F0ZXModGhpcy5idWZmZXIubWFwKGxvZyA9PiBsb2cuZ3JvdXApKTtcblxuXHRcdGF3YWl0IFByb21pc2UuYWxsKFxuXHRcdFx0Z3JvdXBzLm1hcChncm91cCA9PlxuXHRcdFx0XHRQcm9taXNlLmFsbChbXG5cdFx0XHRcdFx0dGhpcy5jbGFpbUN1cnJlbnRMb2coZ3JvdXAsICdob3VyJyksXG5cdFx0XHRcdFx0dGhpcy5jbGFpbUN1cnJlbnRMb2coZ3JvdXAsICdkYXknKSxcblx0XHRcdFx0XSkudGhlbigoW2xvZ0hvdXIsIGxvZ0RheV0pID0+XG5cdFx0XHRcdFx0dXBkYXRlKGxvZ0hvdXIsIGxvZ0RheSkpKSk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIHRpY2sobWFqb3I6IGJvb2xlYW4sIGdyb3VwOiBzdHJpbmcgfCBudWxsID0gbnVsbCk6IFByb21pc2U8dm9pZD4ge1xuXHRcdGNvbnN0IGRhdGEgPSBtYWpvciA/IGF3YWl0IHRoaXMudGlja01ham9yKGdyb3VwKSA6IGF3YWl0IHRoaXMudGlja01pbm9yKGdyb3VwKTtcblxuXHRcdGNvbnN0IGNvbHVtbnMgPSB7fSBhcyBSZWNvcmQ8a2V5b2YgQ29sdW1uczxUPiwgbnVtYmVyPjtcblx0XHRmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhKSBhcyAoW2tleW9mIHR5cGVvZiBkYXRhLCBudW1iZXJdKVtdKSB7XG5cdFx0XHRjb25zdCBuYW1lID0gQ09MVU1OX1BSRUZJWCArIChrIGFzIHN0cmluZykucmVwbGFjZUFsbCgnLicsIENPTFVNTl9ERUxJTUlURVIpIGFzIGtleW9mIENvbHVtbnM8VD47XG5cdFx0XHRjb2x1bW5zW25hbWVdID0gdjtcblx0XHR9XG5cblx0XHRpZiAoT2JqZWN0LmtleXMoY29sdW1ucykubGVuZ3RoID09PSAwKSB7XG5cdFx0XHRyZXR1cm47XG5cdFx0fVxuXG5cdFx0Y29uc3QgdXBkYXRlID0gYXN5bmMgKGxvZ0hvdXI6IFJhd1JlY29yZDxUPiwgbG9nRGF5OiBSYXdSZWNvcmQ8VD4pOiBQcm9taXNlPHZvaWQ+ID0+IHtcblx0XHRcdGF3YWl0IFByb21pc2UuYWxsKFtcblx0XHRcdFx0dGhpcy5yZXBvc2l0b3J5Rm9ySG91ci5jcmVhdGVRdWVyeUJ1aWxkZXIoKVxuXHRcdFx0XHRcdC51cGRhdGUoKVxuXHRcdFx0XHRcdC5zZXQoY29sdW1ucylcblx0XHRcdFx0XHQud2hlcmUoJ2lkID0gOmlkJywgeyBpZDogbG9nSG91ci5pZCB9KVxuXHRcdFx0XHRcdC5leGVjdXRlKCksXG5cdFx0XHRcdHRoaXMucmVwb3NpdG9yeUZvckRheS5jcmVhdGVRdWVyeUJ1aWxkZXIoKVxuXHRcdFx0XHRcdC51cGRhdGUoKVxuXHRcdFx0XHRcdC5zZXQoY29sdW1ucylcblx0XHRcdFx0XHQud2hlcmUoJ2lkID0gOmlkJywgeyBpZDogbG9nRGF5LmlkIH0pXG5cdFx0XHRcdFx0LmV4ZWN1dGUoKSxcblx0XHRcdF0pO1xuXHRcdH07XG5cblx0XHRyZXR1cm4gUHJvbWlzZS5hbGwoW1xuXHRcdFx0dGhpcy5jbGFpbUN1cnJlbnRMb2coZ3JvdXAsICdob3VyJyksXG5cdFx0XHR0aGlzLmNsYWltQ3VycmVudExvZyhncm91cCwgJ2RheScpLFxuXHRcdF0pLnRoZW4oKFtsb2dIb3VyLCBsb2dEYXldKSA9PlxuXHRcdFx0dXBkYXRlKGxvZ0hvdXIsIGxvZ0RheSkpO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyByZXN5bmMoZ3JvdXA6IHN0cmluZyB8IG51bGwgPSBudWxsKTogUHJvbWlzZTx2b2lkPiB7XG5cdFx0cmV0dXJuIHRoaXMudGljayh0cnVlLCBncm91cCk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIGNsZWFuKCk6IFByb21pc2U8dm9pZD4ge1xuXHRcdGNvbnN0IGN1cnJlbnQgPSBkYXRlVVRDKENoYXJ0LmdldEN1cnJlbnREYXRlKCkpO1xuXG5cdFx0Ly8g5LiA5pel5Lul5LiK5YmN44GL44Gk5LiJ5pel5Lul5YaFXG5cdFx0Y29uc3QgZ3QgPSBDaGFydC5kYXRlVG9UaW1lc3RhbXAoY3VycmVudCkgLSAoNjAgKiA2MCAqIDI0ICogMyk7XG5cdFx0Y29uc3QgbHQgPSBDaGFydC5kYXRlVG9UaW1lc3RhbXAoY3VycmVudCkgLSAoNjAgKiA2MCAqIDI0KTtcblxuXHRcdGNvbnN0IGNvbHVtbnMgPSB7fSBhcyBSZWNvcmQ8a2V5b2YgVGVtcENvbHVtbnNGb3JVbmlxdWU8VD4sIFtdPjtcblx0XHRmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyh0aGlzLnNjaGVtYSkpIHtcblx0XHRcdGlmICh2LnVuaXF1ZUluY3JlbWVudCkge1xuXHRcdFx0XHRjb25zdCBuYW1lID0gVU5JUVVFX1RFTVBfQ09MVU1OX1BSRUZJWCArIGsucmVwbGFjZUFsbCgnLicsIENPTFVNTl9ERUxJTUlURVIpIGFzIGtleW9mIFRlbXBDb2x1bW5zRm9yVW5pcXVlPFQ+O1xuXHRcdFx0XHRjb2x1bW5zW25hbWVdID0gW107XG5cdFx0XHR9XG5cdFx0fVxuXG5cdFx0aWYgKE9iamVjdC5rZXlzKGNvbHVtbnMpLmxlbmd0aCA9PT0gMCkge1xuXHRcdFx0cmV0dXJuO1xuXHRcdH1cblxuXHRcdGF3YWl0IFByb21pc2UuYWxsKFtcblx0XHRcdHRoaXMucmVwb3NpdG9yeUZvckhvdXIuY3JlYXRlUXVlcnlCdWlsZGVyKClcblx0XHRcdFx0LnVwZGF0ZSgpXG5cdFx0XHRcdC5zZXQoY29sdW1ucylcblx0XHRcdFx0LndoZXJlKCdkYXRlID4gOmd0JywgeyBndCB9KVxuXHRcdFx0XHQuYW5kV2hlcmUoJ2RhdGUgPCA6bHQnLCB7IGx0IH0pXG5cdFx0XHRcdC5leGVjdXRlKCksXG5cdFx0XHR0aGlzLnJlcG9zaXRvcnlGb3JEYXkuY3JlYXRlUXVlcnlCdWlsZGVyKClcblx0XHRcdFx0LnVwZGF0ZSgpXG5cdFx0XHRcdC5zZXQoY29sdW1ucylcblx0XHRcdFx0LndoZXJlKCdkYXRlID4gOmd0JywgeyBndCB9KVxuXHRcdFx0XHQuYW5kV2hlcmUoJ2RhdGUgPCA6bHQnLCB7IGx0IH0pXG5cdFx0XHRcdC5leGVjdXRlKCksXG5cdFx0XSk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIGdldENoYXJ0UmF3KHNwYW46ICdob3VyJyB8ICdkYXknLCBhbW91bnQ6IG51bWJlciwgY3Vyc29yOiBEYXRlIHwgbnVsbCwgZ3JvdXA6IHN0cmluZyB8IG51bGwgPSBudWxsKTogUHJvbWlzZTxDaGFydFJlc3VsdDxUPj4ge1xuXHRcdGNvbnN0IFt5LCBtLCBkLCBoLCBfbSwgX3MsIF9tc10gPSBjdXJzb3IgPyBDaGFydC5wYXJzZURhdGUoc3VidHJhY3RUaW1lKGFkZFRpbWUoY3Vyc29yLCAxLCBzcGFuKSwgMSkpIDogQ2hhcnQuZ2V0Q3VycmVudERhdGUoKTtcblx0XHRjb25zdCBbeTIsIG0yLCBkMiwgaDJdID0gY3Vyc29yID8gQ2hhcnQucGFyc2VEYXRlKGFkZFRpbWUoY3Vyc29yLCAxLCBzcGFuKSkgOiBbXSBhcyBuZXZlcjtcblxuXHRcdGNvbnN0IGx0ID0gZGF0ZVVUQyhbeSwgbSwgZCwgaCwgX20sIF9zLCBfbXNdKTtcblxuXHRcdGNvbnN0IGd0ID1cblx0XHRcdHNwYW4gPT09ICdkYXknID8gc3VidHJhY3RUaW1lKGN1cnNvciA/IGRhdGVVVEMoW3kyLCBtMiwgZDIsIDBdKSA6IGRhdGVVVEMoW3ksIG0sIGQsIDBdKSwgYW1vdW50IC0gMSwgJ2RheScpIDpcblx0XHRcdHNwYW4gPT09ICdob3VyJyA/IHN1YnRyYWN0VGltZShjdXJzb3IgPyBkYXRlVVRDKFt5MiwgbTIsIGQyLCBoMl0pIDogZGF0ZVVUQyhbeSwgbSwgZCwgaF0pLCBhbW91bnQgLSAxLCAnaG91cicpIDpcblx0XHRcdG5ldyBFcnJvcignbm90IGhhcHBlbicpIGFzIG5ldmVyO1xuXG5cdFx0Y29uc3QgcmVwb3NpdG9yeSA9XG5cdFx0XHRzcGFuID09PSAnaG91cicgPyB0aGlzLnJlcG9zaXRvcnlGb3JIb3VyIDpcblx0XHRcdHNwYW4gPT09ICdkYXknID8gdGhpcy5yZXBvc2l0b3J5Rm9yRGF5IDpcblx0XHRcdG5ldyBFcnJvcignbm90IGhhcHBlbicpIGFzIG5ldmVyO1xuXG5cdFx0Ly8g44Ot44Kw5Y+W5b6XXG5cdFx0bGV0IGxvZ3MgPSBhd2FpdCByZXBvc2l0b3J5LmZpbmQoe1xuXHRcdFx0d2hlcmU6IHtcblx0XHRcdFx0ZGF0ZTogQmV0d2VlbihDaGFydC5kYXRlVG9UaW1lc3RhbXAoZ3QpLCBDaGFydC5kYXRlVG9UaW1lc3RhbXAobHQpKSxcblx0XHRcdFx0Li4uKGdyb3VwID8geyBncm91cDogZ3JvdXAgfSA6IHt9KSxcblx0XHRcdH0sXG5cdFx0XHRvcmRlcjoge1xuXHRcdFx0XHRkYXRlOiAtMSxcblx0XHRcdH0sXG5cdFx0fSkgYXMgUmF3UmVjb3JkPFQ+W107XG5cblx0XHQvLyDopoHmsYLjgZXjgozjgZ/nr4Tlm7Ljgavjg63jgrDjgYzjgbLjgajjgaTjgoLjgarjgYvjgaPjgZ/jgolcblx0XHRpZiAobG9ncy5sZW5ndGggPT09IDApIHtcblx0XHRcdC8vIOOCguOBo+OBqOOCguaWsOOBl+OBhOODreOCsOOCkuaMgeOBo+OBpuOBj+OCi1xuXHRcdFx0Ly8gKOOBmeOBj+OBquOBj+OBqOOCguOBsuOBqOOBpOODreOCsOOBjOeEoeOBhOOBqOijnOmWk+OBp+OBjeOBquOBhOOBn+OCgSlcblx0XHRcdGNvbnN0IHJlY2VudExvZyA9IGF3YWl0IHJlcG9zaXRvcnkuZmluZE9uZSh7XG5cdFx0XHRcdHdoZXJlOiBncm91cCA/IHtcblx0XHRcdFx0XHRncm91cDogZ3JvdXAsXG5cdFx0XHRcdH0gOiB7fSxcblx0XHRcdFx0b3JkZXI6IHtcblx0XHRcdFx0XHRkYXRlOiAtMSxcblx0XHRcdFx0fSxcblx0XHRcdH0pIGFzIFJhd1JlY29yZDxUPiB8IHVuZGVmaW5lZDtcblxuXHRcdFx0aWYgKHJlY2VudExvZykge1xuXHRcdFx0XHRsb2dzID0gW3JlY2VudExvZ107XG5cdFx0XHR9XG5cblx0XHQvLyDopoHmsYLjgZXjgozjgZ/nr4Tlm7Ljga7mnIDjgoLlj6TjgYTnrofmiYDjgavkvY3nva7jgZnjgovjg63jgrDjgYzlrZjlnKjjgZfjgarjgYvjgaPjgZ/jgolcblx0XHR9IGVsc2UgaWYgKCFpc1RpbWVTYW1lKG5ldyBEYXRlKGxvZ3MuYXQoLTEpIS5kYXRlICogMTAwMCksIGd0KSkge1xuXHRcdFx0Ly8g6KaB5rGC44GV44KM44Gf56+E5Zuy44Gu5pyA44KC5Y+k44GE566H5omA5pmC54K544Gn44Gu5pyA44KC5paw44GX44GE44Ot44Kw44KS5oyB44Gj44Gm44GN44Gm5pyr5bC+44Gr6L+95Yqg44GZ44KLXG5cdFx0XHQvLyAo6KOc6ZaT44Gn44GN44Gq44GE44Gf44KBKVxuXHRcdFx0Y29uc3Qgb3V0ZGF0ZWRMb2cgPSBhd2FpdCByZXBvc2l0b3J5LmZpbmRPbmUoe1xuXHRcdFx0XHR3aGVyZToge1xuXHRcdFx0XHRcdGRhdGU6IExlc3NUaGFuKENoYXJ0LmRhdGVUb1RpbWVzdGFtcChndCkpLFxuXHRcdFx0XHRcdC4uLihncm91cCA/IHsgZ3JvdXA6IGdyb3VwIH0gOiB7fSksXG5cdFx0XHRcdH0sXG5cdFx0XHRcdG9yZGVyOiB7XG5cdFx0XHRcdFx0ZGF0ZTogLTEsXG5cdFx0XHRcdH0sXG5cdFx0XHR9KSBhcyBSYXdSZWNvcmQ8VD4gfCB1bmRlZmluZWQ7XG5cblx0XHRcdGlmIChvdXRkYXRlZExvZykge1xuXHRcdFx0XHRsb2dzLnB1c2gob3V0ZGF0ZWRMb2cpO1xuXHRcdFx0fVxuXHRcdH1cblxuXHRcdGNvbnN0IGNoYXJ0OiBLVnM8VD5bXSA9IFtdO1xuXG5cdFx0Zm9yIChsZXQgaSA9IChhbW91bnQgLSAxKTsgaSA+PSAwOyBpLS0pIHtcblx0XHRcdGNvbnN0IGN1cnJlbnQgPVxuXHRcdFx0XHRzcGFuID09PSAnaG91cicgPyBzdWJ0cmFjdFRpbWUoZGF0ZVVUQyhbeSwgbSwgZCwgaF0pLCBpLCAnaG91cicpIDpcblx0XHRcdFx0c3BhbiA9PT0gJ2RheScgPyBzdWJ0cmFjdFRpbWUoZGF0ZVVUQyhbeSwgbSwgZF0pLCBpLCAnZGF5JykgOlxuXHRcdFx0XHRuZXcgRXJyb3IoJ25vdCBoYXBwZW4nKSBhcyBuZXZlcjtcblxuXHRcdFx0Y29uc3QgbG9nID0gbG9ncy5maW5kKGwgPT4gaXNUaW1lU2FtZShuZXcgRGF0ZShsLmRhdGUgKiAxMDAwKSwgY3VycmVudCkpO1xuXG5cdFx0XHRpZiAobG9nKSB7XG5cdFx0XHRcdGNoYXJ0LnVuc2hpZnQodGhpcy5jb252ZXJ0UmF3UmVjb3JkKGxvZykpO1xuXHRcdFx0fSBlbHNlIHtcblx0XHRcdFx0Ly8g6KOc6ZaTXG5cdFx0XHRcdGNvbnN0IGxhdGVzdCA9IGxvZ3MuZmluZChsID0+IGlzVGltZUJlZm9yZShuZXcgRGF0ZShsLmRhdGUgKiAxMDAwKSwgY3VycmVudCkpO1xuXHRcdFx0XHRjb25zdCBkYXRhID0gbGF0ZXN0ID8gdGhpcy5jb252ZXJ0UmF3UmVjb3JkKGxhdGVzdCkgOiBudWxsO1xuXHRcdFx0XHRjaGFydC51bnNoaWZ0KHRoaXMuZ2V0TmV3TG9nKGRhdGEpKTtcblx0XHRcdH1cblx0XHR9XG5cblx0XHRjb25zdCByZXMgPSB7fSBhcyBDaGFydFJlc3VsdDxUPjtcblxuXHRcdC8qKlxuXHRcdCAqIFt7IGZvbzogMSwgYmFyOiA1IH0sIHsgZm9vOiAyLCBiYXI6IDYgfSwgeyBmb286IDMsIGJhcjogNyB9XVxuXHRcdCAqIOOCklxuXHRcdCAqIHsgZm9vOiBbMSwgMiwgM10sIGJhcjogWzUsIDYsIDddIH1cblx0XHQgKiDjgavjgZnjgotcblx0XHQgKi9cblx0XHRmb3IgKGNvbnN0IHJlY29yZCBvZiBjaGFydCkge1xuXHRcdFx0Zm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMocmVjb3JkKSBhcyAoW2tleW9mIHR5cGVvZiByZWNvcmQsIG51bWJlcl0pW10pIHtcblx0XHRcdFx0aWYgKHJlc1trXSkge1xuXHRcdFx0XHRcdHJlc1trXS5wdXNoKHYpO1xuXHRcdFx0XHR9IGVsc2Uge1xuXHRcdFx0XHRcdHJlc1trXSA9IFt2XTtcblx0XHRcdFx0fVxuXHRcdFx0fVxuXHRcdH1cblxuXHRcdHJldHVybiByZXM7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIGdldENoYXJ0KHNwYW46ICdob3VyJyB8ICdkYXknLCBhbW91bnQ6IG51bWJlciwgY3Vyc29yOiBEYXRlIHwgbnVsbCwgZ3JvdXA6IHN0cmluZyB8IG51bGwgPSBudWxsKTogUHJvbWlzZTxVbmZsYXR0ZW48Q2hhcnRSZXN1bHQ8VD4+PiB7XG5cdFx0Y29uc3QgcmVzdWx0ID0gYXdhaXQgdGhpcy5nZXRDaGFydFJhdyhzcGFuLCBhbW91bnQsIGN1cnNvciwgZ3JvdXApO1xuXHRcdGNvbnN0IG9iamVjdCA9IHt9O1xuXHRcdGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKHJlc3VsdCkpIHtcblx0XHRcdG5lc3RlZFByb3BlcnR5LnNldChvYmplY3QsIGssIHYpO1xuXHRcdH1cblx0XHRyZXR1cm4gb2JqZWN0IGFzIFVuZmxhdHRlbjxDaGFydFJlc3VsdDxUPj47XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJuZXN0ZWRQcm9wZXJ0eSIsIkVudGl0eVNjaGVtYSIsIkxlc3NUaGFuIiwiQmV0d2VlbiIsImRhdGVVVEMiLCJpc1RpbWVTYW1lIiwiaXNUaW1lQmVmb3JlIiwic3VidHJhY3RUaW1lIiwiYWRkVGltZSIsImJpbmRUaGlzIiwibWlSZXBvc2l0b3J5IiwiQ09MVU1OX1BSRUZJWCIsIlVOSVFVRV9URU1QX0NPTFVNTl9QUkVGSVgiLCJDT0xVTU5fREVMSU1JVEVSIiwiY2FtZWxUb1NuYWtlIiwic3RyIiwicmVwbGFjZSIsInMiLCJjaGFyQXQiLCJ0b0xvd2VyQ2FzZSIsInJlbW92ZUR1cGxpY2F0ZXMiLCJhcnJheSIsIkFycmF5IiwiZnJvbSIsIlNldCIsImdldEpzb25TY2hlbWEiLCJzY2hlbWEiLCJ1bmZsYXR0ZW4iLCJwYXJlbnQiLCJrZXlzIiwic3BsaXQiLCJrZXkiLCJzaGlmdCIsIm5leHRLZXkiLCJwcm9wZXJ0aWVzIiwidHlwZSIsInJlcXVpcmVkIiwiaXRlbXMiLCJqb2luIiwianNvblNjaGVtYSIsImsiLCJDaGFydCIsImxvZ2dlciIsIm5hbWUiLCJidWZmZXIiLCJyZXBvc2l0b3J5Rm9ySG91ciIsInJlcG9zaXRvcnlGb3JEYXkiLCJjb252ZXJ0U2NoZW1hVG9Db2x1bW5EZWZpbml0aW9ucyIsImNvbHVtbnMiLCJ2IiwiT2JqZWN0IiwiZW50cmllcyIsInJlcGxhY2VBbGwiLCJyYW5nZSIsInVuaXF1ZUluY3JlbWVudCIsImRlZmF1bHQiLCJkYXRlVG9UaW1lc3RhbXAiLCJ4IiwiTWF0aCIsImZsb29yIiwiZ2V0VGltZSIsInBhcnNlRGF0ZSIsImRhdGUiLCJ5IiwiZ2V0VVRDRnVsbFllYXIiLCJtIiwiZ2V0VVRDTW9udGgiLCJkIiwiZ2V0VVRDRGF0ZSIsImgiLCJnZXRVVENIb3VycyIsIl9tIiwiZ2V0VVRDTWludXRlcyIsIl9zIiwiZ2V0VVRDU2Vjb25kcyIsIl9tcyIsImdldFVUQ01pbGxpc2Vjb25kcyIsImdldEN1cnJlbnREYXRlIiwiRGF0ZSIsInNjaGVtYVRvRW50aXR5IiwiZ3JvdXBlZCIsImNyZWF0ZUVudGl0eSIsInNwYW4iLCJFcnJvciIsInRhYmxlTmFtZSIsImlkIiwicHJpbWFyeSIsImdlbmVyYXRlZCIsImdyb3VwIiwibGVuZ3RoIiwiaW5kaWNlcyIsInVuaXF1ZSIsInVuaXF1ZXMiLCJyZWxhdGlvbnMiLCJob3VyIiwiZGF5IiwibG9jayIsImRiIiwiZ2V0UmVwb3NpdG9yeSIsImV4dGVuZCIsImNvbnZlcnRSYXdSZWNvcmQiLCJrdnMiLCJmaWx0ZXIiLCJzdGFydHNXaXRoIiwic3Vic3RyaW5nIiwiZ2V0TmV3TG9nIiwibGF0ZXN0IiwibG9nIiwiYWNjdW11bGF0ZSIsImdldExhdGVzdExvZyIsInJlcG9zaXRvcnkiLCJmaW5kT25lIiwid2hlcmUiLCJvcmRlciIsInRoZW4iLCJjbGFpbUN1cnJlbnRMb2ciLCJjdXJyZW50IiwiY3VycmVudExvZyIsImZpbmRPbmVCeSIsImRhdGEiLCJpbmZvIiwibG9ja0tleSIsInVubG9jayIsImluc2VydE9uZSIsImNvbW1pdCIsImRpZmYiLCJpc0FycmF5IiwicHVzaCIsInNhdmUiLCJ1cGRhdGUiLCJsb2dIb3VyIiwibG9nRGF5IiwiZmluYWxEaWZmcyIsInEiLCJtYXAiLCJjb25jYXQiLCJxdWVyeUZvckhvdXIiLCJxdWVyeUZvckRheSIsImFicyIsInRlbXBDb2x1bW5OYW1lIiwiaXRlbXNGb3JIb3VyIiwiaXRlbSIsImluY2x1ZGVzIiwiaXRlbXNGb3JEYXkiLCJjYXJkaW5hbGl0eU9mSG91ciIsInNpemUiLCJjYXJkaW5hbGl0eU9mRGF5IiwiaW50ZXJzZWN0aW9uIiwiZmlyc3RLZXkiLCJmaXJzdFRlbXBDb2x1bW5OYW1lIiwiZmlyc3RWYWx1ZXMiLCJjdXJyZW50VmFsdWVzRm9ySG91ciIsImN1cnJlbnRWYWx1ZXNGb3JEYXkiLCJpIiwidGFyZ2V0S2V5IiwidGFyZ2V0VGVtcENvbHVtbk5hbWUiLCJ0YXJnZXRWYWx1ZXMiLCJ0YXJnZXRWYWx1ZXNGb3JIb3VyIiwidGFyZ2V0VmFsdWVzRm9yRGF5IiwiZm9yRWFjaCIsImhhcyIsImRlbGV0ZSIsIlByb21pc2UiLCJhbGwiLCJjcmVhdGVRdWVyeUJ1aWxkZXIiLCJzZXQiLCJleGVjdXRlIiwiZ3JvdXBzIiwidGljayIsIm1ham9yIiwidGlja01ham9yIiwidGlja01pbm9yIiwicmVzeW5jIiwiY2xlYW4iLCJndCIsImx0IiwiYW5kV2hlcmUiLCJnZXRDaGFydFJhdyIsImFtb3VudCIsImN1cnNvciIsInkyIiwibTIiLCJkMiIsImgyIiwibG9ncyIsImZpbmQiLCJyZWNlbnRMb2ciLCJhdCIsIm91dGRhdGVkTG9nIiwiY2hhcnQiLCJsIiwidW5zaGlmdCIsInJlcyIsInJlY29yZCIsImdldENoYXJ0IiwicmVzdWx0Iiwib2JqZWN0Il0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRDs7OztDQUlDLEdBRUQsWUFBWUEsb0JBQW9CLGtCQUFrQjtBQUNsRCxTQUFTQyxZQUFZLEVBQUVDLFFBQVEsRUFBRUMsT0FBTyxRQUFRLFVBQVU7QUFDMUQsU0FBU0MsT0FBTyxFQUFFQyxVQUFVLEVBQUVDLFlBQVksRUFBRUMsWUFBWSxFQUFFQyxPQUFPLFFBQVEsNkJBQXlCO0FBRWxHLFNBQVNDLFFBQVEsUUFBUSxzQkFBa0I7QUFDM0MsU0FBdUJDLFlBQVksUUFBUSxvQkFBZ0I7QUFHM0QsTUFBTUMsZ0JBQWdCO0FBQ3RCLE1BQU1DLDRCQUE0QjtBQUNsQyxNQUFNQyxtQkFBbUI7QUFxQ3pCLE1BQU1DLGVBQWUsQ0FBQ0M7SUFDckIsT0FBT0EsSUFBSUMsT0FBTyxDQUFDLFlBQVlDLENBQUFBLElBQUssTUFBTUEsRUFBRUMsTUFBTSxDQUFDLEdBQUdDLFdBQVc7QUFDbEU7QUFFQSxNQUFNQyxtQkFBbUIsQ0FBQ0MsUUFBaUJDLE1BQU1DLElBQUksQ0FBQyxJQUFJQyxJQUFJSDtBQWtDOUQsT0FBTyxTQUFTSSxjQUFnQ0MsTUFBUztJQUN4RCxNQUFNQyxZQUFZLENBQUNaLEtBQWFhO1FBQy9CLE1BQU1DLE9BQU9kLElBQUllLEtBQUssQ0FBQztRQUN2QixNQUFNQyxNQUFNRixLQUFLRyxLQUFLO1FBQ3RCLE1BQU1DLFVBQVVKLElBQUksQ0FBQyxFQUFFO1FBRXZCLElBQUlFLE9BQU8sTUFBTTtRQUVqQixJQUFJSCxPQUFPTSxVQUFVLENBQUNILElBQUksSUFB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