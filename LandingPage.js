// =====================================================
// COLLEGEAI LANDING PAGE JAVASCRIPT
// =====================================================

document.addEventListener("DOMContentLoaded", function () {


    // =================================================
    // EXPLORE FEATURES
    // =================================================

    const exploreBtn =
        document.getElementById("exploreBtn");


    if (exploreBtn) {

        exploreBtn.addEventListener("click", function () {

            const features =
                document.getElementById("features");


            if (features) {

                features.scrollIntoView({
                    behavior: "smooth"
                });

            }

        });

    }



    // =================================================
    // SMOOTH SCROLL
    // =================================================

    const internalLinks =
        document.querySelectorAll(
            'a[href^="#"]'
        );


    internalLinks.forEach(function (link) {

        link.addEventListener("click", function (event) {

            const targetId =
                this.getAttribute("href");


            if (
                targetId &&
                targetId !== "#"
            ) {

                const target =
                    document.querySelector(
                        targetId
                    );


                if (target) {

                    event.preventDefault();


                    target.scrollIntoView({
                        behavior: "smooth"
                    });

                }

            }

        });

    });



    // =================================================
    // ACTIVE NAVIGATION
    // =================================================

    const sections =
        document.querySelectorAll(
            "section[id]"
        );


    const navLinks =
        document.querySelectorAll(
            ".nav-links a[href^='#']"
        );


    window.addEventListener(
        "scroll",
        function () {

            let currentSection = "";


            sections.forEach(function (section) {

                const sectionTop =
                    section.offsetTop - 120;


                const sectionHeight =
                    section.offsetHeight;


                if (
                    window.scrollY >= sectionTop &&
                    window.scrollY <
                    sectionTop + sectionHeight
                ) {

                    currentSection =
                        section.getAttribute("id");

                }

            });


            navLinks.forEach(function (link) {

                link.classList.remove("active");


                const href =
                    link.getAttribute("href");


                if (
                    href ===
                    "#" + currentSection
                ) {

                    link.classList.add("active");

                }

            });

        }
    );



    // =================================================
    // NAVBAR SHADOW
    // =================================================

    const navbar =
        document.querySelector(".navbar");


    window.addEventListener(
        "scroll",
        function () {

            if (window.scrollY > 30) {

                navbar.style.boxShadow =
                    "0 8px 30px rgba(30,40,70,0.08)";

            } else {

                navbar.style.boxShadow =
                    "none";

            }

        }
    );



    // =================================================
    // AI CARD TYPING EFFECT
    // =================================================

    const statusText =
        document.querySelector(
            ".ai-profile span"
        );


    if (statusText) {

        setInterval(function () {

            statusText.style.opacity =
                statusText.style.opacity === "0.5"
                    ? "1"
                    : "0.5";

        }, 1200);

    }



    // =================================================
    // CONSOLE
    // =================================================

    console.log(
        "CollegeAI Landing Page Loaded Successfully 🤖"
    );

});