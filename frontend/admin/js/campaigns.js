const API = window.API.ADMIN;

let campaignsData = [];
// =======================================
// LOAD CAMPAIGNS
// =======================================
async function loadCampaigns() {

    try {

        const token = localStorage.getItem("token");

        const res = await fetch(`${API}/campaigns`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const data = await res.json();

        campaignsData = data.data || [];

        let html = "";

        (data.data || []).forEach(campaign => {

            let statusText = "Pending";
            let statusClass = "bg-warning";

            if (campaign.status === "approved") {
                statusText = "Approved";
                statusClass = "bg-success";
            }
            else if (campaign.status === "rejected") {
                statusText = "Rejected";
                statusClass = "bg-danger";
            }


            // Campaign Marketplace Link
            const campaignLink = `http://localhost:5500/marketplace.html?campaign=${campaign.id}`;


            html += `

<tr>

<td>${campaign.id}</td>

<td>${campaign.campaign_name}</td>

<td>${campaign.first_name || ''}</td>

<td>₹ ${campaign.price}</td>

<td>
<span class="badge ${statusClass}">
${statusText}
</span>
</td>






</td>

<td>

<button 
class="btn btn-primary btn-sm"
onclick="viewCampaign(${campaign.id})"
>
View
</button>



</td>

</tr>

`;

        });

        document.getElementById("campaignTable").innerHTML = html;

    } catch (err) {

        console.log("Campaign Load Error", err);

    }

}



// =======================================
// APPROVE CAMPAIGN
// =======================================
async function approve(id) {

    try {

        const token = localStorage.getItem("token");

        const facebook = document.querySelector(`.fb-${id}`)?.checked;
        const instagram = document.querySelector(`.ig-${id}`)?.checked;
        // const twitter = document.querySelector(`.tw-${id}`)?.checked;


        await fetch(`${API}/campaigns/approve/${id}`, {

            method: "PUT",

            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`
            },

            body: JSON.stringify({
                facebook,
                instagram,
                // twitter
            })

        });

        alert("Campaign Approved Successfully");

        loadCampaigns();

    } catch (err) {

        console.log("Approve Error", err);

    }

}



// =======================================
// REJECT CAMPAIGN
// =======================================
async function reject(id) {

    try {

        const token = localStorage.getItem("token");

        await fetch(`${API}/campaigns/reject/${id}`, {

            method: "PUT",

            headers: {
                Authorization: `Bearer ${token}`
            }

        });

        alert("Campaign Rejected");

        loadCampaigns();

    } catch (err) {

        console.log("Reject Error", err);

    }

}


function formatDate(date) {

    if (!date) return "-";

    const d = new Date(date);

    return d.toLocaleString("en-IN", {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit"
    });

}



function viewCampaign(id) {

    const campaign = campaignsData.find(c => c.id === id);

    const modal = new bootstrap.Modal(document.getElementById('campaignModal'));

    const image = campaign.image
        ? `${window.API.UPLOADS}/${campaign.image}`
        : "../assets/no-image.jpeg"; document.getElementById("campaignModalBody").innerHTML = `

<div class="row">

<div class="col-md-6">
<img 
src="${image}" 
class="img-fluid rounded"
onerror="this.src='../assets/no-image.jpeg'"
></div>

<div class="col-md-6">

<h5>${campaign.campaign_name}</h5>

<p>${campaign.description || "No description"}</p>

<hr>

<p><strong>Price:</strong> ₹${campaign.price}</p>
<p><strong>Creator:</strong> ${campaign.first_name}</p>
<p><strong>Target Audience:</strong> ${campaign.target_audience || "Not specified"}</p>
<p><strong>Created:</strong> ${formatDate(campaign.created_at)}</p>
<p><strong>Expiry:</strong> ${formatDate(campaign.expiry_date)}</p>

</div>

</div>

`;



    /* FOOTER BUTTONS */

    let footerButtons = "";

    if (campaign.status === "pending" || !campaign.status) {

        footerButtons = `

<button 
class="btn btn-success"
onclick="approveFromModal(${campaign.id})"
>
Approve
</button>

<button 
class="btn btn-danger"
onclick="rejectFromModal(${campaign.id})"
>
Reject
</button>

`;

    }
    else {

        footerButtons = `

<button 
class="btn btn-outline-danger"
onclick="deleteCampaign(${campaign.id})"
>
<i class="bi bi-trash"></i> Delete Campaign
</button>

`;

    }

    document.getElementById("campaignModalFooter").innerHTML = footerButtons;

    modal.show();

}

async function approveFromModal(id) {

    const token = localStorage.getItem("token");

    await fetch(`${API}/campaigns/approve/${id}`, {

        method: "PUT",

        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
        }

    });

    showSuccess("Campaign Approved Successfully");

    loadCampaigns();

}
async function rejectFromModal(id) {

    const token = localStorage.getItem("token");

    await fetch(`${API}/campaigns/reject/${id}`, {

        method: "PUT",

        headers: {
            Authorization: `Bearer ${token}`
        }

    });

    showReject("Campaign Rejected");

    loadCampaigns();

}
async function deleteCampaign(id) {

    if (!confirm("Are you sure you want to delete this campaign?")) return;

    const token = localStorage.getItem("token");

    await fetch(`${API}/campaigns/${id}`, {

        method: "DELETE",

        headers: {
            Authorization: `Bearer ${token}`
        }

    });

    showDeleteSuccess("Campaign Deleted Successfully");

    loadCampaigns();

}
function showSuccess(message) {

    document.getElementById("campaignModalBody").innerHTML = `

<div class="text-center p-4">

<i class="bi bi-check-circle text-success" style="font-size:60px"></i>

<h4 class="mt-3">${message}</h4>

</div>

`;

    document.getElementById("campaignModalFooter").innerHTML = `
<button class="btn btn-secondary" data-bs-dismiss="modal">
Close
</button>
`;

}

function showReject(message) {

    document.getElementById("campaignModalBody").innerHTML = `

<div class="text-center p-4">

<i class="bi bi-x-circle text-danger" style="font-size:60px"></i>

<h4 class="mt-3">${message}</h4>

</div>

`;

    document.getElementById("campaignModalFooter").innerHTML = `
<button class="btn btn-secondary" data-bs-dismiss="modal">
Close
</button>
`;

}

function showDeleteSuccess(message) {

    document.getElementById("campaignModalBody").innerHTML = `

<div class="text-center p-4">

<i class="bi bi-trash text-danger" style="font-size:60px"></i>

<h4 class="mt-3">${message}</h4>

</div>

`;

    document.getElementById("campaignModalFooter").innerHTML = `
<button class="btn btn-secondary" data-bs-dismiss="modal">
Close
</button>
`;

}
// =======================================
// INIT
// =======================================
loadCampaigns();