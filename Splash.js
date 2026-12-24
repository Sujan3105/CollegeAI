// ============================================
// COLLEGEAI SPLASH + ONBOARDING
// ============================================

document.addEventListener("DOMContentLoaded", function () {

    // ========================================
    // ELEMENTS
    // ========================================

    const loadingScreen =
        document.getElementById("loadingScreen");

    const onboardingScreen =
        document.getElementById("onboardingScreen");

    const loadingProgress =
        document.getElementById("loadingProgress");

    const skipBtn =
        document.getElementById("skipBtn");

    const nextBtn =
        document.getElementById("nextBtn");

    const backBtn =
        document.getElementById("backBtn");

    const slides =
        document.querySelectorAll(".slide");

    const dots =
        document.querySelectorAll(".dot");

    const progressFill =
        document.getElementById("progressFill");


    // ========================================
    // VARIABLES
    // ========================================

    let currentSlide = 0;

    const totalSlides = slides.length;

    let loadingTime = 5000; // 5 seconds


    // ========================================
    // LOADING PROGRESS
    // ========================================

    let startTime = Date.now();

    const loadingInterval = setInterval(function () {

        const elapsed =
            Date.now() - startTime;

        let progress =
            (elapsed / loadingTime) * 100;

        if (progress >= 100) {

            progress = 100;

            clearInterval(loadingInterval);

        }

        loadingProgress.style.width =
            progress + "%";

    }, 50);


    // ========================================
    // AFTER 5 SECONDS
    // ========================================

    setTimeout(function () {

        loadingScreen.classList.add("hide");

        onboardingScreen.classList.add("show");

        showSlide(0);

    }, loadingTime);


    // ========================================
    // SHOW SLIDE
    // ========================================

    function showSlide(index) {

        currentSlide = index;


        // Remove active slide

        slides.forEach(function (slide) {

            slide.classList.remove(
                "active-slide"
            );

        });


        // Add active slide

        if (slides[index]) {

            slides[index].classList.add(
                "active-slide"
            );

        }


        // Update dots

        dots.forEach(function (dot, i) {

            dot.classList.toggle(
                "active-dot",
                i === index
            );

        });


        // Update progress

        const progress =
            ((index + 1) / totalSlides) * 100;

        progressFill.style.width =
            progress + "%";


        // Back button

        if (index === 0) {

            backBtn.style.visibility =
                "hidden";

        } else {

            backBtn.style.visibility =
                "visible";

        }


        // Last slide

        if (index === totalSlides - 1) {

            nextBtn.innerHTML =
                'Get Started <i class="fa-solid fa-check"></i>';

        } else {

            nextBtn.innerHTML =
                'Next <i class="fa-solid fa-arrow-right"></i>';

        }

    }


    // ========================================
    // NEXT BUTTON
    // ========================================

    nextBtn.addEventListener(
        "click",
        function () {

            if (currentSlide < totalSlides - 1) {

                showSlide(
                    currentSlide + 1
                );

            } else {

                goToLandingPage();

            }

        }
    );


    // ========================================
    // BACK BUTTON
    // ========================================

    backBtn.addEventListener(
        "click",
        function () {

            if (currentSlide > 0) {

                showSlide(
                    currentSlide - 1
                );

            }

        }
    );


    // ========================================
    // SKIP BUTTON
    // ========================================

    skipBtn.addEventListener(
        "click",
        function () {

            goToLandingPage();

        }
    );


    // ========================================
    // GO TO LANDING PAGE
    // ========================================

    function goToLandingPage() {

        localStorage.setItem(
            "collegeAIOnboardingCompleted",
            "true"
        );

        window.location.href =
            "LandingPage.html";

    }


    // ========================================
    // KEYBOARD SUPPORT
    // ========================================

    document.addEventListener(
        "keydown",
        function (event) {

            if (
                onboardingScreen.classList.contains(
                    "show"
                ) === false
            ) {
                return;
            }


            if (event.key === "ArrowRight") {

                nextBtn.click();

            }


            if (event.key === "ArrowLeft") {

                backBtn.click();

            }


            if (event.key === "Escape") {

                skipBtn.click();

            }

        }
    );

});