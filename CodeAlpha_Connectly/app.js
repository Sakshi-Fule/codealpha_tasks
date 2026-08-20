require("dotenv").config();

const express = require("express");
const session = require("express-session");
const path = require("path");
const db = require("./config/db");

const authRoutes = require("./routes/auth");
const postRoutes = require("./routes/posts");
const profileRoutes = require("./routes/profile");
const searchRoutes = require("./routes/search");

const app = express();

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false
}));

app.use((req, res, next) => {

    res.locals.user = req.session.user || null;
    res.locals.pendingRequests = 0;
    res.locals.notificationCount = 0;

    if (!req.session.user) {
        return next();
    }

    const userId = req.session.user.id;

    // ==========================================
    // FOLLOW REQUEST COUNT
    // ==========================================

    db.query(
        `SELECT COUNT(*) AS count
         FROM follow_requests
         WHERE receiver_id = ?
           AND status = 'pending'`,
        [userId],
        (err, result) => {

            if (err) {
                console.error(
                    "Follow request count error:",
                    err.message
                );
            } else {
                res.locals.pendingRequests = result[0].count;
            }

            // ==========================================
            // NOTIFICATION COUNT
            // ==========================================

            db.query(
                `SELECT COUNT(*) AS count
                 FROM notifications
                 WHERE user_id = ?
                   AND is_read = 0`,
                [userId],
                (err, notificationResult) => {

                    if (err) {
                        console.error(
                            "Notification count error:",
                            err.message
                        );
                    } else {
                        res.locals.notificationCount =
                            notificationResult[0].count;
                    }

                    next();

                }
            );

        }
    );

});

app.get("/", (req, res) =>
    res.redirect(req.session.user ? "/feed" : "/login")
);

app.use(authRoutes);
app.use(postRoutes);
app.use(profileRoutes);
app.use(searchRoutes);

app.use((req, res) =>
    res.status(404).send("Page not found")
);

const PORT = 3000;

db.query("SELECT 1", (err) => {

    if (err) {
        console.error(
            "Database connection failed:",
            err.message
        );
    } else {
        console.log("MySQL connected successfully.");
    }

    app.listen(PORT, () =>
        console.log(
            `Connectly running at http://localhost:${PORT}`
        )
    );

});