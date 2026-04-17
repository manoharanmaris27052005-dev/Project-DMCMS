document
.getElementById("campaignForm")
.addEventListener("submit", async function (e) {

e.preventDefault();

// Get token
const token = localStorage.getItem("token");

if (!token) {
alert("Please login again");
window.location.href = "login.html";
return;
}

// Get form values
const campaign_name = document.getElementById("campaign_name").value.trim();
const description = document.getElementById("description").value.trim();
const price = document.getElementById("price").value.trim();
const target_audience = document.getElementById("target_audience").value.trim();
const expiryInput = document.getElementById("expiry_date").value;
const image = document.getElementById("image").files[0];

// Validation
if (!campaign_name) return alert("Campaign name required");
if (!description) return alert("Description required");
if (!price) return alert("Price required");
if (!target_audience) return alert("Target audience required");
if (!expiryInput) return alert("Expiry date required");
if (!image) return alert("Image required");

// Format expiry date
const expiry_date = expiryInput.replace("T", " ") + ":00";

// Form Data
const formData = new FormData();

formData.append("campaign_name", campaign_name);
formData.append("description", description);
formData.append("price", price);
formData.append("target_audience", target_audience);
formData.append("expiry_date", expiry_date);
formData.append("image", image);

try {

const response = await fetch(
`${window.API.MARKETER}/create-campaign`,
{
method: "POST",
headers: {
Authorization: `Bearer ${token}`
},
body: formData
}
);

const data = await response.json();

if (data.success) {

alert("Campaign Created Successfully");

setTimeout(() => {
window.location.href = "dashboard.html";
}, 800);

} else {

alert(data.message || "Failed to create campaign");

}

} catch (error) {

console.log("Create Campaign Error:", error);
alert("Server Error. Please try again.");

}

});