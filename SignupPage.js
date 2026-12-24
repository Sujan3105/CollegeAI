
// ================= SIGNUP PAGE =================

const signupForm = document.getElementById("signupForm");

const fullName = document.getElementById("fullName");
const email = document.getElementById("email");
const password = document.getElementById("password");
const confirmPassword = document.getElementById("confirmPassword");
const terms = document.getElementById("terms");


// ================= ERROR ELEMENTS =================

const nameError = document.getElementById("nameError");
const emailError = document.getElementById("emailError");
const passwordError = document.getElementById("passwordError");
const confirmPasswordError = document.getElementById("confirmPasswordError");
const termsError = document.getElementById("termsError");


// ================= PASSWORD TOGGLE =================

const passwordToggle = document.getElementById("passwordToggle");

passwordToggle.addEventListener("click", function () {

    if (password.type === "password") {
        password.type = "text";
        this.innerHTML = '<i class="fa-solid fa-eye-slash"></i>';
    } else {
        password.type = "password";
        this.innerHTML = '<i class="fa-solid fa-eye"></i>';
    }

});


// ================= CONFIRM PASSWORD TOGGLE =================

const confirmPasswordToggle =
    document.getElementById("confirmPasswordToggle");

confirmPasswordToggle.addEventListener("click", function () {

    if (confirmPassword.type === "password") {
        confirmPassword.type = "text";
        this.innerHTML = '<i class="fa-solid fa-eye-slash"></i>';
    } else {
        confirmPassword.type = "password";
        this.innerHTML = '<i class="fa-solid fa-eye"></i>';
    }

});


// ================= CLEAR ERRORS =================

function clearErrors() {

    nameError.textContent = "";
    emailError.textContent = "";
    passwordError.textContent = "";
    confirmPasswordError.textContent = "";
    termsError.textContent = "";

}


// ================= PASSWORD VALIDATION =================

function validatePassword(value) {

    if (value.length < 8) {
        return "Password must contain at least 8 characters.";
    }

    if (!/[A-Z]/.test(value)) {
        return "Include at least one uppercase letter.";
    }

    if (!/[a-z]/.test(value)) {
        return "Include at least one lowercase letter.";
    }

    if (!/[0-9]/.test(value)) {
        return "Include at least one number.";
    }

    if (!/[^A-Za-z0-9]/.test(value)) {
        return "Include at least one special character.";
    }

    return "";

}


// ================= SIGNUP =================

signupForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    clearErrors();

    let isValid = true;


    // ================= NAME VALIDATION =================

    const nameValue = fullName.value.trim();

    if (nameValue === "") {

        nameError.textContent = "Please enter your full name.";
        isValid = false;

    } else if (nameValue.length < 3) {

        nameError.textContent =
            "Name must contain at least 3 characters.";

        isValid = false;

    }


    // ================= EMAIL VALIDATION =================

    const emailValue = email.value.trim().toLowerCase();

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (emailValue === "") {

        emailError.textContent = "Please enter your email.";
        isValid = false;

    } else if (!emailPattern.test(emailValue)) {

        emailError.textContent = "Please enter a valid email.";
        isValid = false;

    }


    // ================= PASSWORD VALIDATION =================

    const passwordValue = password.value;

    const passwordMessage = validatePassword(passwordValue);

    if (passwordValue === "") {

        passwordError.textContent = "Please create a password.";
        isValid = false;

    } else if (passwordMessage !== "") {

        passwordError.textContent = passwordMessage;
        isValid = false;

    }


    // ================= CONFIRM PASSWORD =================

    const confirmPasswordValue = confirmPassword.value;

    if (confirmPasswordValue === "") {

        confirmPasswordError.textContent =
            "Please confirm your password.";

        isValid = false;

    } else if (confirmPasswordValue !== passwordValue) {

        confirmPasswordError.textContent =
            "Passwords do not match.";

        isValid = false;

    }


    // ================= TERMS =================

    if (!terms.checked) {

        termsError.textContent =
            "Please accept the Terms & Conditions.";

        isValid = false;

    }


    // Stop if validation fails

    if (!isValid) {
        return;
    }


    // ================= BACKEND API =================

    const signupButton =
        signupForm.querySelector(".signup-submit");

    signupButton.disabled = true;

    signupButton.innerHTML =
        'Creating Account... <i class="fa-solid fa-spinner fa-spin"></i>';


    try {

        const response = await fetch(
            "http://127.0.0.1:5000/api/signup",
            {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({

                    name: nameValue,

                    email: emailValue,

                    password: passwordValue,

                    confirm_password: confirmPasswordValue

                })

            }
        );


        const result = await response.json();


        // ================= SUCCESS =================

        if (response.ok && result.success) {

            alert("Account created successfully!");

            window.location.href = "Login.html";

        } else {

            const message =
                result.message || "Signup failed.";

            if (message.toLowerCase().includes("email")) {
                emailError.textContent = message;
            } else if (message.toLowerCase().includes("password")) {
                passwordError.textContent = message;
            } else if (message.toLowerCase().includes("name")) {
                nameError.textContent = message;
            } else {
                alert(message);
            }

        }


    } catch (error) {

        console.error("Signup Error:", error);

        alert(
            "Cannot connect to server. Please make sure the Flask backend is running."
        );

    } finally {

        signupButton.disabled = false;

        signupButton.innerHTML =
            'Create Account <i class="fa-solid fa-arrow-right"></i>';

    }

});
