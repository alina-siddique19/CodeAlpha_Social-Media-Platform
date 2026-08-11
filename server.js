const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
const db = require("./db");

const app = express();
const PORT = 5000;

app.use(cors());
app.use(bodyParser.json());
app.use(express.json());

// =====================================
// TEST ROUTES
// =====================================

app.get("/", (req, res) => {
    res.json({
        success: true,
        message: "SoftPink Social Media Backend is Running! 💗🎀"
    });
});

app.get("/test-db", (req, res) => {
    db.query("SELECT COUNT(*) AS totalUsers FROM users", (error, results) => {
        if (error) {
            console.error(error);
            return res.status(500).json({
                success: false,
                message: "Database query failed"
            });
        }

        res.json({
            success: true,
            message: "Database is working! 💗",
            totalUsers: results[0].totalUsers
        });
    });
});

// =====================================
// LOGIN
// =====================================

app.post("/login", (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({
            success: false,
            message: "Please enter email and password."
        });
    }

    const sql = `
        SELECT id, username, fullname, email, password, bio, profile_image
        FROM users
        WHERE email = ?
    `;

    db.query(sql, [email], (error, users) => {
        if (error) {
            console.error(error);
            return res.status(500).json({
                success: false,
                message: "Database error."
            });
        }

        if (users.length === 0 || users[0].password !== password) {
            return res.status(401).json({
                success: false,
                message: "Email or password is incorrect."
            });
        }

        const user = { ...users[0] };
        delete user.password;

        res.json({
            success: true,
            message: "Login successful! 🎀",
            user
        });
    });
});

// =====================================
// REGISTER
// =====================================

app.post("/register", (req, res) => {
    const { username, fullname, email, password } = req.body;

    if (!username || !fullname || !email || !password) {
        return res.status(400).json({
            success: false,
            message: "Please fill all required fields."
        });
    }

    const checkSql = `
        SELECT id FROM users
        WHERE username = ? OR email = ?
    `;

    db.query(checkSql, [username, email], (checkError, existingUsers) => {
        if (checkError) {
            console.error(checkError);
            return res.status(500).json({
                success: false,
                message: "Database error."
            });
        }

        if (existingUsers.length > 0) {
            return res.status(409).json({
                success: false,
                message: "Username or email already exists."
            });
        }

        const insertSql = `
            INSERT INTO users (username, fullname, email, password)
            VALUES (?, ?, ?, ?)
        `;

        db.query(
            insertSql,
            [username, fullname, email, password],
            (insertError, result) => {
                if (insertError) {
                    console.error(insertError);
                    return res.status(500).json({
                        success: false,
                        message: "Unable to create account."
                    });
                }

                res.status(201).json({
                    success: true,
                    message: "Account created successfully! 🎀",
                    userId: result.insertId
                });
            }
        );
    });
});

// =====================================
// CREATE POST
// =====================================

app.post("/posts", (req, res) => {
    const { user_id, content } = req.body;
    const cleanContent = content ? String(content).trim() : "";

    if (!user_id || !cleanContent) {
        return res.status(400).json({
            success: false,
            message: "User and post content are required."
        });
    }

    const sql = `
        INSERT INTO posts (user_id, content)
        VALUES (?, ?)
    `;

    db.query(sql, [user_id, cleanContent], (error, result) => {
        if (error) {
            console.error(error);
            return res.status(500).json({
                success: false,
                message: "Unable to create post."
            });
        }

        res.status(201).json({
            success: true,
            message: "Post created successfully! 🎀",
            postId: result.insertId
        });
    });
});

// =====================================
// GET ALL POSTS
// =====================================

app.get("/posts", (req, res) => {
    const sql = `
        SELECT
            posts.id,
            posts.content,
            posts.image,
            posts.created_at,
            users.id AS user_id,
            users.username,
            users.fullname,
            users.profile_image
        FROM posts
        INNER JOIN users ON posts.user_id = users.id
        ORDER BY posts.created_at DESC
    `;

    db.query(sql, (error, posts) => {
        if (error) {
            console.error("Load posts error:", error);
            return res.status(500).json({
                success: false,
                message: "Unable to load posts."
            });
        }

        res.json({
            success: true,
            posts
        });
    });
});

// =====================================
// LIKE / UNLIKE POST
// =====================================

app.post("/posts/:postId/like", (req, res) => {
    const postId = Number(req.params.postId);
    const userId = Number(req.body.user_id);

    if (!postId || !userId) {
        return res.status(400).json({
            success: false,
            message: "Post ID and user ID are required."
        });
    }

    const checkSql = `
        SELECT id FROM likes
        WHERE post_id = ? AND user_id = ?
    `;

    db.query(checkSql, [postId, userId], (error, existingLike) => {
        if (error) {
            console.error(error);
            return res.status(500).json({
                success: false,
                message: "Database error."
            });
        }

        if (existingLike.length > 0) {
            const deleteSql = `
                DELETE FROM likes
                WHERE post_id = ? AND user_id = ?
            `;

            return db.query(
                deleteSql,
                [postId, userId],
                (deleteError) => {
                    if (deleteError) {
                        console.error(deleteError);
                        return res.status(500).json({
                            success: false,
                            message: "Unable to unlike post."
                        });
                    }

                    res.json({
                        success: true,
                        liked: false,
                        message: "Post unliked."
                    });
                }
            );
        }

        const insertSql = `
            INSERT INTO likes (post_id, user_id)
            VALUES (?, ?)
        `;

        db.query(insertSql, [postId, userId], (insertError) => {
            if (insertError) {
                console.error(insertError);
                return res.status(500).json({
                    success: false,
                    message: "Unable to like post."
                });
            }

            res.json({
                success: true,
                liked: true,
                message: "Post liked! 💗"
            });
        });
    });
});

// Convenient alias used by older frontend code.
app.post("/likes", (req, res) => {
    const postId = Number(req.body.post_id);
    const userId = Number(req.body.user_id);

    if (!postId || !userId) {
        return res.status(400).json({
            success: false,
            message: "Post ID and user ID are required."
        });
    }

    const checkSql = `
        SELECT id FROM likes
        WHERE post_id = ? AND user_id = ?
    `;

    db.query(checkSql, [postId, userId], (error, existingLike) => {
        if (error) {
            console.error(error);
            return res.status(500).json({
                success: false,
                message: "Database error."
            });
        }

        if (existingLike.length > 0) {
            return db.query(
                `DELETE FROM likes WHERE post_id = ? AND user_id = ?`,
                [postId, userId],
                (deleteError) => {
                    if (deleteError) {
                        console.error(deleteError);
                        return res.status(500).json({
                            success: false,
                            message: "Unable to unlike post."
                        });
                    }

                    res.json({
                        success: true,
                        liked: false,
                        message: "Post unliked."
                    });
                }
            );
        }

        db.query(
            `INSERT INTO likes (post_id, user_id) VALUES (?, ?)`,
            [postId, userId],
            (insertError) => {
                if (insertError) {
                    console.error(insertError);
                    return res.status(500).json({
                        success: false,
                        message: "Unable to like post."
                    });
                }

                res.json({
                    success: true,
                    liked: true,
                    message: "Post liked! 💗"
                });
            }
        );
    });
});

// =====================================
// LIKE COUNT + LIKE STATUS
// =====================================

app.get("/posts/:postId/likes", (req, res) => {
    const postId = Number(req.params.postId);

    db.query(
        `SELECT COUNT(*) AS likeCount FROM likes WHERE post_id = ?`,
        [postId],
        (error, result) => {
            if (error) {
                console.error(error);
                return res.status(500).json({
                    success: false,
                    message: "Unable to get likes."
                });
            }

            res.json({
                success: true,
                likeCount: result[0].likeCount
            });
        }
    );
});

app.get("/posts/:postId/liked/:userId", (req, res) => {
    const postId = Number(req.params.postId);
    const userId = Number(req.params.userId);

    db.query(
        `SELECT id FROM likes WHERE post_id = ? AND user_id = ?`,
        [postId, userId],
        (error, result) => {
            if (error) {
                console.error(error);
                return res.status(500).json({
                    success: false,
                    message: "Database error."
                });
            }

            res.json({
                success: true,
                liked: result.length > 0
            });
        }
    );
});

// =====================================
// COMMENTS
// =====================================

app.post("/posts/:postId/comments", (req, res) => {
    const postId = Number(req.params.postId);
    const userId = Number(req.body.user_id);
    const comment = req.body.comment
        ? String(req.body.comment).trim()
        : "";

    if (!postId || !userId || !comment) {
        return res.status(400).json({
            success: false,
            message: "Post, user and comment are required."
        });
    }

    const sql = `
        INSERT INTO comments (post_id, user_id, comment)
        VALUES (?, ?, ?)
    `;

    db.query(sql, [postId, userId, comment], (error, result) => {
        if (error) {
            console.error("Create comment error:", error);
            return res.status(500).json({
                success: false,
                message: "Unable to create comment."
            });
        }

        res.status(201).json({
            success: true,
            message: "Comment added! 💗",
            commentId: result.insertId
        });
    });
});

// Alias for older frontend code.
app.post("/comments", (req, res) => {
    const postId = Number(req.body.post_id);
    const userId = Number(req.body.user_id);
    const comment = req.body.comment
        ? String(req.body.comment).trim()
        : "";

    if (!postId || !userId || !comment) {
        return res.status(400).json({
            success: false,
            message: "Post, user and comment are required."
        });
    }

    db.query(
        `INSERT INTO comments (post_id, user_id, comment) VALUES (?, ?, ?)`,
        [postId, userId, comment],
        (error, result) => {
            if (error) {
                console.error("Create comment error:", error);
                return res.status(500).json({
                    success: false,
                    message: "Unable to create comment."
                });
            }

            res.status(201).json({
                success: true,
                message: "Comment added! 💗",
                commentId: result.insertId
            });
        }
    );
});

app.get("/posts/:postId/comments", (req, res) => {
    const postId = Number(req.params.postId);

    const sql = `
        SELECT
            comments.id,
            comments.post_id,
            comments.user_id,
            comments.comment,
            comments.created_at,
            users.username,
            users.fullname
        FROM comments
        INNER JOIN users ON comments.user_id = users.id
        WHERE comments.post_id = ?
        ORDER BY comments.created_at ASC
    `;

    db.query(sql, [postId], (error, comments) => {
        if (error) {
            console.error("Get comments error:", error);
            return res.status(500).json({
                success: false,
                message: "Unable to load comments."
            });
        }

        res.json({
            success: true,
            comments
        });
    });
});

// Alias for older frontend code.
app.get("/comments/:postId", (req, res) => {
    const postId = Number(req.params.postId);

    const sql = `
        SELECT
            comments.id,
            comments.post_id,
            comments.user_id,
            comments.comment,
            comments.created_at,
            users.username,
            users.fullname
        FROM comments
        INNER JOIN users ON comments.user_id = users.id
        WHERE comments.post_id = ?
        ORDER BY comments.created_at ASC
    `;

    db.query(sql, [postId], (error, comments) => {
        if (error) {
            console.error("Get comments error:", error);
            return res.status(500).json({
                success: false,
                message: "Unable to load comments."
            });
        }

        res.json({
            success: true,
            comments
        });
    });
});

// =====================================
// FOLLOW / UNFOLLOW
// =====================================

app.post("/follow", (req, res) => {
    const { follower_id, following_id } = req.body;

    if (!follower_id || !following_id) {
        return res.status(400).json({
            success: false,
            message: "Follower ID and Following ID are required."
        });
    }

    if (Number(follower_id) === Number(following_id)) {
        return res.status(400).json({
            success: false,
            message: "You cannot follow yourself."
        });
    }

    db.query(
        `SELECT id FROM followers WHERE follower_id = ? AND following_id = ?`,
        [follower_id, following_id],
        (checkError, results) => {
            if (checkError) {
                console.error(checkError);
                return res.status(500).json({
                    success: false,
                    message: "Database error."
                });
            }

            if (results.length > 0) {
                return res.json({
                    success: false,
                    message: "Already following this user."
                });
            }

            db.query(
                `INSERT INTO followers (follower_id, following_id) VALUES (?, ?)`,
                [follower_id, following_id],
                (insertError, result) => {
                    if (insertError) {
                        console.error(insertError);
                        return res.status(500).json({
                            success: false,
                            message: "Unable to follow user."
                        });
                    }

                    res.json({
                        success: true,
                        message: "User followed successfully! 🎀",
                        followId: result.insertId
                    });
                }
            );
        }
    );
});

app.delete("/follow", (req, res) => {
    const { follower_id, following_id } = req.body;

    if (!follower_id || !following_id) {
        return res.status(400).json({
            success: false,
            message: "Follower ID and Following ID are required."
        });
    }

    db.query(
        `DELETE FROM followers WHERE follower_id = ? AND following_id = ?`,
        [follower_id, following_id],
        (error) => {
            if (error) {
                console.error(error);
                return res.status(500).json({
                    success: false,
                    message: "Unable to unfollow user."
                });
            }

            res.json({
                success: true,
                message: "User unfollowed successfully! 💗"
            });
        }
    );
});

app.get("/follow-status/:followerId/:followingId", (req, res) => {
    const followerId = Number(req.params.followerId);
    const followingId = Number(req.params.followingId);

    db.query(
        `SELECT id FROM followers WHERE follower_id = ? AND following_id = ?`,
        [followerId, followingId],
        (error, results) => {
            if (error) {
                console.error(error);
                return res.status(500).json({
                    success: false,
                    message: "Unable to check follow status."
                });
            }

            res.json({
                success: true,
                following: results.length > 0
            });
        }
    );
});

// =====================================
// USER PROFILE
// =====================================

app.get("/users/:id", (req, res) => {
    const userId = Number(req.params.id);

    const sql = `
        SELECT id, username, fullname, email, bio, profile_image, created_at
        FROM users
        WHERE id = ?
    `;

    db.query(sql, [userId], (error, results) => {
        if (error) {
            console.error(error);
            return res.status(500).json({
                success: false,
                message: "Unable to load profile."
            });
        }

        if (results.length === 0) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        res.json(results[0]);
    });
});

app.get("/users/:id/follow-counts", (req, res) => {
    const userId = Number(req.params.id);

    const followersSql = `
        SELECT COUNT(*) AS followers
        FROM followers
        WHERE following_id = ?
    `;

    const followingSql = `
        SELECT COUNT(*) AS following
        FROM followers
        WHERE follower_id = ?
    `;

    db.query(followersSql, [userId], (followersError, followersResult) => {
        if (followersError) {
            console.error(followersError);
            return res.status(500).json({
                success: false,
                message: "Unable to get followers."
            });
        }

        db.query(followingSql, [userId], (followingError, followingResult) => {
            if (followingError) {
                console.error(followingError);
                return res.status(500).json({
                    success: false,
                    message: "Unable to get following."
                });
            }

            res.json({
                success: true,
                followers: followersResult[0].followers,
                following: followingResult[0].following
            });
        });
    });
});

app.get("/users/:id/posts", (req, res) => {
    const userId = Number(req.params.id);

    const sql = `
        SELECT id, user_id, content, image, created_at
        FROM posts
        WHERE user_id = ?
        ORDER BY created_at DESC
    `;

    db.query(sql, [userId], (error, results) => {
        if (error) {
            console.error(error);
            return res.status(500).json({
                success: false,
                message: "Unable to load user posts."
            });
        }

        res.json({
            success: true,
            posts: results
        });
    });
});

// =====================================
// SERVER
// =====================================

app.listen(PORT, () => {
    console.log(
        `🎀 SoftPink server running on http://localhost:${PORT}`
    );
});
// =====================================
// GET ALL USERS
// =====================================

app.get("/users", (req, res) => {

    const sql = `
        SELECT
            id,
            username,
            fullname,
            bio,
            profile_image
        FROM users
        ORDER BY id DESC
    `;


    db.query(sql, (error, results) => {

        if (error) {

            console.error(
                "Get users error:",
                error
            );

            return res.status(500).json({

                success: false,

                message:
                    "Unable to load users."

            });

        }


        res.json({

            success: true,

            users: results

        });

    });

});
// =====================================
// GET FOLLOWING USERS
// =====================================

app.get(
    "/users/:id/following",
    (req, res) => {

        const userId =
            req.params.id;


        const sql = `

            SELECT
                following_id

            FROM followers

            WHERE follower_id = ?

        `;


        db.query(
            sql,
            [userId],
            (error, results) => {

                if (error) {

                    console.error(
                        "Following error:",
                        error
                    );

                    return res.status(500)
                        .json({

                            success: false,

                            message:
                                "Unable to load following."

                        });

                }


                res.json({

                    success: true,

                    following: results

                });

            }
        );

    }
);
const path = require("path");
app.use(express.static(path.join(__dirname, "..")));