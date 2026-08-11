const API_URL = "http://localhost:5000";

// =====================================
// LOGGED-IN USER
// =====================================

let loggedInUser =
    JSON.parse(localStorage.getItem("softpinkUser"));


// =====================================
// CHECK LOGIN
// =====================================

if (!loggedInUser) {

    alert("Please login first 🎀");

    window.location.href = "pages/login.html";
}


// =====================================
// WELCOME
// =====================================

function setWelcome() {

    const welcomeText =
        document.getElementById("welcomeText");

    if (welcomeText && loggedInUser) {

        welcomeText.textContent =
            `Hey ${loggedInUser.fullname || loggedInUser.username}! 💗`;

    }
}


// =====================================
// LOAD POSTS
// =====================================

async function loadPosts() {

    const postsContainer =
        document.getElementById("postsContainer");

    if (!postsContainer) return;

    try {

        const response =
            await fetch(`${API_URL}/posts`);

        const data =
            await response.json();

        if (!response.ok || !data.success) {

            throw new Error(
                data.message ||
                "Unable to load posts"
            );

        }

        displayPosts(
            data.posts || []
        );

    }

    catch (error) {

        console.error(
            "Error loading posts:",
            error
        );

        postsContainer.innerHTML = `

            <div class="error-message">

                <p>
                    Unable to load posts 💗
                </p>

                <button
                    onclick="loadPosts()"
                    class="pink-btn">

                    Try Again

                </button>

            </div>

        `;

    }
}


// =====================================
// DISPLAY POSTS
// =====================================

async function displayPosts(posts) {

    const postsContainer =
        document.getElementById("postsContainer");

    if (!postsContainer) return;

    postsContainer.innerHTML = "";


    if (!posts.length) {

        postsContainer.innerHTML = `

            <div class="empty-posts">

                <h3>
                    No posts yet 🎀
                </h3>

                <p>
                    Be the first girlie to share something! 💗
                </p>

            </div>

        `;

        return;

    }


    for (const post of posts) {

        const postCard =
            document.createElement("article");

        postCard.className =
            "post-card";

        postCard.id =
            `post-${post.id}`;


        postCard.innerHTML = `

            <!-- POST HEADER -->

            <div class="post-header">

                <div class="post-user">

                    <div class="post-profile-placeholder">

                        ${
                            post.profile_image

                            ? `
                                <img
                                    src="${escapeAttribute(post.profile_image)}"
                                    alt="${escapeAttribute(post.username)}"
                                >
                              `

                            : "🎀"
                        }

                    </div>


                    <div class="post-user-info">

                        <a
                            href="pages/profile.html?id=${post.user_id}"
                            class="post-username">

                            ${escapeHtml(
                                post.fullname ||
                                post.username
                            )}

                        </a>


                        <a
                            href="pages/profile.html?id=${post.user_id}"
                            class="post-handle">

                            @${escapeHtml(
                                post.username
                            )}

                        </a>

                    </div>

                </div>


                <span class="post-date">

                    ${formatDate(
                        post.created_at
                    )}

                </span>

            </div>


            <!-- POST CONTENT -->

            <div class="post-content">

                <p>
                    ${escapeHtml(
                        post.content
                    )}
                </p>


                ${
                    post.image

                    ? `
                        <img
                            src="${escapeAttribute(post.image)}"
                            alt="Post image"
                            class="post-image"
                        >
                      `

                    : ""
                }

            </div>


            <!-- ACTIONS -->

            <div class="post-actions">

                <button
                    id="like-btn-${post.id}"
                    class="like-button"
                    onclick="likePost(${post.id})">

                    💗 Like

                </button>


                <button
                    class="comment-button"
                    onclick="toggleCommentBox(${post.id})">

                    💬 Comment

                </button>

            </div>


            <!-- COMMENT BOX -->

            <div
                id="comment-box-${post.id}"
                class="comment-box"
                style="display:none;">

                <input
                    id="comment-input-${post.id}"
                    type="text"
                    maxlength="500"
                    placeholder="Write something cute... 🎀"
                >


                <button
                    onclick="addComment(${post.id})">

                    Post 💗

                </button>

            </div>


            <!-- COMMENTS -->

            <div
                id="comments-${post.id}"
                class="comments-section">

                <p class="comments-loading">

                    Loading comments...

                </p>

            </div>

        `;


        postsContainer.appendChild(
            postCard
        );


        await loadLikeStatus(
            post.id
        );

        await loadLikeCount(
            post.id
        );

        loadComments(
            post.id
        );

    }

}


// =====================================
// CREATE POST
// =====================================

async function createPost() {

    const input =
        document.getElementById(
            "postContent"
        );

    const button =
        document.getElementById(
            "postBtn"
        );


    if (!input || !button) return;


    const content =
        input.value.trim();


    if (!content) {

        alert(
            "Write something first, girlie 🎀"
        );

        input.focus();

        return;

    }


    if (!loggedInUser) {

        alert(
            "Please login first 💗"
        );

        window.location.href =
            "pages/login.html";

        return;

    }


    try {

        button.disabled = true;

        button.textContent =
            "Posting... 🎀";


        const response =
            await fetch(
                `${API_URL}/posts`,
                {

                    method: "POST",

                    headers: {
                        "Content-Type":
                            "application/json"
                    },

                    body: JSON.stringify({

                        user_id:
                            Number(
                                loggedInUser.id
                            ),

                        content:
                            content,

                        image:
                            null

                    })

                }
            );


        const result =
            await response.json();


        if (
            !response.ok ||
            !result.success
        ) {

            throw new Error(
                result.message ||
                "Unable to create post."
            );

        }


        input.value = "";


        alert(
            "Post shared! 💗🎀"
        );


        await loadPosts();

    }

    catch (error) {

        console.error(
            "Create post error:",
            error
        );

        alert(
            error.message ||
            "Unable to connect to server 💗"
        );

    }

    finally {

        button.disabled = false;

        button.textContent =
            "Post 💗";

    }

}


// =====================================
// LIKE / UNLIKE
// =====================================

async function likePost(postId) {

    try {

        const response =
            await fetch(
                `${API_URL}/posts/${postId}/like`,
                {

                    method: "POST",

                    headers: {
                        "Content-Type":
                            "application/json"
                    },

                    body: JSON.stringify({

                        user_id:
                            Number(
                                loggedInUser.id
                            )

                    })

                }
            );


        const result =
            await response.json();


        if (
            !response.ok ||
            !result.success
        ) {

            throw new Error(
                result.message ||
                "Unable to update like."
            );

        }


        await loadLikeStatus(
            postId
        );

        await loadLikeCount(
            postId
        );

    }

    catch (error) {

        console.error(
            "Like error:",
            error
        );

        alert(
            error.message ||
            "Unable to connect to server 💗"
        );

    }

}


// =====================================
// LIKE STATUS
// =====================================

async function loadLikeStatus(postId) {

    const button =
        document.getElementById(
            `like-btn-${postId}`
        );

    if (!button) return;


    try {

        const response =
            await fetch(
                `${API_URL}/posts/${postId}/liked/${loggedInUser.id}`
            );


        const result =
            await response.json();


        if (
            result.success &&
            result.liked
        ) {

            button.classList.add(
                "liked"
            );

        }

        else {

            button.classList.remove(
                "liked"
            );

        }

    }

    catch (error) {

        console.error(
            "Like status error:",
            error
        );

    }

}


// =====================================
// LIKE COUNT
// =====================================

async function loadLikeCount(postId) {

    const button =
        document.getElementById(
            `like-btn-${postId}`
        );

    if (!button) return;


    try {

        const response =
            await fetch(
                `${API_URL}/posts/${postId}/likes`
            );


        const result =
            await response.json();


        if (result.success) {

            const count =
                result.likeCount || 0;


            button.textContent =
                `${
                    count > 0
                        ? "💖"
                        : "💗"
                } ${count} Like${
                    count === 1
                        ? ""
                        : "s"
                }`;

        }

    }

    catch (error) {

        console.error(
            "Like count error:",
            error
        );

    }

}


// =====================================
// COMMENT BOX
// =====================================

function toggleCommentBox(postId) {

    const box =
        document.getElementById(
            `comment-box-${postId}`
        );

    if (!box) return;


    if (
        box.style.display ===
        "none"
    ) {

        box.style.display =
            "flex";


        document
            .getElementById(
                `comment-input-${postId}`
            )
            ?.focus();

    }

    else {

        box.style.display =
            "none";

    }

}


// =====================================
// ADD COMMENT
// =====================================

async function addComment(postId) {

    const input =
        document.getElementById(
            `comment-input-${postId}`
        );

    if (!input) return;


    const comment =
        input.value.trim();


    if (!comment) {

        alert(
            "Write a comment first 🎀"
        );

        input.focus();

        return;

    }


    try {

        const response =
            await fetch(
                `${API_URL}/posts/${postId}/comments`,
                {

                    method: "POST",

                    headers: {
                        "Content-Type":
                            "application/json"
                    },

                    body: JSON.stringify({

                        user_id:
                            Number(
                                loggedInUser.id
                            ),

                        comment:
                            comment

                    })

                }
            );


        const result =
            await response.json();


        if (
            !response.ok ||
            !result.success
        ) {

            throw new Error(
                result.message ||
                "Unable to add comment."
            );

        }


        input.value = "";


        await loadComments(
            postId
        );


        const box =
            document.getElementById(
                `comment-box-${postId}`
            );

        if (box) {

            box.style.display =
                "none";

        }

    }

    catch (error) {

        console.error(
            "Comment error:",
            error
        );

        alert(
            error.message ||
            "Unable to connect to server 💗"
        );

    }

}


// =====================================
// LOAD COMMENTS
// =====================================

async function loadComments(postId) {

    const container =
        document.getElementById(
            `comments-${postId}`
        );

    if (!container) return;


    try {

        const response =
            await fetch(
                `${API_URL}/posts/${postId}/comments`
            );


        const data =
            await response.json();


        if (
            !response.ok ||
            !data.success
        ) {

            throw new Error(
                data.message ||
                "Unable to load comments."
            );

        }


        const comments =
            data.comments || [];


        if (!comments.length) {

            container.innerHTML = `

                <p class="no-comments">

                    No comments yet.
                    Be the first girlie! 🎀

                </p>

            `;

            return;

        }


        container.innerHTML = `

            <div class="comments-list">

                ${comments.map(
                    comment => `

                    <div class="comment-item">

                        <div class="comment-avatar">
                            🎀
                        </div>


                        <div class="comment-body">

                            <div class="comment-user">

                                <strong>

                                    ${escapeHtml(
                                        comment.fullname ||
                                        comment.username ||
                                        "User"
                                    )}

                                </strong>


                                <span>

                                    @${escapeHtml(
                                        comment.username ||
                                        "user"
                                    )}

                                </span>

                            </div>


                            <p>

                                ${escapeHtml(
                                    comment.comment
                                )}

                            </p>


                            <small>

                                ${formatDate(
                                    comment.created_at
                                )}

                            </small>

                        </div>

                    </div>

                `
                ).join("")}

            </div>

        `;

    }

    catch (error) {

        console.error(
            "Comment loading error:",
            error
        );

        container.innerHTML = `

            <p class="comment-error">

                Unable to load comments 💗

            </p>

        `;

    }

}


// =====================================================
// DISCOVER GIRLIES — HOME PAGE
// =====================================================


// LOAD USERS

async function loadHomeUsers() {

    const container =
        document.getElementById(
            "homeUsersContainer"
        );

    if (!container) return;


    try {

        const response =
            await fetch(
                `${API_URL}/users`
            );


        const result =
            await response.json();


        if (!response.ok) {

            throw new Error(
                result.message ||
                "Unable to load users"
            );

        }


        const users =
            Array.isArray(result)
                ? result
                : (
                    result.users || []
                );


        renderHomeUsers(
            users
        );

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

                Please make sure your
                server is running.

            </div>

        `;

    }

}


// =====================================
// DISPLAY USERS
// =====================================

async function renderHomeUsers(users) {

    const container =
        document.getElementById(
            "homeUsersContainer"
        );

    if (!container) return;


    const otherUsers =
        users.filter(
            user =>
                Number(user.id) !==
                Number(loggedInUser.id)
        );


    if (!otherUsers.length) {

        container.innerHTML = `

            <div class="loading">

                You're currently the only
                SoftPink girlie here 🎀

                <br><br>

                Invite your friends to join! 💗

            </div>

        `;

        return;

    }


    container.innerHTML = "";


    otherUsers.forEach(
        user => {

            const card =
                document.createElement(
                    "article"
                );


            card.className =
                "home-user-card";


            card.dataset.name =
                (
                    user.fullname ||
                    ""
                ).toLowerCase();


            card.dataset.username =
                (
                    user.username ||
                    ""
                ).toLowerCase();


            card.innerHTML = `

                <div class="home-user-avatar">

                    🎀

                </div>


                <h3>

                    ${escapeHtml(
                        user.fullname ||
                        user.username
                    )}

                </h3>


                <p class="username">

                    @${escapeHtml(
                        user.username
                    )}

                </p>


                <p class="bio">

                    ${escapeHtml(
                        user.bio ||
                        "Just joined SoftPink 💗"
                    )}

                </p>


                <button
                    class="home-follow-btn"
                    data-user-id="${user.id}">

                    Follow 🎀

                </button>

            `;


            container.appendChild(
                card
            );

        }
    );


    // FOLLOW BUTTONS

    document
        .querySelectorAll(
            ".home-follow-btn"
        )
        .forEach(
            button => {

                button.addEventListener(
                    "click",
                    () =>
                        toggleHomeFollow(
                            button
                        )
                );

            }
        );


    await loadHomeFollowingStatus();

}


// =====================================
// SEARCH GIRLIES
// =====================================

function searchHomeUsers() {

    const searchInput =
        document.getElementById(
            "homeUserSearch"
        );

    const cards =
        document.querySelectorAll(
            ".home-user-card"
        );


    if (!searchInput) return;


    const searchValue =
        searchInput.value
            .toLowerCase()
            .trim();


    cards.forEach(
        card => {

            const name =
                card.dataset.name ||
                "";

            const username =
                card.dataset.username ||
                "";


            const match =
                name.includes(
                    searchValue
                ) ||
                username.includes(
                    searchValue
                );


            card.style.display =
                match
                    ? ""
                    : "none";

        }
    );

}


// =====================================
// FOLLOW / UNFOLLOW
// =====================================

async function toggleHomeFollow(button) {

    const followingId =
        Number(
            button.dataset.userId
        );


    const followerId =
        Number(
            loggedInUser.id
        );


    if (
        followerId === followingId
    ) {

        return;

    }


    const isFollowing =
        button.classList.contains(
            "following"
        );


    try {

        button.disabled = true;


        let response;


        // ==============================
        // UNFOLLOW
        // ==============================

        if (isFollowing) {

            response =
                await fetch(
                    `${API_URL}/follow`,
                    {

                        method: "DELETE",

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

        }


        // ==============================
        // FOLLOW
        // ==============================

        else {

            response =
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

        }


        const result =
            await response.json();


        console.log(
            "Follow response:",
            result
        );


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
            "Follow error:",
            error
        );


        alert(
            "Unable to connect to server 💗"
        );

    }

    finally {

        button.disabled =
            false;

    }

}


// =====================================
// CHECK FOLLOWING
// =====================================

async function loadHomeFollowingStatus() {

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
                    result.following || []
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
                ".home-follow-btn"
            )
            .forEach(
                button => {

                    const id =
                        Number(
                            button.dataset.userId
                        );


                    if (
                        followingIds.includes(
                            id
                        )
                    ) {

                        button.classList.add(
                            "following"
                        );

                        button.textContent =
                            "Following 💗";

                    }

                }
            );

    }

    catch (error) {

        console.error(
            "Following status error:",
            error
        );

    }

}


// =====================================
// LOGOUT
// =====================================

function logout() {

    localStorage.removeItem(
        "softpinkUser"
    );

    window.location.href =
        "pages/login.html";

}


// =====================================
// ESCAPE HTML
// =====================================

function escapeHtml(value) {

    return String(
        value ?? ""
    )
        .replace(
            /&/g,
            "&amp;"
        )
        .replace(
            /</g,
            "&lt;"
        )
        .replace(
            />/g,
            "&gt;"
        )
        .replace(
            /"/g,
            "&quot;"
        )
        .replace(
            /'/g,
            "&#039;"
        );

}


function escapeAttribute(value) {

    return escapeHtml(
        value
    );

}


// =====================================
// FORMAT DATE
// =====================================

function formatDate(value) {

    if (!value) return "";

    const date =
        new Date(value);


    if (
        Number.isNaN(
            date.getTime()
        )
    ) {

        return "";

    }


    return date.toLocaleString();

}


// =====================================
// START HOME PAGE
// =====================================

document.addEventListener(
    "DOMContentLoaded",
    () => {

        setWelcome();

        // CREATE POST

        document
            .getElementById(
                "postBtn"
            )
            ?.addEventListener(
                "click",
                createPost
            );


        // LOGOUT

        document
            .getElementById(
                "logoutBtn"
            )
            ?.addEventListener(
                "click",
                event => {

                    event.preventDefault();

                    logout();

                }
            );


        // SEARCH

        document
            .getElementById(
                "homeUserSearch"
            )
            ?.addEventListener(
                "input",
                searchHomeUsers
            );


        // LOAD FEED

        loadPosts();


        // LOAD GIRLIES

        loadHomeUsers();

    }
);