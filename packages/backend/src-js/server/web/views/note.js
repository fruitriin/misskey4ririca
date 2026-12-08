/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "@kitajs/html/jsx-runtime";
import { Layout } from "./base.js";
import { isRenotePacked } from "../../../misc/is-renote.js";
import { getNoteSummary } from "../../../misc/get-note-summary.js";
export function NotePage(props) {
    const title = props.note.user.name ? `${props.note.user.name} (@${props.note.user.username}${props.note.user.host ? `@${props.note.user.host}` : ''})` : `@${props.note.user.username}${props.note.user.host ? `@${props.note.user.host}` : ''}`;
    const isRenote = isRenotePacked(props.note);
    const images = (props.note.files ?? []).filter((f)=>f.type.startsWith('image/'));
    const videos = (props.note.files ?? []).filter((f)=>f.type.startsWith('video/'));
    const summary = getNoteSummary(props.note);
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
                    content: summary
                }),
                /*#__PURE__*/ _jsx("meta", {
                    property: "og:url",
                    content: `${props.config.url}/notes/${props.note.id}`
                }),
                videos.map((video)=>/*#__PURE__*/ _jsxs(_Fragment, {
                        children: [
                            /*#__PURE__*/ _jsx("meta", {
                                property: "og:video:url",
                                content: video.url
                            }),
                            /*#__PURE__*/ _jsx("meta", {
                                property: "og:video:secure_url",
                                content: video.url
                            }),
                            /*#__PURE__*/ _jsx("meta", {
                                property: "og:video:type",
                                content: video.type
                            }),
                            video.thumbnailUrl ? /*#__PURE__*/ _jsx("meta", {
                                property: "og:video:image",
                                content: video.thumbnailUrl
                            }) : null,
                            video.properties.width != null ? /*#__PURE__*/ _jsx("meta", {
                                property: "og:video:width",
                                content: video.properties.width.toString()
                            }) : null,
                            video.properties.height != null ? /*#__PURE__*/ _jsx("meta", {
                                property: "og:video:height",
                                content: video.properties.height.toString()
                            }) : null
                        ]
                    })),
                images.length > 0 ? /*#__PURE__*/ _jsxs(_Fragment, {
                    children: [
                        /*#__PURE__*/ _jsx("meta", {
                            property: "twitter:card",
                            content: "summary_large_image"
                        }),
                        images.map((image)=>/*#__PURE__*/ _jsxs(_Fragment, {
                                children: [
                                    /*#__PURE__*/ _jsx("meta", {
                                        property: "og:image",
                                        content: image.url
                                    }),
                                    image.properties.width != null ? /*#__PURE__*/ _jsx("meta", {
                                        property: "og:image:width",
                                        content: image.properties.width.toString()
                                    }) : null,
                                    image.properties.height != null ? /*#__PURE__*/ _jsx("meta", {
                                        property: "og:image:height",
                                        content: image.properties.height.toString()
                                    }) : null
                                ]
                            }))
                    ]
                }) : /*#__PURE__*/ _jsxs(_Fragment, {
                    children: [
                        /*#__PURE__*/ _jsx("meta", {
                            property: "twitter:card",
                            content: "summary"
                        }),
                        /*#__PURE__*/ _jsx("meta", {
                            property: "og:image",
                            content: props.note.user.avatarUrl
                        })
                    ]
                })
            ]
        });
    }
    function metaBlock() {
        return /*#__PURE__*/ _jsxs(_Fragment, {
            children: [
                props.note.user.host != null || isRenote || props.profile.noCrawle ? /*#__PURE__*/ _jsx("meta", {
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
                    content: props.note.user.username
                }),
                /*#__PURE__*/ _jsx("meta", {
                    name: "misskey:user-id",
                    content: props.note.user.id
                }),
                /*#__PURE__*/ _jsx("meta", {
                    name: "misskey:note-id",
                    content: props.note.id
                }),
                props.federationEnabled ? /*#__PURE__*/ _jsxs(_Fragment, {
                    children: [
                        props.note.user.host == null ? /*#__PURE__*/ _jsx("link", {
                            rel: "alternate",
                            type: "application/activity+json",
                            href: `${props.config.url}/notes/${props.note.id}`
                        }) : null,
                        props.note.uri != null ? /*#__PURE__*/ _jsx("link", {
                            rel: "alternate",
                            type: "application/activity+json",
                            href: props.note.uri
                        }) : null
                    ]
                }) : null
            ]
        });
    }
    return /*#__PURE__*/ _jsx(Layout, {
        ...props,
        title: `${title} | ${props.instanceName}`,
        desc: summary,
        metaSlot: metaBlock(),
        ogSlot: ogBlock()
    });
}

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvd2ViL3ZpZXdzL25vdGUudHN4Il0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgdHlwZSB7IFBhY2tlZCB9IGZyb20gJ0AvbWlzYy9qc29uLXNjaGVtYS5qcyc7XG5pbXBvcnQgdHlwZSB7IE1pVXNlclByb2ZpbGUgfSBmcm9tICdAL21vZGVscy9Vc2VyUHJvZmlsZS5qcyc7XG5pbXBvcnQgdHlwZSB7IENvbW1vblByb3BzIH0gZnJvbSAnQC9zZXJ2ZXIvd2ViL3ZpZXdzL18uanMnO1xuaW1wb3J0IHsgTGF5b3V0IH0gZnJvbSAnQC9zZXJ2ZXIvd2ViL3ZpZXdzL2Jhc2UuanMnO1xuaW1wb3J0IHsgaXNSZW5vdGVQYWNrZWQgfSBmcm9tICdAL21pc2MvaXMtcmVub3RlLmpzJztcbmltcG9ydCB7IGdldE5vdGVTdW1tYXJ5IH0gZnJvbSAnQC9taXNjL2dldC1ub3RlLXN1bW1hcnkuanMnO1xuXG5leHBvcnQgZnVuY3Rpb24gTm90ZVBhZ2UocHJvcHM6IENvbW1vblByb3BzPHtcblx0bm90ZTogUGFja2VkPCdOb3RlJz47XG5cdHByb2ZpbGU6IE1pVXNlclByb2ZpbGU7XG59Pikge1xuXHRjb25zdCB0aXRsZSA9IHByb3BzLm5vdGUudXNlci5uYW1lID8gYCR7cHJvcHMubm90ZS51c2VyLm5hbWV9IChAJHtwcm9wcy5ub3RlLnVzZXIudXNlcm5hbWV9JHtwcm9wcy5ub3RlLnVzZXIuaG9zdCA/IGBAJHtwcm9wcy5ub3RlLnVzZXIuaG9zdH1gIDogJyd9KWAgOiBgQCR7cHJvcHMubm90ZS51c2VyLnVzZXJuYW1lfSR7cHJvcHMubm90ZS51c2VyLmhvc3QgPyBgQCR7cHJvcHMubm90ZS51c2VyLmhvc3R9YCA6ICcnfWBcblx0Y29uc3QgaXNSZW5vdGUgPSBpc1Jlbm90ZVBhY2tlZChwcm9wcy5ub3RlKTtcblx0Y29uc3QgaW1hZ2VzID0gKHByb3BzLm5vdGUuZmlsZXMgPz8gW10pLmZpbHRlcihmID0+IGYudHlwZS5zdGFydHNXaXRoKCdpbWFnZS8nKSk7XG5cdGNvbnN0IHZpZGVvcyA9IChwcm9wcy5ub3RlLmZpbGVzID8/IFtdKS5maWx0ZXIoZiA9PiBmLnR5cGUuc3RhcnRzV2l0aCgndmlkZW8vJykpO1xuXHRjb25zdCBzdW1tYXJ5ID0gZ2V0Tm90ZVN1bW1hcnkocHJvcHMubm90ZSk7XG5cblx0ZnVuY3Rpb24gb2dCbG9jaygpIHtcblx0XHRyZXR1cm4gKFxuXHRcdFx0PD5cblx0XHRcdFx0PG1ldGEgcHJvcGVydHk9XCJvZzp0eXBlXCIgY29udGVudD1cImFydGljbGVcIiAvPlxuXHRcdFx0XHQ8bWV0YSBwcm9wZXJ0eT1cIm9nOnRpdGxlXCIgY29udGVudD17dGl0bGV9IC8+XG5cdFx0XHRcdDxtZXRhIHByb3BlcnR5PVwib2c6ZGVzY3JpcHRpb25cIiBjb250ZW50PXtzdW1tYXJ5fSAvPlxuXHRcdFx0XHQ8bWV0YSBwcm9wZXJ0eT1cIm9nOnVybFwiIGNvbnRlbnQ9e2Ake3Byb3BzLmNvbmZpZy51cmx9L25vdGVzLyR7cHJvcHMubm90ZS5pZH1gfSAvPlxuXHRcdFx0XHR7dmlkZW9zLm1hcCh2aWRlbyA9PiAoXG5cdFx0XHRcdFx0PD5cblx0XHRcdFx0XHRcdDxtZXRhIHByb3BlcnR5PVwib2c6dmlkZW86dXJsXCIgY29udGVudD17dmlkZW8udXJsfSAvPlxuXHRcdFx0XHRcdFx0PG1ldGEgcHJvcGVydHk9XCJvZzp2aWRlbzpzZWN1cmVfdXJsXCIgY29udGVudD17dmlkZW8udXJsfSAvPlxuXHRcdFx0XHRcdFx0PG1ldGEgcHJvcGVydHk9XCJvZzp2aWRlbzp0eXBlXCIgY29udGVudD17dmlkZW8udHlwZX0gLz5cblx0XHRcdFx0XHRcdHt2aWRlby50aHVtYm5haWxVcmwgPyA8bWV0YSBwcm9wZXJ0eT1cIm9nOnZpZGVvOmltYWdlXCIgY29udGVudD17dmlkZW8udGh1bWJuYWlsVXJsfSAvPiA6IG51bGx9XG5cdFx0XHRcdFx0XHR7dmlkZW8ucHJvcGVydGllcy53aWR0aCAhPSBudWxsID8gPG1ldGEgcHJvcGVydHk9XCJvZzp2aWRlbzp3aWR0aFwiIGNvbnRlbnQ9e3ZpZGVvLnByb3BlcnRpZXMud2lkdGgudG9TdHJpbmcoKX0gLz4gOiBudWxsfVxuXHRcdFx0XHRcdFx0e3ZpZGVvLnByb3BlcnRpZXMuaGVpZ2h0ICE9IG51bGwgPyA8bWV0YSBwcm9wZXJ0eT1cIm9nOnZpZGVvOmhlaWdodFwiIGNvbnRlbnQ9e3ZpZGVvLnByb3BlcnRpZXMuaGVpZ2h0LnRvU3RyaW5nKCl9IC8+IDogbnVsbH1cblx0XHRcdFx0XHQ8Lz5cblx0XHRcdFx0KSl9XG5cdFx0XHRcdHtpbWFnZXMubGVuZ3RoID4gMCA/IChcblx0XHRcdFx0XHQ8PlxuXHRcdFx0XHRcdFx0PG1ldGEgcHJvcGVydHk9XCJ0d2l0dGVyOmNhcmRcIiBjb250ZW50PVwic3VtbWFyeV9sYXJnZV9pbWFnZVwiIC8+XG5cdFx0XHRcdFx0XHR7aW1hZ2VzLm1hcChpbWFnZSA9PiAoXG5cdFx0XHRcdFx0XHRcdDw+XG5cdFx0XHRcdFx0XHRcdFx0PG1ldGEgcHJvcGVydHk9XCJvZzppbWFnZVwiIGNvbnRlbnQ9e2ltYWdlLnVybH0gLz5cblx0XHRcdFx0XHRcdFx0XHR7aW1hZ2UucHJvcGVydGllcy53aWR0aCAhPSBudWxsID8gPG1ldGEgcHJvcGVydHk9XCJvZzppbWFnZTp3aWR0aFwiIGNvbnRlbnQ9e2ltYWdlLnByb3BlcnRpZXMud2lkdGgudG9TdHJpbmcoKX0gLz4gOiBudWxsfVxuXHRcdFx0XHRcdFx0XHRcdHtpbWFnZS5wcm9wZXJ0aWVzLmhlaWdodCAhPSBudWxsID8gPG1ldGEgcHJvcGVydHk9XCJvZzppbWFnZTpoZWlnaHRcIiBjb250ZW50PXtpbWFnZS5wcm9wZXJ0aWVzLmhlaWdodC50b1N0cmluZygpfSAvPiA6IG51bGx9XG5cdFx0XHRcdFx0XHRcdDwvPlxuXHRcdFx0XHRcdFx0KSl9XG5cdFx0XHRcdFx0PC8+XG5cdFx0XHRcdCkgOiAoXG5cdFx0XHRcdFx0PD5cblx0XHRcdFx0XHRcdDxtZXRhIHByb3BlcnR5PVwidHdpdHRlcjpjYXJkXCIgY29udGVudD1cInN1bW1hcnlcIiAvPlxuXHRcdFx0XHRcdFx0PG1ldGEgcHJvcGVydHk9XCJvZzppbWFnZVwiIGNvbnRlbnQ9e3Byb3BzLm5vdGUudXNlci5hdmF0YXJVcmx9IC8+XG5cdFx0XHRcdFx0PC8+XG5cdFx0XHRcdCl9XG5cdFx0XHQ8Lz5cblx0XHQpO1xuXHR9XG5cblx0ZnVuY3Rpb24gbWV0YUJsb2NrKCkge1xuXHRcdHJldHVybiAoXG5cdFx0XHQ8PlxuXHRcdFx0XHR7cHJvcHMubm90ZS51c2VyLmhvc3QgIT0gbnVsbCB8fCBpc1Jlbm90ZSB8fCBwcm9wcy5wcm9maWxlLm5vQ3Jhd2xlID8gPG1ldGEgbmFtZT1cInJvYm90c1wiIGNvbnRlbnQ9XCJub2luZGV4XCIgLz4gOiBudWxsfVxuXHRcdFx0XHR7cHJvcHMucHJvZmlsZS5wcmV2ZW50QWlMZWFybmluZyA/IChcblx0XHRcdFx0XHQ8PlxuXHRcdFx0XHRcdFx0PG1ldGEgbmFtZT1cInJvYm90c1wiIGNvbnRlbnQ9XCJub2ltYWdlYWlcIiAvPlxuXHRcdFx0XHRcdFx0PG1ldGEgbmFtZT1cInJvYm90c1wiIGNvbnRlbnQ9XCJub2FpXCIgLz5cblx0XHRcdFx0XHQ8Lz5cblx0XHRcdFx0KSA6IG51bGx9XG5cdFx0XHRcdDxtZXRhIG5hbWU9XCJtaXNza2V5OnVzZXItdXNlcm5hbWVcIiBjb250ZW50PXtwcm9wcy5ub3RlLnVzZXIudXNlcm5hbWV9IC8+XG5cdFx0XHRcdDxtZXRhIG5hbWU9XCJtaXNza2V5OnVzZXItaWRcIiBjb250ZW50PXtwcm9wcy5ub3RlLnVzZXIuaWR9IC8+XG5cdFx0XHRcdDxtZXRhIG5hbWU9XCJtaXNza2V5Om5vdGUtaWRcIiBjb250ZW50PXtwcm9wcy5ub3RlLmlkfSAvPlxuXG5cdFx0XHRcdHtwcm9wcy5mZWRlcmF0aW9uRW5hYmxlZCA/IChcblx0XHRcdFx0XHQ8PlxuXHRcdFx0XHRcdFx0e3Byb3BzLm5vdGUudXNlci5ob3N0ID09IG51bGwgPyA8bGluayByZWw9XCJhbHRlcm5hdGVcIiB0eXBlPVwiYXBwbGljYXRpb24vYWN0aXZpdHkranNvblwiIGhyZWY9e2Ake3Byb3BzLmNvbmZpZy51cmx9L25vdGVzLyR7cHJvcHMubm90ZS5pZH1gfSAvPiA6IG51bGx9XG5cdFx0XHRcdFx0XHR7cHJvcHMubm90ZS51cmkgIT0gbnVsbCA/IDxsaW5rIHJlbD1cImFsdGVybmF0ZVwiIHR5cGU9XCJhcHBsaWNhdGlvbi9hY3Rpdml0eStqc29uXCIgaHJlZj17cHJvcHMubm90ZS51cml9IC8+IDogbnVsbH1cblx0XHRcdFx0XHQ8Lz5cblx0XHRcdFx0KSA6IG51bGx9XG5cdFx0XHQ8Lz5cblx0XHQpO1xuXHR9XG5cblx0cmV0dXJuIChcblx0XHQ8TGF5b3V0XG5cdFx0XHR7Li4ucHJvcHN9XG5cdFx0XHR0aXRsZT17YCR7dGl0bGV9IHwgJHtwcm9wcy5pbnN0YW5jZU5hbWV9YH1cblx0XHRcdGRlc2M9e3N1bW1hcnl9XG5cdFx0XHRtZXRhU2xvdD17bWV0YUJsb2NrKCl9XG5cdFx0XHRvZ1Nsb3Q9e29nQmxvY2soKX1cblx0XHQ+PC9MYXlvdXQ+XG5cdClcbn1cbiJdLCJuYW1lcyI6WyJMYXlvdXQiLCJpc1Jlbm90ZVBhY2tlZCIsImdldE5vdGVTdW1tYXJ5IiwiTm90ZVBhZ2UiLCJwcm9wcyIsInRpdGxlIiwibm90ZSIsInVzZXIiLCJuYW1lIiwidXNlcm5hbWUiLCJob3N0IiwiaXNSZW5vdGUiLCJpbWFnZXMiLCJmaWxlcyIsImZpbHRlciIsImYiLCJ0eXBlIiwic3RhcnRzV2l0aCIsInZpZGVvcyIsInN1bW1hcnkiLCJvZ0Jsb2NrIiwibWV0YSIsInByb3BlcnR5IiwiY29udGVudCIsImNvbmZpZyIsInVybCIsImlkIiwibWFwIiwidmlkZW8iLCJ0aHVtYm5haWxVcmwiLCJwcm9wZXJ0aWVzIiwid2lkdGgiLCJ0b1N0cmluZyIsImhlaWdodCIsImxlbmd0aCIsImltYWdlIiwiYXZhdGFyVXJsIiwibWV0YUJsb2NrIiwicHJvZmlsZSIsIm5vQ3Jhd2xlIiwicHJldmVudEFpTGVhcm5pbmciLCJmZWRlcmF0aW9uRW5hYmxlZCIsImxpbmsiLCJyZWwiLCJocmVmIiwidXJpIiwiaW5zdGFuY2VOYW1lIiwiZGVzYyIsIm1ldGFTbG90Iiwib2dTbG90Il0sIm1hcHBpbmdzIjoiQUFBQTs7O0NBR0M7QUFLRCxTQUFTQSxNQUFNLFFBQVEsWUFBNkI7QUFDcEQsU0FBU0MsY0FBYyxRQUFRLDZCQUFzQjtBQUNyRCxTQUFTQyxjQUFjLFFBQVEsb0NBQTZCO0FBRTVELE9BQU8sU0FBU0MsU0FBU0MsS0FHdkI7SUFDRCxNQUFNQyxRQUFRRCxNQUFNRSxJQUFJLENBQUNDLElBQUksQ0FBQ0MsSUFBSSxHQUFHLEdBQUdKLE1BQU1FLElBQUksQ0FBQ0MsSUFBSSxDQUFDQyxJQUFJLENBQUMsR0FBRyxFQUFFSixNQUFNRSxJQUFJLENBQUNDLElBQUksQ0FBQ0UsUUFBUSxHQUFHTCxNQUFNRSxJQUFJLENBQUNDLElBQUksQ0FBQ0csSUFBSSxHQUFHLENBQUMsQ0FBQyxFQUFFTixNQUFNRSxJQUFJLENBQUNDLElBQUksQ0FBQ0csSUFBSSxFQUFFLEdBQUcsR0FBRyxDQUFDLENBQUMsR0FBRyxDQUFDLENBQUMsRUFBRU4sTUFBTUUsSUFBSSxDQUFDQyxJQUFJLENBQUNFLFFBQVEsR0FBR0wsTUFBTUUsSUFBSSxDQUFDQyxJQUFJLENBQUNHLElBQUksR0FBRyxDQUFDLENBQUMsRUFBRU4sTUFBTUUsSUFBSSxDQUFDQyxJQUFJLENBQUNHLElBQUksRUFBRSxHQUFHLElBQUk7SUFDaFAsTUFBTUMsV0FBV1YsZUFBZUcsTUFBTUUsSUFBSTtJQUMxQyxNQUFNTSxTQUFTLEFBQUNSLENBQUFBLE1BQU1FLElBQUksQ0FBQ08sS0FBSyxJQUFJLEVBQUUsQUFBRCxFQUFHQyxNQUFNLENBQUNDLENBQUFBLElBQUtBLEVBQUVDLElBQUksQ0FBQ0MsVUFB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