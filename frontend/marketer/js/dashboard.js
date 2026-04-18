window.dashboardLoaded = false;
const user = JSON.parse(localStorage.getItem("user"));

if (!user) {
    window.location.href = "../auth/login.html";
}

const marketerId = user.id;
const token = localStorage.getItem("token");


/* Safe Setter (Important for multiple pages) */

function setValue(id, value) {
    const el = document.getElementById(id);
    if (el) {
        el.innerText = value ?? 0;
    }
}

async function loadDashboard() {

    try {

        console.log("User:", user);
        console.log("Token:", token);

        const res = await fetch(
            `${window.API.MARKETER}/dashboard/${marketerId}`,
            {
                headers: {
                    "Authorization": `Bearer ${token}`,
                    "Content-Type": "application/json"
                }
            }
        );

        const data = await res.json();

        console.log("Dashboard Data:", data);


        /* Overview */

        setValue("totalCampaigns", data.totalCampaigns);
        setValue("approved", data.approved);
        setValue("pending", data.pending);
        setValue("rejected", data.rejected);
        setValue("expired", data.expired);


        /* Facebook */

        setValue("fb_views", data.views);
        setValue("fb_clicks", data.clicks);
        setValue("fb_likes", data.likes);
        setValue("fb_shares", data.shares);
        setValue("fb_comments", data.comments);


        /* Instagram */

        setValue("insta_views", data.insta_views);
        setValue("insta_likes", data.insta_likes);
        setValue("insta_shares", data.insta_shares);
        setValue("insta_comments", data.insta_comments);


        /* YouTube */

        setValue("yt_views", data.yt_views);
        setValue("yt_likes", data.yt_likes);
        setValue("yt_comments", data.yt_comments);
        setValue("yt_shares", data.yt_shares);


        /* Twitter */

        setValue("tw_views", data.tw_views);
        setValue("tw_likes", data.tw_likes);
        setValue("tw_comments", data.tw_comments);
        setValue("tw_shares", data.tw_shares);


        /* Table */

        if (data.campaigns) {

            if (document.getElementById("fb_views")) {
                loadFacebookTable(data.campaigns);
            }

            else if (document.getElementById("insta_views")) {
                loadInstagramTable(data.campaigns);
            }

            else if (document.getElementById("yt_views")) {
                loadYoutubeTable(data.campaigns);
            }

            else if (document.getElementById("tw_views")) {
                loadTwitterTable(data.campaigns);
            }

            else {
                loadTable(data.campaigns);
            }

        }

        // IMPORTANT FOR PUPPETEER
        window.dashboardLoaded = true;

    } catch (error) {

        console.error("Dashboard Load Error:", error);

        // avoid puppeteer timeout
        window.dashboardLoaded = true;

    }

}



function loadTable(campaigns) {

    const table = document.getElementById("campaignTable");

    if (!table) return;

    table.innerHTML = "";

    campaigns.forEach(campaign => {

        const totalViews =
            (campaign.views || 0) +
            (campaign.insta_views || 0) +
            (campaign.yt_views || 0) +
            (campaign.tw_views || 0);

        const totalClicks =
            (campaign.clicks || 0);

        const totalLikes =
            (campaign.likes || 0) +
            (campaign.insta_likes || 0) +
            (campaign.yt_likes || 0) +
            (campaign.tw_likes || 0);

        const totalShares =
            (campaign.shares || 0) +
            (campaign.insta_shares || 0) +
            (campaign.yt_shares || 0) +
            (campaign.tw_shares || 0);

        const totalComments =
            (campaign.comments || 0) +
            (campaign.insta_comments || 0) +
            (campaign.yt_comments || 0) +
            (campaign.tw_comments || 0);


        table.innerHTML += `

<tr>

<td>${campaign.campaign_name}</td>

<td class="fw-bold text-primary">
${totalViews}
</td>

<td class="fw-bold text-warning">
${totalClicks}
</td>

<td class="fw-bold text-danger">
${totalLikes}
</td>

<td class="fw-bold text-success">
${totalShares}
</td>

<td class="fw-bold text-info">
${totalComments}
</td>





</tr>

`;

    });

}
function loadFacebookTable(campaigns) {

    const table = document.getElementById("campaignTable");

    if (!table) return;

    table.innerHTML = "";

    campaigns.forEach(campaign => {

        table.innerHTML += `

<tr>

<td>${campaign.campaign_name}</td>

<td class="text-primary fw-semibold">
${campaign.views || 0}
</td>

<td class="text-warning fw-semibold">
${campaign.clicks || 0}
</td>

<td class="text-danger fw-semibold">
${campaign.likes || 0}
</td>



<td class="text-info fw-semibold">
${campaign.comments || 0}
</td>

</tr>

`;

    });

}
function loadInstagramTable(campaigns) {

    const table = document.getElementById("campaignTable");

    if (!table) return;

    table.innerHTML = "";

    campaigns.forEach(campaign => {

        table.innerHTML += `

<tr>

<td>${campaign.campaign_name}</td>

<td class="text-primary fw-semibold">
${campaign.insta_views || 0}
</td>

<td class="text-danger fw-semibold">
${campaign.insta_likes || 0}
</td>

<td class="text-success fw-semibold">
${campaign.insta_shares || 0}
</td>

<td class="text-info fw-semibold">
${campaign.insta_comments || 0}
</td>

</tr>

`;

    });

}

function loadYoutubeTable(campaigns) {

    const table = document.getElementById("campaignTable");

    if (!table) return;

    table.innerHTML = "";

    campaigns.forEach(campaign => {

        table.innerHTML += `

<tr>

<td>${campaign.campaign_name}</td>

<td class="text-danger fw-semibold">
${campaign.yt_views || 0}
</td>

<td class="text-danger fw-semibold">
${campaign.yt_likes || 0}
</td>

<td class="text-danger fw-semibold">
${campaign.yt_shares || 0}
</td>

<td class="text-danger fw-semibold">
${campaign.yt_comments || 0}
</td>

</tr>

`;

    });

}

function loadTwitterTable(campaigns) {

    const table = document.getElementById("campaignTable");

    if (!table) return;

    table.innerHTML = "";

    campaigns.forEach(campaign => {

        table.innerHTML += `

<tr>

<td>${campaign.campaign_name}</td>

<td class="text-info fw-semibold">
${campaign.tw_views || 0}
</td>

<td class="text-info fw-semibold">
${campaign.tw_likes || 0}
</td>

<td class="text-info fw-semibold">
${campaign.tw_shares || 0}
</td>

<td class="text-info fw-semibold">
${campaign.tw_comments || 0}
</td>

</tr>

`;

    });

}
async function downloadFullReport() {

    const modalEl = document.getElementById('reportModal');
    const loadingEl = document.getElementById("reportLoading");
    const successEl = document.getElementById("reportSuccess");

    const modal = new bootstrap.Modal(modalEl);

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
                    "Authorization": `Bearer ${token}`  
                },
                body: JSON.stringify({
                    marketerId: user.id              
                })
            }
        );

        if (!res.ok) {
            throw new Error(`Failed (${res.status})`);
        }

        const blob = await res.blob();

        if (!blob || blob.size === 0) {
            throw new Error("Empty report received");
        }

        const url = window.URL.createObjectURL(blob);

        const a = document.createElement("a");
        a.href = url;
        a.download = `Dashboard-Report-${Date.now()}.pdf`;

        document.body.appendChild(a);
        a.click();
        a.remove();

        window.URL.revokeObjectURL(url);

        loadingEl.style.display = "none";
        successEl.style.display = "block";

        setTimeout(() => modal.hide(), 2000);

    } catch (error) {

        console.error("Download failed:", error);

        modal.hide();
        alert(error.message || "Failed to download report");

    }
}

async function downloadCampaign(id) {

    const res = await fetch(
        `${window.API.BASE}/api/report/campaign-report`,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                campaignId: id,
                token,
                marketerId: user.id
            })
        }
    );

    const blob = await res.blob();

    const url = window.URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = "Campaign-Report.pdf";
    a.click();

}



loadDashboard();