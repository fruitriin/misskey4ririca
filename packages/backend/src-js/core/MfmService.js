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
 */ import { URL } from "node:url";
import { Inject, Injectable } from "@nestjs/common";
import * as htmlParser from "node-html-parser";
import { DI } from "../di-symbols.js";
import { intersperse } from "../misc/prelude/array.js";
import { normalizeForSearch } from "../misc/normalize-for-search.js";
import { bindThis } from "../decorators.js";
import { escapeHtml } from "../misc/escape-html.js";
const urlRegex = /^https?:\/\/[\w\/:%#@$&?!()\[\]~.,=+\-]+/;
const urlRegexFull = /^https?:\/\/[\w\/:%#@$&?!()\[\]~.,=+\-]+$/;
export class MfmService {
    config;
    constructor(config){
        this.config = config;
    }
    fromHtml(html, hashtagNames) {
        // some AP servers like Pixelfed use br tags as well as newlines
        html = html.replace(/<br\s?\/?>\r?\n/gi, '\n');
        const normalizedHashtagNames = hashtagNames == null ? undefined : new Set(hashtagNames.map((x)=>normalizeForSearch(x)));
        const doc = htmlParser.parse(`<div>${html}</div>`);
        let text = '';
        for (const n of doc.childNodes){
            analyze(n);
        }
        return text.trim();
        function getText(node) {
            if (node instanceof htmlParser.TextNode) return node.textContent;
            if (!(node instanceof htmlParser.HTMLElement)) return '';
            if (node.tagName === 'BR') return '\n';
            if (node.childNodes != null) {
                return node.childNodes.map((n)=>getText(n)).join('');
            }
            return '';
        }
        function analyzeChildren(childNodes) {
            if (childNodes != null) {
                for (const n of childNodes){
                    analyze(n);
                }
            }
        }
        function analyze(node) {
            if (node instanceof htmlParser.TextNode) {
                text += node.textContent;
                return;
            }
            // Skip comment or document type node
            if (!(node instanceof htmlParser.HTMLElement)) {
                return;
            }
            switch(node.tagName){
                case 'BR':
                    {
                        text += '\n';
                        break;
                    }
                case 'A':
                    {
                        const txt = getText(node);
                        const rel = node.attributes.rel;
                        const href = node.attributes.href;
                        // ハッシュタグ
                        if (normalizedHashtagNames && href != null && normalizedHashtagNames.has(normalizeForSearch(txt))) {
                            text += txt;
                        // メンション
                        } else if (txt.startsWith('@') && !(rel != null && rel.startsWith('me '))) {
                            const part = txt.split('@');
                            if (part.length === 2 && href) {
                                //#region ホスト名部分が省略されているので復元する
                                const acct = `${txt}@${new URL(href).hostname}`;
                                text += acct;
                            //#endregion
                            } else if (part.length === 3) {
                                text += txt;
                            }
                        // その他
                        } else {
                            const generateLink = ()=>{
                                if (!href && !txt) {
                                    return '';
                                }
                                if (!href) {
                                    return txt;
                                }
                                if (!txt || txt === href) {
                                    if (href.match(urlRegexFull)) {
                                        return href;
                                    } else {
                                        return `<${href}>`;
                                    }
                                }
                                if (href.match(urlRegex) && !href.match(urlRegexFull)) {
                                    return `[${txt}](<${href}>)`; // #6846
                                } else {
                                    return `[${txt}](${href})`;
                                }
                            };
                            text += generateLink();
                        }
                        break;
                    }
                case 'H1':
                    {
                        text += '【';
                        analyzeChildren(node.childNodes);
                        text += '】\n';
                        break;
                    }
                case 'B':
                case 'STRONG':
                    {
                        text += '**';
                        analyzeChildren(node.childNodes);
                        text += '**';
                        break;
                    }
                case 'SMALL':
                    {
                        text += '<small>';
                        analyzeChildren(node.childNodes);
                        text += '</small>';
                        break;
                    }
                case 'S':
                case 'DEL':
                    {
                        text += '~~';
                        analyzeChildren(node.childNodes);
                        text += '~~';
                        break;
                    }
                case 'I':
                case 'EM':
                    {
                        text += '<i>';
                        analyzeChildren(node.childNodes);
                        text += '</i>';
                        break;
                    }
                case 'RUBY':
                    {
                        let ruby = [];
                        for (const child of node.childNodes){
                            if (child instanceof htmlParser.TextNode && !/\s|\[|\]/.test(child.textContent)) {
                                ruby.push([
                                    child.textContent,
                                    ''
                                ]);
                                continue;
                            }
                            if (!(child instanceof htmlParser.HTMLElement)) continue;
                            if (child.tagName === 'RP') {
                                continue;
                            }
                            if (child.tagName === 'RT' && ruby.length > 0) {
                                const rt = getText(child);
                                if (/\s|\[|\]/.test(rt)) {
                                    // If any space is included in rt, it is treated as a normal text
                                    ruby = [];
                                    analyzeChildren(node.childNodes);
                                    break;
                                } else {
                                    ruby.at(-1)[1] = rt;
                                    continue;
                                }
                            }
                            // If any other element is included in ruby, it is treated as a normal text
                            ruby = [];
                            analyzeChildren(node.childNodes);
                            break;
                        }
                        for (const [base, rt] of ruby){
                            text += `$[ruby ${base} ${rt}]`;
                        }
                        break;
                    }
                // block code (<pre><code>)
                case 'PRE':
                    {
                        if (node.childNodes.length === 1 && node.childNodes[0] instanceof htmlParser.HTMLElement && node.childNodes[0].tagName === 'CODE') {
                            text += '\n```\n';
                            text += getText(node.childNodes[0]);
                            text += '\n```\n';
                        } else if (node.childNodes.length === 1 && node.childNodes[0] instanceof htmlParser.TextNode && node.childNodes[0].textContent.startsWith('<code>') && node.childNodes[0].textContent.endsWith('</code>')) {
                            text += '\n```\n';
                            text += node.childNodes[0].textContent.slice(6, -7);
                            text += '\n```\n';
                        } else {
                            analyzeChildren(node.childNodes);
                        }
                        break;
                    }
                // inline code (<code>)
                case 'CODE':
                    {
                        text += '`';
                        analyzeChildren(node.childNodes);
                        text += '`';
                        break;
                    }
                case 'BLOCKQUOTE':
                    {
                        const t = getText(node);
                        if (t) {
                            text += '\n> ';
                            text += t.split('\n').join('\n> ');
                        }
                        break;
                    }
                case 'P':
                case 'H2':
                case 'H3':
                case 'H4':
                case 'H5':
                case 'H6':
                    {
                        text += '\n\n';
                        analyzeChildren(node.childNodes);
                        break;
                    }
                // other block elements
                case 'DIV':
                case 'HEADER':
                case 'FOOTER':
                case 'ARTICLE':
                case 'LI':
                case 'DT':
                case 'DD':
                    {
                        text += '\n';
                        analyzeChildren(node.childNodes);
                        break;
                    }
                default:
                    {
                        analyzeChildren(node.childNodes);
                        break;
                    }
            }
        }
    }
    toHtml(nodes, mentionedRemoteUsers = [], extraHtml = null) {
        if (nodes == null) {
            return null;
        }
        function toHtml(children) {
            if (children == null) return '';
            return children.map((x)=>handlers[x.type](x)).join('');
        }
        function fnDefault(node) {
            return `<i>${toHtml(node.children)}</i>`;
        }
        const handlers = {
            bold: (node)=>{
                return `<b>${toHtml(node.children)}</b>`;
            },
            small: (node)=>{
                return `<small>${toHtml(node.children)}</small>`;
            },
            strike: (node)=>{
                return `<del>${toHtml(node.children)}</del>`;
            },
            italic: (node)=>{
                return `<i>${toHtml(node.children)}</i>`;
            },
            fn: (node)=>{
                switch(node.props.name){
                    case 'unixtime':
                        {
                            const text = node.children[0].type === 'text' ? node.children[0].props.text : '';
                            try {
                                const date = new Date(parseInt(text, 10) * 1000);
                                return `<time datetime="${escapeHtml(date.toISOString())}">${escapeHtml(date.toISOString())}</time>`;
                            } catch (_) {
                                return fnDefault(node);
                            }
                        }
                    case 'ruby':
                        {
                            if (node.children.length === 1) {
                                const child = node.children[0];
                                const text = child.type === 'text' ? child.props.text : '';
                                // ruby未対応のHTMLサニタイザーを通したときにルビが「対象テキスト（ルビテキスト）」にフォールバックするようにする
                                return `<ruby>${escapeHtml(text.split(' ')[0])}<rp>(</rp><rt>${escapeHtml(text.split(' ')[1])}</rt><rp>)</rp></ruby>`;
                            } else {
                                const rt = node.children.at(-1);
                                if (!rt) {
                                    return fnDefault(node);
                                }
                                const text = rt.type === 'text' ? rt.props.text : '';
                                // ruby未対応のHTMLサニタイザーを通したときにルビが「対象テキスト（ルビテキスト）」にフォールバックするようにする
                                return `<ruby>${toHtml(node.children.slice(0, node.children.length - 1))}<rp>(</rp><rt>${escapeHtml(text.trim())}</rt><rp>)</rp></ruby>`;
                            }
                        }
                    default:
                        {
                            return fnDefault(node);
                        }
                }
            },
            blockCode: (node)=>{
                return `<pre><code>${escapeHtml(node.props.code)}</code></pre>`;
            },
            center: (node)=>{
                return `<div style="text-align: center;">${toHtml(node.children)}</div>`;
            },
            emojiCode: (node)=>{
                return `\u200B:${escapeHtml(node.props.name)}:\u200B`;
            },
            unicodeEmoji: (node)=>{
                return node.props.emoji;
            },
            hashtag: (node)=>{
                return `<a href="${escapeHtml(`${this.config.url}/tags/${encodeURIComponent(node.props.hashtag)}`)}" rel="tag">#${escapeHtml(node.props.hashtag)}</a>`;
            },
            inlineCode: (node)=>{
                return `<code>${escapeHtml(node.props.code)}</code>`;
            },
            mathInline: (node)=>{
                return `<code>${escapeHtml(node.props.formula)}</code>`;
            },
            mathBlock: (node)=>{
                return `<pre><code>${escapeHtml(node.props.formula)}</code></pre>`;
            },
            link: (node)=>{
                try {
                    const url = new URL(node.props.url);
                    return `<a href="${escapeHtml(url.href)}">${toHtml(node.children)}</a>`;
                } catch (_) {
                    return `[${toHtml(node.children)}](${escapeHtml(node.props.url)})`;
                }
            },
            mention: (node)=>{
                const { username, host, acct } = node.props;
                const remoteUserInfo = mentionedRemoteUsers.find((remoteUser)=>remoteUser.username.toLowerCase() === username.toLowerCase() && remoteUser.host?.toLowerCase() === host?.toLowerCase());
                const href = remoteUserInfo ? remoteUserInfo.url ? remoteUserInfo.url : remoteUserInfo.uri : `${this.config.url}/${acct.endsWith(`@${this.config.url}`) ? acct.substring(0, acct.length - this.config.url.length - 1) : acct}`;
                try {
                    const url = new URL(href);
                    return `<a href="${escapeHtml(url.href)}" class="u-url mention">${escapeHtml(acct)}</a>`;
                } catch (_) {
                    return escapeHtml(acct);
                }
            },
            quote: (node)=>{
                return `<blockquote>${toHtml(node.children)}</blockquote>`;
            },
            text: (node)=>{
                if (!node.props.text.match(/[\r\n]/)) {
                    return escapeHtml(node.props.text);
                }
                let html = '';
                const lines = node.props.text.split(/\r\n|\r|\n/).map((x)=>escapeHtml(x));
                for (const x of intersperse('br', lines)){
                    html += x === 'br' ? '<br />' : x;
                }
                return html;
            },
            url: (node)=>{
                try {
                    const url = new URL(node.props.url);
                    return `<a href="${escapeHtml(url.href)}">${escapeHtml(node.props.url)}</a>`;
                } catch (_) {
                    return escapeHtml(node.props.url);
                }
            },
            search: (node)=>{
                return `<a href="${escapeHtml(`https://www.google.com/search?q=${encodeURIComponent(node.props.query)}`)}">${escapeHtml(node.props.content)}</a>`;
            },
            plain: (node)=>{
                return `<span>${toHtml(node.children)}</span>`;
            },
            rjNumber: (node)=>{
                try {
                    const url = new URL(node.props.url);
                    return `<a href="${escapeHtml(url.href)}">${escapeHtml(node.props.rjNumber)}</a>`;
                } catch (_) {
                    return escapeHtml(node.props.rjNumber);
                }
            }
        };
        return `${toHtml(nodes)}${extraHtml ?? ''}`;
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String,
        Array
    ]),
    _ts_metadata("design:returntype", String)
], MfmService.prototype, "fromHtml", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        typeof IMentionedRemoteUsers === "undefined" ? Object : IMentionedRemoteUsers,
        Object
    ]),
    _ts_metadata("design:returntype", void 0)
], MfmService.prototype, "toHtml", null);
MfmService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.config)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Config === "undefined" ? Object : Config
    ])
], MfmService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9jb3JlL01mbVNlcnZpY2UudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IFVSTCB9IGZyb20gJ25vZGU6dXJsJztcbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCAqIGFzIGh0bWxQYXJzZXIgZnJvbSAnbm9kZS1odG1sLXBhcnNlcic7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgdHlwZSB7IENvbmZpZyB9IGZyb20gJ0AvY29uZmlnLmpzJztcbmltcG9ydCB7IGludGVyc3BlcnNlIH0gZnJvbSAnQC9taXNjL3ByZWx1ZGUvYXJyYXkuanMnO1xuaW1wb3J0IHsgbm9ybWFsaXplRm9yU2VhcmNoIH0gZnJvbSAnQC9taXNjL25vcm1hbGl6ZS1mb3Itc2VhcmNoLmpzJztcbmltcG9ydCB0eXBlIHsgSU1lbnRpb25lZFJlbW90ZVVzZXJzIH0gZnJvbSAnQC9tb2RlbHMvTm90ZS5qcyc7XG5pbXBvcnQgeyBiaW5kVGhpcyB9IGZyb20gJ0AvZGVjb3JhdG9ycy5qcyc7XG5pbXBvcnQgeyBlc2NhcGVIdG1sIH0gZnJvbSAnQC9taXNjL2VzY2FwZS1odG1sLmpzJztcbmltcG9ydCB0eXBlICogYXMgbWZtIGZyb20gJ21mbS1qcyc7XG5cbmNvbnN0IHVybFJlZ2V4ID0gL15odHRwcz86XFwvXFwvW1xcd1xcLzolI0AkJj8hKClcXFtcXF1+Liw9K1xcLV0rLztcbmNvbnN0IHVybFJlZ2V4RnVsbCA9IC9eaHR0cHM/OlxcL1xcL1tcXHdcXC86JSNAJCY/ISgpXFxbXFxdfi4sPStcXC1dKyQvO1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgY2xhc3MgTWZtU2VydmljZSB7XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkuY29uZmlnKVxuXHRcdHByaXZhdGUgY29uZmlnOiBDb25maWcsXG5cdCkge1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBmcm9tSHRtbChodG1sOiBzdHJpbmcsIGhhc2h0YWdOYW1lcz86IHN0cmluZ1tdKTogc3RyaW5nIHtcblx0XHQvLyBzb21lIEFQIHNlcnZlcnMgbGlrZSBQaXhlbGZlZCB1c2UgYnIgdGFncyBhcyB3ZWxsIGFzIG5ld2xpbmVzXG5cdFx0aHRtbCA9IGh0bWwucmVwbGFjZSgvPGJyXFxzP1xcLz8+XFxyP1xcbi9naSwgJ1xcbicpO1xuXG5cdFx0Y29uc3Qgbm9ybWFsaXplZEhhc2h0YWdOYW1lcyA9IGhhc2h0YWdOYW1lcyA9PSBudWxsID8gdW5kZWZpbmVkIDogbmV3IFNldDxzdHJpbmc+KGhhc2h0YWdOYW1lcy5tYXAoeCA9PiBub3JtYWxpemVGb3JTZWFyY2goeCkpKTtcblxuXHRcdGNvbnN0IGRvYyA9IGh0bWxQYXJzZXIucGFyc2UoYDxkaXY+JHtodG1sfTwvZGl2PmApO1xuXG5cdFx0bGV0IHRleHQgPSAnJztcblxuXHRcdGZvciAoY29uc3QgbiBvZiBkb2MuY2hpbGROb2Rlcykge1xuXHRcdFx0YW5hbHl6ZShuKTtcblx0XHR9XG5cblx0XHRyZXR1cm4gdGV4dC50cmltKCk7XG5cblx0XHRmdW5jdGlvbiBnZXRUZXh0KG5vZGU6IGh0bWxQYXJzZXIuTm9kZSk6IHN0cmluZyB7XG5cdFx0XHRpZiAobm9kZSBpbnN0YW5jZW9mIGh0bWxQYXJzZXIuVGV4dE5vZGUpIHJldHVybiBub2RlLnRleHRDb250ZW50O1xuXHRcdFx0aWYgKCEobm9kZSBpbnN0YW5jZW9mIGh0bWxQYXJzZXIuSFRNTEVsZW1lbnQpKSByZXR1cm4gJyc7XG5cdFx0XHRpZiAobm9kZS50YWdOYW1lID09PSAnQlInKSByZXR1cm4gJ1xcbic7XG5cblx0XHRcdGlmIChub2RlLmNoaWxkTm9kZXMgIT0gbnVsbCkge1xuXHRcdFx0XHRyZXR1cm4gbm9kZS5jaGlsZE5vZGVzLm1hcChuID0+IGdldFRleHQobikpLmpvaW4oJycpO1xuXHRcdFx0fVxuXG5cdFx0XHRyZXR1cm4gJyc7XG5cdFx0fVxuXG5cdFx0ZnVuY3Rpb24gYW5hbHl6ZUNoaWxkcmVuKGNoaWxkTm9kZXM6IGh0bWxQYXJzZXIuTm9kZVtdIHwgbnVsbCk6IHZvaWQge1xuXHRcdFx0aWYgKGNoaWxkTm9kZXMgIT0gbnVsbCkge1xuXHRcdFx0XHRmb3IgKGNvbnN0IG4gb2YgY2hpbGROb2Rlcykge1xuXHRcdFx0XHRcdGFuYWx5emUobik7XG5cdFx0XHRcdH1cblx0XHRcdH1cblx0XHR9XG5cblx0XHRmdW5jdGlvbiBhbmFseXplKG5vZGU6IGh0bWxQYXJzZXIuTm9kZSkge1xuXHRcdFx0aWYgKG5vZGUgaW5zdGFuY2VvZiBodG1sUGFyc2VyLlRleHROb2RlKSB7XG5cdFx0XHRcdHRleHQgKz0gbm9kZS50ZXh0Q29udGVudDtcblx0XHRcdFx0cmV0dXJuO1xuXHRcdFx0fVxuXG5cdFx0XHQvLyBTa2lwIGNvbW1lbnQgb3IgZG9jdW1lbnQgdHlwZSBub2RlXG5cdFx0XHRpZiAoIShub2RlIGluc3RhbmNlb2YgaHRtbFBhcnNlci5IVE1MRWxlbWVudCkpIHtcblx0XHRcdFx0cmV0dXJuO1xuXHRcdFx0fVxuXG5cdFx0XHRzd2l0Y2ggKG5vZGUudGFnTmFtZSkge1xuXHRcdFx0XHRjYXNlICdCUic6IHtcblx0XHRcdFx0XHR0ZXh0ICs9ICdcXG4nO1xuXHRcdFx0XHRcdGJyZWFrO1xuXHRcdFx0XHR9XG5cblx0XHRcdFx0Y2FzZSAnQSc6IHtcblx0XHRcdFx0XHRjb25zdCB0eHQgPSBnZXRUZXh0KG5vZGUpO1xuXHRcdFx0XHRcdGNvbnN0IHJlbCA9IG5vZGUuYXR0cmlidXRlcy5yZWw7XG5cdFx0XHRcdFx0Y29uc3QgaHJlZiA9IG5vZGUuYXR0cmlidXRlcy5ocmVmO1xuXG5cdFx0XHRcdFx0Ly8g44OP44OD44K344Ol44K/44KwXG5cdFx0XHRcdFx0aWYgKG5vcm1hbGl6ZWRIYXNodGFnTmFtZXMgJiYgaHJlZiAhPSBudWxsICYmIG5vcm1hbGl6ZWRIYXNodGFnTmFtZXMuaGFzKG5vcm1hbGl6ZUZvclNlYXJjaCh0eHQpKSkge1xuXHRcdFx0XHRcdFx0dGV4dCArPSB0eHQ7XG5cdFx0XHRcdFx0XHQvLyDjg6Hjg7Pjgrfjg6fjg7Ncblx0XHRcdFx0XHR9IGVsc2UgaWYgKHR4dC5zdGFydHNXaXRoKCdAJykgJiYgIShyZWwgIT0gbnVsbCAmJiByZWwuc3RhcnRzV2l0aCgnbWUgJykpKSB7XG5cdFx0XHRcdFx0XHRjb25zdCBwYXJ0ID0gdHh0LnNwbGl0KCdAJyk7XG5cblx0XHRcdFx0XHRcdGlmIChwYXJ0Lmxlbmd0aCA9PT0gMiAmJiBocmVmKSB7XG5cdFx0XHRcdFx0XHRcdC8vI3JlZ2lvbiDjg5vjgrnjg4jlkI3pg6jliIbjgYznnIHnlaXjgZXjgozjgabjgYTjgovjga7jgaflvqnlhYPjgZnjgotcblx0XHRcdFx0XHRcdFx0Y29uc3QgYWNjdCA9IGAke3R4dH1AJHsobmV3IFVSTChocmVmKSkuaG9zdG5hbWV9YDtcblx0XHRcdFx0XHRcdFx0dGV4dCArPSBhY2N0O1xuXHRcdFx0XHRcdFx0XHQvLyNlbmRyZWdpb25cblx0XHRcdFx0XHRcdH0gZWxzZSBpZiAocGFydC5sZW5ndGggPT09IDMpIHtcblx0XHRcdFx0XHRcdFx0dGV4dCArPSB0eHQ7XG5cdFx0XHRcdFx0XHR9XG5cdFx0XHRcdFx0XHQvLyDjgZ3jga7ku5Zcblx0XHRcdFx0XHR9IGVsc2Uge1xuXHRcdFx0XHRcdFx0Y29uc3QgZ2VuZXJhdGVMaW5rID0gKCkgPT4ge1xuXHRcdFx0XHRcdFx0XHRpZiAoIWhyZWYgJiYgIXR4dCkge1xuXHRcdFx0XHRcdFx0XHRcdHJldHVybiAnJztcblx0XHRcdFx0XHRcdFx0fVxuXHRcdFx0XHRcdFx0XHRpZiAoIWhyZWYpIHtcblx0XHRcdFx0XHRcdFx0XHRyZXR1cm4gdHh0O1xuXHRcdFx0XHRcdFx0XHR9XG5cdFx0XHRcdFx0XHRcdGlmICghdHh0IHx8IHR4dCA9PT0gaHJlZikge1x0Ly8gIzYzODM6IE1pc3NpbmcgdGV4dCBub2RlXG5cdFx0XHRcdFx0XHRcdFx0aWYgKGhyZWYubWF0Y2godXJsUmVnZXhGdWxsKSkge1xuXHRcdFx0XHRcdFx0XHRcdFx0cmV0dXJuIGhyZWY7XG5cdFx0XHRcdFx0XHRcdFx0fSBlbHNlIHtcblx0XHRcdFx0XHRcdFx0XHRcdHJldHVybiBgPCR7aHJlZn0+YDtcblx0XHRcdFx0XHRcdFx0XHR9XG5cdFx0XHRcdFx0XHRcdH1cblx0XHRcdFx0XHRcdFx0aWYgKGhyZWYubWF0Y2godXJsUmVnZXgpICYmICFocmVmLm1hdGNoKHVybFJlZ2V4RnVsbCkpIHtcblx0XHRcdFx0XHRcdFx0XHRyZXR1cm4gYFske3R4dH1dKDwke2hyZWZ9PilgO1x0Ly8gIzY4NDZcblx0XHRcdFx0XHRcdFx0fSBlbHNlIHtcblx0XHRcdFx0XHRcdFx0XHRyZXR1cm4gYFske3R4dH1dKCR7aHJlZn0pYDtcblx0XHRcdFx0XHRcdFx0fVxuXHRcdFx0XHRcdFx0fTtcblxuXHRcdFx0XHRcdFx0dGV4dCArPSBnZW5lcmF0ZUxpbmsoKTtcblx0XHRcdFx0XHR9XG5cdFx0XHRcdFx0YnJlYWs7XG5cdFx0XHRcdH1cblxuXHRcdFx0XHRjYXNlICdIMSc6IHtcblx0XHRcdFx0XHR0ZXh0ICs9ICfjgJAnO1xuXHRcdFx0XHRcdGFuYWx5emVDaGlsZHJlbihub2RlLmNoaWxkTm9kZXMpO1xuXHRcdFx0XHRcdHRleHQgKz0gJ+OAkVxcbic7XG5cdFx0XHRcdFx0YnJlYWs7XG5cdFx0XHRcdH1cblxuXHRcdFx0XHRjYXNlICdCJzpcblx0XHRcdFx0Y2FzZSAnU1RST05HJzoge1xuXHRcdFx0XHRcdHRleHQgKz0gJyoqJztcblx0XHRcdFx0XHRhbmFseXplQ2hpbGRyZW4obm9kZS5jaGlsZE5vZGVzKTtcblx0XHRcdFx0XHR0ZXh0ICs9ICcqKic7XG5cdFx0XHRcdFx0YnJlYWs7XG5cdFx0XHRcdH1cblxuXHRcdFx0XHRjYXNlICdTTUFMTCc6IHtcblx0XHRcdFx0XHR0ZXh0ICs9ICc8c21hbGw+Jztcblx0XHRcdFx0XHRhbmFseXplQ2hpbGRyZW4obm9kZS5jaGlsZE5vZGVzKTtcblx0XHRcdFx0XHR0ZXh0ICs9ICc8L3NtYWxsPic7XG5cdFx0XHRcdFx0YnJlYWs7XG5cdFx0XHRcdH1cblxuXHRcdFx0XHRjYXNlICdTJzpcblx0XHRcdFx0Y2FzZSAnREVMJzoge1xuXHRcdFx0XHRcdHRleHQgKz0gJ35+Jztcblx0XHRcdFx0XHRhbmFseXplQ2hpbGRyZW4obm9kZS5jaGlsZE5vZGVzKTtcblx0XHRcdFx0XHR0ZXh0ICs9ICd+fic7XG5cdFx0XHRcdFx0YnJlYWs7XG5cdFx0XHRcdH1cblxuXHRcdFx0XHRjYXNlICdJJzpcblx0XHRcdFx0Y2FzZSAnRU0nOiB7XG5cdFx0XHRcdFx0dGV4dCArPSAnPGk+Jztcblx0XHRcdFx0XHRhbmFseXplQ2hpbGRyZW4obm9kZS5jaGlsZE5vZGVzKTtcblx0XHRcdFx0XHR0ZXh0ICs9ICc8L2k+Jztcblx0XHRcdFx0XHRicmVhaztcblx0XHRcdFx0fVxuXG5cdFx0XHRcdGNhc2UgJ1JVQlknOiB7XG5cdFx0XHRcdFx0bGV0IHJ1Ynk6IFtzdHJpbmcsIHN0cmluZ11bXSA9IFtdO1xuXHRcdFx0XHRcdGZvciAoY29uc3QgY2hpbGQgb2Ygbm9kZS5jaGlsZE5vZGVzKSB7XG5cdFx0XHRcdFx0XHRpZiAoKGNoaWxkIGluc3RhbmNlb2YgaHRtbFBhcnNlci5UZXh0Tm9kZSkgJiYgIS9cXHN8XFxbfFxcXS8udGVzdChjaGlsZC50ZXh0Q29udGVudCkpIHtcblx0XHRcdFx0XHRcdFx0cnVieS5wdXNoKFtjaGlsZC50ZXh0Q29udGVudCwgJyddKTtcblx0XHRcdFx0XHRcdFx0Y29udGludWU7XG5cdFx0XHRcdFx0XHR9XG5cblx0XHRcdFx0XHRcdGlmICghKGNoaWxkIGluc3RhbmNlb2YgaHRtbFBhcnNlci5IVE1MRWxlbWVudCkpIGNvbnRpbnVlO1xuXG5cdFx0XHRcdFx0XHRpZiAoY2hpbGQudGFnTmFtZSA9PT0gJ1JQJykge1xuXHRcdFx0XHRcdFx0XHRjb250aW51ZTtcblx0XHRcdFx0XHRcdH1cblxuXHRcdFx0XHRcdFx0aWYgKGNoaWxkLnRhZ05hbWUgPT09ICdSVCcgJiYgcnVieS5sZW5ndGggPiAwKSB7XG5cdFx0XHRcdFx0XHRcdGNvbnN0IHJ0ID0gZ2V0VGV4dChjaGlsZCk7XG5cdFx0XHRcdFx0XHRcdGlmICgvXFxzfFxcW3xcXF0vLnRlc3QocnQpKSB7XG5cdFx0XHRcdFx0XHRcdFx0Ly8gSWYgYW55IHNwYWNlIGlzIGluY2x1ZGVkIGluIHJ0LCBpdCBpcyB0cmVhdGVkIGFzIGEgbm9ybWFsIHRleHRcblx0XHRcdFx0XHRcdFx0XHRydWJ5ID0gW107XG5cdFx0XHRcdFx0XHRcdFx0YW5hbHl6ZUNoaWxkcmVuKG5vZGUuY2hpbGROb2Rlcyk7XG5cdFx0XHRcdFx0XHRcdFx0YnJlYWs7XG5cdFx0XHRcdFx0XHRcdH0gZWxzZSB7XG5cdFx0XHRcdFx0XHRcdFx0cnVieS5hdCgtMSkhWzFdID0gcnQ7XG5cdFx0XHRcdFx0XHRcdFx0Y29udGludWU7XG5cdFx0XHRcdFx0XHRcdH1cblx0XHRcdFx0XHRcdH1cblx0XHRcdFx0XHRcdC8vIElmIGFueSBvdGhlciBlbGVtZW50IGlzIGluY2x1ZGVkIGluIHJ1YnksIGl0IGlzIHRyZWF0ZWQgYXMgYSBub3JtYWwgdGV4dFxuXHRcdFx0XHRcdFx0cnVieSA9IFtdO1xuXHRcdFx0XHRcdFx0YW5hbHl6ZUNoaWxkcmVuKG5vZGUuY2hpbGROb2Rlcyk7XG5cdFx0XHRcdFx0XHRicmVhaztcblx0XHRcdFx0XHR9XG5cdFx0XHRcdFx0Zm9yIChjb25zdCBbYmFzZSwgcnRdIG9mIHJ1YnkpIHtcblx0XHRcdFx0XHRcdHRleHQgKz0gYCRbcnVieSAke2Jhc2V9ICR7cnR9XWA7XG5cdFx0XHRcdFx0fVxuXHRcdFx0XHRcdGJyZWFrO1xuXHRcdFx0XHR9XG5cblx0XHRcdFx0Ly8gYmxvY2sgY29kZSAoPHByZT48Y29kZT4pXG5cdFx0XHRcdGNhc2UgJ1BSRSc6IHtcblx0XHRcdFx0XHRpZiAobm9kZS5jaGlsZE5vZGVzLmxlbmd0aCA9PT0gMSAmJiAobm9kZS5jaGlsZE5vZGVzWzBdIGluc3RhbmNlb2YgaHRtbFBhcnNlci5IVE1MRWxlbWVudCkgJiYgbm9kZS5jaGlsZE5vZGVzWzBdLnRhZ05hbWUgPT09ICdDT0RFJykge1xuXHRcdFx0XHRcdFx0dGV4dCArPSAnXFxuYGBgXFxuJztcblx0XHRcdFx0XHRcdHRleHQgKz0gZ2V0VGV4dChub2RlLmNoaWxkTm9kZXNbMF0pO1xuXHRcdFx0XHRcdFx0dGV4dCArPSAnXFxuYGBgXFxuJztcblx0XHRcdFx0XHR9IGVsc2UgaWYgKG5vZGUuY2hpbGROb2Rlcy5sZW5ndGggPT09IDEgJiYgKG5vZGUuY2hpbGROb2Rlc1swXSBpbnN0YW5jZW9mIGh0bWxQYXJzZXIuVGV4dE5vZGUpICYmIG5vZGUuY2hpbGROb2Rlc1swXS50ZXh0Q29udGVudC5zdGFydHNXaXRoKCc8Y29kZT4nKSAmJiBub2RlLmNoaWxkTm9kZXNbMF0udGV4dENvbnRlbnQuZW5kc1dpdGgoJzwvY29kZT4nKSkge1xuXHRcdFx0XHRcdFx0dGV4dCArPSAnXFxuYGBgXFxuJztcblx0XHRcdFx0XHRcdHRleHQgKz0gbm9kZS5jaGlsZE5vZGVzWzBdLnRleHRDb250ZW50LnNsaWNlKDYsIC03KTtcblx0XHRcdFx0XHRcdHRleHQgKz0gJ1xcbmBgYFxcbic7XG5cdFx0XHRcdFx0fSBlbHNlIHtcblx0XHRcdFx0XHRcdGFuYWx5emVDaGlsZHJlbihub2RlLmNoaWxkTm9kZXMpO1xuXHRcdFx0XHRcdH1cblx0XHRcdFx0XHRicmVhaztcblx0XHRcdFx0fVxuXG5cdFx0XHRcdC8vIGlubGluZSBjb2RlICg8Y29kZT4pXG5cdFx0XHRcdGNhc2UgJ0NPREUnOiB7XG5cdFx0XHRcdFx0dGV4dCArPSAnYCc7XG5cdFx0XHRcdFx0YW5hbHl6ZUNoaWxkcmVuKG5vZGUuY2hpbGROb2Rlcyk7XG5cdFx0XHRcdFx0dGV4dCArPSAnYCc7XG5cdFx0XHRcdFx0YnJlYWs7XG5cdFx0XHRcdH1cblxuXHRcdFx0XHRjYXNlICdCTE9DS1FVT1RFJzoge1xuXHRcdFx0XHRcdGNvbnN0IHQgPSBnZXRUZXh0KG5vZGUpO1xuXHRcdFx0XHRcdGlmICh0KSB7XG5cdFx0XHRcdFx0XHR0ZXh0ICs9ICdcXG4+ICc7XG5cdFx0XHRcdFx0XHR0ZXh0ICs9IHQuc3BsaXQoJ1xcbicpLmpvaW4oJ1xcbj4gJyk7XG5cdFx0XHRcdFx0fVxuXHRcdFx0XHRcdGJyZWFrO1xuXHRcdFx0XHR9XG5cblx0XHRcdFx0Y2FzZSAnUCc6XG5cdFx0XHRcdGNhc2UgJ0gyJzpcblx0XHRcdFx0Y2FzZSAnSDMnOlxuXHRcdFx0XHRjYXNlICdINCc6XG5cdFx0XHRcdGNhc2UgJ0g1Jzpcblx0XHRcdFx0Y2FzZSAnSDYnOiB7XG5cdFx0XHRcdFx0dGV4dCArPSAnXFxuXFxuJztcblx0XHRcdFx0XHRhbmFseXplQ2hpbGRyZW4obm9kZS5jaGlsZE5vZGVzKTtcblx0XHRcdFx0XHRicmVhaztcblx0XHRcdFx0fVxuXG5cdFx0XHRcdC8vIG90aGVyIGJsb2NrIGVsZW1lbnRzXG5cdFx0XHRcdGNhc2UgJ0RJVic6XG5cdFx0XHRcdGNhc2UgJ0hFQURFUic6XG5cdFx0XHRcdGNhc2UgJ0ZPT1RFUic6XG5cdFx0XHRcdGNhc2UgJ0FSVElDTEUnOlxuXHRcdFx0XHRjYXNlICdMSSc6XG5cdFx0XHRcdGNhc2UgJ0RUJzpcblx0XHRcdFx0Y2FzZSAnREQnOiB7XG5cdFx0XHRcdFx0dGV4dCArPSAnXFxuJztcblx0XHRcdFx0XHRhbmFseXplQ2hpbGRyZW4obm9kZS5jaGlsZE5vZGVzKTtcblx0XHRcdFx0XHRicmVhaztcblx0XHRcdFx0fVxuXG5cdFx0XHRcdGRlZmF1bHQ6XHQvLyBpbmNsdWRlcyBpbmxpbmUgZWxlbWVudHNcblx0XHRcdFx0e1xuXHRcdFx0XHRcdGFuYWx5emVDaGlsZHJlbihub2RlLmNoaWxkTm9kZXMpO1xuXHRcdFx0XHRcdGJyZWFrO1xuXHRcdFx0XHR9XG5cdFx0XHR9XG5cdFx0fVxuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyB0b0h0bWwobm9kZXM6IG1mbS5NZm1Ob2RlW10gfCBudWxsLCBtZW50aW9uZWRSZW1vdGVVc2VyczogSU1lbnRpb25lZFJlbW90ZVVzZXJzID0gW10sIGV4dHJhSHRtbDogc3RyaW5nIHwgbnVsbCA9IG51bGwpIHtcblx0XHRpZiAobm9kZXMgPT0gbnVsbCkge1xuXHRcdFx0cmV0dXJuIG51bGw7XG5cdFx0fVxuXG5cdFx0ZnVuY3Rpb24gdG9IdG1sKGNoaWxkcmVuPzogbWZtLk1mbU5vZGVbXSk6IHN0cmluZyB7XG5cdFx0XHRpZiAoY2hpbGRyZW4gPT0gbnVsbCkgcmV0dXJuICcnO1xuXHRcdFx0cmV0dXJuIGNoaWxkcmVuLm1hcCh4ID0+IGhhbmRsZXJzW3gudHlwZV0oeCkpLmpvaW4oJycpO1xuXHRcdH1cblxuXHRcdGZ1bmN0aW9uIGZuRGVmYXVsdChub2RlOiBtZm0uTWZtRm4pIHtcblx0XHRcdHJldHVybiBgPGk+JHt0b0h0bWwobm9kZS5jaGlsZHJlbil9PC9pPmA7XG5cdFx0fVxuXG5cdFx0Y29uc3QgaGFuZGxlcnMgPSB7XG5cdFx0XHRib2xkOiAobm9kZSkgPT4ge1xuXHRcdFx0XHRyZXR1cm4gYDxiPiR7dG9IdG1sKG5vZGUuY2hpbGRyZW4pfTwvYj5gO1xuXHRcdFx0fSxcblxuXHRcdFx0c21hbGw6IChub2RlKSA9PiB7XG5cdFx0XHRcdHJldHVybiBgPHNtYWxsPiR7dG9IdG1sKG5vZGUuY2hpbGRyZW4pfTwvc21hbGw+YDtcblx0XHRcdH0sXG5cblx0XHRcdHN0cmlrZTogKG5vZGUpID0+IHtcblx0XHRcdFx0cmV0dXJuIGA8ZGVsPiR7dG9IdG1sKG5vZGUuY2hpbGRyZW4pfTwvZGVsPmA7XG5cdFx0XHR9LFxuXG5cdFx0XHRpdGFsaWM6IChub2RlKSA9PiB7XG5cdFx0XHRcdHJldHVybiBgPGk+JHt0b0h0bWwobm9kZS5jaGlsZHJlbil9PC9pPmA7XG5cdFx0XHR9LFxuXG5cdFx0XHRmbjogKG5vZGUpID0+IHtcblx0XHRcdFx0c3dpdGNoIChub2RlLnByb3BzLm5hbWUpIHtcblx0XHRcdFx0XHRjYXNlICd1bml4dGltZSc6IHtcblx0XHRcdFx0XHRcdGNvbnN0IHRleHQgPSBub2RlLmNoaWxkcmVuWzBdLnR5cGUgPT09ICd0ZXh0JyA/IG5vZGUuY2hpbGRyZW5bMF0ucHJvcHMudGV4dCA6ICcnO1xuXHRcdFx0XHRcdFx0dHJ5IHtcblx0XHRcdFx0XHRcdFx0Y29uc3QgZGF0ZSA9IG5ldyBEYXRlKHBhcnNlSW50KHRleHQsIDEwKSAqIDEwMDApO1xuXHRcdFx0XHRcdFx0XHRyZXR1cm4gYDx0aW1lIGRhdGV0aW1lPVwiJHtlc2NhcGVIdG1sKGRhdGUudG9JU09TdHJpbmcoKSl9XCI+JHtlc2NhcGVIdG1sKGRhdGUudG9JU09TdHJpbmcoKSl9PC90aW1lPmA7XG5cdFx0XHRcdFx0XHR9IGNhdGNoIChfKSB7XG5cdFx0XHRcdFx0XHRcdHJldHVybiBmbkRlZmF1bHQobm9kZSk7XG5cdFx0XHRcdFx0XHR9XG5cdFx0XHRcdFx0fVxuXG5cdFx0XHRcdFx0Y2FzZSAncnVieSc6IHtcblx0XHRcdFx0XHRcdGlmIChub2RlLmNoaWxkcmVuLmxlbmd0aCA9PT0gMSkge1xuXHRcdFx0XHRcdFx0XHRjb25zdCBjaGlsZCA9IG5vZGUuY2hpbGRyZW5bMF07XG5cdFx0XHRcdFx0XHRcdGNvbnN0IHRleHQgPSBjaGlsZC50eXBlID09PSAndGV4dCcgPyBjaGlsZC5wcm9wcy50ZXh0IDogJyc7XG5cblx0XHRcdFx0XHRcdFx0Ly8gcnVieeacquWvvuW/nOOBrkhUTUzjgrXjg4vjgr/jgqTjgrbjg7zjgpLpgJrjgZfjgZ/jgajjgY3jgavjg6vjg5PjgYzjgIzlr77osaHjg4bjgq3jgrnjg4jvvIjjg6vjg5Pjg4bjgq3jgrnjg4jvvInjgI3jgavjg5Xjgqnjg7zjg6vjg5Djg4Pjgq/jgZnjgovjgojjgYbjgavjgZnjgotcblx0XHRcdFx0XHRcdFx0cmV0dXJuIGA8cnVieT4ke2VzY2FwZUh0bWwodGV4dC5zcGxpdCgnICcpWzBdKX08cnA+KDwvcnA+PHJ0PiR7ZXNjYXBlSHRtbCh0ZXh0LnNwbGl0KCcgJylbMV0pfTwvcnQ+PHJwPik8L3JwPjwvcnVieT5gO1xuXHRcdFx0XHRcdFx0fSBlbHNlIHtcblx0XHRcdFx0XHRcdFx0Y29uc3QgcnQgPSBub2RlLmNoaWxkcmVuLmF0KC0xKTtcblxuXHRcdFx0XHRcdFx0XHRpZiAoIXJ0KSB7XG5cdFx0XHRcdFx0XHRcdFx0cmV0dXJuIGZuRGVmYXVsdChub2RlKTtcblx0XHRcdFx0XHRcdFx0fVxuXG5cdFx0XHRcdFx0XHRcdGNvbnN0IHRleHQgPSBydC50eXBlID09PSAndGV4dCcgPyBydC5wcm9wcy50ZXh0IDogJyc7XG5cblx0XHRcdFx0XHRcdFx0Ly8gcnVieeacquWvvuW/nOOBrkhUTUzjgrXjg4vjgr/jgqTjgrbjg7zjgpLpgJrjgZfjgZ/jgajjgY3jgavjg6vjg5PjgYzjgIzlr77osaHjg4bjgq3jgrnjg4jvvIjjg6vjg5Pjg4bjgq3jgrnjg4jvvInjgI3jgavjg5Xjgqnjg7zjg6vjg5Djg4Pjgq/jgZnjgovjgojjgYbjgavjgZnjgotcblx0XHRcdFx0XHRcdFx0cmV0dXJuIGA8cnVieT4ke3RvSHRtbChub2RlLmNoaWxkcmVuLnNsaWNlKDAsIG5vZGUuY2hpbGRyZW4ubGVuZ3RoIC0gMSkpfTxycD4oPC9ycD48cnQ+JHtlc2NhcGVIdG1sKHRleHQudHJpbSgpKX08L3J0PjxycD4pPC9ycD48L3J1Ynk+YDtcblx0XHRcdFx0XHRcdH1cblx0XHRcdFx0XHR9XG5cblx0XHRcdFx0XHRkZWZhdWx0OiB7XG5cdFx0XHRcdFx0XHRyZXR1cm4gZm5EZWZhdWx0KG5vZGUpO1xuXHRcdFx0XHRcdH1cblx0XHRcdFx0fVxuXHRcdFx0fSxcblxuXHRcdFx0YmxvY2tDb2RlOiAobm9kZSkgPT4ge1xuXHRcdFx0XHRyZXR1cm4gYDxwcmU+PGNvZGU+JHtlc2NhcGVIdG1sKG5vZGUucHJvcHMuY29kZSl9PC9jb2RlPjwvcHJlPmA7XG5cdFx0XHR9LFxuXG5cdFx0XHRjZW50ZXI6IChub2RlKSA9PiB7XG5cdFx0XHRcdHJldHVybiBgPGRpdiBzdHlsZT1cInRleHQtYWxpZ246IGNlbnRlcjtcIj4ke3RvSHRtbChub2RlLmNoaWxkcmVuKX08L2Rpdj5gO1xuXHRcdFx0fSxcblxuXHRcdFx0ZW1vamlDb2RlOiAobm9kZSkgPT4ge1xuXHRcdFx0XHRyZXR1cm4gYFxcdTIwMEI6JHtlc2NhcGVIdG1sKG5vZGUucHJvcHMubmFtZSl9OlxcdTIwMEJgO1xuXHRcdFx0fSxcblxuXHRcdFx0dW5pY29kZUVtb2ppOiAobm9kZSkgPT4ge1xuXHRcdFx0XHRyZXR1cm4gbm9kZS5wcm9wcy5lbW9qaTtcblx0XHRcdH0sXG5cblx0XHRcdGhhc2h0YWc6IChub2RlKSA9PiB7XG5cdFx0XHRcdHJldHVybiBgPGEgaHJlZj1cIiR7ZXNjYXBlSHRtbChgJHt0aGlzLmNvbmZpZy51cmx9L3RhZ3MvJHtlbmNvZGVVUklDb21wb25lbnQobm9kZS5wcm9wcy5oYXNodGFnKX1gKX1cIiByZWw9XCJ0YWdcIj4jJHtlc2NhcGVIdG1sKG5vZGUucHJvcHMuaGFzaHRhZyl9PC9hPmA7XG5cdFx0XHR9LFxuXG5cdFx0XHRpbmxpbmVDb2RlOiAobm9kZSkgPT4ge1xuXHRcdFx0XHRyZXR1cm4gYDxjb2RlPiR7ZXNjYXBlSHRtbChub2RlLnByb3BzLmNvZGUpfTwvY29kZT5gO1xuXHRcdFx0fSxcblxuXHRcdFx0bWF0aElubGluZTogKG5vZGUpID0+IHtcblx0XHRcdFx0cmV0dXJuIGA8Y29kZT4ke2VzY2FwZUh0bWwobm9kZS5wcm9wcy5mb3JtdWxhKX08L2NvZGU+YDtcblx0XHRcdH0sXG5cblx0XHRcdG1hdGhCbG9jazogKG5vZGUpID0+IHtcblx0XHRcdFx0cmV0dXJuIGA8cHJlPjxjb2RlPiR7ZXNjYXBlSHRtbChub2RlLnByb3BzLmZvcm11bGEpfTwvY29kZT48L3ByZT5gO1xuXHRcdFx0fSxcblxuXHRcdFx0bGluazogKG5vZGUpID0+IHtcblx0XHRcdFx0dHJ5IHtcblx0XHRcdFx0XHRjb25zdCB1cmwgPSBuZXcgVVJMKG5vZGUucHJvcHMudXJsKTtcblx0XHRcdFx0XHRyZXR1cm4gYDxhIGhyZWY9XCIke2VzY2FwZUh0bWwodXJsLmhyZWYpfVwiPiR7dG9IdG1sKG5vZGUuY2hpbGRyZW4pfTwvYT5gO1xuXHRcdFx0XHR9IGNhdGNoIChfKSB7XG5cdFx0XHRcdFx0cmV0dXJuIGBbJHt0b0h0bWwobm9kZS5jaGlsZHJlbil9XSgke2VzY2FwZUh0bWwobm9kZS5wcm9wcy51cmwpfSlgO1xuXHRcdFx0XHR9XG5cdFx0XHR9LFxuXG5cdFx0XHRtZW50aW9uOiAobm9kZSkgPT4ge1xuXHRcdFx0XHRjb25zdCB7IHVzZXJuYW1lLCBob3N0LCBhY2N0IH0gPSBub2RlLnByb3BzO1xuXHRcdFx0XHRjb25zdCByZW1vdGVVc2VySW5mbyA9IG1lbnRpb25lZFJlbW90ZVVzZXJzLmZpbmQocmVtb3RlVXNlciA9PiByZW1vdGVVc2VyLnVzZXJuYW1lLnRvTG93ZXJDYXNlKCkgPT09IHVzZXJuYW1lLnRvTG93ZXJDYXNlKCkgJiYgcmVtb3RlVXNlci5ob3N0Py50b0xvd2VyQ2FzZSgpID09PSBob3N0Py50b0xvd2VyQ2FzZSgpKTtcblx0XHRcdFx0Y29uc3QgaHJlZiA9IHJlbW90ZVVzZXJJbmZvXG5cdFx0XHRcdFx0PyAocmVtb3RlVXNlckluZm8udXJsID8gcmVtb3RlVXNlckluZm8udXJsIDogcmVtb3RlVXNlckluZm8udXJpKVxuXHRcdFx0XHRcdDogYCR7dGhpcy5jb25maWcudXJsfS8ke2FjY3QuZW5kc1dpdGgoYEAke3RoaXMuY29uZmlnLnVybH1gKSA/IGFjY3Quc3Vic3RyaW5nKDAsIGFjY3QubGVuZ3RoIC0gdGhpcy5jb25maWcudXJsLmxlbmd0aCAtIDEpIDogYWNjdH1gO1xuXHRcdFx0XHR0cnkge1xuXHRcdFx0XHRcdGNvbnN0IHVybCA9IG5ldyBVUkwoaHJlZik7XG5cdFx0XHRcdFx0cmV0dXJuIGA8YSBocmVmPVwiJHtlc2NhcGVIdG1sKHVybC5ocmVmKX1cIiBjbGFzcz1cInUtdXJsIG1lbnRpb25cIj4ke2VzY2FwZUh0bWwoYWNjdCl9PC9hPmA7XG5cdFx0XHRcdH0gY2F0Y2ggKF8pIHtcblx0XHRcdFx0XHRyZXR1cm4gZXNjYXBlSHRtbChhY2N0KTtcblx0XHRcdFx0fVxuXHRcdFx0fSxcblxuXHRcdFx0cXVvdGU6IChub2RlKSA9PiB7XG5cdFx0XHRcdHJldHVybiBgPGJsb2NrcXVvdGU+JHt0b0h0bWwobm9kZS5jaGlsZHJlbil9PC9ibG9ja3F1b3RlPmA7XG5cdFx0XHR9LFxuXG5cdFx0XHR0ZXh0OiAobm9kZSkgPT4ge1xuXHRcdFx0XHRpZiAoIW5vZGUucHJvcHMudGV4dC5tYXRjaCgvW1xcclxcbl0vKSkge1xuXHRcdFx0XHRcdHJldHVybiBlc2NhcGVIdG1sKG5vZGUucHJvcHMudGV4dCk7XG5cdFx0XHRcdH1cblxuXHRcdFx0XHRsZXQgaHRtbCA9ICcnO1xuXG5cdFx0XHRcdGNvbnN0IGxpbmVzID0gbm9kZS5wcm9wcy50ZXh0LnNwbGl0KC9cXHJcXG58XFxyfFxcbi8pLm1hcCh4ID0+IGVzY2FwZUh0bWwoeCkpO1xuXG5cdFx0XHRcdGZvciAoY29uc3QgeCBvZiBpbnRlcnNwZXJzZTxGSVhNRSB8ICdicic+KCdicicsIGxpbmVzKSkge1xuXHRcdFx0XHRcdGh0bWwgKz0geCA9PT0gJ2JyJyA/ICc8YnIgLz4nIDogeDtcblx0XHRcdFx0fVxuXG5cdFx0XHRcdHJldHVybiBodG1sO1xuXHRcdFx0fSxcblxuXHRcdFx0dXJsOiAobm9kZSkgPT4ge1xuXHRcdFx0XHR0cnkge1xuXHRcdFx0XHRcdGNvbnN0IHVybCA9IG5ldyBVUkwobm9kZS5wcm9wcy51cmwpO1xuXHRcdFx0XHRcdHJldHVybiBgPGEgaHJlZj1cIiR7ZXNjYXBlSHRtbCh1cmwuaHJlZil9XCI+JHtlc2NhcGVIdG1sKG5vZGUucHJvcHMudXJsKX08L2E+YDtcblx0XHRcdFx0fSBjYXRjaCAoXykge1xuXHRcdFx0XHRcdHJldHVybiBlc2NhcGVIdG1sKG5vZGUucHJvcHMudXJsKTtcblx0XHRcdFx0fVxuXHRcdFx0fSxcblxuXHRcdFx0c2VhcmNoOiAobm9kZSkgPT4ge1xuXHRcdFx0XHRyZXR1cm4gYDxhIGhyZWY9XCIke2VzY2FwZUh0bWwoYGh0dHBzOi8vd3d3Lmdvb2dsZS5jb20vc2VhcmNoP3E9JHtlbmNvZGVVUklDb21wb25lbnQobm9kZS5wcm9wcy5xdWVyeSl9YCl9XCI+JHtlc2NhcGVIdG1sKG5vZGUucHJvcHMuY29udGVudCl9PC9hPmA7XG5cdFx0XHR9LFxuXG5cdFx0XHRwbGFpbjogKG5vZGUpID0+IHtcblx0XHRcdFx0cmV0dXJuIGA8c3Bhbj4ke3RvSHRtbChub2RlLmNoaWxkcmVuKX08L3NwYW4+YDtcblx0XHRcdH0sXG5cblx0XHRcdHJqTnVtYmVyOiAobm9kZSkgPT4ge1xuXHRcdFx0XHR0cnkge1xuXHRcdFx0XHRcdGNvbnN0IHVybCA9IG5ldyBVUkwobm9kZS5wcm9wcy51cmwpO1xuXHRcdFx0XHRcdHJldHVybiBgPGEgaHJlZj1cIiR7ZXNjYXBlSHRtbCh1cmwuaHJlZil9XCI+JHtlc2NhcGVIdG1sKG5vZGUucHJvcHMucmpOdW1iZXIpfTwvYT5gO1xuXHRcdFx0XHR9IGNhdGNoIChfKSB7XG5cdFx0XHRcdFx0cmV0dXJuIGVzY2FwZUh0bWwobm9kZS5wcm9wcy5yak51bWJlcik7XG5cdFx0XHRcdH1cblx0XHRcdH0sXG5cdFx0fSBzYXRpc2ZpZXMgeyBbSyBpbiBtZm0uTWZtTm9kZVsndHlwZSddXTogKG5vZGU6IG1mbS5Ob2RlVHlwZTxLPikgPT4gc3RyaW5nIH0gYXMgeyBbSyBpbiBtZm0uTWZtTm9kZVsndHlwZSddXTogKG5vZGU6IG1mbS5NZm1Ob2RlKSA9PiBzdHJpbmcgfTtcblxuXHRcdHJldHVybiBgJHt0b0h0bWwobm9kZXMpfSR7ZXh0cmFIdG1sID8/ICcnfWA7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJVUkwiLCJJbmplY3QiLCJJbmplY3RhYmxlIiwiaHRtbFBhcnNlciIsIkRJIiwiaW50ZXJzcGVyc2UiLCJub3JtYWxpemVGb3JTZWFyY2giLCJiaW5kVGhpcyIsImVzY2FwZUh0bWwiLCJ1cmxSZWdleCIsInVybFJlZ2V4RnVsbCIsIk1mbVNlcnZpY2UiLCJjb25maWciLCJmcm9tSHRtbCIsImh0bWwiLCJoYXNodGFnTmFtZXMiLCJyZXBsYWNlIiwibm9ybWFsaXplZEhhc2h0YWdOYW1lcyIsInVuZGVmaW5lZCIsIlNldCIsIm1hcCIsIngiLCJkb2MiLCJwYXJzZSIsInRleHQiLCJuIiwiY2hpbGROb2RlcyIsImFuYWx5emUiLCJ0cmltIiwiZ2V0VGV4dCIsIm5vZGUiLCJUZXh0Tm9kZSIsInRleHRDb250ZW50IiwiSFRNTEVsZW1lbnQiLCJ0YWdOYW1lIiwiam9pbiIsImFuYWx5emVDaGlsZHJlbiIsInR4dCIsInJlbCIsImF0dHJpYnV0ZXMiLCJocmVmIiwiaGFzIiwic3RhcnRzV2l0aCIsInBhcnQiLCJzcGxpdCIsImxlbmd0aCIsImFjY3QiLCJob3N0bmFtZSIsImdlbmVyYXRlTGluayIsIm1hdGNoIiwicnVieSIsImNoaWxkIiwidGVzdCIsInB1c2giLCJydCIsImF0IiwiYmFzZSIsImVuZHNXaXRoIiwic2xpY2UiLCJ0IiwidG9IdG1sIiwibm9kZXMiLCJtZW50aW9uZWRSZW1vdGVVc2VycyIsImV4dHJhSHRtbCIsImNoaWxkcmVuIiwiaGFuZGxlcnMiLCJ0eXBlIiwiZm5EZWZhdWx0IiwiYm9sZCIsInNtYWxsIiwic3RyaWtlIiwiaXRhbGljIiwiZm4iLCJwcm9wcyIsIm5hbWUiLCJkYXRlIiwiRGF0ZSIsInBhcnNlSW50IiwidG9JU09TdHJpbmciLCJfIiwiYmxvY2tDb2RlIiwiY29kZSIsImNlbnRlciIsImVtb2ppQ29kZSIsInVuaWNvZGVFbW9qaSIsImVtb2ppIiwiaGFzaHRhZyIsInVybCIsImVuY29kZVVSSUNvbXBvbmVudCIsImlubGluZUNvZGUiLCJtYXRoSW5saW5lIiwiZm9ybXVsYSIsIm1hdGhCbG9jayIsImxpbmsiLCJtZW50aW9uIiwidXNlcm5hbWUiLCJob3N0IiwicmVtb3RlVXNlckluZm8iLCJmaW5kIiwicmVtb3RlVXNlciIsInRvTG93ZXJDYXNlIiwidXJpIiwic3Vic3RyaW5nIiwicXVvdGUiLCJsaW5lcyIsInNlYXJjaCIsInF1ZXJ5IiwiY29udGVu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