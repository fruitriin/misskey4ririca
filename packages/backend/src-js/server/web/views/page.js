/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "@kitajs/html/jsx-runtime";
import { Layout } from "./base.js";
export function PagePage(props) {
    function ogBlock() {
        return /*#__PURE__*/ _jsxs(_Fragment, {
            children: [
                /*#__PURE__*/ _jsx("meta", {
                    property: "og:type",
                    content: "article"
                }),
                /*#__PURE__*/ _jsx("meta", {
                    property: "og:title",
                    content: props.page.title
                }),
                props.page.summary != null ? /*#__PURE__*/ _jsx("meta", {
                    property: "og:description",
                    content: props.page.summary
                }) : null,
                /*#__PURE__*/ _jsx("meta", {
                    property: "og:url",
                    content: `${props.config.url}/pages/${props.page.id}`
                }),
                props.page.eyeCatchingImage != null ? /*#__PURE__*/ _jsxs(_Fragment, {
                    children: [
                        /*#__PURE__*/ _jsx("meta", {
                            property: "og:image",
                            content: props.page.eyeCatchingImage.thumbnailUrl ?? props.page.eyeCatchingImage.url
                        }),
                        /*#__PURE__*/ _jsx("meta", {
                            property: "twitter:card",
                            content: "summary_large_image"
                        })
                    ]
                }) : props.page.user.avatarUrl ? /*#__PURE__*/ _jsxs(_Fragment, {
                    children: [
                        /*#__PURE__*/ _jsx("meta", {
                            property: "og:image",
                            content: props.page.user.avatarUrl
                        }),
                        /*#__PURE__*/ _jsx("meta", {
                            property: "twitter:card",
                            content: "summary"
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
                    content: props.page.user.username
                }),
                /*#__PURE__*/ _jsx("meta", {
                    name: "misskey:user-id",
                    content: props.page.user.id
                }),
                /*#__PURE__*/ _jsx("meta", {
                    name: "misskey:page-id",
                    content: props.page.id
                })
            ]
        });
    }
    return /*#__PURE__*/ _jsx(Layout, {
        ...props,
        title: `${props.page.title} | ${props.instanceName}`,
        desc: props.page.summary ?? '',
        metaSlot: metaBlock(),
        ogSlot: ogBlock()
    });
}

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvd2ViL3ZpZXdzL3BhZ2UudHN4Il0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgdHlwZSB7IFBhY2tlZCB9IGZyb20gJ0AvbWlzYy9qc29uLXNjaGVtYS5qcyc7XG5pbXBvcnQgdHlwZSB7IE1pVXNlclByb2ZpbGUgfSBmcm9tICdAL21vZGVscy9Vc2VyUHJvZmlsZS5qcyc7XG5pbXBvcnQgdHlwZSB7IENvbW1vblByb3BzIH0gZnJvbSAnQC9zZXJ2ZXIvd2ViL3ZpZXdzL18uanMnO1xuaW1wb3J0IHsgTGF5b3V0IH0gZnJvbSAnQC9zZXJ2ZXIvd2ViL3ZpZXdzL2Jhc2UuanMnO1xuXG5leHBvcnQgZnVuY3Rpb24gUGFnZVBhZ2UocHJvcHM6IENvbW1vblByb3BzPHtcblx0cGFnZTogUGFja2VkPCdQYWdlJz47XG5cdHByb2ZpbGU6IE1pVXNlclByb2ZpbGU7XG59Pikge1xuXHRmdW5jdGlvbiBvZ0Jsb2NrKCkge1xuXHRcdHJldHVybiAoXG5cdFx0XHQ8PlxuXHRcdFx0XHQ8bWV0YSBwcm9wZXJ0eT1cIm9nOnR5cGVcIiBjb250ZW50PVwiYXJ0aWNsZVwiIC8+XG5cdFx0XHRcdDxtZXRhIHByb3BlcnR5PVwib2c6dGl0bGVcIiBjb250ZW50PXtwcm9wcy5wYWdlLnRpdGxlfSAvPlxuXHRcdFx0XHR7cHJvcHMucGFnZS5zdW1tYXJ5ICE9IG51bGwgPyA8bWV0YSBwcm9wZXJ0eT1cIm9nOmRlc2NyaXB0aW9uXCIgY29udGVudD17cHJvcHMucGFnZS5zdW1tYXJ5fSAvPiA6IG51bGx9XG5cdFx0XHRcdDxtZXRhIHByb3BlcnR5PVwib2c6dXJsXCIgY29udGVudD17YCR7cHJvcHMuY29uZmlnLnVybH0vcGFnZXMvJHtwcm9wcy5wYWdlLmlkfWB9IC8+XG5cdFx0XHRcdHtwcm9wcy5wYWdlLmV5ZUNhdGNoaW5nSW1hZ2UgIT0gbnVsbCA/IChcblx0XHRcdFx0XHQ8PlxuXHRcdFx0XHRcdFx0PG1ldGEgcHJvcGVydHk9XCJvZzppbWFnZVwiIGNvbnRlbnQ9e3Byb3BzLnBhZ2UuZXllQ2F0Y2hpbmdJbWFnZS50aHVtYm5haWxVcmwgPz8gcHJvcHMucGFnZS5leWVDYXRjaGluZ0ltYWdlLnVybH0gLz5cblx0XHRcdFx0XHRcdDxtZXRhIHByb3BlcnR5PVwidHdpdHRlcjpjYXJkXCIgY29udGVudD1cInN1bW1hcnlfbGFyZ2VfaW1hZ2VcIiAvPlxuXHRcdFx0XHRcdDwvPlxuXHRcdFx0XHQpIDogcHJvcHMucGFnZS51c2VyLmF2YXRhclVybCA/IChcblx0XHRcdFx0XHQ8PlxuXHRcdFx0XHRcdFx0PG1ldGEgcHJvcGVydHk9XCJvZzppbWFnZVwiIGNvbnRlbnQ9e3Byb3BzLnBhZ2UudXNlci5hdmF0YXJVcmx9IC8+XG5cdFx0XHRcdFx0XHQ8bWV0YSBwcm9wZXJ0eT1cInR3aXR0ZXI6Y2FyZFwiIGNvbnRlbnQ9XCJzdW1tYXJ5XCIgLz5cblx0XHRcdFx0XHQ8Lz5cblx0XHRcdFx0KSA6IG51bGx9XG5cdFx0XHQ8Lz5cblx0XHQpO1xuXHR9XG5cblx0ZnVuY3Rpb24gbWV0YUJsb2NrKCkge1xuXHRcdHJldHVybiAoXG5cdFx0XHQ8PlxuXHRcdFx0XHR7cHJvcHMucHJvZmlsZS5ub0NyYXdsZSA/IDxtZXRhIG5hbWU9XCJyb2JvdHNcIiBjb250ZW50PVwibm9pbmRleFwiIC8+IDogbnVsbH1cblx0XHRcdFx0e3Byb3BzLnByb2ZpbGUucHJldmVudEFpTGVhcm5pbmcgPyAoXG5cdFx0XHRcdFx0PD5cblx0XHRcdFx0XHRcdDxtZXRhIG5hbWU9XCJyb2JvdHNcIiBjb250ZW50PVwibm9pbWFnZWFpXCIgLz5cblx0XHRcdFx0XHRcdDxtZXRhIG5hbWU9XCJyb2JvdHNcIiBjb250ZW50PVwibm9haVwiIC8+XG5cdFx0XHRcdFx0PC8+XG5cdFx0XHRcdCkgOiBudWxsfVxuXHRcdFx0XHQ8bWV0YSBuYW1lPVwibWlzc2tleTp1c2VyLXVzZXJuYW1lXCIgY29udGVudD17cHJvcHMucGFnZS51c2VyLnVzZXJuYW1lfSAvPlxuXHRcdFx0XHQ8bWV0YSBuYW1lPVwibWlzc2tleTp1c2VyLWlkXCIgY29udGVudD17cHJvcHMucGFnZS51c2VyLmlkfSAvPlxuXHRcdFx0XHQ8bWV0YSBuYW1lPVwibWlzc2tleTpwYWdlLWlkXCIgY29udGVudD17cHJvcHMucGFnZS5pZH0gLz5cblx0XHRcdDwvPlxuXHRcdCk7XG5cdH1cblxuXHRyZXR1cm4gKFxuXHRcdDxMYXlvdXRcblx0XHRcdHsuLi5wcm9wc31cblx0XHRcdHRpdGxlPXtgJHtwcm9wcy5wYWdlLnRpdGxlfSB8ICR7cHJvcHMuaW5zdGFuY2VOYW1lfWB9XG5cdFx0XHRkZXNjPXtwcm9wcy5wYWdlLnN1bW1hcnkgPz8gJyd9XG5cdFx0XHRtZXRhU2xvdD17bWV0YUJsb2NrKCl9XG5cdFx0XHRvZ1Nsb3Q9e29nQmxvY2soKX1cblx0XHQ+XG5cdFx0PC9MYXlvdXQ+XG5cdCk7XG59XG4iXSwibmFtZXMiOlsiTGF5b3V0IiwiUGFnZVBhZ2UiLCJwcm9wcyIsIm9nQmxvY2siLCJtZXRhIiwicHJvcGVydHkiLCJjb250ZW50IiwicGFnZSIsInRpdGxlIiwic3VtbWFyeSIsImNvbmZpZyIsInVybCIsImlkIiwiZXllQ2F0Y2hpbmdJbWFnZSIsInRodW1ibmFpbFVybCIsInVzZXIiLCJhdmF0YXJVcmwiLCJtZXRhQmxvY2siLCJwcm9maWxlIiwibm9DcmF3bGUiLCJuYW1lIiwicHJldmVudEFpTGVhcm5pbmciLCJ1c2VybmFtZSIsImluc3RhbmNlTmFtZSIsImRlc2MiLCJtZXRhU2xvdCIsIm9nU2xvdCJdLCJtYXBwaW5ncyI6IkFBQUE7OztDQUdDO0FBS0QsU0FBU0EsTUFBTSxRQUFRLFlBQTZCO0FBRXBELE9BQU8sU0FBU0MsU0FBU0MsS0FHdkI7SUFDRCxTQUFTQztRQUNSLHFCQUNDOzs4QkFDQyxLQUFDQztvQkFBS0MsVUFBUztvQkFBVUMsU0FBUTs7OEJBQ2pDLEtBQUNGO29CQUFLQyxVQUFTO29CQUFXQyxTQUFTSixNQUFNSyxJQUFJLENBQUNDLEtBQUs7O2dCQUNsRE4sTUFBTUssSUFBSSxDQUFDRSxPQUFPLElBQUkscUJBQU8sS0FBQ0w7b0JBQUtDLFVBQVM7b0JBQWlCQyxTQUFTSixNQUFNSyxJQUFJLENBQUNFLE9BQU87cUJBQU87OEJBQ2hHLEtBQUNMO29CQUFLQyxVQUFTO29CQUFTQyxTQUFTLEdBQUdKLE1BQU1RLE1BQU0sQ0FBQ0MsR0FBRyxDQUFDLE9BQU8sRUFBRVQsTUFBTUssSUFBSSxDQUFDSyxFQUFFLEVBQUU7O2dCQUM1RVYsTUFBTUssSUFBSSxDQUFDTSxnQkFBZ0IsSUFBSSxxQkFDL0I7O3NDQUNDLEtBQUNUOzRCQUFLQyxVQUFTOzRCQUFXQyxTQUFTSixNQUFNSyxJQUFJLENBQUNNLGdCQUFnQixDQUFDQyxZQUFZLElBQUlaLE1BQU1LLElBQUksQ0FBQ00sZ0JBQWdCLENBQUNGLEdBQUc7O3NDQUM5RyxLQUFDUDs0QkFBS0MsVUFBUzs0QkFBZUMsU0FBUTs7O3FCQUVwQ0osTUFBTUssSUFBSSxDQUFDUSxJQUFJLENBQUNDLFNBQVMsaUJBQzVCOztzQ0FDQyxLQUFDWjs0QkFBS0MsVUFBUzs0QkFBV0MsU0FBU0osTUFBTUssSUFBSSxDQUFDUSxJQUFJLENBQUNDLFNBQVM7O3NDQUM1RCxLQUFDWjs0QkFBS0MsVUFBUzs0QkFBZUMsU0FBUTs7O3FCQUVwQzs7O0lBR1A7SUFFQSxTQUFTVztRQUNSLHFCQUNDOztnQkFDRWYsTUFBTWdCLE9BQU8sQ0FBQ0MsUUFBUSxpQkFBRyxLQUFDZjtvQkFBS2dCLE1BQUs7b0JBQVNkLFNBQVE7cUJBQWU7Z0JBQ3BFSixNQUFNZ0IsT0FBTyxDQUFDRyxpQkFBaUIsaUJBQy9COztzQ0FDQyxLQUFDakI7NEJBQUtnQixNQUFLOzRCQUFTZCxTQUFROztzQ0FDNUIsS0FBQ0Y7NEJBQUtnQixNQUFLOzRCQUFTZCxTQUFROzs7cUJBRTFCOzhCQUNKLEtBQUNGO29CQUFLZ0IsTUFBSztvQkFBd0JkLFNBQVNKLE1BQU1LLElBQUksQ0FBQ1EsSUFBSSxDQUFDTyxRQUFROzs4QkFDcEUsS0FBQ2xCO29CQUFLZ0IsTUFBSztvQkFBa0JkLFNBQVNKLE1BQU1LLElBQUksQ0FBQ1EsSUFBSSxDQUFDSCxFQUFFOzs4QkFDeEQsS0FBQ1I7b0JBQUtnQixNQUFLO29CQUFrQmQsU0FBU0osTUFBTUssSUFBSSxDQUFDSyxFQUFFOzs7O0lBR3REO0lBRUEscUJBQ0MsS0FBQ1o7UUFDQyxHQUFHRSxLQUFLO1FBQ1RNLE9BQU8sR0FBR04sTUFBTUssSUFBSSxDQUFDQyxLQUFLLENBQUMsR0FBRyxFQUFFTixNQUFNcUIsWUFBWSxFQUFFO1FBQ3BEQyxNQUFNdEIsTUFBTUssSUFBSSxDQUFDRSxPQUFPLElBQUk7UUFDNUJnQixVQUFVUjtRQUNWUyxRQUFRdkI7O0FBSVgifQ==