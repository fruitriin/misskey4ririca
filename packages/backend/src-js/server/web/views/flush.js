import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "@kitajs/html/jsx-runtime";
/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ export function FlushPage(props) {
    return /*#__PURE__*/ _jsxs(_Fragment, {
        children: [
            '<!DOCTYPE html>',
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
                                children: "Clear preferences and cache"
                            })
                        ]
                    }),
                    /*#__PURE__*/ _jsxs("body", {
                        children: [
                            /*#__PURE__*/ _jsx("div", {
                                id: "msg"
                            }),
                            /*#__PURE__*/ _jsx("script", {
                                src: "/static-assets/misc/flush.js"
                            })
                        ]
                    })
                ]
            })
        ]
    });
}

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvd2ViL3ZpZXdzL2ZsdXNoLnRzeCJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuZXhwb3J0IGZ1bmN0aW9uIEZsdXNoUGFnZShwcm9wcz86IHt9KSB7XG5cdHJldHVybiAoXG5cdFx0PD5cblx0XHRcdHsnPCFET0NUWVBFIGh0bWw+J31cblx0XHRcdDxodG1sPlxuXHRcdFx0XHQ8aGVhZD5cblx0XHRcdFx0XHQ8bWV0YSBjaGFyc2V0PVwidXRmLThcIiAvPlxuXHRcdFx0XHRcdDxtZXRhIG5hbWU9XCJ2aWV3cG9ydFwiIGNvbnRlbnQ9XCJ3aWR0aD1kZXZpY2Utd2lkdGgsIGluaXRpYWwtc2NhbGU9MVwiIC8+XG5cdFx0XHRcdFx0PG1ldGEgbmFtZT1cImZvcm1hdC1kZXRlY3Rpb25cIiBjb250ZW50PVwidGVsZXBob25lPW5vLCBkYXRlPW5vLCBhZGRyZXNzPW5vLCBlbWFpbD1ubywgdXJsPW5vXCIgLz5cblx0XHRcdFx0XHQ8bWV0YSBuYW1lPVwiYXBwbGljYXRpb24tbmFtZVwiIGNvbnRlbnQ9XCJNaXNza2V5XCIgLz5cblx0XHRcdFx0XHQ8dGl0bGU+Q2xlYXIgcHJlZmVyZW5jZXMgYW5kIGNhY2hlPC90aXRsZT5cblx0XHRcdFx0PC9oZWFkPlxuXHRcdFx0XHQ8Ym9keT5cblx0XHRcdFx0XHQ8ZGl2IGlkPVwibXNnXCI+PC9kaXY+XG5cdFx0XHRcdFx0PHNjcmlwdCBzcmM9XCIvc3RhdGljLWFzc2V0cy9taXNjL2ZsdXNoLmpzXCI+PC9zY3JpcHQ+XG5cdFx0XHRcdDwvYm9keT5cblx0XHRcdDwvaHRtbD5cblx0XHQ8Lz5cblx0KTtcbn1cbiJdLCJuYW1lcyI6WyJGbHVzaFBhZ2UiLCJwcm9wcyIsImh0bWwiLCJoZWFkIiwibWV0YSIsImNoYXJzZXQiLCJuYW1lIiwiY29udGVudCIsInRpdGxlIiwiYm9keSIsImRpdiIsImlkIiwic2NyaXB0Iiwic3JjIl0sIm1hcHBpbmdzIjoiO0FBQUE7OztDQUdDLEdBRUQsT0FBTyxTQUFTQSxVQUFVQyxLQUFVO0lBQ25DLHFCQUNDOztZQUNFOzBCQUNELE1BQUNDOztrQ0FDQSxNQUFDQzs7MENBQ0EsS0FBQ0M7Z0NBQUtDLFNBQVE7OzBDQUNkLEtBQUNEO2dDQUFLRSxNQUFLO2dDQUFXQyxTQUFROzswQ0FDOUIsS0FBQ0g7Z0NBQUtFLE1BQUs7Z0NBQW1CQyxTQUFROzswQ0FDdEMsS0FBQ0g7Z0NBQUtFLE1BQUs7Z0NBQW1CQyxTQUFROzswQ0FDdEMsS0FBQ0M7MENBQU07Ozs7a0NBRVIsTUFBQ0M7OzBDQUNBLEtBQUNDO2dDQUFJQyxJQUFHOzswQ0FDUixLQUFDQztnQ0FBT0MsS0FBSTs7Ozs7Ozs7QUFLakIifQ==