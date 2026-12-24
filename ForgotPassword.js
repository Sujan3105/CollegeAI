
const API_URL = "http://127.0.0.1:5000/api";

let resetToken = "";

const emailStep = document.getElementById("emailStep");
const otpStep = document.getElementById("otpStep");
const resetStep = document.getElementById("resetStep");
const successStep = document.getElementById("successStep");

const stepIndicator1 = document.getElementById("stepIndicator1");
const stepIndicator2 = document.getElementById("stepIndicator2");
const stepIndicator3 = document.getElementById("stepIndicator3");

const email = document.getElementById("email");
const otp = document.getElementById("otp");
const newPassword = document.getElementById("newPassword");
const confirmPassword = document.getElementById("confirmPassword");

const emailError = document.getElementById("emailError");
const otpError = document.getElementById("otpError");
const newPasswordError = document.getElementById("newPasswordError");
const confirmPasswordError = document.getElementById("confirmPasswordError");

const emailMessage = document.getElementById("emailMessage");
const otpMessage = document.getElementById("otpMessage");
const resetMessage = document.getElementById("resetMessage");

const sendOtpButton = document.getElementById("sendOtpButton");
const verifyOtpButton = document.getElementById("verifyOtpButton");
const resendOtpButton = document.getElementById("resendOtpButton");
const changeEmailButton = document.getElementById("changeEmailButton");
const resetPasswordButton = document.getElementById("resetPasswordButton");
const loginButton = document.getElementById("loginButton");


// ================= API HELPER =================

async function apiRequest(endpoint, data) {

    const response = await fetch(`${API_URL}/${endpoint}`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(data)
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
        throw new Error(result.message || "Something went wrong.");
    }

    return result;
}


// ================= STEP FUNCTIONS =================

function showEmailStep() {

    emailStep.classList.add("active");
    otpStep.classList.remove("active");
    resetStep.classList.remove("active");
    successStep.classList.remove("active");

    stepIndicator1.classList.add("active");
    stepIndicator2.classList.remove("active");
    stepIndicator3.classList.remove("active");
}


function showOtpStep() {

    emailStep.classList.remove("active");
    otpStep.classList.add("active");
    resetStep.classList.remove("active");
    successStep.classList.remove("active");

    stepIndicator1.classList.add("active");
    stepIndicator2.classList.add("active");
    stepIndicator3.classList.remove("active");
}


function showResetStep() {

    emailStep.classList.remove("active");
    otpStep.classList.remove("active");
    resetStep.classList.add("active");
    successStep.classList.remove("active");

    stepIndicator1.classList.add("active");
    stepIndicator2.classList.add("active");
    stepIndicator3.classList.add("active");
}


function showSuccessStep() {

    emailStep.classList.remove("active");
    otpStep.classList.remove("active");
    resetStep.classList.remove("active");
    successStep.classList.add("active");

    stepIndicator1.classList.add("active");
    stepIndicator2.classList.add("active");
    stepIndicator3.classList.add("active");
}


// ================= SEND OTP =================

sendOtpButton.addEventListener("click", async function () {

    emailError.textContent = "";
    emailMessage.textContent = "";

    const emailValue = email.value.trim().toLowerCase();

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (emailValue === "") {
        emailError.textContent = "Please enter your email.";
        return;
    }

    if (!emailPattern.test(emailValue)) {
        emailError.textContent = "Please enter a valid email.";
        return;
    }

    sendOtpButton.disabled = true;
    sendOtpButton.textContent = "Sending OTP...";

    try {

        const result = await apiRequest("forgot-password", {
            email: emailValue
        });

        emailMessage.textContent = result.message;

        showOtpStep();

    } catch (error) {

        emailError.textContent = error.message;

    } finally {

        sendOtpButton.disabled = false;
        sendOtpButton.textContent = "Send OTP";
    }
});


// ================= VERIFY OTP =================

verifyOtpButton.addEventListener("click", async function () {

    otpError.textContent = "";
    otpMessage.textContent = "";

    const emailValue = email.value.trim().toLowerCase();
    const otpValue = otp.value.trim();

    if (otpValue === "") {
        otpError.textContent = "Please enter the OTP.";
        return;
    }

    if (!/^\d{6}$/.test(otpValue)) {
        otpError.textContent = "OTP must contain 6 digits.";
        return;
    }

    verifyOtpButton.disabled = true;
    verifyOtpButton.textContent = "Verifying...";

    try {

        const result = await apiRequest("verify-otp", {
            email: emailValue,
            otp: otpValue
        });

        resetToken = result.reset_token;

        otpMessage.textContent = result.message;

        showResetStep();

    } catch (error) {

        otpError.textContent = error.message;

    } finally {

        verifyOtpButton.disabled = false;
        verifyOtpButton.textContent = "Verify OTP";
    }
});


// ================= RESEND OTP =================

resendOtpButton.addEventListener("click", async function () {

    otpError.textContent = "";
    otpMessage.textContent = "";

    resendOtpButton.disabled = true;
    resendOtpButton.textContent = "Sending...";

    try {

        const result = await apiRequest("forgot-password", {
            email: email.value.trim().toLowerCase()
        });

        otpMessage.textContent = result.message;

        otp.value = "";

    } catch (error) {

        otpError.textContent = error.message;

    } finally {

        resendOtpButton.disabled = false;
        resendOtpButton.textContent = "Resend OTP";
    }
});


// ================= CHANGE EMAIL =================

changeEmailButton.addEventListener("click", function () {

    otp.value = "";
    otpError.textContent = "";
    otpMessage.textContent = "";

    resetToken = "";

    showEmailStep();
});


// ================= PASSWORD TOGGLE =================

const newPasswordToggle =
    document.getElementById("newPasswordToggle");

newPasswordToggle.addEventListener("click", function () {

    if (newPassword.type === "password") {

        newPassword.type = "text";
        this.innerHTML = '<i class="fa-solid fa-eye-slash"></i>';

    } else {

        newPassword.type = "password";
        this.innerHTML = '<i class="fa-solid fa-eye"></i>';
    }
});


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


// ================= RESET PASSWORD =================

resetPasswordButton.addEventListener("click", async function () {

    newPasswordError.textContent = "";
    confirmPasswordError.textContent = "";
    resetMessage.textContent = "";

    const newPasswordValue = newPassword.value;
    const confirmPasswordValue = confirmPassword.value;

    if (newPasswordValue === "") {
        newPasswordError.textContent = "Please enter a new password.";
        return;
    }

    if (newPasswordValue.length < 6) {
        newPasswordError.textContent =
            "Password must contain at least 6 characters.";
        return;
    }

    if (confirmPasswordValue === "") {
        confirmPasswordError.textContent =
            "Please confirm your password.";
        return;
    }

    if (newPasswordValue !== confirmPasswordValue) {
        confirmPasswordError.textContent =
            "Passwords do not match.";
        return;
    }

    if (!resetToken) {
        resetMessage.textContent =
            "Please verify your OTP again.";
        showEmailStep();
        return;
    }

    resetPasswordButton.disabled = true;
    resetPasswordButton.textContent = "Updating Password...";

    try {

        const result = await apiRequest("reset-password", {
            reset_token: resetToken,
            new_password: newPasswordValue
        });

        resetMessage.textContent = result.message;

        resetToken = "";

        showSuccessStep();

    } catch (error) {

        resetMessage.textContent = error.message;

    } finally {

        resetPasswordButton.disabled = false;
        resetPasswordButton.textContent = "Reset Password";
    }
});


// ================= LOGIN BUTTON =================

loginButton.addEventListener("click", function () {

    window.location.href = "Login.html";
});
