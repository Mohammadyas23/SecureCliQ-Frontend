import { useEffect, useRef, useState } from "react";
import { apiSecureInfo } from "../api/cliqApi";

// مراحل الرحلة (واضحة)
const STEPS = [
    {
        key: "CREATED",
        label: "Transfer Created",
        description: "The transfer request has been created by the sender."
    },
    {
        key: "FRAUD_CHECK",
        label: "Fraud Check",
        description: "The system is analyzing the transfer for suspicious activity."
    },
    {
        key: "PENDING",
        label: "Waiting for Receiver",
        description: "Waiting for the receiver to confirm the transfer."
    },
    {
        key: "COMPLETED",
        label: "Completed",
        description: "The transfer has been completed successfully."
    }
];

// ربط status بالمرحلة
function mapStatusToStep(status) {
    switch (status) {
        case "PENDING":
            return 2;
        case "COMPLETED":
            return 3;
        case "FAILED":
        case "CANCELED":
        case "EXPIRED":
            return 2;
        default:
            return 0;
    }
}

// لون حسب مستوى الخطر
const RISK_COLOR = {
    LOW: "#22c55e",
    MEDIUM: "#facc15",
    HIGH: "#ef4444"
};

export default function CliqJourney({ token }) {
    const [info, setInfo] = useState(null);
    const [error, setError] = useState(null);

    // المرحلة الحقيقية
    const [currentStep, setCurrentStep] = useState(0);
    // المرحلة المتحركة
    const [animatedStep, setAnimatedStep] = useState(0);

    // ref لحساب العرض
    const timelineRef = useRef(null);

    // تحميل البيانات
    useEffect(() => {
        let interval;

        async function load() {
            try {
                const data = await apiSecureInfo(token);
                setInfo(data);

                const step = mapStatusToStep(data.status);
                setCurrentStep(step);
            } catch {
                setError("Failed to load transfer info");
            }
        }

        load();
        interval = setInterval(load, 2000);
        return () => clearInterval(interval);
    }, [token]);

    // تحريك الطيارة خطوة خطوة
    useEffect(() => {
        if (animatedStep < currentStep) {
            const t = setTimeout(() => {
                setAnimatedStep(s => s + 1);
            }, 900);
            return () => clearTimeout(t);
        }
    }, [animatedStep, currentStep]);

    if (error) return <p>{error}</p>;
    if (!info) return <p>Loading transfer journey...</p>;

    // حساب موقع الطيارة بالـ px
    const timelineWidth = timelineRef.current
        ? timelineRef.current.offsetWidth
        : 0;

    const stepWidth =
        STEPS.length > 1 ? timelineWidth / (STEPS.length - 1) : 0;

    const planeX = animatedStep * stepWidth;
    const riskColor = RISK_COLOR[info.fraudRiskLevel] || "#3b82f6";

    return (
        <div style={{ padding: 40 }}>
            <h2 style={{ marginBottom: 6 }}>
                ✈️ SecureCliQ Transfer Journey (Sender View)
            </h2>

            <p style={{ opacity: 0.7, marginBottom: 30 }}>
                This page shows the transfer progress from the sender’s perspective.
            </p>

            {/* Timeline */}
            <div
                ref={timelineRef}
                style={{
                    position: "relative",
                    marginBottom: 50,
                    paddingTop: 30
                }}
            >
                {/* Plane */}
                <div
                    style={{
                        position: "absolute",
                        top: 0,
                        transform: `translateX(${planeX}px)`,
                        transition: "transform 0.9s cubic-bezier(0.4, 0, 0.2, 1)",
                        fontSize: 26,
                        color: riskColor,
                        pointerEvents: "none"
                    }}
                >
                    ✈️
                </div>

                {/* Steps */}
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                    {STEPS.map((step, idx) => (
                        <div
                            key={step.key}
                            style={{
                                textAlign: "center",
                                width: "25%"
                            }}
                        >
                            <div
                                style={{
                                    margin: "0 auto",
                                    width: 14,
                                    height: 14,
                                    borderRadius: "50%",
                                    background:
                                        idx <= animatedStep ? "#3b82f6" : "#9ca3af"
                                }}
                            />
                            <div style={{ marginTop: 8, fontSize: 12 }}>
                                <strong>{step.label}</strong>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* شرح المرحلة الحالية */}
            <div
                style={{
                    padding: 20,
                    borderRadius: 12,
                    background: "rgba(255,255,255,0.05)",
                    marginBottom: 30
                }}
            >
                <strong>{STEPS[currentStep].label}</strong>
                <p style={{ marginTop: 6, opacity: 0.8 }}>
                    {STEPS[currentStep].description}
                </p>
            </div>

            {/* معلومات الاحتيال */}
            <div>
                <p><strong>Status:</strong> {info.status}</p>
                <p>
                    <strong>Fraud Risk:</strong>{" "}
                    <span style={{ color: riskColor, fontWeight: "bold" }}>
            {info.fraudRiskLevel ?? "N/A"}
          </span>
                </p>
                <p><strong>Fraud Score:</strong> {info.fraudScore ?? "N/A"}</p>
                <p><strong>Reason:</strong> {info.fraudReason ?? "-"}</p>
            </div>
        </div>
    );
}
