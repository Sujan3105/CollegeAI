// ================= LOGIN PAGE =================

const loginForm = document.getElementById("loginForm");

const email = document.getElementById("email");
const password = document.getElementById("password");

const emailError = document.getElementById("emailError");
const passwordError = document.getElementById("passwordError");

const loginMessage = document.getElementById("loginMessage");

const passwordToggle = document.getElementById("passwordToggle");


// ================= PASSWORD TOGGLE =================

passwordToggle.addEventListener("click", function () {

    if (password.type === "password") {

        password.type = "text";

        this.innerHTML =
            '<i class="fa-solid fa-eye-slash"></i>';

    } else {

        password.type = "password";

        this.innerHTML =
            '<i class="fa-solid fa-eye"></i>';
    }

});


// ================= LOGIN FORM =================

loginForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    // Clear old messages
    emailError.textContent = "";
    passwordError.textContent = "";
    loginMessage.textContent = "";

    let isValid = true;


    // ================= EMAIL VALIDATION =================

    const emailValue = email.value.trim();

    if (emailValue === "") {

        emailError.textContent =
            "Please enter your email.";

        isValid = false;
    }


    // ================= PASSWORD VALIDATION =================

    const passwordValue = password.value;

    if (passwordValue === "") {

        passwordError.textContent =
            "Please enter your password.";

        isValid = false;

    } else if (passwordValue.length < 6) {

        passwordError.textContent =
            "Password must contain at least 6 characters.";

        isValid = false;
    }


    // Stop if validation fails
    if (!isValid) {
        return;
    }


    // ================= BACKEND LOGIN =================

    try {

        loginMessage.textContent =
            "Logging in...";


        const response = await fetch(
            "http://127.0.0.1:5000/api/login",
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({

                    email: emailValue,

                    password: passwordValue

                })
            }
        );


        const data = await response.json();


        // ================= LOGIN SUCCESS =================

if (data.success) {

    console.log("Login successful:", data.user);

    // Save logged-in user
    localStorage.setItem(
        "user",
        JSON.stringify(data.user)
    );

    // Save login status
    localStorage.setItem(
        "isLoggedIn",
        "true"
    );

    // Show success message
    loginMessage.textContent =
        "Login successful!";

    // ================= DASHBOARD REDIRECT =================

    setTimeout(function () {

        window.location.href =
            "Dashboard.html";

    }, 500);

}

        // ================= LOGIN FAILED =================

        else {

            loginMessage.textContent =
                data.message ||
                "Invalid email or password.";

        }

    }


    // ================= SERVER ERROR =================

    catch (error) {

        console.error(
            "Login Error:",
            error
        );

        loginMessage.textContent =
            "Unable to connect to the server.";

    }

});