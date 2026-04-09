window.dashboardLoaded = false;

const user = JSON.parse(localStorage.getItem("user"));

if (!user) {
window.location.href="../auth/login.html";
}

const token = localStorage.getItem("token");
const marketerId = user.id;

function setValue(id,value){
const el=document.getElementById(id);
if(el) el.innerText=value || 0;
}

async function loadDashboard(){

try{

const res = await fetch(
`http://localhost:5001/api/marketer/dashboard/${marketerId}`,
{
headers:{
Authorization:`Bearer ${token}`
}
}
);

const data = await res.json();

setValue("totalCampaigns",data.totalCampaigns);
setValue("approved",data.approved);
setValue("pending",data.pending);
setValue("rejected",data.rejected);

loadTable(data.campaigns);

// IMPORTANT FOR PUPPETEER
window.dashboardLoaded = true;

}catch(error){

console.error("Dashboard Load Error", error);

// avoid timeout
window.dashboardLoaded = true;

}

}

async function downloadFullReport(){

const res = await fetch(
"http://localhost:5001/api/report/dashboard-report",
{
method:"POST",
headers:{
"Content-Type":"application/json"
},
body:JSON.stringify({
token,
marketerId
})
}
);

const blob = await res.blob();

const url = window.URL.createObjectURL(blob);

const a=document.createElement("a");
a.href=url;
a.download="Dashboard-Report.pdf";
a.click();

}


async function downloadCampaign(id){

const res = await fetch(
"http://localhost:5001/api/report/campaign-report",
{
method:"POST",
headers:{
"Content-Type":"application/json"
},
body:JSON.stringify({
campaignId:id,
token,
marketerId
})
}
);

const blob = await res.blob();

const url = window.URL.createObjectURL(blob);

const a=document.createElement("a");
a.href=url;
a.download="Campaign-Report.pdf";
a.click();

}

loadDashboard();