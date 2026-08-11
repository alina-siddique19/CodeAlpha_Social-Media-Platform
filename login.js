  console.log("🎀 LOGIN JS LOADED");
  
  const API_URL = "http://localhost:5000";

// =====================================
// LOGIN FORM
// =====================================

const loginForm = document.getElementById("loginForm");

if (loginForm) {

    loginForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        const email =
            document.getElementById("email").value.trim();

        const password =
            document.getElementById("password").value;

        const message =
            document.getElementById("loginMessage");


        // =================================
        // VALIDATION
        // =================================

        if (!email || !password) {

            message.textContent =
                "Please enter your email and password 🎀";

            message.className =
                "form-message error";

            return;
        }


        try {

            message.textContent =
                "Logging you in... 🎀";

            message.className =
                "form-message";


            // =================================
            // BACKEND LOGIN
            // =================================

            const response =
                await fetch(
                    `${API_URL}/login`,
                    {
                        method: "POST",

                        headers: {
                            "Content-Type":
                                "application/json"
                        },

                        body: JSON.stringify({
                            email: email,
                            password: password
                        })
                    }
                );


            const result =
                await response.json();


            console.log(
                "Login response:",
                result
            );


            // =================================
            // SUCCESS
            // =================================

            if (
                response.ok &&
                result.success &&
                result.user
            ) {

                // IMPORTANT
                // Save user in browser

                localStorage.setItem(
                    "softpinkUser",
                    JSON.stringify(result.user)
                );


                // Verify that it was saved

                console.log(
                    "Saved user:",
                    localStorage.getItem(
                        "softpinkUser"
                    )
                );


                message.textContent =
                    "🎀 Welcome back! Login successful!";

                message.className =
                    "form-message success";


                // =================================
                // REDIRECT
                // =================================

                setTimeout(function () {

                    window.location.href =
                        "../index.html";

                }, 700);

            }

            else {

                message.textContent =
                    "❌ " +
                    (
                        result.message ||
                        "Invalid email or password."
                    );

                message.className =
                    "form-message error";

            }


        }

        catch (error) {

            console.error(
                "Login error:",
                error
            );


            message.textContent =
                "❌ Unable to connect to server.";

            message.className =
                "form-message error";

        }

    });

}