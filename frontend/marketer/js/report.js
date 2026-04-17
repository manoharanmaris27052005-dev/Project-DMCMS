window.dashboardLoaded = false;

const reportUser = JSON.parse(localStorage.getItem("user"));

if (!reportUser) {
    window.location.href = "../auth/login.html";
}

const token = localStorage.getItem("token");
const marketerId = reportUser.id;


function setValue(id, value) {
    const el = document.getElementById(id);
    if (el) el.innerText = value || 0;
}


async function loadDashboard() {

    try {

        const res = await fetch(
            `${window.API.MARKETER}/dashboard/${marketerId}`,
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        const data = await res.json();

        console.log("Dashboard Data:", data);

        setValue("totalCampaigns", data.totalCampaigns);
        setValue("approved", data.approved);
        setValue("pending", data.pending);
        setValue("rejected", data.rejected);

        if (data.campaigns) {
            loadTable(data.campaigns);
        }

        // IMPORTANT FOR PUPPETEER
        window.dashboardLoaded = true;

    } catch (error) {

        console.error("Dashboard Load Error", error);

        // avoid timeout
        window.dashboardLoaded = true;

    }

}



async function downloadFullReport() {

    const modal = new bootstrap.Modal(
        document.getElementById("reportModal")
    );

    document.getElementById("reportLoading").style.display = "block";
    document.getElementById("reportSuccess").style.display = "none";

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
                body: JSON.stringify({
                    marketerId 
                })
            }
        );

        if (!res.ok) {
            throw new Error("Failed to generate report");
        }

        const blob = await res.blob();

        const url = window.URL.createObjectURL(blob);

        const a = document.createElement("a");
        a.href = url;
        a.download = "Dashboard-Report.pdf";

        document.body.appendChild(a);
        a.click();
        a.remove();

        document.getElementById("reportLoading").style.display = "none";
        document.getElementById("reportSuccess").style.display = "block";

        setTimeout(() => {
            modal.hide();
        }, 2000);

    } catch (error) {

        console.error("Download failed:", error);

        modal.hide();
        alert("Failed to download report");

    }

}



async function downloadCampaign(id) {

    try {

        const res = await fetch(
            `${window.API.REPORT}/campaign-report`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    campaignId: id,
                    token,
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
        a.download = "Campaign-Report.pdf";

        document.body.appendChild(a);
        a.click();
        a.remove();

    } catch (error) {

        console.error("Campaign Report Error:", error);
        alert("Failed to download campaign report");

    }

}


loadDashboard();