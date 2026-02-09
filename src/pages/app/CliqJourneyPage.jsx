import React, { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { apiSecureInfo } from "../../api/endpoints";
import { extractError } from "../../api/http";
import { Card, CardTitle, CardDesc } from "../../ui/Card";
import { useToast } from "../../state/ToastContext";
import {
    Plane,
    CheckCircle2,
    XCircle,
    Clock,
    ShieldAlert,
} from "lucide-react";

/* =========================
   Fixed Journey Steps
   ========================= */
const STEPS = [
    { key: "CREATED", label: "Created" },
    { key: "FRAUD_CHECK", label: "Fraud Check" },
    { key: "PENDING", label: "Waiting Receiver" },
    { key: "COMPLETED", label: "Completed" },
];

/* =========================
   Status → Step mapping
   ========================= */
function mapStatusToStep(status) {
    switch (status) {
        case "CREATED":
            return "CREATED";
        case "FRAUD_CHECK":
            return "FRAUD_CHECK";
        case "BLOCKED":
            return "FRAUD_CHECK";
        case "PENDING":
            return "PENDING";
        case "FAILED":
        case "EXPIRED":
            return "PENDING";
        case "COMPLETED":
            return "COMPLETED";
        case "CANCELED":
            return "CREATED";
        default:
            return "CREATED";
    }
}

/* =========================
   Step visual state
   ========================= */
function getStepState(stepKey, activeStep, finalStatus) {
    const order = ["CREATED", "FRAUD_CHECK", "PENDING", "COMPLETED"];
    const stepIndex = order.indexOf(stepKey);
    const activeIndex = order.indexOf(activeStep);

    if (stepIndex < activeIndex) return "done";

    if (stepIndex === activeIndex) {
        if (["BLOCKED", "FAILED", "EXPIRED", "CANCELED"].includes(finalStatus)) {
            return "error";
        }
        return "active";
    }
    return "disabled";
}

/* =========================
   Detailed messages
   ========================= */
function getStepDetails(status, info) {
    switch (status) {
        case "CREATED":
            return {
                title: "Transfer Created",
                details: [
                    `Amount: ${Number(info?.amount).toFixed(2)} JD`,
                    `Sender: ${info?.senderMasked}`,
                    `Receiver: ${info?.receiverMasked}`,
                    `Expires at: ${new Date(info?.expiresAt).toLocaleString()}`,
                ],
            };

        case "FRAUD_CHECK":
            return {
                title: "Fraud Check In Progress",
                details: [
                    "Validating transaction behavior",
                    "Checking limits and risk patterns",
                ],
            };

        case "BLOCKED":
            return {
                title: "Fraud Check Failed ❌",
                details: [
                    "High risk transaction detected",
                    "Transfer blocked by system",
                ],
            };

        case "PENDING":
            return {
                title: "Waiting for Receiver Confirmation",
                details: [
                    `Attempts left: ${info?.attemptsLeft}`,
                    `Expires at: ${new Date(info?.expiresAt).toLocaleString()}`,
                    "Public confirmation link sent",
                ],
            };

        case "FAILED":
            return {
                title: "Transfer Failed ❌",
                details: [
                    "Invalid PIN entered",
                    "Maximum attempts exceeded",
                ],
            };

        case "EXPIRED":
            return {
                title: "Transfer Expired ❌",
                details: [
                    "Receiver did not confirm in time",
                    "Token automatically invalidated",
                ],
            };

        case "CANCELED":
            return {
                title: "Transfer Canceled ❌",
                details: [
                    "Canceled by sender",
                    "No balance changes occurred",
                ],
            };

        case "COMPLETED":
            return {
                title: "Transfer Completed Successfully ✅",
                details: [
                    "PIN validated",
                    "Sender account debited",
                    "Receiver account credited",
                    "Transaction logged in system",
                ],
            };

        default:
            return null;
    }
}

/* =========================
   Icon per state
   ========================= */
function StepIcon({ state }) {
    if (state === "done") return <CheckCircle2 className="text-emerald-400" size={22} />;
    if (state === "error") return <XCircle className="text-rose-400" size={22} />;
    if (state === "active") return <Plane className="text-sky-400 animate-pulse" size={22} />;
    return <Clock className="text-slate-400" size={22} />;
}

/* =========================
   Main Component
   ========================= */
export default function CliqJourneyPage() {
    const { token } = useParams();
    const toast = useToast();

    const [loading, setLoading] = useState(true);
    const [info, setInfo] = useState(null);

    async function load() {
        if (!token) return;
        setLoading(true);
        try {
            const res = await apiSecureInfo(token);
            setInfo(res.data || null);
        } catch (err) {
            toast.error(extractError(err));
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        load();
        const interval = setInterval(load, 3000);
        return () => clearInterval(interval);
    }, [token]);

    const activeStep = useMemo(
        () => mapStatusToStep(info?.status),
        [info?.status]
    );

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-xl font-semibold flex items-center gap-2">
                    <Plane size={22} /> SecureCliQ Transfer Journey
                </h1>
                <p className="mt-1 text-sm text-slate-300">
                    Detailed visualization of the secure transfer lifecycle.
                </p>
            </div>

            <Card>
                <CardTitle>Transfer Timeline</CardTitle>
                <CardDesc className="mt-1">
                    Each step represents a real backend validation phase.
                </CardDesc>

                {/* ===== Timeline ===== */}
                <div className="relative mt-8 flex flex-col md:flex-row md:items-start md:justify-between gap-6">
                    {/* Line */}
                    <div className="absolute md:top-6 md:left-0 md:right-0 md:h-[2px] bg-white/10 hidden md:block" />

                    {STEPS.map((step, idx) => {
                        const state = getStepState(step.key, activeStep, info?.status);
                        const details =
                            step.key === activeStep ? getStepDetails(info?.status, info) : null;

                        return (
                            <div key={step.key} className="relative flex-1">
                                <div className="flex flex-col items-center text-center">
                                    <div
                                        className={`z-10 flex h-12 w-12 items-center justify-center rounded-full border
                      ${
                                            state === "done"
                                                ? "bg-emerald-500/20 border-emerald-500/40"
                                                : state === "active"
                                                    ? "bg-sky-500/20 border-sky-500/40"
                                                    : state === "error"
                                                        ? "bg-rose-500/20 border-rose-500/40"
                                                        : "bg-white/5 border-white/10"
                                        }`}
                                    >
                                        <StepIcon state={state} />
                                    </div>

                                    <div className="mt-2 font-semibold">{step.label}</div>

                                    {details && (
                                        <div className="mt-3 rounded-xl border border-white/10 bg-black/20 p-4 text-sm text-left w-full">
                                            <div className="font-semibold mb-2">{details.title}</div>
                                            <ul className="list-disc list-inside space-y-1 text-slate-300">
                                                {details.details.map((d, i) => (
                                                    <li key={i}>{d}</li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </Card>

            {loading && (
                <div className="text-sm text-slate-400">Updating transfer status...</div>
            )}
        </div>
    );
}