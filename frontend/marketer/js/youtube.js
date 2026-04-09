const user = JSON.parse(localStorage.getItem("user"));

if (!user) {
    window.location.href = "../auth/login.html";
}

const marketerId = user.id;
const token = localStorage.getItem("token");


function setValue(id, value) {
    const el = document.getElementById(id);
    if (el) el.innerText = value ?? 0;
}


async function loadYoutube(){

const res = await fetch(
`http://localhost:5001/api/marketer/dashboard/${marketerId}`,
{
headers:{
Authorization:`Bearer ${token}`,
"Content-Type":"application/json"
}
}
);

const data = await res.json();


/* CALCULATE TOTALS */

let totalViews = 0;
let totalLikes = 0;
let totalShares = 0;
let totalComments = 0;

data.campaigns.forEach(campaign => {

totalViews += campaign.yt_views || 0;
totalLikes += campaign.yt_likes || 0;
totalShares += campaign.yt_shares || 0;
totalComments += campaign.yt_comments || 0;

});


/* SET TOP CARDS */

setValue("yt_views", totalViews);
setValue("yt_likes", totalLikes);
setValue("yt_shares", totalShares);
setValue("yt_comments", totalComments);


/* TABLE */

loadYoutubeTable(data.campaigns);

}



function loadYoutubeTable(campaigns) {

    const table = document.getElementById("campaignTable");

    if (!table) return;

    table.innerHTML = "";

    campaigns.forEach(campaign => {

        table.innerHTML += `

<tr>

<td>${campaign.campaign_name}</td>

<td class="fw-semibold text-danger">
${campaign.yt_views || 0}
</td>

<td class="fw-semibold text-danger">
${campaign.yt_likes || 0}
</td>

<td class="fw-semibold text-danger">
${campaign.yt_shares || 0}
</td>

<td class="fw-semibold text-danger">
${campaign.yt_comments || 0}
</td>

</tr>

`;

    });

}


loadYoutube();