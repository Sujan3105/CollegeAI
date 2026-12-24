// =========================================
// DEPARTMENTS PAGE
// Gujarat Institude Of Technology
// =========================================

document.addEventListener("DOMContentLoaded", function () {

    // =========================================
    // GET LOGGED-IN USER
    // =========================================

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


    // =========================================
    // LOGIN CHECK
    // =========================================

    if (!user) {

    window.location.replace("Login.html");

    return;
}

    
// =========================================
// USER NAME
// =========================================

const userName =
    user.name ||
    user.fullName ||
    user.username ||
    "Student";

// SIDEBAR USER NAME
const sidebarUserName =
    document.getElementById("sidebarUserName");

if (sidebarUserName) {
    sidebarUserName.textContent = userName;
}

// HEADER USER NAME
const headerUserName =
    document.getElementById("headerUserName");

if (headerUserName) {
    headerUserName.textContent = userName;
}



    // =========================================
    // DEPARTMENT DATA
    // =========================================

    const departments = {

        computer: {

            name:
                "Computer Engineering",

            code:
                "CE",

            course:
                "B.E. Computer Engineering",

            icon:
                "fa-laptop-code",

            faculty: [

                {
                    name:
                        "Dr. Rahul Mehta",

                    designation:
                        "HOD",

                    qualification:
                        "Ph.D., Computer Engineering"
                },

                {
                    name:
                        "Prof. Priya Shah",

                    designation:
                        "Assistant Professor",

                    qualification:
                        "M.Tech., Computer Engineering"
                },

                {
                    name:
                        "Prof. Karan Patel",

                    designation:
                        "Assistant Professor",

                    qualification:
                        "M.E., Computer Engineering"
                },

                {
                    name:
                        "Prof. Neha Joshi",

                    designation:
                        "Lecturer",

                    qualification:
                        "M.E., Computer Engineering"
                }

            ]

        },


        // =====================================
        // INFORMATION TECHNOLOGY
        // =====================================

        it: {

            name:
                "Information Technology",

            code:
                "IT",

            course:
                "B.E. Information Technology",

            icon:
                "fa-network-wired",

            faculty: [

                {
                    name:
                        "Dr. Amit Shah",

                    designation:
                        "HOD",

                    qualification:
                        "Ph.D., Information Technology"
                },

                {
                    name:
                        "Prof. Riya Patel",

                    designation:
                        "Assistant Professor",

                    qualification:
                        "M.Tech., IT"
                },

                {
                    name:
                        "Prof. Jay Mehta",

                    designation:
                        "Assistant Professor",

                    qualification:
                        "M.E., IT"
                },

                {
                    name:
                        "Prof. Pooja Desai",

                    designation:
                        "Lecturer",

                    qualification:
                        "M.E., IT"
                }

            ]

        },


        // =====================================
        // ELECTRONICS & COMMUNICATION
        // =====================================

        ec: {

            name:
                "Electronics & Communication",

            code:
                "EC",

            course:
                "B.E. Electronics & Communication Engineering",

            icon:
                "fa-microchip",

            faculty: [

                {
                    name:
                        "Dr. Sanjay Patel",

                    designation:
                        "HOD",

                    qualification:
                        "Ph.D., E&C"
                },

                {
                    name:
                        "Prof. Anjali Shah",

                    designation:
                        "Assistant Professor",

                    qualification:
                        "M.Tech., E&C"
                },

                {
                    name:
                        "Prof. Harsh Mehta",

                    designation:
                        "Assistant Professor",

                    qualification:
                        "M.E., E&C"
                }

            ]

        },


        // =====================================
        // MECHANICAL ENGINEERING
        // =====================================

        mechanical: {

            name:
                "Mechanical Engineering",

            code:
                "ME",

            course:
                "B.E. Mechanical Engineering",

            icon:
                "fa-gears",

            faculty: [

                {
                    name:
                        "Dr. Rajesh Patel",

                    designation:
                        "HOD",

                    qualification:
                        "Ph.D., Mechanical Engineering"
                },

                {
                    name:
                        "Prof. Nisha Shah",

                    designation:
                        "Assistant Professor",

                    qualification:
                        "M.Tech., Mechanical"
                },

                {
                    name:
                        "Prof. Dhruv Mehta",

                    designation:
                        "Assistant Professor",

                    qualification:
                        "M.E., Mechanical"
                }

            ]

        },


        // =====================================
        // CIVIL ENGINEERING
        // =====================================

        civil: {

            name:
                "Civil Engineering",

            code:
                "CE",

            course:
                "B.E. Civil Engineering",

            icon:
                "fa-helmet-safety",

            faculty: [

                {
                    name:
                        "Dr. Mahesh Shah",

                    designation:
                        "HOD",

                    qualification:
                        "Ph.D., Civil Engineering"
                },

                {
                    name:
                        "Prof. Kinjal Patel",

                    designation:
                        "Assistant Professor",

                    qualification:
                        "M.Tech., Civil"
                },

                {
                    name:
                        "Prof. Yash Desai",

                    designation:
                        "Assistant Professor",

                    qualification:
                        "M.E., Civil"
                }

            ]

        },


        // =====================================
        // ELECTRICAL ENGINEERING
        // =====================================

        electrical: {

            name:
                "Electrical Engineering",

            code:
                "EE",

            course:
                "B.E. Electrical Engineering",

            icon:
                "fa-bolt",

            faculty: [

                {
                    name:
                        "Dr. Rakesh Mehta",

                    designation:
                        "HOD",

                    qualification:
                        "Ph.D., Electrical Engineering"
                },

                {
                    name:
                        "Prof. Komal Shah",

                    designation:
                        "Assistant Professor",

                    qualification:
                        "M.Tech., Electrical"
                },

                {
                    name:
                        "Prof. Darshan Patel",

                    designation:
                        "Assistant Professor",

                    qualification:
                        "M.E., Electrical"
                }

            ]

        }

    };


    // =========================================
    // MODAL ELEMENTS
    // =========================================

    const modal =
        document.getElementById(
            "departmentModal"
        );


    const closeModal =
        document.getElementById(
            "closeModal"
        );


    const modalIcon =
        document.getElementById(
            "modalIcon"
        );


    const modalTitle =
        document.getElementById(
            "modalTitle"
        );


    const modalCode =
        document.getElementById(
            "modalCode"
        );


    const modalCourse =
        document.getElementById(
            "modalCourse"
        );


    const modalFaculty =
        document.getElementById(
            "modalFaculty"
        );


    // =========================================
    // VIEW DETAILS BUTTONS
    // =========================================

    const detailButtons =
        document.querySelectorAll(
            ".details-btn"
        );


    detailButtons.forEach(
        function (button) {

            button.addEventListener(
                "click",
                function () {

                    const departmentKey =
                        button.dataset.department;


                    const department =
                        departments[
                            departmentKey
                        ];


                    if (!department) {

                        console.error(
                            "Department data not found:",
                            departmentKey
                        );

                        return;

                    }


                    // =================================
                    // MODAL TITLE
                    // =================================

                    modalTitle.textContent =
                        department.name;


                    // =================================
                    // DEPARTMENT CODE
                    // =================================

                    modalCode.textContent =
                        department.code;


                    // =================================
                    // COURSE
                    // =================================

                    modalCourse.textContent =
                        department.course;


                    // =================================
                    // ICON
                    // =================================

                    modalIcon.innerHTML = `

                        <i class="fa-solid
                        ${department.icon}">
                        </i>

                    `;


                    // =================================
                    // FACULTY
                    // =================================

                    modalFaculty.innerHTML = "";


                    department.faculty.forEach(
                        function (faculty) {

                            const facultyDiv =
                                document.createElement(
                                    "div"
                                );


                            facultyDiv.className =
                                "faculty-item";


                            facultyDiv.innerHTML = `

                                <div class="faculty-name">

                                    ${faculty.name}

                                </div>

                                <div class="faculty-info">

                                    ${faculty.designation}
                                    •
                                    ${faculty.qualification}

                                </div>

                            `;


                            modalFaculty.appendChild(
                                facultyDiv
                            );

                        }
                    );


                    // =================================
                    // OPEN MODAL
                    // =================================

                    modal.classList.add(
                        "active"
                    );


                    document.body.style.overflow =
                        "hidden";

                }
            );

        }
    );


    // =========================================
    // CLOSE MODAL
    // =========================================

    closeModal.addEventListener(
        "click",
        function () {

            modal.classList.remove(
                "active"
            );


            document.body.style.overflow =
                "";

        }
    );


    // =========================================
    // CLOSE WHEN CLICKING OUTSIDE
    // =========================================

    modal.addEventListener(
        "click",
        function (event) {

            if (
                event.target === modal
            ) {

                modal.classList.remove(
                    "active"
                );


                document.body.style.overflow =
                    "";

            }

        }
    );


    // =========================================
    // ESC KEY → CLOSE MODAL
    // =========================================

    document.addEventListener(
        "keydown",
        function (event) {

            if (
                event.key === "Escape"
            ) {

                if (
                    modal.classList.contains(
                        "active"
                    )
                ) {

                    modal.classList.remove(
                        "active"
                    );


                    document.body.style.overflow =
                        "";

                }

            }

        }
    );


});