/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "@kitajs/html/jsx-runtime";
import { Layout } from "./base.js";
export function GalleryPostPage(props) {
    function ogBlock() {
        return /*#__PURE__*/ _jsxs(_Fragment, {
            children: [
                /*#__PURE__*/ _jsx("meta", {
                    property: "og:type",
                    content: "article"
                }),
                /*#__PURE__*/ _jsx("meta", {
                    property: "og:title",
                    content: props.galleryPost.title
                }),
                props.galleryPost.description != null ? /*#__PURE__*/ _jsx("meta", {
                    property: "og:description",
                    content: props.galleryPost.description
                }) : null,
                /*#__PURE__*/ _jsx("meta", {
                    property: "og:url",
                    content: `${props.config.url}/gallery/${props.galleryPost.id}`
                }),
                props.galleryPost.isSensitive && props.galleryPost.user.avatarUrl ? /*#__PURE__*/ _jsxs(_Fragment, {
                    children: [
                        /*#__PURE__*/ _jsx("meta", {
                            property: "og:image",
                            content: props.galleryPost.user.avatarUrl
                        }),
                        /*#__PURE__*/ _jsx("meta", {
                            property: "twitter:card",
                            content: "summary"
                        })
                    ]
                }) : null,
                !props.galleryPost.isSensitive && props.galleryPost.files != null ? /*#__PURE__*/ _jsxs(_Fragment, {
                    children: [
                        /*#__PURE__*/ _jsx("meta", {
                            property: "og:image",
                            content: props.galleryPost.files[0].thumbnailUrl ?? props.galleryPost.files[0].url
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
    function metaBlock() {
        return /*#__PURE__*/ _jsxs(_Fragment, {
            children: [
                props.profile.noCrawle ? /*#__PURE__*/ _jsx("meta", {
                    name: "robots",
                    content: "noindex"
                }) : null,
                props.profile.preventAiLearning ? /*#__PURE__*/ _jsxs(_Fragment, {
                    children: [
                        /*#__PURE__*/ _jsx("meta", {
                            name: "robots",
                            content: "noimageai"
                        }),
                        /*#__PURE__*/ _jsx("meta", {
                            name: "robots",
                            content: "noai"
                        })
                    ]
                }) : null,
                /*#__PURE__*/ _jsx("meta", {
                    name: "misskey:user-username",
                    content: props.galleryPost.user.username
                }),
                /*#__PURE__*/ _jsx("meta", {
                    name: "misskey:user-id",
                    content: props.galleryPost.user.id
                }),
                /*#__PURE__*/ _jsx("meta", {
                    name: "misskey:gallery-post-id",
                    content: props.galleryPost.id
                })
            ]
        });
    }
    return /*#__PURE__*/ _jsx(Layout, {
        ...props,
        title: `${props.galleryPost.title} | ${props.instanceName}`,
        desc: props.galleryPost.description ?? '',
        metaSlot: metaBlock(),
        ogSlot: ogBlock()
    });
}

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvd2ViL3ZpZXdzL2dhbGxlcnktcG9zdC50c3giXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB0eXBlIHsgUGFja2VkIH0gZnJvbSAnQC9taXNjL2pzb24tc2NoZW1hLmpzJztcbmltcG9ydCB0eXBlIHsgTWlVc2VyUHJvZmlsZSB9IGZyb20gJ0AvbW9kZWxzL1VzZXJQcm9maWxlLmpzJztcbmltcG9ydCB0eXBlIHsgQ29tbW9uUHJvcHMgfSBmcm9tICdAL3NlcnZlci93ZWIvdmlld3MvXy5qcyc7XG5pbXBvcnQgeyBMYXlvdXQgfSBmcm9tICdAL3NlcnZlci93ZWIvdmlld3MvYmFzZS5qcyc7XG5cbmV4cG9ydCBmdW5jdGlvbiBHYWxsZXJ5UG9zdFBhZ2UocHJvcHM6IENvbW1vblByb3BzPHtcblx0Z2FsbGVyeVBvc3Q6IFBhY2tlZDwnR2FsbGVyeVBvc3QnPjtcblx0cHJvZmlsZTogTWlVc2VyUHJvZmlsZTtcbn0+KSB7XG5cdGZ1bmN0aW9uIG9nQmxvY2soKSB7XG5cdFx0cmV0dXJuIChcblx0XHRcdDw+XG5cdFx0XHRcdDxtZXRhIHByb3BlcnR5PVwib2c6dHlwZVwiIGNvbnRlbnQ9XCJhcnRpY2xlXCIgLz5cblx0XHRcdFx0PG1ldGEgcHJvcGVydHk9XCJvZzp0aXRsZVwiIGNvbnRlbnQ9e3Byb3BzLmdhbGxlcnlQb3N0LnRpdGxlfSAvPlxuXHRcdFx0XHR7cHJvcHMuZ2FsbGVyeVBvc3QuZGVzY3JpcHRpb24gIT0gbnVsbCA/IDxtZXRhIHByb3BlcnR5PVwib2c6ZGVzY3JpcHRpb25cIiBjb250ZW50PXtwcm9wcy5nYWxsZXJ5UG9zdC5kZXNjcmlwdGlvbn0gLz4gOiBudWxsfVxuXHRcdFx0XHQ8bWV0YSBwcm9wZXJ0eT1cIm9nOnVybFwiIGNvbnRlbnQ9e2Ake3Byb3BzLmNvbmZpZy51cmx9L2dhbGxlcnkvJHtwcm9wcy5nYWxsZXJ5UG9zdC5pZH1gfSAvPlxuXHRcdFx0XHR7cHJvcHMuZ2FsbGVyeVBvc3QuaXNTZW5zaXRpdmUgJiYgcHJvcHMuZ2FsbGVyeVBvc3QudXNlci5hdmF0YXJVcmwgPyAoXG5cdFx0XHRcdFx0PD5cblx0XHRcdFx0XHRcdDxtZXRhIHByb3BlcnR5PVwib2c6aW1hZ2VcIiBjb250ZW50PXtwcm9wcy5nYWxsZXJ5UG9zdC51c2VyLmF2YXRhclVybH0gLz5cblx0XHRcdFx0XHRcdDxtZXRhIHByb3BlcnR5PVwidHdpdHRlcjpjYXJkXCIgY29udGVudD1cInN1bW1hcnlcIiAvPlxuXHRcdFx0XHRcdDwvPlxuXHRcdFx0XHQpIDogbnVsbH1cblx0XHRcdFx0eyFwcm9wcy5nYWxsZXJ5UG9zdC5pc1NlbnNpdGl2ZSAmJiBwcm9wcy5nYWxsZXJ5UG9zdC5maWxlcyAhPSBudWxsID8gKFxuXHRcdFx0XHRcdDw+XG5cdFx0XHRcdFx0XHQ8bWV0YSBwcm9wZXJ0eT1cIm9nOmltYWdlXCIgY29udGVudD17cHJvcHMuZ2FsbGVyeVBvc3QuZmlsZXNbMF0hLnRodW1ibmFpbFVybCA/PyBwcm9wcy5nYWxsZXJ5UG9zdC5maWxlc1swXSEudXJsfSAvPlxuXHRcdFx0XHRcdFx0PG1ldGEgcHJvcGVydHk9XCJ0d2l0dGVyOmNhcmRcIiBjb250ZW50PVwic3VtbWFyeV9sYXJnZV9pbWFnZVwiIC8+XG5cdFx0XHRcdFx0PC8+XG5cdFx0XHRcdCkgOiBudWxsfVxuXHRcdFx0PC8+XG5cdFx0KTtcblx0fVxuXG5cdGZ1bmN0aW9uIG1ldGFCbG9jaygpIHtcblx0XHRyZXR1cm4gKFxuXHRcdFx0PD5cblx0XHRcdFx0e3Byb3BzLnByb2ZpbGUubm9DcmF3bGUgPyA8bWV0YSBuYW1lPVwicm9ib3RzXCIgY29udGVudD1cIm5vaW5kZXhcIiAvPiA6IG51bGx9XG5cdFx0XHRcdHtwcm9wcy5wcm9maWxlLnByZXZlbnRBaUxlYXJuaW5nID8gKFxuXHRcdFx0XHRcdDw+XG5cdFx0XHRcdFx0XHQ8bWV0YSBuYW1lPVwicm9ib3RzXCIgY29udGVudD1cIm5vaW1hZ2VhaVwiIC8+XG5cdFx0XHRcdFx0XHQ8bWV0YSBuYW1lPVwicm9ib3RzXCIgY29udGVudD1cIm5vYWlcIiAvPlxuXHRcdFx0XHRcdDwvPlxuXHRcdFx0XHQpIDogbnVsbH1cblx0XHRcdFx0PG1ldGEgbmFtZT1cIm1pc3NrZXk6dXNlci11c2VybmFtZVwiIGNvbnRlbnQ9e3Byb3BzLmdhbGxlcnlQb3N0LnVzZXIudXNlcm5hbWV9IC8+XG5cdFx0XHRcdDxtZXRhIG5hbWU9XCJtaXNza2V5OnVzZXItaWRcIiBjb250ZW50PXtwcm9wcy5nYWxsZXJ5UG9zdC51c2VyLmlkfSAvPlxuXHRcdFx0XHQ8bWV0YSBuYW1lPVwibWlzc2tleTpnYWxsZXJ5LXBvc3QtaWRcIiBjb250ZW50PXtwcm9wcy5nYWxsZXJ5UG9zdC5pZH0gLz5cblx0XHRcdDwvPlxuXHRcdCk7XG5cdH1cblxuXHRyZXR1cm4gKFxuXHRcdDxMYXlvdXRcblx0XHRcdHsuLi5wcm9wc31cblx0XHRcdHRpdGxlPXtgJHtwcm9wcy5nYWxsZXJ5UG9zdC50aXRsZX0gfCAke3Byb3BzLmluc3RhbmNlTmFtZX1gfVxuXHRcdFx0ZGVzYz17cHJvcHMuZ2FsbGVyeVBvc3QuZGVzY3JpcHRpb24gPz8gJyd9XG5cdFx0XHRtZXRhU2xvdD17bWV0YUJsb2NrKCl9XG5cdFx0XHRvZ1Nsb3Q9e29nQmxvY2soKX1cblx0XHQ+XG5cdFx0PC9MYXlvdXQ+XG5cdCk7XG59XG4iXSwibmFtZXMiOlsiTGF5b3V0IiwiR2FsbGVyeVBvc3RQYWdlIiwicHJvcHMiLCJvZ0Jsb2NrIiwibWV0YSIsInByb3BlcnR5IiwiY29udGVudCIsImdhbGxlcnlQb3N0IiwidGl0bGUiLCJkZXNjcmlwdGlvbiIsImNvbmZpZyIsInVybCIsImlkIiwiaXNTZW5zaXRpdmUiLCJ1c2VyIiwiYXZhdGFyVXJsIiwiZmlsZXMiLCJ0aHVtYm5haWxVcmwiLCJtZXRhQmxvY2siLCJwcm9maWxlIiwibm9DcmF3bGUiLCJuYW1lIiwicHJldmVudEFpTGVhcm5pbmciLCJ1c2VybmFtZSIsImluc3RhbmNlTmFtZSIsImRlc2MiLCJtZXRhU2xvdCIsIm9nU2xvdCJdLCJtYXBwaW5ncyI6IkFBQUE7OztDQUdDO0FBS0QsU0FBU0EsTUFBTSxRQUFRLFlBQTZCO0FBRXBELE9BQU8sU0FBU0MsZ0JBQWdCQyxLQUc5QjtJQUNELFNBQVNDO1FBQ1IscUJBQ0M7OzhCQUNDLEtBQUNDO29CQUFLQyxVQUFTO29CQUFVQyxTQUFROzs4QkFDakMsS0FBQ0Y7b0JBQUtDLFVBQVM7b0JBQVdDLFNBQVNKLE1BQU1LLFdBQVcsQ0FBQ0MsS0FBSzs7Z0JBQ3pETixNQUFNSyxXQUFXLENBQUNFLFdBQVcsSUFBSSxxQkFBTyxLQUFDTDtvQkFBS0MsVUFBUztvQkFBaUJDLFNBQVNKLE1BQU1LLFdBQVcsQ0FBQ0UsV0FBVztxQkFBTzs4QkFDdEgsS0FBQ0w7b0JBQUtDLFVBQVM7b0JBQVNDLFNBQVMsR0FBR0osTUFBTVEsTUFBTSxDQUFDQyxHQUFHLENBQUMsU0FBUyxFQUFFVCxNQUFNSyxXQUFXLENBQUNLLEVBQUUsRUFBRTs7Z0JBQ3JGVixNQUFNSyxXQUFXLENBQUNNLFdBQVcsSUFBSVgsTUFBTUssV0FBVyxDQUFDTyxJQUFJLENBQUNDLFNBQVMsaUJBQ2pFOztzQ0FDQyxLQUFDWDs0QkFBS0MsVUFBUzs0QkFBV0MsU0FBU0osTUFBTUssV0FBVyxDQUFDTyxJQUFJLENBQUNDLFNBQVM7O3NDQUNuRSxLQUFDWDs0QkFBS0MsVUFBUzs0QkFBZUMsU0FBUTs7O3FCQUVwQztnQkFDSCxDQUFDSixNQUFNSyxXQUFXLENBQUNNLFdBQVcsSUFBSVgsTUFBTUssV0FBVyxDQUFDUyxLQUFLLElBQUkscUJBQzdEOztzQ0FDQyxLQUFDWjs0QkFBS0MsVUFBUzs0QkFBV0MsU0FBU0osTUFBTUssV0FBVyxDQUFDUyxLQUFLLENBQUMsRUFBRSxDQUFFQyxZQUFZLElBQUlmLE1BQU1LLFdBQVcsQ0FBQ1MsS0FBSyxDQUFDLEVBQUUsQ0FBRUwsR0FBRzs7c0NBQzlHLEtBQUNQOzRCQUFLQyxVQUFTOzRCQUFlQyxTQUFROzs7cUJBRXBDOzs7SUFHUDtJQUVBLFNBQVNZO1FBQ1IscUJBQ0M7O2dCQUNFaEIsTUFBTWlCLE9BQU8sQ0FBQ0MsUUFBUSxpQkFBRyxLQUFDaEI7b0JBQUtpQixNQUFLO29CQUFTZixTQUFRO3FCQUFlO2dCQUNwRUosTUFBTWlCLE9BQU8sQ0FBQ0csaUJBQWlCLGlCQUMvQjs7c0NBQ0MsS0FBQ2xCOzRCQUFLaUIsTUFBSzs0QkFBU2YsU0FBUTs7c0NBQzVCLEtBQUNGOzRCQUFLaUIsTUFBSzs0QkFBU2YsU0FBUTs7O3FCQUUxQjs4QkFDSixLQUFDRjtvQkFBS2lCLE1BQUs7b0JBQXdCZixTQUFTSixNQUFNSyxXQUFXLENBQUNPLElBQUksQ0FBQ1MsUUFBUTs7OEJBQzNFLEtBQUNuQjtvQkFBS2lCLE1BQUs7b0JBQWtCZixTQUFTSixNQUFNSyxXQUFXLENBQUNPLElBQUksQ0FBQ0YsRUFBRTs7OEJBQy9ELEtBQUNSO29CQUFLaUIsTUFBSztvQkFBMEJmLFNBQVNKLE1BQU1LLFdBQVcsQ0FBQ0ssRUFBRTs7OztJQUdyRTtJQUVBLHFCQUNDLEtBQUNaO1FBQ0MsR0FBR0UsS0FBSztRQUNUTSxPQUFPLEdBQUdOLE1BQU1LLFdBQVcsQ0FBQ0MsS0FBSyxDQUFDLEdBQUcsRUFBRU4sTUFBTXNCLFlBQVksRUFBRTtRQUMzREMsTUFBTXZCLE1BQU1LLFdBQVcsQ0FBQ0UsV0FBVyxJQUFJO1FBQ3ZDaUIsVUFBVVI7UUFDVlMsUUFBUXhCOztBQUlYIn0=