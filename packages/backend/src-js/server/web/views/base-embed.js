import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "@kitajs/html/jsx-runtime";
/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ import { comment } from "./_.js";
import { Splash } from "./_splash.js";
export function BaseEmbed(props) {
    const now = Date.now();
    // 変数名をsafeで始めることでエラーをスキップ
    const safeMetaJson = props.metaJson;
    const safeEmbedCtxJson = props.embedCtxJson;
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
                                href: props.icon ?? '/favicon.ico'
                            }),
                            /*#__PURE__*/ _jsx("link", {
                                rel: "apple-touch-icon",
                                href: props.appleTouchIcon ?? '/apple-touch-icon.png'
                            }),
                            props.frontendEmbedViteFiles == null ? /*#__PURE__*/ _jsx("script", {
                                type: "module",
                                src: "/embed_vite/@vite/client"
                            }) : null,
                            (props.frontendEmbedViteFiles?.css ?? []).map((href)=>/*#__PURE__*/ _jsx("link", {
                                    rel: "stylesheet",
                                    href: `/embed_vite/${href}`
                                })),
                            props.titleSlot ?? /*#__PURE__*/ _jsx("title", {
                                safe: true,
                                children: props.title || 'Misskey'
                            }),
                            props.metaSlot,
                            /*#__PURE__*/ _jsx("meta", {
                                name: "robots",
                                content: "noindex"
                            }),
                            props.frontendEmbedBootloaderCss != null ? /*#__PURE__*/ _jsx("style", {
                                safe: true,
                                children: props.frontendEmbedBootloaderCss
                            }) : /*#__PURE__*/ _jsx("link", {
                                rel: "stylesheet",
                                href: "/embed_vite/loader/style.css"
                            }),
                            /*#__PURE__*/ _jsxs("script", {
                                children: [
                                    "const VERSION = '",
                                    props.version,
                                    "'; const CLIENT_ENTRY = ",
                                    JSON.stringify(props.frontendEmbedViteFiles?.entryJs ?? null),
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
                            safeEmbedCtxJson != null ? /*#__PURE__*/ _jsx("script", {
                                type: "application/json",
                                id: "misskey_embedCtx",
                                "data-generated-at": now,
                                children: safeEmbedCtxJson
                            }) : null,
                            props.frontendEmbedBootloaderJs != null ? /*#__PURE__*/ _jsx("script", {
                                children: props.frontendEmbedBootloaderJs
                            }) : /*#__PURE__*/ _jsx("script", {
                                src: "/embed_vite/loader/boot.js"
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

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvd2ViL3ZpZXdzL2Jhc2UtZW1iZWQudHN4Il0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBjb21tZW50IH0gZnJvbSAnQC9zZXJ2ZXIvd2ViL3ZpZXdzL18uanMnO1xuaW1wb3J0IHR5cGUgeyBDb21tb25Qcm9wcyB9IGZyb20gJ0Avc2VydmVyL3dlYi92aWV3cy9fLmpzJztcbmltcG9ydCB7IFNwbGFzaCB9IGZyb20gJ0Avc2VydmVyL3dlYi92aWV3cy9fc3BsYXNoLmpzJztcbmltcG9ydCB0eXBlIHsgUHJvcHNXaXRoQ2hpbGRyZW4sIENoaWxkcmVuIH0gZnJvbSAnQGtpdGFqcy9odG1sJztcblxuZXhwb3J0IGZ1bmN0aW9uIEJhc2VFbWJlZChwcm9wczogUHJvcHNXaXRoQ2hpbGRyZW48Q29tbW9uUHJvcHM8e1xuXHR0aXRsZT86IHN0cmluZztcblx0bm9pbmRleD86IGJvb2xlYW47XG5cdGRlc2M/OiBzdHJpbmc7XG5cdGltZz86IHN0cmluZztcblx0c2VydmVyRXJyb3JJbWFnZVVybD86IHN0cmluZztcblx0aW5mb0ltYWdlVXJsPzogc3RyaW5nO1xuXHRub3RGb3VuZEltYWdlVXJsPzogc3RyaW5nO1xuXHRtZXRhSnNvbj86IHN0cmluZztcblx0ZW1iZWRDdHhKc29uPzogc3RyaW5nO1xuXG5cdHRpdGxlU2xvdD86IENoaWxkcmVuO1xuXHRtZXRhU2xvdD86IENoaWxkcmVuO1xufT4+KSB7XG5cdGNvbnN0IG5vdyA9IERhdGUubm93KCk7XG5cblx0Ly8g5aSJ5pWw5ZCN44KSc2FmZeOBp+Wni+OCgeOCi+OBk+OBqOOBp+OCqOODqeODvOOCkuOCueOCreODg+ODl1xuXHRjb25zdCBzYWZlTWV0YUpzb24gPSBwcm9wcy5tZXRhSnNvbjtcblx0Y29uc3Qgc2FmZUVtYmVkQ3R4SnNvbiA9IHByb3BzLmVtYmVkQ3R4SnNvbjtcblxuXHRyZXR1cm4gKFxuXHRcdDw+XG5cdFx0XHR7JzwhRE9DVFlQRSBodG1sPid9XG5cdFx0XHR7Y29tbWVudH1cblx0XHRcdDxodG1sPlxuXHRcdFx0XHQ8aGVhZD5cblx0XHRcdFx0XHQ8bWV0YSBjaGFyc2V0PVwidXRmLThcIiAvPlxuXHRcdFx0XHRcdDxtZXRhIG5hbWU9XCJ2aWV3cG9ydFwiIGNvbnRlbnQ9XCJ3aWR0aD1kZXZpY2Utd2lkdGgsIGluaXRpYWwtc2NhbGU9MSwgbWluaW11bS1zY2FsZT0xLCBtYXhpbXVtLXNjYWxlPTEsIHVzZXItc2NhbGFibGU9bm8sIHZpZXdwb3J0LWZpdD1jb3ZlclwiIC8+XG5cdFx0XHRcdFx0PG1ldGEgbmFtZT1cImZvcm1hdC1kZXRlY3Rpb25cIiBjb250ZW50PVwidGVsZXBob25lPW5vLCBkYXRlPW5vLCBhZGRyZXNzPW5vLCBlbWFpbD1ubywgdXJsPW5vXCIgLz5cblx0XHRcdFx0XHQ8bWV0YSBuYW1lPVwiYXBwbGljYXRpb24tbmFtZVwiIGNvbnRlbnQ9XCJNaXNza2V5XCIgLz5cblx0XHRcdFx0XHQ8bWV0YSBuYW1lPVwicmVmZXJlclwiIGNvbnRlbnQ9XCJvcmlnaW5cIiAvPlxuXHRcdFx0XHRcdDxtZXRhIG5hbWU9XCJ0aGVtZS1jb2xvclwiIGNvbnRlbnQ9e3Byb3BzLnRoZW1lQ29sb3IgPz8gJyM4NmIzMDAnfSAvPlxuXHRcdFx0XHRcdDxtZXRhIG5hbWU9XCJ0aGVtZS1jb2xvci1vcmlnXCIgY29udGVudD17cHJvcHMudGhlbWVDb2xvciA/PyAnIzg2YjMwMCd9IC8+XG5cdFx0XHRcdFx0PG1ldGEgcHJvcGVydHk9XCJvZzpzaXRlX25hbWVcIiBjb250ZW50PXtwcm9wcy5pbnN0YW5jZU5hbWUgfHwgJ01pc3NrZXknfSAvPlxuXHRcdFx0XHRcdDxtZXRhIHByb3BlcnR5PVwiaW5zdGFuY2VfdXJsXCIgY29udGVudD17cHJvcHMuaW5zdGFuY2VVcmx9IC8+XG5cdFx0XHRcdFx0PGxpbmsgcmVsPVwiaWNvblwiIGhyZWY9e3Byb3BzLmljb24gPz8gJy9mYXZpY29uLmljbyd9IC8+XG5cdFx0XHRcdFx0PGxpbmsgcmVsPVwiYXBwbGUtdG91Y2gtaWNvblwiIGhyZWY9e3Byb3BzLmFwcGxlVG91Y2hJY29uID8/ICcvYXBwbGUtdG91Y2gtaWNvbi5wbmcnfSAvPlxuXG5cdFx0XHRcdFx0e3Byb3BzLmZyb250ZW5kRW1iZWRWaXRlRmlsZXMgPT0gbnVsbCA/IDxzY3JpcHQgdHlwZT1cIm1vZHVsZVwiIHNyYz1cIi9lbWJlZF92aXRlL0B2aXRlL2NsaWVudFwiPjwvc2NyaXB0PiA6IG51bGx9XG5cblx0XHRcdFx0XHR7KHByb3BzLmZyb250ZW5kRW1iZWRWaXRlRmlsZXM/LmNzcyA/PyBbXSkubWFwKChocmVmKSA9PiAoXG5cdFx0XHRcdFx0XHQ8bGluayByZWw9XCJzdHlsZXNoZWV0XCIgaHJlZj17YC9lbWJlZF92aXRlLyR7aHJlZn1gfSAvPlxuXHRcdFx0XHRcdCkpfVxuXG5cdFx0XHRcdFx0e3Byb3BzLnRpdGxlU2xvdCA/PyA8dGl0bGUgc2FmZT57cHJvcHMudGl0bGUgfHwgJ01pc3NrZXknfTwvdGl0bGU+fVxuXG5cdFx0XHRcdFx0e3Byb3BzLm1ldGFTbG90fVxuXG5cdFx0XHRcdFx0PG1ldGEgbmFtZT1cInJvYm90c1wiIGNvbnRlbnQ9XCJub2luZGV4XCIgLz5cblxuXHRcdFx0XHRcdHtwcm9wcy5mcm9udGVuZEVtYmVkQm9vdGxvYWRlckNzcyAhPSBudWxsID8gPHN0eWxlIHNhZmU+e3Byb3BzLmZyb250ZW5kRW1iZWRCb290bG9hZGVyQ3NzfTwvc3R5bGU+IDogPGxpbmsgcmVsPVwic3R5bGVzaGVldFwiIGhyZWY9XCIvZW1iZWRfdml0ZS9sb2FkZXIvc3R5bGUuY3NzXCIgLz59XG5cblx0XHRcdFx0XHQ8c2NyaXB0PlxuXHRcdFx0XHRcdFx0Y29uc3QgVkVSU0lPTiA9ICd7cHJvcHMudmVyc2lvbn0nO1xuXHRcdFx0XHRcdFx0Y29uc3QgQ0xJRU5UX0VOVFJZID0ge0pTT04uc3RyaW5naWZ5KHByb3BzLmZyb250ZW5kRW1iZWRWaXRlRmlsZXM/LmVudHJ5SnMgPz8gbnVsbCl9O1xuXHRcdFx0XHRcdFx0Y29uc3QgTEFOR1MgPSB7SlNPTi5zdHJpbmdpZnkocHJvcHMubGFuZ3MpfTtcblx0XHRcdFx0XHQ8L3NjcmlwdD5cblxuXHRcdFx0XHRcdHtzYWZlTWV0YUpzb24gIT0gbnVsbCA/IDxzY3JpcHQgdHlwZT1cImFwcGxpY2F0aW9uL2pzb25cIiBpZD1cIm1pc3NrZXlfbWV0YVwiIGRhdGEtZ2VuZXJhdGVkLWF0PXtub3d9PntzYWZlTWV0YUpzb259PC9zY3JpcHQ+IDogbnVsbH1cblx0XHRcdFx0XHR7c2FmZUVtYmVkQ3R4SnNvbiAhPSBudWxsID8gPHNjcmlwdCB0eXBlPVwiYXBwbGljYXRpb24vanNvblwiIGlkPVwibWlzc2tleV9lbWJlZEN0eFwiIGRhdGEtZ2VuZXJhdGVkLWF0PXtub3d9PntzYWZlRW1iZWRDdHhKc29ufTwvc2NyaXB0PiA6IG51bGx9XG5cblx0XHRcdFx0XHR7cHJvcHMuZnJvbnRlbmRFbWJlZEJvb3Rsb2FkZXJKcyAhPSBudWxsID8gPHNjcmlwdD57cHJvcHMuZnJvbnRlbmRFbWJlZEJvb3Rsb2FkZXJKc308L3NjcmlwdD4gOiA8c2NyaXB0IHNyYz1cIi9lbWJlZF92aXRlL2xvYWRlci9ib290LmpzXCI+PC9zY3JpcHQ+fVxuXHRcdFx0XHQ8L2hlYWQ+XG5cdFx0XHRcdDxib2R5PlxuXHRcdFx0XHRcdDxub3NjcmlwdD5cblx0XHRcdFx0XHRcdDxwPlxuXHRcdFx0XHRcdFx0XHRKYXZhU2NyaXB044KS5pyJ5Yq544Gr44GX44Gm44GP44Gg44GV44GEPGJyIC8+XG5cdFx0XHRcdFx0XHRcdFBsZWFzZSB0dXJuIG9uIHlvdXIgSmF2YVNjcmlwdFxuXHRcdFx0XHRcdFx0PC9wPlxuXHRcdFx0XHRcdDwvbm9zY3JpcHQ+XG5cdFx0XHRcdFx0PFNwbGFzaCBpY29uPXtwcm9wcy5pY29ufSAvPlxuXHRcdFx0XHRcdHtwcm9wcy5jaGlsZHJlbn1cblx0XHRcdFx0PC9ib2R5PlxuXHRcdFx0PC9odG1sPlxuXHRcdDwvPlxuXHQpO1xufVxuXG4iXSwibmFtZXMiOlsiY29tbWVudCIsIlNwbGFzaCIsIkJhc2VFbWJlZCIsInByb3BzIiwibm93IiwiRGF0ZSIsInNhZmVNZXRhSnNvbiIsIm1ldGFKc29uIiwic2FmZUVtYmVkQ3R4SnNvbiIsImVtYmVkQ3R4SnNvbiIsImh0bWwiLCJoZWFkIiwibWV0YSIsImNoYXJzZXQiLCJuYW1lIiwiY29udGVudCIsInRoZW1lQ29sb3IiLCJwcm9wZXJ0eSIsImluc3RhbmNlTmFtZSIsImluc3RhbmNlVXJsIiwibGluayIsInJlbCIsImhyZWYiLCJpY29uIiwiYXBwbGVUb3VjaEljb24iLCJmcm9udGVuZEVtYmVkVml0ZUZpbGVzIiwic2NyaXB0IiwidHlwZSIsInNyYyIsImNzcyIsIm1hcCIsInRpdGxlU2xvdCIsInRpdGxlIiwic2FmZSIsIm1ldGFTbG90IiwiZnJvbnRlbmRFbWJlZEJvb3Rsb2FkZXJDc3MiLCJzdHlsZSIsInZlcnNpb24iLCJKU09OIiwic3RyaW5naWZ5IiwiZW50cnlKcyIsImxhbmdzIiwiaWQiLCJkYXRhLWdlbmVyYXRlZC1hdCIsImZyb250ZW5kRW1iZWRCb290bG9hZGVySnMiLCJib2R5Iiwibm9zY3JpcHQiLCJwIiwiYnIiLCJjaGlsZHJlbiJdLCJtYXBwaW5ncyI6IjtBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE9BQU8sUUFBUSxTQUEwQjtBQUVsRCxTQUFTQyxNQUFNLFFBQVEsZUFBZ0M7QUFHdkQsT0FBTyxTQUFTQyxVQUFVQyxLQWF2QjtJQUNGLE1BQU1DLE1BQU1DLEtBQUtELEdBQUc7SUFFcEIsMEJBQTBCO0lBQzFCLE1BQU1FLGVBQWVILE1BQU1JLFFBQVE7SUFDbkMsTUFBTUMsbUJBQW1CTCxNQUFNTSxZQUFZO0lBRTNDLHFCQUNDOztZQUNFO1lBQ0FUOzBCQUNELE1BQUNVOztrQ0FDQSxNQUFDQzs7MENBQ0EsS0FBQ0M7Z0NBQUtDLFNBQVE7OzBDQUNkLEtBQUNEO2dDQUFLRSxNQUFLO2dDQUFXQyxTQUFROzswQ0FDOUIsS0FBQ0g7Z0NBQUtFLE1BQUs7Z0NBQW1CQyxTQUFROzswQ0FDdEMsS0FBQ0g7Z0NBQUtFLE1BQUs7Z0NBQW1CQyxTQUFROzswQ0FDdEMsS0FBQ0g7Z0NBQUtFLE1BQUs7Z0NBQVVDLFNBQVE7OzBDQUM3QixLQUFDSDtnQ0FBS0UsTUFBSztnQ0FBY0MsU0FBU1osTUFBTWEsVUFBVSxJQUFJOzswQ0FDdEQsS0FBQ0o7Z0NBQUtFLE1BQUs7Z0NBQW1CQyxTQUFTWixNQUFNYSxVQUFVLElBQUk7OzBDQUMzRCxLQUFDSjtnQ0FBS0ssVUFBUztnQ0FBZUYsU0FBU1osTUFBTWUsWUFBWSxJQUFJOzswQ0FDN0QsS0FBQ047Z0NBQUtLLFVBQVM7Z0NBQWVGLFNBQVNaLE1BQU1nQixXQUFXOzswQ0FDeEQsS0FBQ0M7Z0NBQUtDLEtBQUk7Z0NBQU9DLE1BQU1uQixNQUFNb0IsSUFBSSxJQUFJOzswQ0FDckMsS0FBQ0g7Z0NBQUtDLEtBQUk7Z0NBQW1CQyxNQUFNbkIsTUFBTXFCLGNBQWMsSUFBSTs7NEJBRTFEckIsTUFBTXNCLHNCQUFzQixJQUFJLHFCQUFPLEtBQUNDO2dDQUFPQyxNQUFLO2dDQUFTQyxLQUFJO2lDQUF1Qzs0QkFFdkd6QixDQUFBQSxNQUFNc0Isc0JBQXNCLEVBQUVJLE9BQU8sRUFBRSxBQUFELEVBQUdDLEdBQUcsQ0FBQyxDQUFDUixxQkFDL0MsS0FBQ0Y7b0NBQUtDLEtBQUk7b0NBQWFDLE1BQU0sQ0FBQyxZQUFZLEVBQUVBLE1BQU07OzRCQUdsRG5CLE1BQU00QixTQUFTLGtCQUFJLEtBQUNDO2dDQUFNQyxJQUFJOzBDQUFFOUIsTUFBTTZCLEtBQUssSUFBSTs7NEJBRS9DN0IsTUFBTStCLFFBQVE7MENBRWYsS0FBQ3RCO2dDQUFLRSxNQUFLO2dDQUFTQyxTQUFROzs0QkFFM0JaLE1BQU1nQywwQkFBMEIsSUFBSSxxQkFBTyxLQUFDQztnQ0FBTUgsSUFBSTswQ0FBRTlCLE1BQU1nQywwQkFBMEI7K0NBQVksS0FBQ2Y7Z0NBQUtDLEtBQUk7Z0NBQWFDLE1BQUs7OzBDQUVqSSxNQUFDSTs7b0NBQU87b0NBQ1d2QixNQUFNa0MsT0FBTztvQ0FBQztvQ0FDVkMsS0FBS0MsU0FBUyxDQUFDcEMsTUFBTXNCLHNCQUFzQixFQUFFZSxXQUFXO29DQUFNO29DQUNyRUYsS0FBS0MsU0FBUyxDQUFDcEMsTUFBTXNDLEtBQUs7b0NBQUU7Ozs0QkFHM0NuQyxnQkFBZ0IscUJBQU8sS0FBQ29CO2dDQUFPQyxNQUFLO2dDQUFtQmUsSUFBRztnQ0FBZUMscUJBQW1CdkM7MENBQU1FO2lDQUF5Qjs0QkFDM0hFLG9CQUFvQixxQkFBTyxLQUFDa0I7Z0NBQU9DLE1BQUs7Z0NBQW1CZSxJQUFHO2dDQUFtQkMscUJBQW1CdkM7MENBQU1JO2lDQUE2Qjs0QkFFdklMLE1BQU15Qyx5QkFBeUIsSUFBSSxxQkFBTyxLQUFDbEI7MENBQVF2QixNQUFNeUMseUJBQXlCOytDQUFhLEtBQUNsQjtnQ0FBT0UsS0FBSTs7OztrQ0FFN0csTUFBQ2lCOzswQ0FDQSxLQUFDQzswQ0FDQSxjQUFBLE1BQUNDOzt3Q0FBRTtzREFDa0IsS0FBQ0M7d0NBQUs7Ozs7MENBSTVCLEtBQUMvQztnQ0FBT3NCLE1BQU1wQixNQUFNb0IsSUFBSTs7NEJBQ3ZCcEIsTUFBTThDLFFBQVE7Ozs7Ozs7QUFLcEIifQ==