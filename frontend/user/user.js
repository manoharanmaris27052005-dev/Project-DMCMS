const API = "http://localhost:5001/api";


// ======================================
// LOAD CAMPAIGNS
// ======================================
async function loadCampaigns() {

    try {

        const res = await fetch(API + "/user/campaigns");

        const campaigns = await res.json();

        const container = document.getElementById("campaigns");

        container.innerHTML = "";

        campaigns.forEach(c => {

            container.innerHTML += `

<div class="col-lg-4 col-md-6 mb-4" id="campaign-${c.id}">

<div class="card h-100 shadow-sm border-0">

<img 
src="http://localhost:5001/uploads/${c.image}" 
class="card-img-top"
style="height:200px;object-fit:cover;"
>

<div class="card-body d-flex flex-column">

<h5 class="card-title fw-semibold">
${c.campaign_name}
</h5>

<p class="card-text text-muted">
${c.description || ""}
</p>

<div class="mt-auto">

<h5 class="text-primary fw-bold">
₹ ${c.price}
</h5>

<button 
class="btn btn-primary w-100 mt-2"
onclick="buyCampaign('${c.id}',${c.price})"
>
Buy Campaign
</button>

</div>

</div>

</div>

</div>

`;

        });


        // ======================================
        // Scroll To Campaign
        // ======================================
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

    } catch (error) {

        console.log("Campaign Load Error", error);

    }

}


// ======================================
// GET RAZORPAY KEY
// ======================================
async function getRazorpayKey() {

    const res = await fetch(API + "/payment/razorpay-key");
    const data = await res.json();

    return data.key;

}



// ======================================
// BUY CAMPAIGN
// ======================================
async function buyCampaign(id, amount) {

    try {

        // Create Order
        const orderRes = await fetch(API + "/payment/create-order", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                amount: amount
            })

        });

        const order = await orderRes.json();


        // Get Razorpay Key
        const key = await getRazorpayKey();


        // Razorpay Options
        const options = {

            key: key,

            amount: order.amount,

            currency: "INR",

            name: "Campaign Marketplace",

            description: "Campaign Purchase",

            order_id: order.id,

            theme: {
                color: "#0d6efd"
            },

            handler: async function (response) {

                try {

                    // Verify Payment
                    const verifyRes = await fetch(API + "/payment/verify", {

                        method: "POST",

                        headers: {
                            "Content-Type": "application/json"
                        },

                        body: JSON.stringify({

                            razorpay_payment_id: response.razorpay_payment_id,
                            razorpay_order_id: response.razorpay_order_id,
                            razorpay_signature: response.razorpay_signature,
                            campaign_id: id

                        })

                    });

                    const result = await verifyRes.json();

                    if (result.success) {

                        alert("Payment Successful 🎉");

                        window.location.reload();

                    } else {

                        alert("Payment Verification Failed");

                    }

                } catch (error) {

                    console.log("Verify Error", error);

                }

            }

        };

        const rzp = new Razorpay(options);

        rzp.open();

    } catch (error) {

        console.log("Payment Error", error);

    }

}



// ======================================
// INIT
// ======================================
loadCampaigns();