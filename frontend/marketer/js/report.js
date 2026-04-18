window.dashboardLoaded = false;

const reportUser = JSON.parse(localStorage.getItem("user"));

if (!reportUser) {
    window.location.href = "../auth/login.html";
}

const token = localStorage.getItem("token");
const marketerId = reportUser.id;


/* =========================
   SAFE SET VALUE
========================= */
function setValue(id, value) {
    const el = document.getElementById(id);
    if (el) el.innerText = value ?? 0;
}


/* =========================
   CALCULATE METRICS
========================= */
function calculateMetrics(campaign) {

    const views =
        (campaign.views || 0) +
        (campaign.insta_views || 0) +
        (campaign.yt_views || 0) +
        (campaign.tw_views || 0);

    const clicks = campaign.clicks || 0;

    const likes =
        (campaign.likes || 0) +
        (campaign.insta_likes || 0) +
        (campaign.yt_likes || 0) +
        (campaign.tw_likes || 0);

    const shares =
        (campaign.shares || 0) +
        (campaign.insta_shares || 0) +
        (campaign.yt_shares || 0) +
        (campaign.tw_shares || 0);

    const comments =
        (campaign.comments || 0) +
        (campaign.insta_comments || 0) +
        (campaign.yt_comments || 0) +
        (campaign.tw_comments || 0);

    const ctr = views ? ((clicks / views) * 100).toFixed(2) : 0;

    const engagement = views
        ? ((likes + shares + comments) / views * 100).toFixed(2)
        : 0;

    return { views, clicks, likes, shares, comments, ctr, engagement };
}


/* =========================
   LOAD DASHBOARD
========================= */
async function loadDashboard() {

    try {

        const controller = new AbortController();
        setTimeout(() => controller.abort(), 10000);

        const res = await fetch(
            `${window.API.MARKETER}/dashboard/${marketerId}`,
            {
                headers: {
                    Authorization: `Bearer ${token}`
                },
                signal: controller.signal
            }
        );

        if (!res.ok) {
            throw new Error("Failed to fetch dashboard");
        }

        const data = await res.json();

        console.log("Dashboard Data:", data);

        /* Overview */
        setValue("totalCampaigns", data.totalCampaigns);
        setValue("approved", data.approved);
        setValue("pending", data.pending);
        setValue("rejected", data.rejected);

        /* Table */
        if (data.campaigns) {
            loadTable(data.campaigns);
        }

        window.dashboardLoaded = true;

    } catch (error) {

        console.error("Dashboard Load Error:", error);
        window.dashboardLoaded = true;
        alert("Failed to load dashboard");

    }

}


/* =========================
   LOAD TABLE
========================= */
function loadTable(campaigns) {

    const table = document.getElementById("campaignTable");

    if (!table) return;

    table.innerHTML = "";

    campaigns.forEach(campaign => {

        const metrics = calculateMetrics(campaign);

        table.innerHTML += `
        <tr>
            <td>${campaign.campaign_name}</td>

            <td class="fw-bold text-primary">
                ${metrics.views}
            </td>

            <td class="fw-bold text-warning">
                ${metrics.clicks}
            </td>

            <td class="fw-bold text-danger">
                ${metrics.likes}
            </td>

            <td class="fw-bold text-success">
                ${metrics.shares}
            </td>

            <td class="fw-bold text-info">
                ${metrics.comments}
            </td>

            <td class="fw-bold text-dark">
                ${metrics.ctr}%
            </td>

            <td class="fw-bold text-secondary">
                ${metrics.engagement}%
            </td>
        </tr>
        `;
    });

}


/* =========================
   DOWNLOAD FULL REPORT
========================= */
async function downloadFullReport() {

    const modalEl = document.getElementById("reportModal");
    const modal = new bootstrap.Modal(modalEl);

    const loadingEl = document.getElementById("reportLoading");
    const successEl = document.getElementById("reportSuccess");

    loadingEl.style.display = "block";
    successEl.style.display = "none";

    modal.show();

    try {

        const res = await fetch(
            `${window.API.REPORT}/dashboard-report`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({ marketerId })
            }
        );

        if (!res.ok) {
            throw new Error("Failed to generate report");
        }

        const blob = await res.blob();

        const url = window.URL.createObjectURL(blob);

        const a = document.createElement("a");
        a.href = url;
        a.download = `Dashboard-Report-${Date.now()}.pdf`;

        document.body.appendChild(a);
        a.click();
        a.remove();

        loadingEl.style.display = "none";
        successEl.style.display = "block";

        setTimeout(() => modal.hide(), 2000);

    } catch (error) {

        console.error("Download failed:", error);
        modal.hide();
        alert("Failed to download report");

    }

}


/* =========================
   DOWNLOAD CAMPAIGN REPORT
========================= */
async function downloadCampaign(id) {

    try {

        const res = await fetch(
            `${window.API.REPORT}/campaign-report`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({
                    campaignId: id,
                    marketerId
                })
            }
        );

        if (!res.ok) {
            throw new Error("Failed to generate campaign report");
        }

        const blob = await res.blob();

        const url = window.URL.createObjectURL(blob);

        const a = document.createElement("a");
        a.href = url;
        a.download = `Campaign-${id}.pdf`;

        document.body.appendChild(a);
        a.click();
        a.remove();

    } catch (error) {

        console.error("Campaign Report Error:", error);
        alert("Failed to download campaign report");

    }

}


/* =========================
   INIT
========================= */
loadDashboard();