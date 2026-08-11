const API_URL = "http://localhost:5000";

// =====================================
// GET LOGGED-IN USER
// =====================================

const loggedInUser = JSON.parse(
    localStorage.getItem("softpinkUser")
);


// =====================================
// CHECK LOGIN
// =====================================

if (!loggedInUser) {

    alert("Please login first 🎀");

    window.location.href = "login.html";

}


// =====================================
// LOAD PROFILE
// =====================================

async function loadProfile() {

    try {

        const userId = loggedInUser.id;


        // ==============================
        // GET USER
        // ==============================

        const userResponse = await fetch(
            `${API_URL}/users/${userId}`
        );


        if (!userResponse.ok) {

            throw new Error("Unable to load user");

        }


        const user = await userResponse.json();


        // ==============================
        // DISPLAY USER
        // ==============================

        document.getElementById(
            "profileName"
        ).textContent =
            user.fullname || user.username;


        document.getElementById(
            "profileUsername"
        ).textContent =
            `@${user.username}`;


        document.getElementById(
            "profileBio"
        ).textContent =
            user.bio ||
            "Welcome to my SoftPink space 🎀";


        // ==============================
        // LOAD FOLLOW COUNTS
        // ==============================

        await loadFollowCounts(userId);


        // ==============================
        // LOAD USER POSTS
        // ==============================

        await loadUserPosts(userId);


    } catch (error) {

        console.error(
            "Profile loading error:",
            error
        );

    }

}


// =====================================
// LOAD FOLLOW COUNTS
// =====================================

async function loadFollowCounts(userId) {

    try {

        const response = await fetch(
            `${API_URL}/users/${userId}/follow-counts`
        );


        if (!response.ok) {

            throw new Error(
                "Unable to load follow counts"
            );

        }


        const data = await response.json();


        document.getElementById(
            "followersCount"
        ).textContent =
            data.followers || 0;


        document.getElementById(
            "followingCount"
        ).textContent =
            data.following || 0;


    } catch (error) {

        console.error(
            "Follow count error:",
            error
        );


        document.getElementById(
            "followersCount"
        ).textContent = "0";


        document.getElementById(
            "followingCount"
        ).textContent = "0";

    }

}


// =====================================
// LOAD USER POSTS
// =====================================

async function loadUserPosts(userId) {

    const container =
        document.getElementById(
            "profilePosts"
        );


    try {

        const response = await fetch(
            `${API_URL}/users/${userId}/posts`
        );


        if (!response.ok) {

            throw new Error(
                "Unable to load posts"
            );

        }


        const result = await response.json();


        // Backend may return either:
        // [posts]
        // OR
        // { success:true, posts:[] }

        const posts =
            Array.isArray(result)
                ? result
                : (result.posts || []);


        // ==============================
        // POSTS COUNT
        // ==============================

        const postsCount =
            document.getElementById(
                "postsCount"
            );


        if (postsCount) {

            postsCount.textContent =
                posts.length;

        }


        // ==============================
        // CLEAR POSTS
        // ==============================

        container.innerHTML = "";


        // ==============================
        // NO POSTS
        // ==============================

        if (posts.length === 0) {

            container.innerHTML = `

                <p>

                    No posts yet 🎀

                    <br>

                    <small>
                        Share your first little moment!
                    </small>

                </p>

            `;

            return;

        }


        // ==============================
        // DISPLAY POSTS
        // ==============================

        posts.forEach(post => {

            const postCard =
                document.createElement("div");


            postCard.className =
                "profile-post";


            postCard.innerHTML = `

                <p>
                    ${escapeHTML(
                        post.content || ""
                    )}
                </p>

                ${
                    post.image
                        ? `
                            <img
                                src="${post.image}"
                                alt="Post image"
                                class="profile-post-image"
                            >
                          `
                        : ""
                }

                <small>
                    ${formatDate(
                        post.created_at
                    )}
                </small>

            `;


            container.appendChild(
                postCard
            );

        });


    } catch (error) {

        console.error(
            "Posts loading error:",
            error
        );


        container.innerHTML = `

            <p>

                Unable to load posts 💗

            </p>

        `;

    }

}


// =====================================
// ESCAPE HTML
// Prevents broken HTML from post text
// =====================================

function escapeHTML(text) {

    const div =
        document.createElement("div");


    div.textContent = text;


    return div.innerHTML;

}


// =====================================
// FORMAT DATE
// =====================================

function formatDate(date) {

    if (!date) {

        return "";

    }


    return new Date(date).toLocaleString(
        "en-IN",
        {
            dateStyle: "medium",
            timeStyle: "short"
        }
    );

}


// =====================================
// FOLLOW / UNFOLLOW
// =====================================

const followButton =
    document.getElementById(
        "followButton"
    );


if (followButton) {

    followButton.addEventListener(
        "click",
        async function () {

            /*
             * Current profile is the logged-in
             * user's own profile.
             *
             * Therefore we prevent
             * following yourself.
             */

            const followerId =
                loggedInUser.id;


            const followingId =
                loggedInUser.id;


            if (
                followerId === followingId
            ) {

                alert(
                    "🎀 You can't follow yourself!"
                );

                return;

            }


            try {

                const response =
                    await fetch(
                        `${API_URL}/follow`,
                        {

                            method: "POST",

                            headers: {

                                "Content-Type":
                                    "application/json"

                            },

                            body:
                                JSON.stringify({

                                    follower_id:
                                        followerId,

                                    following_id:
                                        followingId

                                })

                        }
                    );


                const result =
                    await response.json();


                if (response.ok &&
                    result.success) {

                    alert(
                        "Following! 💗"
                    );


                    await loadFollowCounts(
                        followingId
                    );

                } else {

                    alert(
                        result.message ||
                        "Unable to follow user."
                    );

                }


            } catch (error) {

                console.error(
                    "Follow error:",
                    error
                );


                alert(
                    "Unable to connect to server 💗"
                );

            }

        }
    );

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
// START PROFILE
// =====================================

document.addEventListener(
    "DOMContentLoaded",
    function () {

        loadProfile();

    }
);

