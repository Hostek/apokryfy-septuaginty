import { readFile } from "node:fs/promises"
import { join } from "node:path"
import { ImageResponse } from "next/og"

export const OG_IMAGE_SIZE = {
    width: 1200,
    height: 630,
}

const fontsDir = join(process.cwd(), "src", "assets", "fonts")
const fontRegularPromise = readFile(join(fontsDir, "Literata-Regular.ttf"))
const fontBoldPromise = readFile(join(fontsDir, "Literata-Bold.ttf"))
const fontItalicPromise = readFile(join(fontsDir, "Literata-Italic.ttf"))

export interface OgBookCoverProps {
    kicker: string
    title: string
    greekTitle?: string
    subtitle: string
    footerLeft: string
    footerRight: string
}

export async function renderOgBookCover({
    kicker,
    title,
    greekTitle,
    subtitle,
    footerLeft,
    footerRight,
}: OgBookCoverProps): Promise<ImageResponse> {
    const [regular, bold, italic] = await Promise.all([
        fontRegularPromise,
        fontBoldPromise,
        fontItalicPromise,
    ])

    return new ImageResponse(
        (
            <div
                style={{
                    width: "100%",
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    backgroundColor: "#fbf8f1",
                    color: "#1e1b18",
                    padding: "42px 54px",
                    fontFamily: "Literata",
                }}
            >
                {/* Zewnętrzna ramka okładki */}
                <div
                    style={{
                        width: "100%",
                        height: "100%",
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "space-between",
                        border: "1.5px solid #dfd6c5",
                        padding: "36px 56px",
                    }}
                >
                    {/* Górne linie ozdobne jak na stronie tytułowej .tex */}
                    <div
                        style={{
                            display: "flex",
                            flexDirection: "column",
                            alignItems: "center",
                            gap: "5px",
                        }}
                    >
                        <div
                            style={{
                                width: "360px",
                                height: "2px",
                                backgroundColor: "#7b1e26",
                            }}
                        />
                        <div
                            style={{
                                width: "220px",
                                height: "1px",
                                backgroundColor: "#c8bca8",
                            }}
                        />
                    </div>

                    {/* Środek okładki */}
                    <div
                        style={{
                            display: "flex",
                            flexDirection: "column",
                            alignItems: "center",
                            textAlign: "center",
                            gap: "16px",
                        }}
                    >
                        <div
                            style={{
                                fontSize: 18,
                                letterSpacing: "0.14em",
                                textTransform: "uppercase",
                                color: "#7b1e26",
                                fontWeight: 700,
                            }}
                        >
                            {kicker}
                        </div>

                        <div
                            style={{
                                fontSize: title.length > 30 ? 54 : 64,
                                fontWeight: 700,
                                lineHeight: 1.12,
                                color: "#1e1b18",
                                maxWidth: "920px",
                            }}
                        >
                            {title}
                        </div>

                        {greekTitle && (
                            <div
                                style={{
                                    fontSize: 28,
                                    fontStyle: "italic",
                                    color: "#6b6257",
                                }}
                            >
                                {greekTitle}
                            </div>
                        )}

                        {/* Separator z rombem ◇ */}
                        <div
                            style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "18px",
                                marginTop: "4px",
                                marginBottom: "4px",
                            }}
                        >
                            <div
                                style={{
                                    width: "110px",
                                    height: "1px",
                                    backgroundColor: "#cfc4b2",
                                }}
                            />
                            <div
                                style={{
                                    fontSize: 18,
                                    color: "#7b1e26",
                                }}
                            >
                                ◇
                            </div>
                            <div
                                style={{
                                    width: "110px",
                                    height: "1px",
                                    backgroundColor: "#cfc4b2",
                                }}
                            />
                        </div>

                        <div
                            style={{
                                fontSize: 23,
                                fontStyle: "italic",
                                lineHeight: 1.4,
                                color: "#4e463e",
                                maxWidth: "820px",
                            }}
                        >
                            {subtitle}
                        </div>
                    </div>

                    {/* Stopka okładki + dolne linie */}
                    <div
                        style={{
                            display: "flex",
                            flexDirection: "column",
                            gap: "18px",
                        }}
                    >
                        <div
                            style={{
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center",
                                fontSize: 17,
                                color: "#6b6257",
                                borderTop: "1px solid #e6dfd1",
                                paddingTop: "14px",
                            }}
                        >
                            <span>{footerLeft}</span>
                            <span style={{ color: "#7b1e26", fontWeight: 700 }}>
                                {footerRight}
                            </span>
                        </div>

                        <div
                            style={{
                                display: "flex",
                                flexDirection: "column",
                                alignItems: "center",
                                gap: "5px",
                            }}
                        >
                            <div
                                style={{
                                    width: "220px",
                                    height: "1px",
                                    backgroundColor: "#c8bca8",
                                }}
                            />
                            <div
                                style={{
                                    width: "360px",
                                    height: "2px",
                                    backgroundColor: "#7b1e26",
                                }}
                            />
                        </div>
                    </div>
                </div>
            </div>
        ),
        {
            ...OG_IMAGE_SIZE,
            fonts: [
                {
                    name: "Literata",
                    data: regular,
                    style: "normal",
                    weight: 400,
                },
                {
                    name: "Literata",
                    data: bold,
                    style: "normal",
                    weight: 700,
                },
                {
                    name: "Literata",
                    data: italic,
                    style: "italic",
                    weight: 400,
                },
            ],
        },
    )
}
