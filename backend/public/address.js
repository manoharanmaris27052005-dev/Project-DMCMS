const params = new URLSearchParams(window.location.search);

const id = params.get("id");
const name = params.get("name");
const price = params.get("price");

document
.getElementById("addressForm")
.addEventListener("submit",function(e){

e.preventDefault();

clearErrors();

const data = {

name:value("name"),
email:value("email"),
phone:value("phone"),
address:value("address"),
city:value("city"),
pincode:value("pincode")

};

let valid = validate(data);

if(!valid) return;

localStorage.setItem("checkoutAddress",JSON.stringify(data));

window.location.href =
`/checkout.html?id=${id}&name=${name}&price=${price}`;

});


function value(id){

return document.getElementById(id).value.trim();

}


function clearErrors(){

document
.querySelectorAll(".error")
.forEach(e=>e.innerHTML="");

}


function validate(data){

let valid = true;

if(!data.name){

error("nameError","Name required");
valid=false;

}

if(!data.email){

error("emailError","Email required");
valid=false;

}

else if(!/\S+@\S+\.\S+/.test(data.email)){

error("emailError","Invalid email");
valid=false;

}

if(!data.phone){

error("phoneError","Phone required");
valid=false;

}

else if(data.phone.length != 10){

error("phoneError","Invalid phone");
valid=false;

}

if(!data.address){

error("addressError","Address required");
valid=false;

}

if(!data.city){

error("cityError","City required");
valid=false;

}

if(!data.pincode){

error("pincodeError","Pincode required");
valid=false;

}

return valid;

}

function error(id,msg){

document.getElementById(id).innerHTML = msg;

}