const BASE =
window.location.hostname === "localhost" ||
window.location.hostname === "127.0.0.1"
? "http://localhost:5001"
: "https://unmethodizing-overelliptical-noah.ngrok-free.dev";

window.API = {

BASE,

/* Auth */
AUTH: `${BASE}/api/auth`,

/* Admin */
ADMIN: `${BASE}/api/admin`,

/* User */
USER: `${BASE}/api/user`,

/* Marketer */
MARKETER: `${BASE}/api/marketer`,

/* Campaign */
CAMPAIGNS: `${BASE}/api/campaigns`,

/* Report */
REPORT: `${BASE}/api/report`,

/* Payment */
PAYMENT: `${BASE}/api/payment`,

/* Uploads */
UPLOADS: `${BASE}/uploads`

};