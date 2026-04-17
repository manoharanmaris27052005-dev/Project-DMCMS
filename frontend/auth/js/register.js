const API = window.API.AUTH;

const form = document.getElementById("registerForm");

const firstName = document.getElementById("firstName");
const lastName = document.getElementById("lastName");
const email = document.getElementById("email");
const phone = document.getElementById("phone");
const password = document.getElementById("password");
const confirmPassword = document.getElementById("confirmPassword");
const role = document.getElementById("role");


// ================= ON INPUT =================

firstName.oninput = () => validateFirstName();
lastName.oninput = () => validateLastName();
role.onchange = () => validateRole();
email.oninput = () => validateEmail();
phone.oninput = () => validatePhone();
password.oninput = () => validatePassword();
confirmPassword.oninput = () => validateConfirmPassword();


// ================= VALIDATION =================

function validateFirstName() {

    const nameRegex = /^[A-Z][a-zA-Z]*$/;

    if (!firstName.value) {
        showError(firstName, "firstNameError", "First name required")
        return false
    }

    if (firstName.value.includes(" ")) {
        showError(firstName, "firstNameError", "Spaces not allowed")
        return false
    }

    if (!nameRegex.test(firstName.value)) {
        showError(firstName, "firstNameError", "Start with uppercase, letters only")
        return false
    }

    clearError(firstName, "firstNameError")
    return true
}


function validateLastName() {

    const nameRegex = /^[A-Z][a-zA-Z]*$/;

    if (!lastName.value) {
        showError(lastName, "lastNameError", "Last name required")
        return false
    }

    if (lastName.value.includes(" ")) {
        showError(lastName, "lastNameError", "Spaces not allowed")
        return false
    }

    if (!nameRegex.test(lastName.value)) {
        showError(lastName, "lastNameError", "Start with uppercase, letters only")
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


// lowercase email validation (same as login)

function validateEmail() {

    const emailRegex = /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/;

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


// phone validation

function validatePhone() {

    const phoneRegex = /^[0-9]{10}$/;

    if (!phone.value) {
        showError(phone, "phoneError", "Phone required")
        return false
    }

    if (!phoneRegex.test(phone.value)) {
        showError(phone, "phoneError", "Enter valid phone number")
        return false
    }

    clearError(phone, "phoneError")
    return true
}


// Professional Password Validation (Same as Login)

function validatePassword() {

    if (!password.value) {
        showError(password, "passwordError", "Password is required")
        return false
    }

    if (password.value.length < 8) {
        showError(password, "passwordError", "Minimum 8 characters required")
        return false
    }

    if (!/^[A-Z]/.test(password.value)) {
        showError(password, "passwordError", "First letter must be uppercase")
        return false
    }

    if (!/[a-z]/.test(password.value)) {
        showError(password, "passwordError", "Include lowercase letter")
        return false
    }

    if (!/\d/.test(password.value)) {
        showError(password, "passwordError", "Include number")
        return false
    }

    if (!/[@$!%*?&]/.test(password.value)) {
        showError(password, "passwordError", "Include special character")
        return false
    }

    clearError(password, "passwordError")
    return true
}


function validateConfirmPassword() {

    if (!confirmPassword.value) {
        showError(confirmPassword, "confirmPasswordError", "Confirm password required")
        return false
    }

    if (password.value !== confirmPassword.value) {
        showError(confirmPassword, "confirmPasswordError", "Passwords do not match")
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

        alert("Registration Failed")

    }

});



// ================= ERROR =================

function showError(input, errorId, message) {

    input.classList.add("is-invalid");
    document.getElementById(errorId).innerText = message;

}

function clearError(input, errorId) {

    input.classList.remove("is-invalid");
    document.getElementById(errorId).innerText = "";

}



// ================= SUCCESS =================

function showSuccessToast() {

    const toast = new bootstrap.Toast(
        document.getElementById("successToast")
    );

    toast.show();

}