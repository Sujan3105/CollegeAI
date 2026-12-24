// =========================
// PROFILE PAGE
// =========================

document.addEventListener("DOMContentLoaded", function () {

    // =========================
    // GET LOGGED-IN USER
    // =========================

    let user = null;

    try {

        const savedUser =
            localStorage.getItem("user");

        if (savedUser) {

            user = JSON.parse(savedUser);

        }

    } catch (error) {

        console.error(
            "User data error:",
            error
        );

    }


    // =========================
    // LOGIN CHECK
    // =========================

     if (!user) {

    window.location.replace("Login.html");

    return;
        }
    // =========================
    // USER DATA
    // =========================

    const userName =
        user.name || "Student";

    const userEmail =
        user.email || "student@example.com";


    // =========================
    // SIDEBAR NAME
    // =========================

    const sidebarUserName =
        document.getElementById(
            "sidebarUserName"
        );

    if (sidebarUserName) {

        sidebarUserName.textContent =
            userName;

    }


    // =========================
    // PROFILE DATA
    // =========================

    const profileName =
        document.getElementById(
            "profileName"
        );

    const profileEmail =
        document.getElementById(
            "profileEmail"
        );

    const infoName =
        document.getElementById(
            "infoName"
        );

    const infoEmail =
        document.getElementById(
            "infoEmail"
        );


    if (profileName) {

        profileName.textContent =
            userName;

    }


    if (profileEmail) {

        profileEmail.textContent =
            userEmail;

    }


    if (infoName) {

        infoName.textContent =
            userName;

    }


    if (infoEmail) {

        infoEmail.textContent =
            userEmail;

    }


    // =========================
    // LOGOUT
    // =========================

    const logoutBtn =
        document.getElementById(
            "logoutBtn"
        );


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


                localStorage.removeItem(
                    "user"
                );


                localStorage.removeItem(
                    "isLoggedIn"
                );


                window.location.replace("Login.html");

            }
        );

    }

});