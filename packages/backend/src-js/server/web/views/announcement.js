/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "@kitajs/html/jsx-runtime";
import { Layout } from "./base.js";
export function AnnouncementPage(props) {
    const description = props.announcement.text.length > 100 ? props.announcement.text.slice(0, 100) + '…' : props.announcement.text;
    function ogBlock() {
        return /*#__PURE__*/ _jsxs(_Fragment, {
            children: [
                /*#__PURE__*/ _jsx("meta", {
                    property: "og:type",
                    content: "article"
                }),
                /*#__PURE__*/ _jsx("meta", {
                    property: "og:title",
                    content: props.announcement.title
                }),
                /*#__PURE__*/ _jsx("meta", {
                    property: "og:description",
                    content: description
                }),
                /*#__PURE__*/ _jsx("meta", {
                    property: "og:url",
                    content: `${props.config.url}/announcements/${props.announcement.id}`
                }),
                props.announcement.imageUrl ? /*#__PURE__*/ _jsxs(_Fragment, {
                    children: [
                        /*#__PURE__*/ _jsx("meta", {
                            property: "og:image",
                            content: props.announcement.imageUrl
                        }),
                        /*#__PURE__*/ _jsx("meta", {
                            property: "twitter:card",
                            content: "summary_large_image"
                        })
                    ]
                }) : null
            ]
        });
    }
    return /*#__PURE__*/ _jsx(Layout, {
        ...props,
        title: `${props.announcement.title} | ${props.instanceName}`,
        desc: description,
        ogSlot: ogBlock()
    });
}

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvd2ViL3ZpZXdzL2Fubm91bmNlbWVudC50c3giXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB0eXBlIHsgUGFja2VkIH0gZnJvbSAnQC9taXNjL2pzb24tc2NoZW1hLmpzJztcbmltcG9ydCB0eXBlIHsgQ29tbW9uUHJvcHMgfSBmcm9tICdAL3NlcnZlci93ZWIvdmlld3MvXy5qcyc7XG5pbXBvcnQgeyBMYXlvdXQgfSBmcm9tICdAL3NlcnZlci93ZWIvdmlld3MvYmFzZS5qcyc7XG5cbmV4cG9ydCBmdW5jdGlvbiBBbm5vdW5jZW1lbnRQYWdlKHByb3BzOiBDb21tb25Qcm9wczx7XG5cdGFubm91bmNlbWVudDogUGFja2VkPCdBbm5vdW5jZW1lbnQnPjtcbn0+KSB7XG5cdGNvbnN0IGRlc2NyaXB0aW9uID0gcHJvcHMuYW5ub3VuY2VtZW50LnRleHQubGVuZ3RoID4gMTAwID8gcHJvcHMuYW5ub3VuY2VtZW50LnRleHQuc2xpY2UoMCwgMTAwKSArICfigKYnIDogcHJvcHMuYW5ub3VuY2VtZW50LnRleHQ7XG5cblx0ZnVuY3Rpb24gb2dCbG9jaygpIHtcblx0XHRyZXR1cm4gKFxuXHRcdFx0PD5cblx0XHRcdFx0PG1ldGEgcHJvcGVydHk9XCJvZzp0eXBlXCIgY29udGVudD1cImFydGljbGVcIiAvPlxuXHRcdFx0XHQ8bWV0YSBwcm9wZXJ0eT1cIm9nOnRpdGxlXCIgY29udGVudD17cHJvcHMuYW5ub3VuY2VtZW50LnRpdGxlfSAvPlxuXHRcdFx0XHQ8bWV0YSBwcm9wZXJ0eT1cIm9nOmRlc2NyaXB0aW9uXCIgY29udGVudD17ZGVzY3JpcHRpb259IC8+XG5cdFx0XHRcdDxtZXRhIHByb3BlcnR5PVwib2c6dXJsXCIgY29udGVudD17YCR7cHJvcHMuY29uZmlnLnVybH0vYW5ub3VuY2VtZW50cy8ke3Byb3BzLmFubm91bmNlbWVudC5pZH1gfSAvPlxuXHRcdFx0XHR7cHJvcHMuYW5ub3VuY2VtZW50LmltYWdlVXJsID8gKFxuXHRcdFx0XHRcdDw+XG5cdFx0XHRcdFx0XHQ8bWV0YSBwcm9wZXJ0eT1cIm9nOmltYWdlXCIgY29udGVudD17cHJvcHMuYW5ub3VuY2VtZW50LmltYWdlVXJsfSAvPlxuXHRcdFx0XHRcdFx0PG1ldGEgcHJvcGVydHk9XCJ0d2l0dGVyOmNhcmRcIiBjb250ZW50PVwic3VtbWFyeV9sYXJnZV9pbWFnZVwiIC8+XG5cdFx0XHRcdFx0PC8+XG5cdFx0XHRcdCkgOiBudWxsfVxuXHRcdFx0PC8+XG5cdFx0KTtcblx0fVxuXG5cdHJldHVybiAoXG5cdFx0PExheW91dFxuXHRcdFx0ey4uLnByb3BzfVxuXHRcdFx0dGl0bGU9e2Ake3Byb3BzLmFubm91bmNlbWVudC50aXRsZX0gfCAke3Byb3BzLmluc3RhbmNlTmFtZX1gfVxuXHRcdFx0ZGVzYz17ZGVzY3JpcHRpb259XG5cdFx0XHRvZ1Nsb3Q9e29nQmxvY2soKX1cblx0XHQ+XG5cdFx0PC9MYXlvdXQ+XG5cdCk7XG59XG4iXSwibmFtZXMiOlsiTGF5b3V0IiwiQW5ub3VuY2VtZW50UGFnZSIsInByb3BzIiwiZGVzY3JpcHRpb24iLCJhbm5vdW5jZW1lbnQiLCJ0ZXh0IiwibGVuZ3RoIiwic2xpY2UiLCJvZ0Jsb2NrIiwibWV0YSIsInByb3BlcnR5IiwiY29udGVudCIsInRpdGxlIiwiY29uZmlnIiwidXJsIiwiaWQiLCJpbWFnZVVybCIsImluc3RhbmNlTmFtZSIsImRlc2MiLCJvZ1Nsb3QiXSwibWFwcGluZ3MiOiJBQUFBOzs7Q0FHQztBQUlELFNBQVNBLE1BQU0sUUFBUSxZQUE2QjtBQUVwRCxPQUFPLFNBQVNDLGlCQUFpQkMsS0FFL0I7SUFDRCxNQUFNQyxjQUFjRCxNQUFNRSxZQUFZLENBQUNDLElBQUksQ0FBQ0MsTUFBTSxHQUFHLE1BQU1KLE1BQU1FLFlBQVksQ0FBQ0MsSUFBSSxDQUFDRSxLQUFLLENBQUMsR0FBRyxPQUFPLE1BQU1MLE1BQU1FLFlBQVksQ0FBQ0MsSUFBSTtJQUVoSSxTQUFTRztRQUNSLHFCQUNDOzs4QkFDQyxLQUFDQztvQkFBS0MsVUFBUztvQkFBVUMsU0FBUTs7OEJBQ2pDLEtBQUNGO29CQUFLQyxVQUFTO29CQUFXQyxTQUFTVCxNQUFNRSxZQUFZLENBQUNRLEtBQUs7OzhCQUMzRCxLQUFDSDtvQkFBS0MsVUFBUztvQkFBaUJDLFNBQVNSOzs4QkFDekMsS0FBQ007b0JBQUtDLFVBQVM7b0JBQVNDLFNBQVMsR0FBR1QsTUFBTVcsTUFBTSxDQUFDQyxHQUFHLENBQUMsZUFBZSxFQUFFWixNQUFNRSxZQUFZLENBQUNXLEVBQUUsRUFBRTs7Z0JBQzVGYixNQUFNRSxZQUFZLENBQUNZLFFBQVEsaUJBQzNCOztzQ0FDQyxLQUFDUDs0QkFBS0MsVUFBUzs0QkFBV0MsU0FBU1QsTUFBTUUsWUFBWSxDQUFDWSxRQUFROztzQ0FDOUQsS0FBQ1A7NEJBQUtDLFVBQVM7NEJBQWVDLFNBQVE7OztxQkFFcEM7OztJQUdQO0lBRUEscUJBQ0MsS0FBQ1g7UUFDQyxHQUFHRSxLQUFLO1FBQ1RVLE9BQU8sR0FBR1YsTUFBTUUsWUFBWSxDQUFDUSxLQUFLLENBQUMsR0FBRyxFQUFFVixNQUFNZSxZQUFZLEVBQUU7UUFDNURDLE1BQU1mO1FBQ05nQixRQUFRWDs7QUFJWCJ9