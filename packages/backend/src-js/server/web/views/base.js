import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "@kitajs/html/jsx-runtime";
/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ import { comment, defaultDescription } from "./_.js";
import { Splash } from "./_splash.js";
export function Layout(props) {
    const now = Date.now();
    // 変数名をsafeで始めることでエラーをスキップ
    const safeMetaJson = props.metaJson;
    const safeClientCtxJson = props.clientCtxJson;
    return /*#__PURE__*/ _jsxs(_Fragment, {
        children: [
            '<!DOCTYPE html>',
            comment,
            /*#__PURE__*/ _jsxs("html", {
                children: [
                    /*#__PURE__*/ _jsxs("head", {
                        children: [
                            /*#__PURE__*/ _jsx("meta", {
                                charset: "utf-8"
                            }),
                            /*#__PURE__*/ _jsx("meta", {
                                name: "viewport",
                                content: "width=device-width, initial-scale=1, minimum-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover"
                            }),
                            /*#__PURE__*/ _jsx("meta", {
                                name: "format-detection",
                                content: "telephone=no, date=no, address=no, email=no, url=no"
                            }),
                            /*#__PURE__*/ _jsx("meta", {
                                name: "application-name",
                                content: "Misskey"
                            }),
                            /*#__PURE__*/ _jsx("meta", {
                                name: "referer",
                                content: "origin"
                            }),
                            /*#__PURE__*/ _jsx("meta", {
                                name: "theme-color",
                                content: props.themeColor ?? '#86b300'
                            }),
                            /*#__PURE__*/ _jsx("meta", {
                                name: "theme-color-orig",
                                content: props.themeColor ?? '#86b300'
                            }),
                            /*#__PURE__*/ _jsx("meta", {
                                property: "og:site_name",
                                content: props.instanceName || 'Misskey'
                            }),
                            /*#__PURE__*/ _jsx("meta", {
                                property: "instance_url",
                                content: props.instanceUrl
                            }),
                            /*#__PURE__*/ _jsx("link", {
                                rel: "icon",
                                href: props.icon || '/favicon.ico'
                            }),
                            /*#__PURE__*/ _jsx("link", {
                                rel: "apple-touch-icon",
                                href: props.appleTouchIcon || '/apple-touch-icon.png'
                            }),
                            /*#__PURE__*/ _jsx("link", {
                                rel: "manifest",
                                href: "/manifest.json"
                            }),
                            /*#__PURE__*/ _jsx("link", {
                                rel: "search",
                                type: "application/opensearchdescription+xml",
                                title: props.title || 'Misskey',
                                href: `${props.config.url}/opensearch.xml`
                            }),
                            props.serverErrorImageUrl != null ? /*#__PURE__*/ _jsx("link", {
                                rel: "prefetch",
                                as: "image",
                                href: props.serverErrorImageUrl
                            }) : null,
                            props.infoImageUrl != null ? /*#__PURE__*/ _jsx("link", {
                                rel: "prefetch",
                                as: "image",
                                href: props.infoImageUrl
                            }) : null,
                            props.notFoundImageUrl != null ? /*#__PURE__*/ _jsx("link", {
                                rel: "prefetch",
                                as: "image",
                                href: props.notFoundImageUrl
                            }) : null,
                            props.frontendViteFiles == null ? /*#__PURE__*/ _jsx("script", {
                                type: "module",
                                src: "/vite/@vite/client"
                            }) : null,
                            (props.frontendViteFiles?.css ?? []).map((href)=>/*#__PURE__*/ _jsx("link", {
                                    rel: "stylesheet",
                                    href: `/vite/${href}`
                                })),
                            props.titleSlot ?? /*#__PURE__*/ _jsx("title", {
                                safe: true,
                                children: props.title || 'Misskey'
                            }),
                            props.noindex ? /*#__PURE__*/ _jsx("meta", {
                                name: "robots",
                                content: "noindex"
                            }) : null,
                            props.descSlot ?? (props.desc != null ? /*#__PURE__*/ _jsx("meta", {
                                name: "description",
                                content: props.desc || defaultDescription
                            }) : null),
                            props.metaSlot,
                            props.ogSlot ?? /*#__PURE__*/ _jsxs(_Fragment, {
                                children: [
                                    /*#__PURE__*/ _jsx("meta", {
                                        property: "og:title",
                                        content: props.title || 'Misskey'
                                    }),
                                    /*#__PURE__*/ _jsx("meta", {
                                        property: "og:description",
                                        content: props.desc || defaultDescription
                                    }),
                                    props.img != null ? /*#__PURE__*/ _jsx("meta", {
                                        property: "og:image",
                                        content: props.img
                                    }) : null,
                                    /*#__PURE__*/ _jsx("meta", {
                                        property: "twitter:card",
                                        content: "summary"
                                    })
                                ]
                            }),
                            props.frontendBootloaderCss != null ? /*#__PURE__*/ _jsx("style", {
                                safe: true,
                                children: props.frontendBootloaderCss
                            }) : /*#__PURE__*/ _jsx("link", {
                                rel: "stylesheet",
                                href: "/vite/loader/style.css"
                            }),
                            /*#__PURE__*/ _jsxs("script", {
                                children: [
                                    "const VERSION = '",
                                    props.version,
                                    "'; const CLIENT_ENTRY = ",
                                    JSON.stringify(props.frontendViteFiles?.entryJs ?? null),
                                    "; const LANGS = ",
                                    JSON.stringify(props.langs),
                                    ";"
                                ]
                            }),
                            safeMetaJson != null ? /*#__PURE__*/ _jsx("script", {
                                type: "application/json",
                                id: "misskey_meta",
                                "data-generated-at": now,
                                children: safeMetaJson
                            }) : null,
                            safeClientCtxJson != null ? /*#__PURE__*/ _jsx("script", {
                                type: "application/json",
                                id: "misskey_clientCtx",
                                "data-generated-at": now,
                                children: safeClientCtxJson
                            }) : null,
                            props.frontendBootloaderJs != null ? /*#__PURE__*/ _jsx("script", {
                                children: props.frontendBootloaderJs
                            }) : /*#__PURE__*/ _jsx("script", {
                                src: "/vite/loader/boot.js"
                            })
                        ]
                    }),
                    /*#__PURE__*/ _jsxs("body", {
                        children: [
                            /*#__PURE__*/ _jsx("noscript", {
                                children: /*#__PURE__*/ _jsxs("p", {
                                    children: [
                                        "JavaScriptを有効にしてください",
                                        /*#__PURE__*/ _jsx("br", {}),
                                        "Please turn on your JavaScript"
                                    ]
                                })
                            }),
                            /*#__PURE__*/ _jsx(Splash, {
                                icon: props.icon
                            }),
                            props.children
                        ]
                    })
                ]
            })
        ]
    });
}
export { Layout as BasePage };

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvd2ViL3ZpZXdzL2Jhc2UudHN4Il0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBjb21tZW50LCBkZWZhdWx0RGVzY3JpcHRpb24gfSBmcm9tICdAL3NlcnZlci93ZWIvdmlld3MvXy5qcyc7XG5pbXBvcnQgeyBTcGxhc2ggfSBmcm9tICdAL3NlcnZlci93ZWIvdmlld3MvX3NwbGFzaC5qcyc7XG5pbXBvcnQgdHlwZSB7IENvbW1vblByb3BzIH0gZnJvbSAnQC9zZXJ2ZXIvd2ViL3ZpZXdzL18uanMnO1xuaW1wb3J0IHR5cGUgeyBQcm9wc1dpdGhDaGlsZHJlbiwgQ2hpbGRyZW4gfSBmcm9tICdAa2l0YWpzL2h0bWwnO1xuXG5leHBvcnQgZnVuY3Rpb24gTGF5b3V0KHByb3BzOiBQcm9wc1dpdGhDaGlsZHJlbjxDb21tb25Qcm9wczx7XG5cdHRpdGxlPzogc3RyaW5nO1xuXHRub2luZGV4PzogYm9vbGVhbjtcblx0ZGVzYz86IHN0cmluZztcblx0aW1nPzogc3RyaW5nO1xuXHRzZXJ2ZXJFcnJvckltYWdlVXJsPzogc3RyaW5nO1xuXHRpbmZvSW1hZ2VVcmw/OiBzdHJpbmc7XG5cdG5vdEZvdW5kSW1hZ2VVcmw/OiBzdHJpbmc7XG5cdG1ldGFKc29uPzogc3RyaW5nO1xuXHRjbGllbnRDdHhKc29uPzogc3RyaW5nO1xuXG5cdHRpdGxlU2xvdD86IENoaWxkcmVuO1xuXHRkZXNjU2xvdD86IENoaWxkcmVuO1xuXHRtZXRhU2xvdD86IENoaWxkcmVuO1xuXHRvZ1Nsb3Q/OiBDaGlsZHJlbjtcbn0+Pikge1xuXHRjb25zdCBub3cgPSBEYXRlLm5vdygpO1xuXG5cdC8vIOWkieaVsOWQjeOCknNhZmXjgaflp4vjgoHjgovjgZPjgajjgafjgqjjg6njg7zjgpLjgrnjgq3jg4Pjg5dcblx0Y29uc3Qgc2FmZU1ldGFKc29uID0gcHJvcHMubWV0YUpzb247XG5cdGNvbnN0IHNhZmVDbGllbnRDdHhKc29uID0gcHJvcHMuY2xpZW50Q3R4SnNvbjtcblxuXHRyZXR1cm4gKFxuXHRcdDw+XG5cdFx0XHR7JzwhRE9DVFlQRSBodG1sPid9XG5cdFx0XHR7Y29tbWVudH1cblx0XHRcdDxodG1sPlxuXHRcdFx0XHQ8aGVhZD5cblx0XHRcdFx0XHQ8bWV0YSBjaGFyc2V0PVwidXRmLThcIiAvPlxuXHRcdFx0XHRcdDxtZXRhIG5hbWU9XCJ2aWV3cG9ydFwiIGNvbnRlbnQ9XCJ3aWR0aD1kZXZpY2Utd2lkdGgsIGluaXRpYWwtc2NhbGU9MSwgbWluaW11bS1zY2FsZT0xLCBtYXhpbXVtLXNjYWxlPTEsIHVzZXItc2NhbGFibGU9bm8sIHZpZXdwb3J0LWZpdD1jb3ZlclwiIC8+XG5cdFx0XHRcdFx0PG1ldGEgbmFtZT1cImZvcm1hdC1kZXRlY3Rpb25cIiBjb250ZW50PVwidGVsZXBob25lPW5vLCBkYXRlPW5vLCBhZGRyZXNzPW5vLCBlbWFpbD1ubywgdXJsPW5vXCIgLz5cblx0XHRcdFx0XHQ8bWV0YSBuYW1lPVwiYXBwbGljYXRpb24tbmFtZVwiIGNvbnRlbnQ9XCJNaXNza2V5XCIgLz5cblx0XHRcdFx0XHQ8bWV0YSBuYW1lPVwicmVmZXJlclwiIGNvbnRlbnQ9XCJvcmlnaW5cIiAvPlxuXHRcdFx0XHRcdDxtZXRhIG5hbWU9XCJ0aGVtZS1jb2xvclwiIGNvbnRlbnQ9e3Byb3BzLnRoZW1lQ29sb3IgPz8gJyM4NmIzMDAnfSAvPlxuXHRcdFx0XHRcdDxtZXRhIG5hbWU9XCJ0aGVtZS1jb2xvci1vcmlnXCIgY29udGVudD17cHJvcHMudGhlbWVDb2xvciA/PyAnIzg2YjMwMCd9IC8+XG5cdFx0XHRcdFx0PG1ldGEgcHJvcGVydHk9XCJvZzpzaXRlX25hbWVcIiBjb250ZW50PXtwcm9wcy5pbnN0YW5jZU5hbWUgfHwgJ01pc3NrZXknfSAvPlxuXHRcdFx0XHRcdDxtZXRhIHByb3BlcnR5PVwiaW5zdGFuY2VfdXJsXCIgY29udGVudD17cHJvcHMuaW5zdGFuY2VVcmx9IC8+XG5cdFx0XHRcdFx0PGxpbmsgcmVsPVwiaWNvblwiIGhyZWY9e3Byb3BzLmljb24gfHwgJy9mYXZpY29uLmljbyd9IC8+XG5cdFx0XHRcdFx0PGxpbmsgcmVsPVwiYXBwbGUtdG91Y2gtaWNvblwiIGhyZWY9e3Byb3BzLmFwcGxlVG91Y2hJY29uIHx8ICcvYXBwbGUtdG91Y2gtaWNvbi5wbmcnfSAvPlxuXHRcdFx0XHRcdDxsaW5rIHJlbD1cIm1hbmlmZXN0XCIgaHJlZj1cIi9tYW5pZmVzdC5qc29uXCIgLz5cblx0XHRcdFx0XHQ8bGluayByZWw9XCJzZWFyY2hcIiB0eXBlPVwiYXBwbGljYXRpb24vb3BlbnNlYXJjaGRlc2NyaXB0aW9uK3htbFwiIHRpdGxlPXtwcm9wcy50aXRsZSB8fCAnTWlzc2tleSd9IGhyZWY9e2Ake3Byb3BzLmNvbmZpZy51cmx9L29wZW5zZWFyY2gueG1sYH0gLz5cblx0XHRcdFx0XHR7cHJvcHMuc2VydmVyRXJyb3JJbWFnZVVybCAhPSBudWxsID8gPGxpbmsgcmVsPVwicHJlZmV0Y2hcIiBhcz1cImltYWdlXCIgaHJlZj17cHJvcHMuc2VydmVyRXJyb3JJbWFnZVVybH0gLz4gOiBudWxsfVxuXHRcdFx0XHRcdHtwcm9wcy5pbmZvSW1hZ2VVcmwgIT0gbnVsbCA/IDxsaW5rIHJlbD1cInByZWZldGNoXCIgYXM9XCJpbWFnZVwiIGhyZWY9e3Byb3BzLmluZm9JbWFnZVVybH0gLz4gOiBudWxsfVxuXHRcdFx0XHRcdHtwcm9wcy5ub3RGb3VuZEltYWdlVXJsICE9IG51bGwgPyA8bGluayByZWw9XCJwcmVmZXRjaFwiIGFzPVwiaW1hZ2VcIiBocmVmPXtwcm9wcy5ub3RGb3VuZEltYWdlVXJsfSAvPiA6IG51bGx9XG5cblx0XHRcdFx0XHR7cHJvcHMuZnJvbnRlbmRWaXRlRmlsZXMgPT0gbnVsbCA/IDxzY3JpcHQgdHlwZT1cIm1vZHVsZVwiIHNyYz1cIi92aXRlL0B2aXRlL2NsaWVudFwiPjwvc2NyaXB0PiA6IG51bGx9XG5cblx0XHRcdFx0XHR7KHByb3BzLmZyb250ZW5kVml0ZUZpbGVzPy5jc3MgPz8gW10pLm1hcCgoaHJlZikgPT4gKFxuXHRcdFx0XHRcdFx0PGxpbmsgcmVsPVwic3R5bGVzaGVldFwiIGhyZWY9e2Avdml0ZS8ke2hyZWZ9YH0gLz5cblx0XHRcdFx0XHQpKX1cblxuXHRcdFx0XHRcdHtwcm9wcy50aXRsZVNsb3QgPz8gPHRpdGxlIHNhZmU+e3Byb3BzLnRpdGxlIHx8ICdNaXNza2V5J308L3RpdGxlPn1cblxuXHRcdFx0XHRcdHtwcm9wcy5ub2luZGV4ID8gPG1ldGEgbmFtZT1cInJvYm90c1wiIGNvbnRlbnQ9XCJub2luZGV4XCIgLz4gOiBudWxsfVxuXG5cdFx0XHRcdFx0e3Byb3BzLmRlc2NTbG90ID8/IChwcm9wcy5kZXNjICE9IG51bGwgPyA8bWV0YSBuYW1lPVwiZGVzY3JpcHRpb25cIiBjb250ZW50PXtwcm9wcy5kZXNjIHx8IGRlZmF1bHREZXNjcmlwdGlvbn0gLz4gOiBudWxsKX1cblxuXHRcdFx0XHRcdHtwcm9wcy5tZXRhU2xvdH1cblxuXHRcdFx0XHRcdHtwcm9wcy5vZ1Nsb3QgPz8gKFxuXHRcdFx0XHRcdFx0PD5cblx0XHRcdFx0XHRcdFx0PG1ldGEgcHJvcGVydHk9XCJvZzp0aXRsZVwiIGNvbnRlbnQ9e3Byb3BzLnRpdGxlIHx8ICdNaXNza2V5J30gLz5cblx0XHRcdFx0XHRcdFx0PG1ldGEgcHJvcGVydHk9XCJvZzpkZXNjcmlwdGlvblwiIGNvbnRlbnQ9e3Byb3BzLmRlc2MgfHwgZGVmYXVsdERlc2NyaXB0aW9ufSAvPlxuXHRcdFx0XHRcdFx0XHR7cHJvcHMuaW1nICE9IG51bGwgPyA8bWV0YSBwcm9wZXJ0eT1cIm9nOmltYWdlXCIgY29udGVudD17cHJvcHMuaW1nfSAvPiA6IG51bGx9XG5cdFx0XHRcdFx0XHRcdDxtZXRhIHByb3BlcnR5PVwidHdpdHRlcjpjYXJkXCIgY29udGVudD1cInN1bW1hcnlcIiAvPlxuXHRcdFx0XHRcdFx0PC8+XG5cdFx0XHRcdFx0KX1cblxuXHRcdFx0XHRcdHtwcm9wcy5mcm9udGVuZEJvb3Rsb2FkZXJDc3MgIT0gbnVsbCA/IDxzdHlsZSBzYWZlPntwcm9wcy5mcm9udGVuZEJvb3Rsb2FkZXJDc3N9PC9zdHlsZT4gOiA8bGluayByZWw9XCJzdHlsZXNoZWV0XCIgaHJlZj1cIi92aXRlL2xvYWRlci9zdHlsZS5jc3NcIiAvPn1cblxuXHRcdFx0XHRcdDxzY3JpcHQ+XG5cdFx0XHRcdFx0XHRjb25zdCBWRVJTSU9OID0gJ3twcm9wcy52ZXJzaW9ufSc7XG5cdFx0XHRcdFx0XHRjb25zdCBDTElFTlRfRU5UUlkgPSB7SlNPTi5zdHJpbmdpZnkocHJvcHMuZnJvbnRlbmRWaXRlRmlsZXM/LmVudHJ5SnMgPz8gbnVsbCl9O1xuXHRcdFx0XHRcdFx0Y29uc3QgTEFOR1MgPSB7SlNPTi5zdHJpbmdpZnkocHJvcHMubGFuZ3MpfTtcblx0XHRcdFx0XHQ8L3NjcmlwdD5cblxuXHRcdFx0XHRcdHtzYWZlTWV0YUpzb24gIT0gbnVsbCA/IDxzY3JpcHQgdHlwZT1cImFwcGxpY2F0aW9uL2pzb25cIiBpZD1cIm1pc3NrZXlfbWV0YVwiIGRhdGEtZ2VuZXJhdGVkLWF0PXtub3d9PntzYWZlTWV0YUpzb259PC9zY3JpcHQ+IDogbnVsbH1cblx0XHRcdFx0XHR7c2FmZUNsaWVudEN0eEpzb24gIT0gbnVsbCA/IDxzY3JpcHQgdHlwZT1cImFwcGxpY2F0aW9uL2pzb25cIiBpZD1cIm1pc3NrZXlfY2xpZW50Q3R4XCIgZGF0YS1nZW5lcmF0ZWQtYXQ9e25vd30+e3NhZmVDbGllbnRDdHhKc29ufTwvc2NyaXB0PiA6IG51bGx9XG5cblx0XHRcdFx0XHR7cHJvcHMuZnJvbnRlbmRCb290bG9hZGVySnMgIT0gbnVsbCA/IDxzY3JpcHQ+e3Byb3BzLmZyb250ZW5kQm9vdGxvYWRlckpzfTwvc2NyaXB0PiA6IDxzY3JpcHQgc3JjPVwiL3ZpdGUvbG9hZGVyL2Jvb3QuanNcIj48L3NjcmlwdD59XG5cdFx0XHRcdDwvaGVhZD5cblx0XHRcdFx0PGJvZHk+XG5cdFx0XHRcdFx0PG5vc2NyaXB0PlxuXHRcdFx0XHRcdFx0PHA+XG5cdFx0XHRcdFx0XHRcdEphdmFTY3JpcHTjgpLmnInlirnjgavjgZfjgabjgY/jgaDjgZXjgYQ8YnIgLz5cblx0XHRcdFx0XHRcdFx0UGxlYXNlIHR1cm4gb24geW91ciBKYXZhU2NyaXB0XG5cdFx0XHRcdFx0XHQ8L3A+XG5cdFx0XHRcdFx0PC9ub3NjcmlwdD5cblx0XHRcdFx0XHQ8U3BsYXNoIGljb249e3Byb3BzLmljb259IC8+XG5cdFx0XHRcdFx0e3Byb3BzLmNoaWxkcmVufVxuXHRcdFx0XHQ8L2JvZHk+XG5cdFx0XHQ8L2h0bWw+XG5cdFx0PC8+XG5cdCk7XG59XG5cbmV4cG9ydCB7IExheW91dCBhcyBCYXNlUGFnZSB9O1xuXG4iXSwibmFtZXMiOlsiY29tbWVudCIsImRlZmF1bHREZXNjcmlwdGlvbiIsIlNwbGFzaCIsIkxheW91dCIsInByb3BzIiwibm93IiwiRGF0ZSIsInNhZmVNZXRhSnNvbiIsIm1ldGFKc29uIiwic2FmZUNsaWVudEN0eEpzb24iLCJjbGllbnRDdHhKc29uIiwiaHRtbCIsImhlYWQiLCJtZXRhIiwiY2hhcnNldCIsIm5hbWUiLCJjb250ZW50IiwidGhlbWVDb2xvciIsInByb3BlcnR5IiwiaW5zdGFuY2VOYW1lIiwiaW5zdGFuY2VVcmwiLCJsaW5rIiwicmVsIiwiaHJlZiIsImljb24iLCJhcHBsZVRvdWNoSWNvbiIsInR5cGUiLCJ0aXRsZSIsImNvbmZpZyIsInVybCIsInNlcnZlckVycm9ySW1hZ2VVcmwiLCJhcyIsImluZm9JbWFnZVVybCIsIm5vdEZvdW5kSW1hZ2VVcmwiLCJmcm9udGVuZFZpdGVGaWxlcyIsInNjcmlwdCIsInNyYyIsImNzcyIsIm1hcCIsInRpdGxlU2xvdCIsInNhZmUiLCJub2luZGV4IiwiZGVzY1Nsb3QiLCJkZXNjIiwibWV0YVNsb3QiLCJvZ1Nsb3QiLCJpbWciLCJmcm9udGVuZEJvb3Rsb2FkZXJDc3MiLCJzdHlsZSIsInZlcnNpb24iLCJKU09OIiwic3RyaW5naWZ5IiwiZW50cnlKcyIsImxhbmdzIiwiaWQiLCJkYXRhLWdlbmVyYXRlZC1hdCIsImZyb250ZW5kQm9vdGxvYWRlckpzIiwiYm9keSIsIm5vc2NyaXB0IiwicCIsImJyIiwiY2hpbGRyZW4iLCJCYXNlUGFnZSJdLCJtYXBwaW5ncyI6IjtBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE9BQU8sRUFBRUMsa0JBQWtCLFFBQVEsU0FBMEI7QUFDdEUsU0FBU0MsTUFBTSxRQUFRLGVBQWdDO0FBSXZELE9BQU8sU0FBU0MsT0FBT0MsS0FlcEI7SUFDRixNQUFNQyxNQUFNQyxLQUFLRCxHQUFHO0lBRXBCLDBCQUEwQjtJQUMxQixNQUFNRSxlQUFlSCxNQUFNSSxRQUFRO0lBQ25DLE1BQU1DLG9CQUFvQkwsTUFBTU0sYUFBYTtJQUU3QyxxQkFDQzs7WUFDRTtZQUNBVjswQkFDRCxNQUFDVzs7a0NBQ0EsTUFBQ0M7OzBDQUNBLEtBQUNDO2dDQUFLQyxTQUFROzswQ0FDZCxLQUFDRDtnQ0FBS0UsTUFBSztnQ0FBV0MsU0FBUTs7MENBQzlCLEtBQUNIO2dDQUFLRSxNQUFLO2dDQUFtQkMsU0FBUTs7MENBQ3RDLEtBQUNIO2dDQUFLRSxNQUFLO2dDQUFtQkMsU0FBUTs7MENBQ3RDLEtBQUNIO2dDQUFLRSxNQUFLO2dDQUFVQyxTQUFROzswQ0FDN0IsS0FBQ0g7Z0NBQUtFLE1BQUs7Z0NBQWNDLFNBQVNaLE1BQU1hLFVBQVUsSUFBSTs7MENBQ3RELEtBQUNKO2dDQUFLRSxNQUFLO2dDQUFtQkMsU0FBU1osTUFBTWEsVUFBVSxJQUFJOzswQ0FDM0QsS0FBQ0o7Z0NBQUtLLFVBQVM7Z0NBQWVGLFNBQVNaLE1BQU1lLFlBQVksSUFBSTs7MENBQzdELEtBQUNOO2dDQUFLSyxVQUFTO2dDQUFlRixTQUFTWixNQUFNZ0IsV0FBVzs7MENBQ3hELEtBQUNDO2dDQUFLQyxLQUFJO2dDQUFPQyxNQUFNbkIsTUFBTW9CLElBQUksSUFBSTs7MENBQ3JDLEtBQUNIO2dDQUFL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