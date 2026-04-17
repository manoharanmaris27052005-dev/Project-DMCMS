const API = window.location.origin + "/api";

async function loadCampaigns(){

try{

const res = await fetch(API + "/user/campaigns");
const campaigns = await res.json();

const container = document.getElementById("campaigns");
container.innerHTML = "";

campaigns.forEach(c=>{

container.innerHTML += `

<div class="col-lg-4 col-md-6 mb-4" id="campaign-${c.id}">

<div class="card h-100 shadow-sm border-0">

<img 
src="${window.location.origin}/uploads/${c.image}"
class="card-img-top"
style="height:200px;object-fit:cover"
>

<div class="card-body d-flex flex-column">

<h5 class="fw-semibold">
${c.campaign_name}
</h5>

<p class="text-muted">
${c.description || ""}
</p>

<div class="mt-auto">

<h5 class="text-primary fw-bold">
₹ ${c.price}
</h5>

<button
class="btn btn-primary w-100 mt-2"
onclick="goAddress('${c.id}','${c.campaign_name}',${c.price})"
>
Buy Campaign
</button>

</div>

</div>

</div>

</div>

`;

});


// Scroll to Campaign
const params = new URLSearchParams(window.location.search);
const campaignId = params.get("campaign");

if(campaignId){

setTimeout(()=>{

const element = document.getElementById(`campaign-${campaignId}`);

if(element){

element.scrollIntoView({
behavior: "smooth",
block: "center"
});

}

},500);

}

}catch(err){

console.log("Campaign Load Error",err);

}

}

function goAddress(id,name,price){

window.location.href =
`/address.html?id=${id}&name=${name}&price=${price}`;

}

loadCampaigns();