import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "@kitajs/html/jsx-runtime";
/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ import { comment } from "./_.js";
export function InfoCardPage(props) {
    // 変数名をsafeで始めることでエラーをスキップ
    const safeDescription = props.meta.description;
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
                                content: "width=device-width, initial-scale=1"
                            }),
                            /*#__PURE__*/ _jsx("meta", {
                                name: "format-detection",
                                content: "telephone=no, date=no, address=no, email=no, url=no"
                            }),
                            /*#__PURE__*/ _jsx("meta", {
                                name: "application-name",
                                content: "Misskey"
                            }),
                            /*#__PURE__*/ _jsx("title", {
                                safe: true,
                                children: props.meta.name ?? props.config.url
                            }),
                            /*#__PURE__*/ _jsx("link", {
                                rel: "stylesheet",
                                href: "/static-assets/misc/info-card.css"
                            })
                        ]
                    }),
                    /*#__PURE__*/ _jsxs("body", {
                        children: [
                            /*#__PURE__*/ _jsx("a", {
                                id: "a",
                                href: props.config.url,
                                target: "_blank",
                                rel: "noopener noreferrer",
                                children: /*#__PURE__*/ _jsx("header", {
                                    id: "banner",
                                    style: props.meta.bannerUrl != null ? `background-image: url(${props.meta.bannerUrl});` : '',
                                    children: /*#__PURE__*/ _jsx("div", {
                                        id: "title",
                                        safe: true,
                                        children: props.meta.name ?? props.config.url
                                    })
                                })
                            }),
                            /*#__PURE__*/ _jsx("div", {
                                id: "content",
                                children: /*#__PURE__*/ _jsx("div", {
                                    id: "description",
                                    children: safeDescription
                                })
                            })
                        ]
                    })
                ]
            })
        ]
    });
}

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvd2ViL3ZpZXdzL2luZm8tY2FyZC50c3giXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IGNvbW1lbnQsIENvbW1vblByb3BzTWluaW11bSB9IGZyb20gJ0Avc2VydmVyL3dlYi92aWV3cy9fLmpzJztcbmltcG9ydCB0eXBlIHsgTWlNZXRhIH0gZnJvbSAnQC9tb2RlbHMvTWV0YS5qcyc7XG5cbmV4cG9ydCBmdW5jdGlvbiBJbmZvQ2FyZFBhZ2UocHJvcHM6IENvbW1vblByb3BzTWluaW11bTx7XG5cdG1ldGE6IE1pTWV0YTtcbn0+KSB7XG5cdC8vIOWkieaVsOWQjeOCknNhZmXjgaflp4vjgoHjgovjgZPjgajjgafjgqjjg6njg7zjgpLjgrnjgq3jg4Pjg5dcblx0Y29uc3Qgc2FmZURlc2NyaXB0aW9uID0gcHJvcHMubWV0YS5kZXNjcmlwdGlvbjtcblxuXHRyZXR1cm4gKFxuXHRcdDw+XG5cdFx0XHR7JzwhRE9DVFlQRSBodG1sPid9XG5cdFx0XHR7Y29tbWVudH1cblx0XHRcdDxodG1sPlxuXHRcdFx0XHQ8aGVhZD5cblx0XHRcdFx0XHQ8bWV0YSBjaGFyc2V0PVwidXRmLThcIiAvPlxuXHRcdFx0XHRcdDxtZXRhIG5hbWU9XCJ2aWV3cG9ydFwiIGNvbnRlbnQ9XCJ3aWR0aD1kZXZpY2Utd2lkdGgsIGluaXRpYWwtc2NhbGU9MVwiIC8+XG5cdFx0XHRcdFx0PG1ldGEgbmFtZT1cImZvcm1hdC1kZXRlY3Rpb25cIiBjb250ZW50PVwidGVsZXBob25lPW5vLCBkYXRlPW5vLCBhZGRyZXNzPW5vLCBlbWFpbD1ubywgdXJsPW5vXCIgLz5cblx0XHRcdFx0XHQ8bWV0YSBuYW1lPVwiYXBwbGljYXRpb24tbmFtZVwiIGNvbnRlbnQ9XCJNaXNza2V5XCIgLz5cblx0XHRcdFx0XHQ8dGl0bGUgc2FmZT57cHJvcHMubWV0YS5uYW1lID8/IHByb3BzLmNvbmZpZy51cmx9PC90aXRsZT5cblx0XHRcdFx0XHQ8bGluayByZWw9XCJzdHlsZXNoZWV0XCIgaHJlZj1cIi9zdGF0aWMtYXNzZXRzL21pc2MvaW5mby1jYXJkLmNzc1wiIC8+XG5cdFx0XHRcdDwvaGVhZD5cblx0XHRcdFx0PGJvZHk+XG5cdFx0XHRcdFx0PGEgaWQ9XCJhXCIgaHJlZj17cHJvcHMuY29uZmlnLnVybH0gdGFyZ2V0PVwiX2JsYW5rXCIgcmVsPVwibm9vcGVuZXIgbm9yZWZlcnJlclwiPlxuXHRcdFx0XHRcdFx0PGhlYWRlciBpZD1cImJhbm5lclwiIHN0eWxlPXtwcm9wcy5tZXRhLmJhbm5lclVybCAhPSBudWxsID8gYGJhY2tncm91bmQtaW1hZ2U6IHVybCgke3Byb3BzLm1ldGEuYmFubmVyVXJsfSk7YCA6ICcnfT5cblx0XHRcdFx0XHRcdFx0PGRpdiBpZD1cInRpdGxlXCIgc2FmZT57cHJvcHMubWV0YS5uYW1lID8/IHByb3BzLmNvbmZpZy51cmx9PC9kaXY+XG5cdFx0XHRcdFx0XHQ8L2hlYWRlcj5cblx0XHRcdFx0XHQ8L2E+XG5cdFx0XHRcdFx0PGRpdiBpZD1cImNvbnRlbnRcIj5cblx0XHRcdFx0XHRcdDxkaXYgaWQ9XCJkZXNjcmlwdGlvblwiPntzYWZlRGVzY3JpcHRpb259PC9kaXY+XG5cdFx0XHRcdFx0PC9kaXY+XG5cdFx0XHRcdDwvYm9keT5cblx0XHRcdDwvaHRtbD5cblx0XHQ8Lz5cblx0KTtcbn1cbiJdLCJuYW1lcyI6WyJjb21tZW50IiwiSW5mb0NhcmRQYWdlIiwicHJvcHMiLCJzYWZlRGVzY3JpcHRpb24iLCJtZXRhIiwiZGVzY3JpcHRpb24iLCJodG1sIiwiaGVhZCIsImNoYXJzZXQiLCJuYW1lIiwiY29udGVudCIsInRpdGxlIiwic2FmZSIsImNvbmZpZyIsInVybCIsImxpbmsiLCJyZWwiLCJocmVmIiwiYm9keSIsImEiLCJpZCIsInRhcmdldCIsImhlYWRlciIsInN0eWxlIiwiYmFubmVyVXJsIiwiZGl2Il0sIm1hcHBpbmdzIjoiO0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsT0FBTyxRQUE0QixTQUEwQjtBQUd0RSxPQUFPLFNBQVNDLGFBQWFDLEtBRTNCO0lBQ0QsMEJBQTBCO0lBQzFCLE1BQU1DLGtCQUFrQkQsTUFBTUUsSUFBSSxDQUFDQyxXQUFXO0lBRTlDLHFCQUNDOztZQUNFO1lBQ0FMOzBCQUNELE1BQUNNOztrQ0FDQSxNQUFDQzs7MENBQ0EsS0FBQ0g7Z0NBQUtJLFNBQVE7OzBDQUNkLEtBQUNKO2dDQUFLSyxNQUFLO2dDQUFXQyxTQUFROzswQ0FDOUIsS0FBQ047Z0NBQUtLLE1BQUs7Z0NBQW1CQyxTQUFROzswQ0FDdEMsS0FBQ047Z0NBQUtLLE1BQUs7Z0NBQW1CQyxTQUFROzswQ0FDdEMsS0FBQ0M7Z0NBQU1DLElBQUk7MENBQUVWLE1BQU1FLElBQUksQ0FBQ0ssSUFBSSxJQUFJUCxNQUFNVyxNQUFNLENBQUNDLEdBQUc7OzBDQUNoRCxLQUFDQztnQ0FBS0MsS0FBSTtnQ0FBYUMsTUFBSzs7OztrQ0FFN0IsTUFBQ0M7OzBDQUNBLEtBQUNDO2dDQUFFQyxJQUFHO2dDQUFJSCxNQUFNZixNQUFNVyxNQUFNLENBQUNDLEdBQUc7Z0NBQUVPLFFBQU87Z0NBQVNMLEtBQUk7MENBQ3JELGNBQUEsS0FBQ007b0NBQU9GLElBQUc7b0NBQVNHLE9BQU9yQixNQUFNRSxJQUFJLENBQUNvQixTQUFTLElBQUksT0FBTyxDQUFDLHNCQUFzQixFQUFFdEIsTUFBTUUsSUFBSSxDQUFDb0IsU0FBUyxDQUFDLEVBQUUsQ0FBQyxHQUFHOzhDQUM3RyxjQUFBLEtBQUNDO3dDQUFJTCxJQUFHO3dDQUFRUixJQUFJO2tEQUFFVixNQUFNRSxJQUFJLENBQUNLLElBQUksSUFBSVAsTUFBTVcsTUFBTSxDQUFDQyxHQUFHOzs7OzBDQUczRCxLQUFDVztnQ0FBSUwsSUFBRzswQ0FDUCxjQUFBLEtBQUNLO29DQUFJTCxJQUFHOzhDQUFlakI7Ozs7Ozs7OztBQU03QiJ9