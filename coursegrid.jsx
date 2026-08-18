import { useState, useEffect, useCallback } from "react"
import { addPropertyControls, ControlType } from "framer"

const BASE_URL = "https://syncsphere-hiv6.onrender.com"

export default function CoursesGrid(props) {
    const {
        accentColor = "#2563eb",
        desktopColumns = 3,
        paddingTop = 64,
        paddingBottom = 64,
        paddingHorizontal = 24,
    } = props

    const [coursesState, setCoursesState] = useState({ status: "loading" })
    const [countryState, setCountryState] = useState({ status: "loading" })

    const fetchCourses = useCallback(() => {
        setCoursesState({ status: "loading" })
        fetch(`${BASE_URL}/assignment/course-data`)
            .then((res) => {
                if (!res.ok) throw new Error(String(res.status))
                return res.json()
            })
            .then((data) => {
                setCoursesState({ status: "success", data })
            })
            .catch(() => {
                setCoursesState({ status: "error" })
            })
    }, [])

    const fetchCountry = useCallback(() => {
        fetch(`${BASE_URL}/assignment/country-code`)
            .then((res) => {
                if (!res.ok) throw new Error(String(res.status))
                return res.json()
            })
            .then((data) => {
                setCountryState({
                    status: "success",
                    countryCode: data.country_code,
                })
            })
            .catch(() => {
                setCountryState({ status: "error" })
            })
    }, [])

    useEffect(() => {
        fetchCourses()
        fetchCountry()
    }, [fetchCourses, fetchCountry])

    if (coursesState.status === "loading") {
        return (
            <StatusBox
                paddingTop={paddingTop}
                paddingBottom={paddingBottom}
                paddingHorizontal={paddingHorizontal}
            >
                <div className="spinner" />
                <p style={{ marginTop: 12 }}>Loading courses…</p>
            </StatusBox>
        )
    }

    if (coursesState.status === "error") {
        return (
            <StatusBox
                paddingTop={paddingTop}
                paddingBottom={paddingBottom}
                paddingHorizontal={paddingHorizontal}
            >
                <p style={{ color: "#ef4444", fontWeight: 500 }}>
                    Couldn't load courses right now.
                </p>
                <button
                    onClick={fetchCourses}
                    style={{
                        marginTop: 12,
                        padding: "8px 16px",
                        backgroundColor: accentColor,
                        color: "#fff",
                        border: "none",
                        borderRadius: 6,
                        cursor: "pointer",
                        fontSize: 13,
                        fontWeight: 600,
                    }}
                >
                    Try Again
                </button>
            </StatusBox>
        )
    }

    if (coursesState.data.length === 0) {
        return (
            <StatusBox
                paddingTop={paddingTop}
                paddingBottom={paddingBottom}
                paddingHorizontal={paddingHorizontal}
            >
                No courses available right now.
            </StatusBox>
        )
    }

    const countryCode =
        countryState.status === "success" ? countryState.countryCode : "IN"
    const countryUnknown = countryState.status !== "success"

    return (
        <div
            style={{
                width: "100%",
                boxSizing: "border-box",
                paddingTop: paddingTop,
                paddingBottom: paddingBottom,
                paddingLeft: paddingHorizontal,
                paddingRight: paddingHorizontal,
            }}
        >
            {countryUnknown && (
                <div
                    style={{
                        fontSize: 12,
                        color: "#6b7280",
                        marginBottom: 16,
                        textAlign: "center",
                    }}
                >
                    Showing default pricing — region detection unavailable.
                </div>
            )}

            <div
                style={{
                    display: "grid",
                    gridTemplateColumns: `repeat(${desktopColumns}, minmax(0, 1fr))`,
                    gap: 20,
                }}
                className="courses-grid"
            >
                {coursesState.data.map((course) => (
                    <CourseCard
                        key={course.mangoId}
                        course={course}
                        countryCode={countryCode}
                        accentColor={accentColor}
                    />
                ))}
            </div>

            <style>{`
                .course-card {
                    transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;
                    cursor: pointer !important;
                    user-select: none;
                }
                .course-card * {
                    cursor: pointer !important;
                }
                .course-card:hover {
                    transform: scale(1.025);
                    box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.08);
                    border-color: #cbd5e1;
                }
                .spinner {
                    width: 28px;
                    height: 28px;
                    border: 3px solid #e5e7eb;
                    border-top-color: ${accentColor};
                    border-radius: 50%;
                    animation: spin 0.8s linear infinite;
                    margin: 0 auto;
                }
                @keyframes spin {
                    to { transform: rotate(360deg); }
                }
                @media (max-width: 900px) {
                    .courses-grid {
                        grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
                    }
                }
                @media (max-width: 580px) {
                    .courses-grid {
                        grid-template-columns: 1fr !important;
                    }
                }
            `}</style>
        </div>
    )
}

function CourseCard({ course, countryCode, accentColor }) {
    const price = formatPrice(course, countryCode)

    return (
        <div
            className="course-card"
            style={{
                backgroundColor: "#ffffff",
                border: "1px solid #e5e7eb",
                borderRadius: 12,
                padding: 20,
                display: "flex",
                flexDirection: "column",
                gap: 10,
                fontFamily: "inherit",
            }}
        >
            <div style={{ fontSize: 16, fontWeight: 600, color: "#111827" }}>
                {course.courseName}
            </div>

            <div
                style={{
                    fontSize: 13,
                    lineHeight: 1.5,
                    color: "#4b5563",
                    display: "-webkit-box",
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: "vertical",
                    overflow: "hidden",
                }}
            >
                {course.description}
            </div>

            <div style={{ fontSize: 12, fontWeight: 500, color: "#9ca3af" }}>
                {course.mainCategory}
            </div>

            <div
                style={{
                    marginTop: "auto",
                    paddingTop: 12,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                }}
            >
                <span
                    style={{
                        fontSize: 16,
                        fontWeight: 700,
                        color: accentColor,
                    }}
                >
                    {price}
                </span>

                {course.refundable && (
                    <span
                        style={{
                            fontSize: 11,
                            fontWeight: 600,
                            padding: "3px 8px",
                            borderRadius: 999,
                            background: "#dcfce7",
                            color: "#15803d",
                        }}
                    >
                        Refundable
                    </span>
                )}
            </div>
        </div>
    )
}

function StatusBox({
    children,
    paddingTop = 64,
    paddingBottom = 64,
    paddingHorizontal = 24,
}) {
    return (
        <div
            style={{
                paddingTop: paddingTop,
                paddingBottom: paddingBottom,
                paddingLeft: paddingHorizontal,
                paddingRight: paddingHorizontal,
                textAlign: "center",
                color: "#6b7280",
                fontSize: 14,
                fontFamily: "inherit",
            }}
        >
            {children}
        </div>
    )
}

function formatPrice(course, countryCode) {
    if (countryCode === "US") {
        return new Intl.NumberFormat("en-US", {
            style: "currency",
            currency: "USD",
        }).format(course.priceUsdCents / 100)
    }

    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0,
    }).format(course.pricePaise / 100)
}

addPropertyControls(CoursesGrid, {
    accentColor: {
        type: ControlType.Color,
        title: "Accent Color",
        defaultValue: "#2563eb",
    },
    desktopColumns: {
        type: ControlType.Number,
        title: "Desktop Columns",
        defaultValue: 3,
        min: 1,
        max: 4,
        step: 1,
    },
    paddingHorizontal: {
        type: ControlType.Number,
        title: "Side Padding",
        defaultValue: 24,
        min: 0,
        max: 120,
        step: 4,
    },
    paddingTop: {
        type: ControlType.Number,
        title: "Top Padding",
        defaultValue: 64,
        min: 0,
        max: 160,
        step: 4,
    },
    paddingBottom: {
        type: ControlType.Number,
        title: "Bottom Padding",
        defaultValue: 64,
        min: 0,
        max: 160,
        step: 4,
    },
})
