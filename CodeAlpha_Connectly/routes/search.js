const express = require("express");
const db = require("../config/db");

const router = express.Router();

const login = (req, res, next) => {
    if (req.session.user) {
        next();
    } else {
        res.redirect("/login");
    }
};


// Search users
router.get("/search-users", login, (req, res) => {

    const search = (req.query.search || "").trim();
    const currentUserId = req.session.user.id;

    if (!search) {
        return res.render("search_results", {
            results: [],
            search: ""
        });
    }

    const sql = `
        SELECT
            id,
            fullname,
            email,
            bio
        FROM users
        WHERE id != ?
        AND (
            fullname LIKE ?
            OR email LIKE ?
        )
        ORDER BY fullname ASC
    `;

    const keyword = `%${search}%`;

    db.query(
        sql,
        [currentUserId, keyword, keyword],
        (err, results) => {

            if (err) {
                return res.status(500).send(err.message);
            }

            res.render("search_results", {
                results,
                search
            });

        }
    );
});


module.exports = router;