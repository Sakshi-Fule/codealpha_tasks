const express = require("express");
const path = require("path");
const fs = require("fs");
const multer = require("multer");

const db = require("../config/db");

const router = express.Router();


// =====================================================
// LOGIN MIDDLEWARE
// =====================================================

const login = (req, res, next) => {

    if (req.session.user) {
        return next();
    }

    res.redirect("/login");

};


// =====================================================
// POST MEDIA UPLOAD
// =====================================================

const uploadDirectory = path.join(
    __dirname,
    "../public/uploads/posts"
);


// Create folder automatically if it doesn't exist

if (!fs.existsSync(uploadDirectory)) {

    fs.mkdirSync(uploadDirectory, {
        recursive: true
    });

}


const storage = multer.diskStorage({

    destination: (req, file, cb) => {

        cb(null, uploadDirectory);

    },


    filename: (req, file, cb) => {

        const extension =
            path.extname(file.originalname);

        const filename =
            "post-" +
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
        fileSize: 50 * 1024 * 1024
    },

    fileFilter: (req, file, cb) => {

        const allowedImages = [
            "image/jpeg",
            "image/jpg",
            "image/png",
            "image/webp"
        ];

        const allowedVideos = [
            "video/mp4",
            "video/webm",
            "video/quicktime"
        ];


        if (
            allowedImages.includes(file.mimetype) ||
            allowedVideos.includes(file.mimetype)
        ) {

            cb(null, true);

        } else {

            cb(
                new Error(
                    "Only JPG, PNG, WEBP, MP4 and WEBM files are allowed."
                )
            );

        }

    }

});


// =====================================================
// HELPER - DELETE POST MEDIA FILE
// =====================================================

function deleteMediaFile(mediaPath) {

    if (!mediaPath) {
        return;
    }


    const filename =
        path.basename(mediaPath);

    const filePath =
        path.join(uploadDirectory, filename);


    fs.unlink(filePath, (err) => {

        if (err && err.code !== "ENOENT") {

            console.error(
                "Media delete error:",
                err.message
            );

        }

    });

}


// =====================================================
// FEED
// =====================================================

router.get("/feed", login, (req, res) => {

    const uid =
        req.session.user.id;


    const postSql = `

        SELECT

            p.id,
            p.user_id,
            p.content,
            p.privacy,
            p.media_type,
            p.media_path,
            p.created_at,

            u.fullname,
            u.profile_image,

            EXISTS(
                SELECT 1
                FROM likes l
                WHERE l.post_id = p.id
                  AND l.user_id = ?
            ) AS liked,

            (
                SELECT COUNT(*)
                FROM likes l2
                WHERE l2.post_id = p.id
            ) AS like_count,

            (
                SELECT COUNT(*)
                FROM comments c2
                WHERE c2.post_id = p.id
            ) AS comment_count

        FROM posts p

        JOIN users u
            ON p.user_id = u.id

        WHERE

            p.privacy = 'public'

            OR p.user_id = ?

            OR EXISTS(

                SELECT 1

                FROM followers f

                WHERE f.follower_id = ?
                  AND f.following_id = p.user_id

            )

        ORDER BY
            p.created_at DESC,
            p.id DESC

    `;


    db.query(
        postSql,
        [uid, uid, uid],
        (err, posts) => {

            if (err) {
                return res.status(500)
                    .send(err.message);
            }


            // ==========================================
            // GET COMMENTS
            // ==========================================

            const commentsSql = `

                SELECT

                    c.id,
                    c.post_id,
                    c.user_id,
                    c.content,
                    c.created_at,

                    u.fullname,
                    u.profile_image

                FROM comments c

                JOIN users u
                    ON c.user_id = u.id

                ORDER BY
                    c.created_at ASC,
                    c.id ASC

            `;


            db.query(
                commentsSql,
                (err, comments) => {

                    if (err) {
                        return res.status(500)
                            .send(err.message);
                    }


                    res.render("feed", {
                        posts,
                        comments
                    });

                }
            );

        }
    );

});


// =====================================================
// CREATE POST
// WITH IMAGE / VIDEO
// =====================================================

router.post(
    "/posts/create",
    login,
    upload.single("media"),
    (req, res) => {

        const content =
            (req.body.content || "").trim();

        const privacy =
            req.body.privacy === "followers"
                ? "followers"
                : "public";


        // ==========================================
        // EMPTY POST CHECK
        // ==========================================

        if (!content && !req.file) {

            return res.redirect("/feed");

        }


        // ==========================================
        // TEXT LENGTH
        // ==========================================

        if (content.length > 500) {

            if (req.file) {
                deleteMediaFile(
                    "/uploads/posts/" +
                    req.file.filename
                );
            }

            return res.status(400)
                .send(
                    "Post is too long. Maximum 500 characters."
                );

        }


        // ==========================================
        // MEDIA INFORMATION
        // ==========================================

        let mediaType = null;
        let mediaPath = null;


        if (req.file) {

            mediaPath =
                "/uploads/posts/" +
                req.file.filename;


            if (
                req.file.mimetype.startsWith("image/")
            ) {

                mediaType = "image";

            } else if (
                req.file.mimetype.startsWith("video/")
            ) {

                mediaType = "video";

            }

        }


        // ==========================================
        // INSERT POST
        // ==========================================

        const sql = `

            INSERT INTO posts
            (
                user_id,
                content,
                privacy,
                media_type,
                media_path
            )

            VALUES (?, ?, ?, ?, ?)

        `;


        db.query(
            sql,
            [
                req.session.user.id,
                content,
                privacy,
                mediaType,
                mediaPath
            ],
            (err) => {

                if (err) {

                    if (mediaPath) {
                        deleteMediaFile(mediaPath);
                    }

                    return res.status(500)
                        .send(err.message);

                }


                res.redirect("/feed");

            }
        );

    }
);


// =====================================================
// EDIT POST - SHOW PAGE
// =====================================================

router.get(
    "/posts/:id/edit",
    login,
    (req, res) => {

        const postId =
            req.params.id;

        const userId =
            req.session.user.id;


        db.query(
            `
            SELECT
                id,
                user_id,
                content,
                privacy,
                media_type,
                media_path
            FROM posts
            WHERE id = ?
              AND user_id = ?
            `,
            [postId, userId],
            (err, posts) => {

                if (err) {
                    return res.status(500)
                        .send(err.message);
                }


                if (!posts.length) {

                    return res.status(403)
                        .send(
                            "You can only edit your own posts."
                        );

                }


                res.render("edit-post", {
                    post: posts[0],
                    error: null
                });

            }
        );

    }
);


// =====================================================
// EDIT POST
// =====================================================

router.post(
    "/posts/:id/edit",
    login,
    upload.single("media"),
    (req, res) => {

        const postId =
            req.params.id;

        const userId =
            req.session.user.id;

        const content =
            (req.body.content || "").trim();

        const privacy =
            req.body.privacy === "followers"
                ? "followers"
                : "public";


        if (content.length > 500) {

            if (req.file) {

                deleteMediaFile(
                    "/uploads/posts/" +
                    req.file.filename
                );

            }

            return res.status(400)
                .send(
                    "Post is too long. Maximum 500 characters."
                );

        }


        // ==========================================
        // GET EXISTING POST
        // ==========================================

        db.query(
            `
            SELECT
                media_path
            FROM posts
            WHERE id = ?
              AND user_id = ?
            `,
            [postId, userId],
            (err, posts) => {

                if (err) {

                    if (req.file) {
                        deleteMediaFile(
                            "/uploads/posts/" +
                            req.file.filename
                        );
                    }

                    return res.status(500)
                        .send(err.message);

                }


                if (!posts.length) {

                    if (req.file) {
                        deleteMediaFile(
                            "/uploads/posts/" +
                            req.file.filename
                        );
                    }

                    return res.status(403)
                        .send(
                            "You can only edit your own posts."
                        );

                }


                const oldMedia =
                    posts[0].media_path;


                let mediaType = null;
                let mediaPath = oldMedia;


                // ==========================================
                // NEW MEDIA UPLOADED
                // ==========================================

                if (req.file) {

                    mediaPath =
                        "/uploads/posts/" +
                        req.file.filename;


                    if (
                        req.file.mimetype
                            .startsWith("image/")
                    ) {

                        mediaType = "image";

                    } else {

                        mediaType = "video";

                    }


                    // Delete old media

                    if (oldMedia) {
                        deleteMediaFile(oldMedia);
                    }

                } else {

                    // Keep existing media type

                    db.query(
                        `
                        SELECT media_type
                        FROM posts
                        WHERE id = ?
                        `,
                        [postId],
                        (err, result) => {

                            if (err) {
                                return res.status(500)
                                    .send(err.message);
                            }


                            mediaType =
                                result[0]
                                    ? result[0].media_type
                                    : null;


                            updatePost();

                        }
                    );

                    return;

                }


                updatePost();


                function updatePost() {

                    db.query(
                        `
                        UPDATE posts

                        SET
                            content = ?,
                            privacy = ?,
                            media_type = ?,
                            media_path = ?

                        WHERE id = ?
                          AND user_id = ?

                        `,
                        [
                            content,
                            privacy,
                            mediaType,
                            mediaPath,
                            postId,
                            userId
                        ],
                        (err) => {

                            if (err) {

                                return res.status(500)
                                    .send(err.message);

                            }


                            res.redirect("/feed");

                        }
                    );

                }

            }
        );

    }
);


// =====================================================
// REMOVE MEDIA FROM EDITED POST
// =====================================================

router.post(
    "/posts/:id/remove-media",
    login,
    (req, res) => {

        const postId =
            req.params.id;

        const userId =
            req.session.user.id;


        db.query(
            `
            SELECT media_path
            FROM posts
            WHERE id = ?
              AND user_id = ?
            `,
            [postId, userId],
            (err, posts) => {

                if (err) {
                    return res.status(500)
                        .send(err.message);
                }


                if (!posts.length) {

                    return res.status(403)
                        .send(
                            "You can only edit your own posts."
                        );

                }


                const mediaPath =
                    posts[0].media_path;


                db.query(
                    `
                    UPDATE posts
                    SET
                        media_type = NULL,
                        media_path = NULL
                    WHERE id = ?
                      AND user_id = ?
                    `,
                    [postId, userId],
                    (err) => {

                        if (err) {
                            return res.status(500)
                                .send(err.message);
                        }


                        deleteMediaFile(mediaPath);


                        res.redirect(
                            `/posts/${postId}/edit`
                        );

                    }
                );

            }
        );

    }
);


// =====================================================
// DELETE POST
// =====================================================

router.post(
    "/posts/:id/delete",
    login,
    (req, res) => {

        const postId =
            req.params.id;

        const userId =
            req.session.user.id;


        // Get media before deleting post

        db.query(
            `
            SELECT media_path
            FROM posts
            WHERE id = ?
              AND user_id = ?
            `,
            [postId, userId],
            (err, posts) => {

                if (err) {
                    return res.status(500)
                        .send(err.message);
                }


                if (!posts.length) {

                    return res.status(403)
                        .send(
                            "You can only delete your own posts."
                        );

                }


                const mediaPath =
                    posts[0].media_path;


                // Delete comments first

                db.query(
                    `
                    DELETE FROM comments
                    WHERE post_id = ?
                    `,
                    [postId],
                    (err) => {

                        if (err) {
                            return res.status(500)
                                .send(err.message);
                        }


                        // Delete likes

                        db.query(
                            `
                            DELETE FROM likes
                            WHERE post_id = ?
                            `,
                            [postId],
                            (err) => {

                                if (err) {
                                    return res.status(500)
                                        .send(err.message);
                                }


                                // Delete post

                                db.query(
                                    `
                                    DELETE FROM posts
                                    WHERE id = ?
                                      AND user_id = ?
                                    `,
                                    [postId, userId],
                                    (err) => {

                                        if (err) {
                                            return res.status(500)
                                                .send(err.message);
                                        }


                                        deleteMediaFile(
                                            mediaPath
                                        );


                                        res.redirect("/feed");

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


// =====================================================
// LIKE / UNLIKE POST
// =====================================================

router.post(
    "/posts/:id/like",
    login,
    (req, res) => {

        const uid =
            req.session.user.id;

        const pid =
            req.params.id;


        db.query(
            `
            SELECT id
            FROM likes
            WHERE user_id = ?
              AND post_id = ?
            `,
            [uid, pid],
            (err, rows) => {

                if (err) {
                    return res.status(500)
                        .send(err.message);
                }


                if (rows.length) {

                    // Unlike

                    db.query(
                        `
                        DELETE FROM likes
                        WHERE user_id = ?
                          AND post_id = ?
                        `,
                        [uid, pid],
                        (err) => {

                            if (err) {
                                return res.status(500)
                                    .send(err.message);
                            }

                            res.redirect("/feed");

                        }
                    );

                } else {

                    // Like

                    db.query(
                        `
                        INSERT INTO likes
                        (user_id, post_id)
                        VALUES (?, ?)
                        `,
                        [uid, pid],
                        (err) => {

                            if (err) {
                                return res.status(500)
                                    .send(err.message);
                            }

                            res.redirect("/feed");

                        }
                    );

                }

            }
        );

    }
);


// =====================================================
// ADD COMMENT
// =====================================================

router.post(
    "/posts/:id/comment",
    login,
    (req, res) => {

        const content =
            (req.body.content || "").trim();


        if (!content) {
            return res.redirect("/feed");
        }


        if (content.length > 300) {

            return res.status(400)
                .send(
                    "Comment is too long. Maximum 300 characters."
                );

        }


        db.query(
            `
            INSERT INTO comments
            (
                user_id,
                post_id,
                content
            )

            VALUES (?, ?, ?)
            `,
            [
                req.session.user.id,
                req.params.id,
                content
            ],
            (err) => {

                if (err) {
                    return res.status(500)
                        .send(err.message);
                }


                res.redirect("/feed");

            }
        );

    }
);


// =====================================================
// DELETE OWN COMMENT
// =====================================================

router.post(
    "/comments/:id/delete",
    login,
    (req, res) => {

        const commentId =
            req.params.id;

        const userId =
            req.session.user.id;


        db.query(
            `
            DELETE FROM comments

            WHERE id = ?
              AND user_id = ?

            `,
            [commentId, userId],
            (err) => {

                if (err) {
                    return res.status(500)
                        .send(err.message);
                }


                res.redirect("/feed");

            }
        );

    }
);


// =====================================================
// GET SINGLE POST
// Useful for future post pages
// =====================================================

router.get(
    "/posts/:id",
    login,
    (req, res) => {

        const postId =
            req.params.id;


        db.query(
            `
            SELECT

                p.id,
                p.user_id,
                p.content,
                p.privacy,
                p.media_type,
                p.media_path,
                p.created_at,

                u.fullname,
                u.profile_image

            FROM posts p

            JOIN users u
                ON p.user_id = u.id

            WHERE p.id = ?

            `,
            [postId],
            (err, posts) => {

                if (err) {
                    return res.status(500)
                        .send(err.message);
                }


                if (!posts.length) {

                    return res.status(404)
                        .send("Post not found.");

                }


                const post =
                    posts[0];

                const uid =
                    req.session.user.id;


                // ==========================================
                // PRIVACY CHECK
                // ==========================================

                if (
                    post.privacy === "followers" &&
                    post.user_id !== uid
                ) {

                    db.query(
                        `
                        SELECT id

                        FROM followers

                        WHERE follower_id = ?
                          AND following_id = ?

                        `,
                        [uid, post.user_id],
                        (err, followers) => {

                            if (err) {
                                return res.status(500)
                                    .send(err.message);
                            }


                            if (!followers.length) {

                                return res.status(403)
                                    .send(
                                        "This post is visible to followers only."
                                    );

                            }


                            res.json(post);

                        }
                    );

                    return;

                }


                res.json(post);

            }
        );

    }
);


module.exports = router;