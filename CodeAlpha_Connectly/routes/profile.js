const express = require("express");
const path = require("path");
const multer = require("multer");
const db = require("../config/db");

const router = express.Router();

// =====================================================
// PROFILE IMAGE UPLOAD
// =====================================================

const storage = multer.diskStorage({

    destination: (req, file, cb) => {

        cb(
            null,
            path.join(
                __dirname,
                "../public/uploads/profiles"
            )
        );

    },

    filename: (req, file, cb) => {

        const extension =
            path.extname(file.originalname);

        const filename =
            "profile-" +
            req.session.user.id +
            "-" +
            Date.now() +
            extension;

        cb(null, filename);

    }

});


const upload = multer({

    storage: storage,

    limits: {
        fileSize: 5 * 1024 * 1024
    },

    fileFilter: (req, file, cb) => {

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp",
            "image/jpg"
        ];

        if (allowedTypes.includes(file.mimetype)) {

            cb(null, true);

        } else {

            cb(
                new Error(
                    "Only JPG, JPEG, PNG and WEBP images are allowed."
                )
            );

        }

    }

});

const login = (req, res, next) =>
    req.session.user ? next() : res.redirect("/login");


// =====================================================
// VIEW PROFILE
// =====================================================

router.get("/profile/:id", login, (req, res) => {

    const pid = req.params.id;
    const uid = req.session.user.id;

    // Which section should be displayed?
    // posts = default
    // followers = followers list
    // following = following list
    const tab = ["posts", "followers", "following"].includes(req.query.tab)
        ? req.query.tab
        : "posts";


    // =================================================
    // GET PROFILE INFORMATION
    // =================================================

    const userSql = `
    SELECT 
        u.id,
        u.fullname,
        u.email,
        u.bio,
        u.profile_image,

            (
                SELECT COUNT(*)
                FROM posts
                WHERE user_id = u.id
            ) AS post_count,

            (
                SELECT COUNT(*)
                FROM followers
                WHERE following_id = u.id
            ) AS follower_count,

            (
                SELECT COUNT(*)
                FROM followers
                WHERE follower_id = u.id
            ) AS following_count,

            EXISTS(
                SELECT 1
                FROM followers f
                WHERE f.follower_id = ?
                  AND f.following_id = u.id
            ) AS is_following,

            EXISTS(
                SELECT 1
                FROM follow_requests fr
                WHERE fr.sender_id = ?
                  AND fr.receiver_id = u.id
                  AND fr.status = 'pending'
            ) AS is_pending

        FROM users u
        WHERE u.id = ?
    `;


    db.query(
        userSql,
        [uid, uid, pid],
        (err, users) => {

            if (err) {
                return res.status(500).send(err.message);
            }

            if (!users.length) {
                return res.status(404).send("User not found.");
            }

            const profile = users[0];


            // =================================================
            // GET POSTS
            // =================================================

            const postsSql = `
    SELECT
        p.id,
        p.content,
        p.created_at,
        p.media_type,
        p.media_path,

        (
            SELECT COUNT(*)
            FROM likes
            WHERE post_id = p.id
        ) AS like_count,

        (
            SELECT COUNT(*)
            FROM comments
            WHERE post_id = p.id
        ) AS comment_count

    FROM posts p

    WHERE p.user_id = ?

    ORDER BY p.created_at DESC, p.id DESC
`;


            db.query(
                postsSql,
                [pid],
                (err, posts) => {

                    if (err) {
                        return res.status(500).send(err.message);
                    }


                    // =================================================
                    // GET FOLLOWERS
                    // =================================================

                    const followersSql = `
                        SELECT
                            u.id,
                            u.fullname,
                            u.bio
                        FROM followers f

                        JOIN users u
                            ON f.follower_id = u.id

                        WHERE f.following_id = ?

                        ORDER BY u.fullname ASC
                    `;


                    db.query(
                        followersSql,
                        [pid],
                        (err, followers) => {

                            if (err) {
                                return res.status(500).send(err.message);
                            }


                            // =================================================
                            // GET FOLLOWING
                            // =================================================

                            const followingSql = `
                                SELECT
                                    u.id,
                                    u.fullname,
                                    u.bio
                                FROM followers f

                                JOIN users u
                                    ON f.following_id = u.id

                                WHERE f.follower_id = ?

                                ORDER BY u.fullname ASC
                            `;


                            db.query(
                                followingSql,
                                [pid],
                                (err, following) => {

                                    if (err) {
                                        return res.status(500)
                                            .send(err.message);
                                    }


                                    // =================================================
                                    // RENDER SAME PROFILE PAGE
                                    // =================================================

                                    res.render("profile", {

                                        profile,

                                        posts,

                                        followers,

                                        following,

                                        activeTab: tab,

                                        isOwnProfile:
                                            Number(pid) === Number(uid)

                                    });

                                }
                            );

                        }
                    );

                }
            );

        }
    );

});


// =====================================================
// FOLLOW / UNFOLLOW / CANCEL REQUEST
// =====================================================

router.post("/profile/:id/follow", login, (req, res) => {

    const follower = req.session.user.id;
    const following = req.params.id;


    // Cannot follow yourself
    if (Number(follower) === Number(following)) {
        return res.redirect(`/profile/${following}`);
    }


    // =================================================
    // CHECK IF ALREADY FOLLOWING
    // =================================================

    db.query(
        `
        SELECT id
        FROM followers
        WHERE follower_id = ?
          AND following_id = ?
        `,
        [follower, following],
        (err, followers) => {

            if (err) {
                return res.status(500).send(err.message);
            }


            // =================================================
            // ALREADY FOLLOWING → UNFOLLOW
            // =================================================

            if (followers.length > 0) {

                db.query(
                    `
                    DELETE FROM followers
                    WHERE follower_id = ?
                      AND following_id = ?
                    `,
                    [follower, following],
                    (err) => {

                        if (err) {
                            return res.status(500)
                                .send(err.message);
                        }

                        return res.redirect(
                            `/profile/${following}`
                        );

                    }
                );

                return;
            }


            // =================================================
            // CHECK EXISTING FOLLOW REQUEST
            // =================================================

            db.query(
                `
                SELECT id
                FROM follow_requests
                WHERE sender_id = ?
                  AND receiver_id = ?
                  AND status = 'pending'
                `,
                [follower, following],
                (err, requests) => {

                    if (err) {
                        return res.status(500)
                            .send(err.message);
                    }


                    // =================================================
                    // REQUEST ALREADY SENT → CANCEL REQUEST
                    // =================================================

                    if (requests.length > 0) {

                        db.query(
                            `
                            DELETE FROM follow_requests
                            WHERE sender_id = ?
                              AND receiver_id = ?
                              AND status = 'pending'
                            `,
                            [follower, following],
                            (err) => {

                                if (err) {
                                    return res.status(500)
                                        .send(err.message);
                                }

                                return res.redirect(
                                    `/profile/${following}`
                                );

                            }
                        );

                        return;
                    }


                    // =================================================
                    // SEND NEW FOLLOW REQUEST
                    // =================================================

                    db.query(
    `
    INSERT INTO follow_requests
    (sender_id, receiver_id, status)
    VALUES (?, ?, 'pending')
    `,
    [follower, following],
    (err) => {

        if (err) {
            return res.status(500)
                .send(err.message);
        }


        // Create notification for the person
        // receiving the follow request

        db.query(
            `
            INSERT INTO notifications
            (
                user_id,
                type,
                message,
                related_user_id
            )
            VALUES (?, ?, ?, ?)
            `,
            [
                following,
                "follow_request",
                `${req.session.user.fullname} sent you a follow request.`,
                follower
            ],
            (notificationErr) => {

                if (notificationErr) {
                    console.error(
                        "Notification error:",
                        notificationErr.message
                    );
                }

                res.redirect(
                    `/profile/${following}`
                
                );

                                }
                            );

                        }
                    );

                }
            );

        }
    );

});


// =====================================================
// FOLLOW REQUESTS PAGE
// =====================================================

router.get("/follow-requests", login, (req, res) => {

    const userId = req.session.user.id;

    const sql = `
    SELECT
        fr.id,
        fr.sender_id,
        fr.created_at,
        u.fullname,
        u.bio,

        EXISTS(
            SELECT 1
            FROM followers f
            WHERE f.follower_id = fr.sender_id
              AND f.following_id = fr.receiver_id
        ) AS is_accepted

    FROM follow_requests fr

    JOIN users u
        ON fr.sender_id = u.id

    WHERE fr.receiver_id = ?
      AND fr.status = 'pending'

    ORDER BY fr.created_at DESC
`;


    db.query(
        sql,
        [userId],
        (err, requests) => {

            if (err) {
                return res.status(500)
                    .send(err.message);
            }

            res.render("follow_requests", {
                requests
            });

        }
    );

});


// =====================================================
// ACCEPT FOLLOW REQUEST
// =====================================================

router.post("/follow-requests/:id/accept", login, (req, res) => {

    const requestId = req.params.id;
    const userId = req.session.user.id;


    db.query(
        `
        SELECT sender_id, receiver_id
        FROM follow_requests
        WHERE id = ?
          AND receiver_id = ?
          AND status = 'pending'
        `,
        [requestId, userId],
        (err, requests) => {

            if (err) {
                return res.status(500).send(err.message);
            }

            if (!requests.length) {
                return res.redirect("/follow-requests");
            }


            const senderId = requests[0].sender_id;
            const receiverId = requests[0].receiver_id;


            // Sender now follows receiver.
            // Keep the request so Follow Back can be shown.

            db.query(
                `
                INSERT IGNORE INTO followers
                (follower_id, following_id)
                VALUES (?, ?)
                `,
                [senderId, receiverId],
                (err) => {

                    if (err) {
                        return res.status(500)
                            .send(err.message);
                    }


                    // Notify the sender that their request
                    // has been accepted.

                    db.query(
                        `
                        INSERT INTO notifications
                        (
                            user_id,
                            type,
                            message,
                            related_user_id
                        )
                        VALUES (?, ?, ?, ?)
                        `,
                        [
                            senderId,
                            "follow_accepted",
                            `${req.session.user.fullname} accepted your follow request.`,
                            receiverId
                        ],
                        (notificationErr) => {

                            if (notificationErr) {

                                console.error(
                                    "Notification error:",
                                    notificationErr.message
                                );

                            }


                            // IMPORTANT:
                            // Do NOT delete the request here.
                            // It must remain for Follow Back / Ignore.

                            res.redirect("/follow-requests");

                        }
                    );

                }
            );

        }
    );

});

// =====================================================
// FOLLOW BACK
// =====================================================

router.post("/follow-requests/:id/follow-back", login, (req, res) => {

    const requestId = req.params.id;
    const userId = req.session.user.id;


    // Find the pending request

    db.query(
        `
        SELECT sender_id, receiver_id
        FROM follow_requests
        WHERE id = ?
          AND receiver_id = ?
          AND status = 'pending'
        `,
        [requestId, userId],
        (err, requests) => {

            if (err) {
                return res.status(500)
                    .send(err.message);
            }


            if (!requests.length) {
                return res.redirect("/follow-requests");
            }


            const senderId = requests[0].sender_id;
            const receiverId = requests[0].receiver_id;


            // ---------------------------------------------
            // Accept the incoming request
            // sender -> receiver
            // ---------------------------------------------

            db.query(
                `
                INSERT IGNORE INTO followers
                (follower_id, following_id)
                VALUES (?, ?)
                `,
                [senderId, receiverId],
                (err) => {

                    if (err) {
                        return res.status(500)
                            .send(err.message);
                    }


                    // -----------------------------------------
                    // Follow the sender back
                    // receiver -> sender
                    // -----------------------------------------

                    db.query(
                        `
                        INSERT IGNORE INTO followers
                        (follower_id, following_id)
                        VALUES (?, ?)
                        `,
                        [receiverId, senderId],
                        (err) => {

                            if (err) {
                                return res.status(500)
                                    .send(err.message);
                            }


                            // -----------------------------------------
                            // Create notification
                            // -----------------------------------------

                            db.query(
                                `
                                INSERT INTO notifications
                                (
                                    user_id,
                                    type,
                                    message,
                                    related_user_id
                                )
                                VALUES (?, ?, ?, ?)
                                `,
                                [
                                    senderId,
                                    "follow_back",
                                    `${req.session.user.fullname} started following you.`,
                                    receiverId
                                ],
                                (notificationErr) => {

                                    if (notificationErr) {

                                        console.error(
                                            "Notification error:",
                                            notificationErr.message
                                        );

                                    }


                                    // -------------------------------------
                                    // Remove the pending request
                                    // -------------------------------------

                                    db.query(
                                        `
                                        DELETE FROM follow_requests
                                        WHERE id = ?
                                        `,
                                        [requestId],
                                        (err) => {

                                            if (err) {
                                                return res.status(500)
                                                    .send(err.message);
                                            }

                                            res.redirect(
                                                "/follow-requests"
                                            );

                                        }
                                    );

                                }
                            );

                        }
                    );

                }
            );

        }
    );

});

/// =====================================================
// NOTIFICATIONS PAGE
// =====================================================

router.get("/notifications", login, (req, res) => {

    const userId = req.session.user.id;

    // ==========================================
    // GET NOTIFICATIONS
    // ==========================================

    db.query(
        `
        SELECT
            id,
            type,
            message,
            related_user_id,
            related_post_id,
            is_read,
            created_at
        FROM notifications
        WHERE user_id = ?
        ORDER BY created_at DESC, id DESC
        `,
        [userId],
        (err, notifications) => {

            if (err) {
                return res.status(500)
                    .send(err.message);
            }


            // ==========================================
            // MARK ALL NOTIFICATIONS AS READ
            // ==========================================

            db.query(
                `
                UPDATE notifications
                SET is_read = 1
                WHERE user_id = ?
                  AND is_read = 0
                `,
                [userId],
                (updateErr) => {

                    if (updateErr) {
                        console.error(
                            "Notification read error:",
                            updateErr.message
                        );
                    }

                    res.render("notifications", {
                        notifications
                    });

                }
            );

        }
    );

});

// =====================================================
// EDIT PROFILE - SHOW PAGE
// =====================================================

router.get("/edit-profile", login, (req, res) => {

    const userId = req.session.user.id;

    db.query(
        `
        SELECT
            id,
            fullname,
            email,
            bio,
            profile_image
        FROM users
        WHERE id = ?
        `,
        [userId],
        (err, users) => {

            if (err) {
                return res.status(500)
                    .send(err.message);
            }

            if (!users.length) {
                return res.status(404)
                    .send("User not found.");
            }

            res.render("edit-profile", {
                profile: users[0],
                error: null,
                success: null
            });

        }
    );

});


// =====================================================
// EDIT PROFILE - SAVE CHANGES
// =====================================================

router.post(
    "/edit-profile",
    login,
    upload.single("profile_image"),
    (req, res) => {

        const userId = req.session.user.id;

        const fullname = req.body.fullname
            ? req.body.fullname.trim()
            : "";

        const email = req.body.email
            ? req.body.email.trim()
            : "";

        const bio = req.body.bio
            ? req.body.bio.trim()
            : "";


        // ==========================================
        // BASIC VALIDATION
        // ==========================================

        if (!fullname || !email) {

            return db.query(
                `
                SELECT
                    id,
                    fullname,
                    email,
                    bio,
                    profile_image
                FROM users
                WHERE id = ?
                `,
                [userId],
                (err, users) => {

                    if (err) {
                        return res.status(500)
                            .send(err.message);
                    }

                    res.render("edit-profile", {
                        profile: users[0],
                        error: "Full name and email are required.",
                        success: null
                    });

                }
            );

        }


        // ==========================================
        // CHECK EMAIL
        // ==========================================

        db.query(
            `
            SELECT id
            FROM users
            WHERE email = ?
              AND id != ?
            `,
            [email, userId],
            (err, existingUsers) => {

                if (err) {
                    return res.status(500)
                        .send(err.message);
                }


                if (existingUsers.length > 0) {

                    return db.query(
                        `
                        SELECT
                            id,
                            fullname,
                            email,
                            bio,
                            profile_image
                        FROM users
                        WHERE id = ?
                        `,
                        [userId],
                        (err, users) => {

                            if (err) {
                                return res.status(500)
                                    .send(err.message);
                            }

                            res.render("edit-profile", {
                                profile: users[0],
                                error: "This email is already being used by another account.",
                                success: null
                            });

                        }
                    );

                }


                // ==========================================
                // UPDATE WITHOUT NEW IMAGE
                // ==========================================

                if (!req.file) {

                    db.query(
                        `
                        UPDATE users
                        SET
                            fullname = ?,
                            email = ?,
                            bio = ?
                        WHERE id = ?
                        `,
                        [
                            fullname,
                            email,
                            bio,
                            userId
                        ],
                        (err) => {

                            if (err) {
                                return res.status(500)
                                    .send(err.message);
                            }


                            // Update session

                            req.session.user.fullname =
                                fullname;

                            req.session.user.email =
                                email;

                            req.session.user.bio =
                                bio;


                            res.redirect(
                                `/profile/${userId}`
                            );

                        }
                    );

                    return;
                }


                // ==========================================
                // UPDATE WITH NEW IMAGE
                // ==========================================

                const profileImage =
                    "/uploads/profiles/" +
                    req.file.filename;


                db.query(
                    `
                    UPDATE users
                    SET
                        fullname = ?,
                        email = ?,
                        bio = ?,
                        profile_image = ?
                    WHERE id = ?
                    `,
                    [
                        fullname,
                        email,
                        bio,
                        profileImage,
                        userId
                    ],
                    (err) => {

                        if (err) {
                            return res.status(500)
                                .send(err.message);
                        }


                        // Update session

                        req.session.user.fullname =
                            fullname;

                        req.session.user.email =
                            email;

                        req.session.user.bio =
                            bio;


                        res.redirect(
                            `/profile/${userId}`
                        );

                    }
                );

            }
        );

    }
);


// =====================================================
// DELETE PROFILE PHOTO
// =====================================================

router.post("/edit-profile/delete-photo", login, (req, res) => {

    const userId = req.session.user.id;

    db.query(
        `
        UPDATE users
        SET profile_image = NULL
        WHERE id = ?
        `,
        [userId],
        (err) => {

            if (err) {
                return res.status(500).send(err.message);
            }

            res.redirect("/edit-profile");

        }
    );

});
module.exports = router;