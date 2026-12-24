// =========================
// ABOUT PAGE
// =========================

document.addEventListener(
    "DOMContentLoaded",
    function () {

        // =========================
        // GET LOGGED-IN USER
        // =========================

        let user = null;

        try {

            const savedUser =
                localStorage.getItem("user");

            if (savedUser) {

                user =
                    JSON.parse(savedUser);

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
        // USER NAME
        // =========================

        const userName =
            user.name ||
            user.fullName ||
            user.username ||
            "Student";


        // =========================
        // SIDEBAR USER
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
        // HEADER USER
        // =========================

        const headerUserName =
            document.getElementById(
                "headerUserName"
            );


        if (headerUserName) {

            headerUserName.textContent =
                userName;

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


                    // Clear login data

                    localStorage.removeItem(
                        "user"
                    );

                    localStorage.removeItem(
                        "isLoggedIn"
                    );


                    // Redirect

                    window.location.replace("Login.html");

                }
            );

        }


        // =========================
        // PAGE LOADED
        // =========================

        console.log(
            "About Us page loaded successfully."
        );

    }
);