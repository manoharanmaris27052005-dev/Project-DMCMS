const API = window.location.origin + "/api";

const params = new URLSearchParams(window.location.search);

const id = params.get("id");
const name = params.get("name");
const price = params.get("price");

const address = JSON.parse(localStorage.getItem("checkoutAddress"));

document.getElementById("checkoutData").innerHTML = `

<h5>${name}</h5>

<hr>

<h6>Billing Address</h6>

<p>
${address.name}<br>
${address.address}<br>
${address.city} - ${address.pincode}<br>
${address.phone}
</p>

<hr>

<h5>Total : ₹ ${price}</h5>

`;

async function getKey() {

    const res = await fetch(API + "/payment/razorpay-key");
    const data = await res.json();

    return data.key;

}

async function payNow() {

    const orderRes = await fetch(API + "/payment/create-order", {

        method: "POST",

        headers: {
            "Content-Type": "application/json"
        },

        body: JSON.stringify({
            amount: price
        })

    });

    const order = await orderRes.json();

    const key = await getKey();

    const options = {

        key: key,
        amount: order.amount,
        currency: "INR",
        name: "Campaign Marketplace",
        description: name,
        order_id: order.id,

        handler: async function (response) {

            await fetch(API + "/payment/verify", {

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

            alert("Payment Successful");

            window.location.href = "/marketplace.html";

        }

    };

    const rzp = new Razorpay(options);
    rzp.open();

}