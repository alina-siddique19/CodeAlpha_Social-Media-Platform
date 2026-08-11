const API_URL = "http://localhost:5000";


// =====================================
// REGISTER USER
// =====================================

document
    .getElementById("registerForm")
    .addEventListener("submit", async function (event) {

        event.preventDefault();


        // ==============================
        // GET FORM VALUES
        // ==============================

        const username =
            document
                .getElementById("username")
                .value
                .trim();


        const fullname =
            document
                .getElementById("fullname")
                .value
                .trim();


        const email =
            document
                .getElementById("email")
                .value
                .trim();


        const password =
            document
                .getElementById("password")
                .value;


        const message =
            document.getElementById(
                "registerMessage"
            );


        // ==============================
        // SEND DATA TO BACKEND
        // ==============================

        try {

            const response =
                await fetch(
                    `${API_URL}/register`,
                    {

                        method: "POST",

                        headers: {

                            "Content-Type":
                                "application/json"

                        },

                        body: JSON.stringify({

                            username,
                            fullname,
                            email,
                            password

                        })

                    }
                );


            const result =
                await response.json();


            // ==============================
            // SUCCESS
            // ==============================

            if (
                response.ok &&
                result.success
            ) {

                message.textContent =
                    "🎀 Account created successfully!";

                message.className =
                    "form-message success";


                document
                    .getElementById(
                        "registerForm"
                    )
                    .reset();


                setTimeout(() => {

                    window.location.href =
                        "login.html";

                }, 1500);

            }


            // ==============================
            // ERROR
            // ==============================

            else {

                message.textContent =
                    "❌ " +
                    (
                        result.message ||
                        "Registration failed."
                    );

                message.className =
                    "form-message error";

            }


        } catch (error) {

            console.error(
                "Registration error:",
                error
            );


            message.textContent =
                "❌ Unable to connect to server.";

            message.className =
                "form-message error";

        }

    });