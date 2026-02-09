import { http, unwrap } from "./http";

// ---------- Auth ----------
export async function apiSignup(payload) {
    const res = await http.post("/users/signup", payload);
    return unwrap(res);
}

export async function apiVerify({ username, code }) {
    const res = await http.post("/users/verify", { username, code });
    return unwrap(res);
}

export async function apiLogin({ username, password }) {
    const res = await http.post("/users/login", { username, password });
    return unwrap(res);
}

export async function apiResetRequest({ email }) {
    const res = await http.post("/users/reset/request", { email });
    return unwrap(res);
}

export async function apiResetConfirm({ username, code, newPassword }) {
    const res = await http.post("/users/reset/confirm", { username, code, newPassword });
    return unwrap(res);
}

// ---------- Banks (PUBLIC) ----------
export async function apiGetBanks() {
    const res = await http.get("/banks/public");
    return unwrap(res); // { message, data, status }
}

// ---------- Accounts ----------
export async function apiMyAccounts() {
    const res = await http.get("/accounts/my");
    return unwrap(res);
}

// ---------- Transactions ----------
export async function apiDeposit(amount) {
    const res = await http.post("/transactions/deposit", { amount });
    return unwrap(res);
}

export async function apiWithdraw(amount) {
    const res = await http.post("/transactions/withdraw", { amount });
    return unwrap(res);
}

export async function apiTransfer(toAccount, amount) {
    const res = await http.post("/transactions/transfer", { toAccount, amount });
    return unwrap(res);
}

export async function apiHistory() {
    const res = await http.get("/transactions/history");
    return unwrap(res);
}

export async function apiStatement() {
    const res = await http.get("/transactions/statement");
    return unwrap(res);
}

// ---------- CliQ Alias ----------
export async function apiAliasCheck() {
    const res = await http.get("/cliq/alias/check");
    return unwrap(res);
}

export async function apiAliasCreate(payload) {
    const res = await http.post("/cliq/alias/create", payload);
    return unwrap(res);
}

export async function apiCliqLookup(aliasOrPhone) {
    const res = await http.post("/cliq/lookup", { aliasOrPhone });
    return unwrap(res);
}

// ---------- SecureCliQ ----------
export async function apiSecureCreate(payload) {
    const res = await http.post("/secure/create", payload);
    return unwrap(res);
}

export async function apiSecureInfo(token) {
    const res = await http.get("/secure/info", { params: { token } });
    return unwrap(res);
}

export async function apiSecureConfirm({ token, pin }) {
    const res = await http.post("/secure/confirm", { token, pin });
    return unwrap(res);
}

export async function apiSecureCancel(token) {
    const res = await http.post(`/secure/cancel/${token}`);
    return unwrap(res);
}
