const API = "/api/campaigns";


// =======================================
// LOAD CAMPAIGNS
// =======================================
async function loadCampaigns() {

    try {

        const res = await fetch(API);
        const data = await res.json();

        let html = "";

        (data.data || []).forEach(c => {

            html += `

<div class="col-md-4 mb-4" id="campaign-${c.id}">

<div class="card">

<img src="/uploads/${c.image}" class="card-img-top">

<div class="card-body">

<h5>${c.campaign_name}</h5>

<p class="price">₹${c.price}</p>

<button 
class="btn btn-primary buy-btn w-100"
onclick="buyCampaign(${c.id},${c.price})"
>
Buy Now
</button>

</div>

</div>

</div>

`;

        });

        document.getElementById("campaigns").innerHTML = html;


        // =======================================
        // Scroll To Campaign
        // =======================================

        const params = new URLSearchParams(window.location.search);
        const campaignId = params.get("campaign");

        if (campaignId) {

            setTimeout(() => {

                const element = document.getElementById(`campaign-${campaignId}`);

                if (element) {

                    element.scrollIntoView({
                        behavior: "smooth",
                        block: "center"
                    });

                }

            }, 500);

        }

    } catch (err) {

        console.log("Campaign Load Error", err);

    }

}



// =======================================
// Razorpay Payment
// =======================================
function buyCampaign(id, price) {

    var options = {

        "key": "rzp_test_xxxxxxxxx", // replace later

        "amount": price * 100,

        "currency": "INR",

        "name": "Campaign Marketplace",

        "description": "Campaign Purchase",

        handler: function (response) {

            alert("Payment Successful");

        }

    };

    var rzp = new Razorpay(options);
    rzp.open();

}


// Init
loadCampaigns();