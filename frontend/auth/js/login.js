const API = window.API.AUTH;

const role = document.getElementById("role");
const email = document.getElementById("email");
const password = document.getElementById("password");


// On Input

role.onchange = () => validateRole();
email.oninput = () => validateEmail();
password.oninput = () => validatePassword();


// Validation Functions

function validateRole() {

    if (!role.value) {
        showError(role, "roleError", "Select role")
        return false
    }

    clearError(role, "roleError")
    return true

}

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
function validatePassword() {

    const passwordRegex = /^[A-Z][A-Za-z\d@$!%*?&]{7,}$/;

    if (!password.value) {
        showError(password, "passwordError", "Password is required")
        return false
    }

    if (password.value.length < 8) {
        showError(password, "passwordError", "Password must be at least 8 characters")
        return false
    }

    if (!/^[A-Z]/.test(password.value)) {
        showError(password, "passwordError", "First letter must be uppercase")
        return false
    }

    if (!/[a-z]/.test(password.value)) {
        showError(password, "passwordError", "Must include at least one lowercase letter")
        return false
    }

    if (!/\d/.test(password.value)) {
        showError(password, "passwordError", "Must include at least one number")
        return false
    }

    if (!/[@$!%*?&]/.test(password.value)) {
        showError(password, "passwordError", "Must include at least one special character")
        return false
    }

    clearError(password, "passwordError")
    return true
}



// Submit

document.getElementById("loginForm")
    .addEventListener("submit", async function (e) {

        e.preventDefault();

        const isValid =
            validateRole() &
            validateEmail() &
            validatePassword();

        if (!isValid) return;


        try {

            const res = await fetch(`${API}/login`, {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    email: email.value,
                    password: password.value,
                    role: role.value
                })

            });

            const data = await res.json();

            if (data.success) {

                showSuccessToast();

                localStorage.setItem("token", data.data.token);
                localStorage.setItem("user", JSON.stringify(data.data.user));

                setTimeout(() => {

                    if (role.value === "Admin") {
                        window.location.href = "../admin/dashboard.html"
                    }

                    if (role.value === "Marketer") {
                        window.location.href = "../marketer/dashboard/dashboard.html"
                    }

                    if (role.value === "User") {
                        window.location.href = "../user/dashboard.html"
                    }

                }, 1000)

            } else {

                alert(data.message)

            }

        } catch (err) {

            alert("Login Failed")

        }

    });



// Error Functions

function showError(input, errorId, message) {

    input.classList.add("is-invalid");
    document.getElementById(errorId).innerText = message;

}

function clearError(input, errorId) {

    input.classList.remove("is-invalid");
    document.getElementById(errorId).innerText = "";

}


// Toast

function showSuccessToast() {

    const toast = new bootstrap.Toast(
        document.getElementById("successToast")
    );

    toast.show();

}

function togglePassword() {
    const passwordInput = document.getElementById("password");
    const eyeIcon = document.getElementById("eyeIcon");

    if (passwordInput.type === "password") {
        passwordInput.type = "text";
        eyeIcon.classList.remove("bi-eye");
        eyeIcon.classList.add("bi-eye-slash");
    } else {
        passwordInput.type = "password";
        eyeIcon.classList.remove("bi-eye-slash");
        eyeIcon.classList.add("bi-eye");
    }
}