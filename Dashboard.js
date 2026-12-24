document.addEventListener("DOMContentLoaded", function () {

    // =========================================
    // GET LOGGED-IN USER
    // =========================================

    let user = null;

    try {

        const savedUser = localStorage.getItem("user");

        if (savedUser) {
            user = JSON.parse(savedUser);
        }

    } catch (error) {

        console.error("User data error:", error);

    }


    // =========================================
    // CHECK LOGIN
    // =========================================

    if (!user) {

    window.location.replace("Login.html");

    return;
}


    // =========================================
    // USER INFORMATION
    // =========================================

    const userName = user.name || "Student";
    const userEmail = user.email || "student@example.com";


    // Sidebar User Name
    const sidebarUserName =
        document.getElementById("sidebarUserName");

    if (sidebarUserName) {
        sidebarUserName.textContent = userName;
    }


    // Welcome User Name
    const welcomeUserName =
        document.getElementById("welcomeUserName");

    if (welcomeUserName) {
        welcomeUserName.textContent = userName;
    }


    // Profile Name
    const profileName =
        document.getElementById("profileName");

    if (profileName) {
        profileName.textContent = userName;
    }


    // Profile Email
    const profileEmail =
        document.getElementById("profileEmail");

    if (profileEmail) {
        profileEmail.textContent = userEmail;
    }


    // =========================================
    // SIDEBAR NAVIGATION
    // =========================================

    const navItems =
        document.querySelectorAll(".nav-item");


    navItems.forEach(function (item) {

        item.addEventListener("click", function (event) {

            // Logout separately handle થશે
            if (item.id === "logoutBtn") {
                return;
            }


            const page =
                item.getAttribute("href");


            if (page && page !== "#") {

                event.preventDefault();

                window.location.href = page;

            }

        });

    });


    // =========================================
    // HOME FEATURE CARDS
    // =========================================

    // Admission
    const admissionCard =
        document.getElementById("admissionCard");

    if (admissionCard) {

        admissionCard.addEventListener("click", function () {

            window.location.href = "Admission.html";

        });

    }


    // Departments
    const departmentsCard =
        document.getElementById("departmentsCard");

    if (departmentsCard) {

        departmentsCard.addEventListener("click", function () {

            window.location.href = "Departments.html";

        });

    }


    // AI Chat
    const chatCard =
        document.getElementById("chatCard");

    if (chatCard) {

        chatCard.addEventListener("click", function () {

            window.location.href = "Chat.html";

        });

    }


    // About Us
    const aboutCard =
        document.getElementById("aboutCard");

    if (aboutCard) {

        aboutCard.addEventListener("click", function () {

            window.location.href = "About.html";

        });

    }


    // =========================================
// ASK ME ANYTHING → CHAT PAGE
// =========================================

const homeQuestion =
    document.getElementById("homeQuestion");

const askBtn =
    document.getElementById("askBtn");


if (askBtn) {

    askBtn.addEventListener("click", function (event) {

        event.preventDefault();
        event.stopPropagation();


        const question =
            homeQuestion
                ? homeQuestion.value.trim()
                : "";


        if (question === "") {

            alert("Please enter your question.");

            return;
        }


        // Save question for Chat page
        localStorage.setItem(
            "chatQuestion",
            question
        );


        // Open Chat page
        window.location.href = "Chat.html";

    });

}


// =========================================
// ENTER KEY → CHAT
// =========================================

if (homeQuestion) {

    homeQuestion.addEventListener(
        "keydown",
        function (event) {

            if (event.key === "Enter") {

                event.preventDefault();

                if (askBtn) {
                    askBtn.click();
                }

            }

        }
    );

}

    // =========================================
    // ADMISSION → CHAT
    // =========================================

    const admissionChatBtn =
        document.getElementById("admissionChatBtn");


    if (admissionChatBtn) {

        admissionChatBtn.addEventListener(
            "click",
            function () {

                localStorage.setItem(
                    "chatQuestion",
                    "Tell me about the admission process."
                );

                window.location.href = "Chat.html";

            }
        );

    }


    // =========================================
    // LOGOUT
    // =========================================

    const logoutBtn =
        document.getElementById("logoutBtn");


    if (logoutBtn) {

        logoutBtn.addEventListener(
            "click",
            function (event) {

                event.preventDefault();


                const confirmLogout =
                    confirm(
                        "Are you sure you want to logout?"
                    );


                if (!confirmLogout) {
                    return;
                }


                // Clear login data
                localStorage.removeItem("user");
                localStorage.removeItem("isLoggedIn");

                // Chat question પણ clear
                localStorage.removeItem("chatQuestion");


                // Login page
                window.location.replace("Login.html");
            }
        );

    }

});
// =====================================
// DASHBOARD HOME → CHAT PAGE
// =====================================

const dashboardQuestion =
    document.getElementById("dashboardQuestion");

const dashboardAskBtn =
    document.getElementById("dashboardAskBtn");


// =====================================
// ASK BUTTON → CHAT PAGE
// =====================================

if (dashboardAskBtn) {

    dashboardAskBtn.addEventListener(
        "click",
        function (event) {

            event.preventDefault();
            event.stopPropagation();

            const question =
                dashboardQuestion
                    ? dashboardQuestion.value.trim()
                    : "";


            if (!question) {

                alert(
                    "Please enter your question."
                );

                return;
            }


            // Save question
            localStorage.setItem(
                "chatQuestion",
                question
            );


            // Open Chat page
            window.location.href =
                "Chat.html";

        }
    );

}


// =====================================
// ENTER KEY → CHAT PAGE
// =====================================

if (dashboardQuestion) {

    dashboardQuestion.addEventListener(
        "keydown",
        function (event) {

            if (event.key === "Enter") {

                event.preventDefault();

                if (dashboardAskBtn) {
                    dashboardAskBtn.click();
                }

            }

        }
    );

} 
// ========================================
// PREVENT ACCESS AFTER LOGOUT
// ========================================

window.addEventListener("pageshow", function (event) {

    const savedUser = localStorage.getItem("user");

    if (!savedUser) {
        localStorage.removeItem("user");
        window.location.replace("Login.html");

    }

});