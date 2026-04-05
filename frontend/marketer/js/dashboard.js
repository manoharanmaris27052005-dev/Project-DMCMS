const user = JSON.parse(localStorage.getItem("user"));

if (!user) {
    window.location.href = "../auth/login.html";
}

const marketerId = user.id;
const token = localStorage.getItem("token");

async function loadDashboard() {

    console.log("User:", user);
    console.log("Token:", token);

    const res = await fetch(
        `http://localhost:5001/api/marketer/dashboard/${marketerId}`,
        {
            headers: {
                "Authorization": `Bearer ${token}`,
                "Content-Type": "application/json"
            }
        }
    );

    const data = await res.json();

    console.log("Dashboard Data:", data);


    document.getElementById("totalCampaigns").innerText = data.totalCampaigns;
    // Facebook
    document.getElementById("fb_views").innerText = data.views || 0;
    document.getElementById("fb_clicks").innerText = data.clicks || 0;
    document.getElementById("fb_likes").innerText = data.likes || 0;
    document.getElementById("fb_shares").innerText = data.shares || 0;
    document.getElementById("fb_comments").innerText = data.comments || 0;


    // Instagram
    document.getElementById("insta_views").innerText = data.insta_views || 0;
    document.getElementById("insta_likes").innerText = data.insta_likes || 0;
    document.getElementById("insta_shares").innerText = data.insta_shares || 0;
    document.getElementById("insta_comments").innerText = data.insta_comments || 0;

    document.getElementById("approved").innerText = data.approved;
    document.getElementById("pending").innerText = data.pending;
    document.getElementById("rejected").innerText = data.rejected;
    document.getElementById("expired").innerText = data.expired;

    loadTable(data.campaigns);

}


function loadTable(campaigns) {

    const table = document.getElementById("campaignTable");

    table.innerHTML = "";

    campaigns.forEach(campaign => {

        table.innerHTML += `

<tr>

<td>${campaign.campaign_name}</td>

<!-- Facebook -->
<td><i class="fa fa-eye text-primary"></i> ${campaign.views || 0}</td>
<td><i class="fa fa-mouse-pointer text-warning"></i> ${campaign.clicks || 0}</td>
<td><i class="fa fa-heart text-danger"></i> ${campaign.likes || 0}</td>
<td><i class="fa fa-share text-success"></i> ${campaign.shares || 0}</td>
<td><i class="fa fa-comment text-info"></i> ${campaign.comments || 0}</td>

<!-- Instagram -->
<td><i class="fa fa-eye text-primary"></i> ${campaign.insta_views || 0}</td>
<td><i class="fa fa-heart text-danger"></i> ${campaign.insta_likes || 0}</td>
<td><i class="fa fa-share text-success"></i> ${campaign.insta_shares || 0}</td>
<td><i class="fa fa-comment text-info"></i> ${campaign.insta_comments || 0}</td>

</tr>

`;

    });

}

loadDashboard();