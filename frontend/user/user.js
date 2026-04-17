const API = window.location.origin + "/api";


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
src="${window.location.origin}/uploads/${c.image}"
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


        // Scroll to Campaign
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

    try {

        const res = await fetch(API + "/payment/razorpay-key");
        const data = await res.json();

        console.log("Razorpay Key:", data.key);

        return data.key;

    } catch (error) {

        console.log("Key Fetch Error", error);

    }

}



// ======================================
// BUY CAMPAIGN
// ======================================
async function buyCampaign(id, amount) {

    try {

        console.log("Buying Campaign:", id, amount);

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

        console.log("Full Order:", order);
        console.log("Order ID:", order.id);
        console.log("Amount:", order.amount);


        // Get Razorpay Key
        const key = await getRazorpayKey();


        // Safety Check
        if (!order || !order.id) {

            alert("Order creation failed");
            return;

        }


        // Razorpay Options
        const options = {

            key: key,

            amount: order.amount,

            currency: "INR",

            name: "Campaign Marketplace",

            description: "Campaign Purchase",

            order_id: order.id,

            prefill: {
                name: "Customer",
                email: "customer@example.com",
                contact: "9999999999"
            },

            theme: {
                color: "#0d6efd"
            },

            handler: async function (response) {

                console.log("Payment Response:", response);

                try {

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

                    console.log("Verify Result:", result);

                    if (result.success) {

                        alert("Payment Successful 🎉");
                        window.location.reload();

                    } else {

                        alert("Payment Verification Failed");

                    }

                } catch (error) {

                    console.log("Verify Error", error);

                }

            },

            modal: {
                ondismiss: function () {
                    console.log("Payment cancelled");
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