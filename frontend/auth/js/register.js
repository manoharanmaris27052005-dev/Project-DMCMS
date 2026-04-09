const API = "http://localhost:5001/api/auth";

const form = document.getElementById("registerForm");

const firstName = document.getElementById("firstName");
const lastName = document.getElementById("lastName");
const email = document.getElementById("email");
const phone = document.getElementById("phone");
const password = document.getElementById("password");
const confirmPassword = document.getElementById("confirmPassword");
const role = document.getElementById("role");


// ================= ON INPUT VALIDATION =================

firstName.oninput = () => validateFirstName();
lastName.oninput = () => validateLastName();
email.oninput = () => validateEmail();
phone.oninput = () => validatePhone();
password.oninput = () => validatePassword();
confirmPassword.oninput = () => validateConfirmPassword();
role.onchange = () => validateRole();


// ================= VALIDATION FUNCTIONS =================

function validateFirstName() {

    if (!firstName.value.trim()) {
        showError(firstName, "firstNameError", "First name required")
        return false
    }

    clearError(firstName, "firstNameError")
    return true

}

function validateLastName() {

    if (!lastName.value.trim()) {
        showError(lastName, "lastNameError", "Last name required")
        return false
    }

    clearError(lastName, "lastNameError")
    return true

}

function validateRole() {

    if (!role.value) {
        showError(role, "roleError", "Select role")
        return false
    }

    clearError(role, "roleError")
    return true

}

function validateEmail() {

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!email.value) {
        showError(email, "emailError", "Email required")
        return false
    }

    if (!emailRegex.test(email.value)) {
        showError(email, "emailError", "Invalid email")
        return false
    }

    clearError(email, "emailError")
    return true

}

function validatePhone() {

    const phoneRegex = /^[0-9]{10}$/;

    if (!phone.value) {
        showError(phone, "phoneError", "Phone required")
        return false
    }

    if (!phoneRegex.test(phone.value)) {
        showError(phone, "phoneError", "Enter valid phone")
        return false
    }

    clearError(phone, "phoneError")
    return true

}

function validatePassword() {

    if (!password.value) {
        showError(password, "passwordError", "Password required")
        return false
    }

    if (password.value.length < 6) {
        showError(password, "passwordError", "Min 6 characters")
        return false
    }

    clearError(password, "passwordError")
    return true

}

function validateConfirmPassword() {

    if (password.value !== confirmPassword.value) {
        showError(confirmPassword, "confirmPasswordError", "Passwords not match")
        return false
    }

    clearError(confirmPassword, "confirmPasswordError")
    return true

}



// ================= SUBMIT =================

form.addEventListener("submit", async function (e) {

    e.preventDefault();

    const isValid =
        validateFirstName() &
        validateLastName() &
        validateRole() &
        validateEmail() &
        validatePhone() &
        validatePassword() &
        validateConfirmPassword()

    if (!isValid) return;

    try {

        const res = await fetch(`${API}/register`, {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                firstName: firstName.value,
                lastName: lastName.value,
                email: email.value,
                phone: phone.value,
                password: password.value,
                role: role.value
            })

        });

        const data = await res.json();

        if (data.success) {

            showSuccessToast();

            setTimeout(() => {
                window.location.href = "login.html"
            }, 1500)

        } else {

            alert(data.message)

        }

    } catch (err) {

        console.log(err)
        alert("Registration Failed")

    }

});


// ================= ERROR FUNCTIONS =================

function showError(input, errorId, message) {

    input.classList.add("is-invalid");
    document.getElementById(errorId).innerText = message;

}

function clearError(input, errorId) {

    input.classList.remove("is-invalid");
    document.getElementById(errorId).innerText = "";

}


// ================= SUCCESS TOAST =================

function showSuccessToast() {

    const toast = new bootstrap.Toast(
        document.getElementById("successToast")
    );

    toast.show();

}