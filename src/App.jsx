import React, { useEffect } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import AuthLayout from "./pages/auth/AuthLayout.jsx";
import Login from "./pages/Login.jsx";
import Signup from "./pages/Signup.jsx";
import Verify from "./pages/Verify.jsx";
import ResetRequest from "./pages/ResetRequest.jsx";
import ResetConfirm from "./pages/ResetConfirm.jsx";
import ReceiverConfirm from "./pages/ReceiverConfirm.jsx";

import ProtectedRoute from "./components/ProtectedRoute.jsx";
import AppShell from "./components/AppShell.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Transactions from "./pages/Transactions.jsx";
import Statement from "./pages/Statement.jsx";
import CliqAlias from "./pages/CliqAlias.jsx";
import SecureCliq from "./pages/SecureCliq.jsx";
import NotFound from "./pages/NotFound.jsx";

import { useAuth } from "./state/AuthContext.jsx";
import { setAuthHeader } from "./api/http";
import CliqJourneyPage from "./pages/app/CliqJourneyPage.jsx";

export default function App() {
    const auth = useAuth();

    useEffect(() => {
        if (auth.basicHeader) setAuthHeader(auth.basicHeader);
    }, [auth.basicHeader]);

    return (
        <Routes>
            {/* ✅ Public receiver page (NO CHANGE) */}
            <Route path="/cliq/receiver" element={<ReceiverConfirm />} />

            {/* Auth pages */}
            <Route element={<AuthLayout />}>
                <Route path="/" element={<Navigate to="/login" replace />} />
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<Signup />} />
                <Route path="/verify" element={<Verify />} />
                <Route path="/reset/request" element={<ResetRequest />} />
                <Route path="/reset/confirm" element={<ResetConfirm />} />
            </Route>

            {/* Protected app */}
            <Route element={<ProtectedRoute />}>
                <Route path="/app" element={<AppShell />}>
                    <Route path="dashboard" element={<Dashboard />} />
                    <Route path="transactions" element={<Transactions />} />
                    <Route path="statement" element={<Statement />} />
                    <Route path="cliq" element={<CliqAlias />} />
                    <Route path="securecliq" element={<SecureCliq />} />

                    {/* ✈️ Sender Journey Page */}
                    <Route
                        path="securecliq/journey/:token"
                        element={<CliqJourneyPage />}
                    />

                    <Route index element={<Navigate to="/app/dashboard" replace />} />
                </Route>
            </Route>

            <Route path="*" element={<NotFound />} />
        </Routes>
    );
}
