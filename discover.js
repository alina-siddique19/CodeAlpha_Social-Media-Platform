const API_URL = "http://localhost:5000";


// =====================================
// LOGGED-IN USER
// =====================================

const loggedInUser =
    JSON.parse(
        localStorage.getItem("softpinkUser")
    );


// =====================================
// CHECK LOGIN
// =====================================

if (!loggedInUser) {

    alert("Please login first 🎀");

    window.location.href =
        "login.html";
}


// =====================================
// GLOBAL USERS
// =====================================

let allUsers = [];


// =====================================
// LOAD USERS
// =====================================

async function loadUsers() {

    const container =
        document.getElementById(
            "usersContainer"
        );


    try {

        const response =
            await fetch(
                `${API_URL}/users`
            );


        if (!response.ok) {

            throw new Error(
                "Unable to load users"
            );

        }


        const result =
            await response.json();


        const users =
            Array.isArray(result)
                ? result
                : (result.users || []);


        // Save users globally
        allUsers = users;


        // Remove logged-in user

        allUsers =
            allUsers.filter(
                user =>
                    Number(user.id) !==
                    Number(loggedInUser.id)
            );


        renderUsers(allUsers);


        // Load existing following status

        await loadFollowingStatus();


    }

    catch (error) {

        console.error(
            "Users loading error:",
            error
        );


        container.innerHTML = `

            <div class="loading">

                Unable to load girlies 💗

                <br><br>

                Make sure your server is running.

            </div>

        `;

    }

}


// =====================================
// RENDER USERS
// =====================================

function renderUsers(users) {

    const container =
        document.getElementById(
            "usersContainer"
        );


    container.innerHTML = "";


    // =================================
    // NO USERS
    // =================================

    if (users.length === 0) {

        container.innerHTML = `

            <div class="loading">

                No girlies found 🎀

                <br><br>

                Try another name or username.

            </div>

        `;

        return;

    }


    // =================================
    // CREATE CARDS
    // =================================

    users.forEach(user => {

        const card =
            document.createElement(
                "article"
            );


        card.className =
            "user-card";


        card.dataset.username =
            (
                user.username ||
                ""
            ).toLowerCase();


        card.dataset.fullname =
            (
                user.fullname ||
                ""
            ).toLowerCase();


        card.innerHTML = `

            <div class="user-avatar">
                🎀
            </div>


            <h3>

                ${escapeHTML(
                    user.fullname ||
                    user.username
                )}

            </h3>


            <p class="user-username">

                @${escapeHTML(
                    user.username
                )}

            </p>


            <p class="user-bio">

                ${escapeHTML(
                    user.bio ||
                    "Just joined SoftPink 💗"
                )}

            </p>


            <button
                class="follow-user-btn"
                data-user-id="${user.id}">

                Follow 🎀

            </button>

        `;


        container.appendChild(card);

    });


    // =================================
    // FOLLOW BUTTONS
    // =================================

    document
        .querySelectorAll(
            ".follow-user-btn"
        )
        .forEach(button => {

            button.addEventListener(
                "click",
                function () {

                    toggleFollow(button);

                }
            );

        });

}


// =====================================
// SEARCH USERS
// =====================================

const searchInput =
    document.getElementById(
        "userSearch"
    );


if (searchInput) {

    searchInput.addEventListener(
        "input",
        function () {

            const search =
                searchInput.value
                    .trim()
                    .toLowerCase();


            if (!search) {

                renderUsers(allUsers);

                loadFollowingStatus();

                return;

            }


            const filteredUsers =
                allUsers.filter(
                    user => {

                        const username =
                            (
                                user.username ||
                                ""
                            ).toLowerCase();


                        const fullname =
                            (
                                user.fullname ||
                                ""
                            ).toLowerCase();


                        return (
                            username.includes(search) ||
                            fullname.includes(search)
                        );

                    }
                );


            renderUsers(
                filteredUsers
            );


            loadFollowingStatus();

        }
    );

}


// =====================================
// FOLLOW / UNFOLLOW
// =====================================
async function toggleFollow(button) {

    const followingId =
        Number(button.dataset.userId);

    const followerId =
        Number(loggedInUser.id);

    if (followerId === followingId) {
        return;
    }

    const isFollowing =
        button.classList.contains("following");

    try {

        button.disabled = true;

        let response;

        // ==============================
        // UNFOLLOW
        // ==============================

        if (isFollowing) {

            response = await fetch(
                `${API_URL}/follow`,
                {
                    method: "DELETE",

                    headers: {
                        "Content-Type":
                            "application/json"
                    },

                    body: JSON.stringify({
                        follower_id: followerId,
                        following_id: followingId
                    })
                }
            );

        }

        // ==============================
        // FOLLOW
        // ==============================

        else {

            response = await fetch(
                `${API_URL}/follow`,
                {
                    method: "POST",

                    headers: {
                        "Content-Type":
                            "application/json"
                    },

                    body: JSON.stringify({
                        follower_id: followerId,
                        following_id: followingId
                    })
                }
            );

        }


        const result =
            await response.json();


        console.log(
            "Follow response:",
            result
        );


        // ==============================
        // SUCCESS
        // ==============================

        if (
            response.ok &&
            result.success
        ) {

            if (isFollowing) {

                button.classList.remove(
                    "following"
                );

                button.textContent =
                    "Follow 🎀";

            }

            else {

                button.classList.add(
                    "following"
                );

                button.textContent =
                    "Following 💗";

            }

        }

        else {

            alert(
                result.message ||
                "Unable to update follow."
            );

        }

    }

    catch (error) {

        console.error(
            "Follow / Unfollow error:",
            error
        );

        alert(
            "Unable to connect to server 💗"
        );

    }

    finally {

        button.disabled = false;

    }
}


// =====================================
// LOAD FOLLOWING STATUS
// =====================================

async function loadFollowingStatus() {

    try {

        const response =
            await fetch(
                `${API_URL}/users/${loggedInUser.id}/following`
            );


        if (!response.ok) {

            return;

        }


        const result =
            await response.json();


        const following =
            Array.isArray(result)
                ? result
                : (
                    result.following ||
                    []
                );


        const followingIds =
            following.map(
                user =>
                    Number(
                        user.following_id ||
                        user.id
                    )
            );


        document
            .querySelectorAll(
                ".follow-user-btn"
            )
            .forEach(button => {

                const id =
                    Number(
                        button.dataset.userId
                    );


                if (
                    followingIds.includes(id)
                ) {

                    button
                        .classList
                        .add(
                            "following"
                        );

                    button.textContent =
                        "Following 💗";

                }

            });


    }

    catch (error) {

        console.error(
            "Following status error:",
            error
        );

    }

}


// =====================================
// ESCAPE HTML
// =====================================

function escapeHTML(text) {

    const div =
        document.createElement(
            "div"
        );


    div.textContent =
        text || "";


    return div.innerHTML;

}


// =====================================
// LOGOUT
// =====================================

const logoutBtn =
    document.getElementById(
        "logoutBtn"
    );


if (logoutBtn) {

    logoutBtn.addEventListener(
        "click",
        function (event) {

            event.preventDefault();


            localStorage.removeItem(
                "softpinkUser"
            );


            window.location.href =
                "login.html";

        }
    );

}


// =====================================
// START
// =====================================

document.addEventListener(
    "DOMContentLoaded",
    function () {

        loadUsers();

    }
);