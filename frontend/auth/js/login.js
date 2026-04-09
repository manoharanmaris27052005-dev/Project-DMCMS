const API = "http://localhost:5001/api/auth";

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