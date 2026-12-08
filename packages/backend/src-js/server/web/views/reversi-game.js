/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "@kitajs/html/jsx-runtime";
import { Layout } from "./base.js";
export function ReversiGamePage(props) {
    const title = `${props.reversiGame.user1.username} vs ${props.reversiGame.user2.username}`;
    const description = `⚫⚪Misskey Reversi⚪⚫`;
    function ogBlock() {
        return /*#__PURE__*/ _jsxs(_Fragment, {
            children: [
                /*#__PURE__*/ _jsx("meta", {
                    property: "og:type",
                    content: "article"
                }),
                /*#__PURE__*/ _jsx("meta", {
                    property: "og:title",
                    content: title
                }),
                /*#__PURE__*/ _jsx("meta", {
                    property: "og:description",
                    content: description
                }),
                /*#__PURE__*/ _jsx("meta", {
                    property: "og:url",
                    content: `${props.config.url}/reversi/g/${props.reversiGame.id}`
                }),
                /*#__PURE__*/ _jsx("meta", {
                    property: "twitter:card",
                    content: "summary"
                })
            ]
        });
    }
    return /*#__PURE__*/ _jsx(Layout, {
        ...props,
        title: `${title} | ${props.instanceName}`,
        desc: description,
        ogSlot: ogBlock()
    });
}

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvd2ViL3ZpZXdzL3JldmVyc2ktZ2FtZS50c3giXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB0eXBlIHsgUGFja2VkIH0gZnJvbSAnQC9taXNjL2pzb24tc2NoZW1hLmpzJztcbmltcG9ydCB0eXBlIHsgQ29tbW9uUHJvcHMgfSBmcm9tICdAL3NlcnZlci93ZWIvdmlld3MvXy5qcyc7XG5pbXBvcnQgeyBMYXlvdXQgfSBmcm9tICdAL3NlcnZlci93ZWIvdmlld3MvYmFzZS5qcyc7XG5cbmV4cG9ydCBmdW5jdGlvbiBSZXZlcnNpR2FtZVBhZ2UocHJvcHM6IENvbW1vblByb3BzPHtcblx0cmV2ZXJzaUdhbWU6IFBhY2tlZDwnUmV2ZXJzaUdhbWVEZXRhaWxlZCc+O1xufT4pIHtcblx0Y29uc3QgdGl0bGUgPSBgJHtwcm9wcy5yZXZlcnNpR2FtZS51c2VyMS51c2VybmFtZX0gdnMgJHtwcm9wcy5yZXZlcnNpR2FtZS51c2VyMi51c2VybmFtZX1gO1xuXHRjb25zdCBkZXNjcmlwdGlvbiA9IGDimqvimqpNaXNza2V5IFJldmVyc2nimqrimqtgO1xuXG5cdGZ1bmN0aW9uIG9nQmxvY2soKSB7XG5cdFx0cmV0dXJuIChcblx0XHRcdDw+XG5cdFx0XHRcdDxtZXRhIHByb3BlcnR5PVwib2c6dHlwZVwiIGNvbnRlbnQ9XCJhcnRpY2xlXCIgLz5cblx0XHRcdFx0PG1ldGEgcHJvcGVydHk9XCJvZzp0aXRsZVwiIGNvbnRlbnQ9e3RpdGxlfSAvPlxuXHRcdFx0XHQ8bWV0YSBwcm9wZXJ0eT1cIm9nOmRlc2NyaXB0aW9uXCIgY29udGVudD17ZGVzY3JpcHRpb259IC8+XG5cdFx0XHRcdDxtZXRhIHByb3BlcnR5PVwib2c6dXJsXCIgY29udGVudD17YCR7cHJvcHMuY29uZmlnLnVybH0vcmV2ZXJzaS9nLyR7cHJvcHMucmV2ZXJzaUdhbWUuaWR9YH0gLz5cblx0XHRcdFx0PG1ldGEgcHJvcGVydHk9XCJ0d2l0dGVyOmNhcmRcIiBjb250ZW50PVwic3VtbWFyeVwiIC8+XG5cdFx0XHQ8Lz5cblx0XHQpO1xuXHR9XG5cblx0cmV0dXJuIChcblx0XHQ8TGF5b3V0XG5cdFx0XHR7Li4ucHJvcHN9XG5cdFx0XHR0aXRsZT17YCR7dGl0bGV9IHwgJHtwcm9wcy5pbnN0YW5jZU5hbWV9YH1cblx0XHRcdGRlc2M9e2Rlc2NyaXB0aW9ufVxuXHRcdFx0b2dTbG90PXtvZ0Jsb2NrKCl9XG5cdFx0PlxuXHRcdDwvTGF5b3V0PlxuXHQpO1xufVxuIl0sIm5hbWVzIjpbIkxheW91dCIsIlJldmVyc2lHYW1lUGFnZSIsInByb3BzIiwidGl0bGUiLCJyZXZlcnNpR2FtZSIsInVzZXIxIiwidXNlcm5hbWUiLCJ1c2VyMiIsImRlc2NyaXB0aW9uIiwib2dCbG9jayIsIm1ldGEiLCJwcm9wZXJ0eSIsImNvbnRlbnQiLCJjb25maWciLCJ1cmwiLCJpZCIsImluc3RhbmNlTmFtZSIsImRlc2MiLCJvZ1Nsb3QiXSwibWFwcGluZ3MiOiJBQUFBOzs7Q0FHQztBQUlELFNBQVNBLE1BQU0sUUFBUSxZQUE2QjtBQUVwRCxPQUFPLFNBQVNDLGdCQUFnQkMsS0FFOUI7SUFDRCxNQUFNQyxRQUFRLEdBQUdELE1BQU1FLFdBQVcsQ0FBQ0MsS0FBSyxDQUFDQyxRQUFRLENBQUMsSUFBSSxFQUFFSixNQUFNRSxXQUFXLENBQUNHLEtBQUssQ0FBQ0QsUUFBUSxFQUFFO0lBQzFGLE1BQU1FLGNBQWMsQ0FBQyxtQkFBbUIsQ0FBQztJQUV6QyxTQUFTQztRQUNSLHFCQUNDOzs4QkFDQyxLQUFDQztvQkFBS0MsVUFBUztvQkFBVUMsU0FBUTs7OEJBQ2pDLEtBQUNGO29CQUFLQyxVQUFTO29CQUFXQyxTQUFTVDs7OEJBQ25DLEtBQUNPO29CQUFLQyxVQUFTO29CQUFpQkMsU0FBU0o7OzhCQUN6QyxLQUFDRTtvQkFBS0MsVUFBUztvQkFBU0MsU0FBUyxHQUFHVixNQUFNVyxNQUFNLENBQUNDLEdBQUcsQ0FBQyxXQUFXLEVBQUVaLE1BQU1FLFdBQVcsQ0FBQ1csRUFBRSxFQUFFOzs4QkFDeEYsS0FBQ0w7b0JBQUtDLFVBQVM7b0JBQWVDLFNBQVE7Ozs7SUFHekM7SUFFQSxxQkFDQyxLQUFDWjtRQUNDLEdBQUdFLEtBQUs7UUFDVEMsT0FBTyxHQUFHQSxNQUFNLEdBQUcsRUFBRUQsTUFBTWMsWUFBWSxFQUFFO1FBQ3pDQyxNQUFNVDtRQUNOVSxRQUFRVDs7QUFJWCJ9