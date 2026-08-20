const express = require("express");
const bcrypt = require("bcryptjs");
const db = require("../config/db");

const router = express.Router();


// =====================================================
// LOGIN PAGE
// =====================================================

router.get("/login", (req, res) => {

    res.render("login", {
        error: null
    });

});


// =====================================================
// LOGIN
// =====================================================

router.post("/login", (req, res) => {

    const { email, password } = req.body;

    if (!email || !password) {

        return res.render("login", {
            error: "Please enter email and password."
        });

    }


    db.query(
        `
        SELECT
            id,
            fullname,
            email,
            password,
            bio
        FROM users
        WHERE email = ?
        `,
        [email.trim()],
        async (err, rows) => {

            if (err) {
                return res.status(500).send(err.message);
            }


            if (!rows.length) {

                return res.render("login", {
                    error: "Invalid email or password."
                });

            }


            const u = rows[0];


            const passwordMatch =
                await bcrypt.compare(password, u.password);


            if (!passwordMatch) {

                return res.render("login", {
                    error: "Invalid email or password."
                });

            }


            // Create login session
            req.session.user = {

                id: u.id,

                fullname: u.fullname,

                email: u.email,

                bio: u.bio

            };


            res.redirect("/feed");

        }
    );

});


// =====================================================
// REGISTER PAGE
// =====================================================

router.get("/register", (req, res) => {

    res.render("register", {
        error: null
    });

});


// =====================================================
// REGISTER
// =====================================================

router.post("/register", async (req, res) => {

    const {
        fullname,
        email,
        password
    } = req.body;


    // Check required fields

    if (!fullname || !email || !password) {

        return res.render("register", {
            error: "All fields are required."
        });

    }


    // Check password length

    if (password.length < 6) {

        return res.render("register", {
            error: "Password must contain at least 6 characters."
        });

    }


    // Check whether email already exists

    db.query(
        "SELECT id FROM users WHERE email = ?",
        [email.trim()],
        async (err, rows) => {

            if (err) {
                return res.status(500).send(err.message);
            }


            if (rows.length) {

                return res.render("register", {
                    error: "An account with this email already exists."
                });

            }


            // Hash password

            const hash =
                await bcrypt.hash(password, 10);


            // Create account

            db.query(
                `
                INSERT INTO users
                (fullname, email, password, bio)
                VALUES (?, ?, ?, ?)
                `,
                [
                    fullname.trim(),
                    email.trim(),
                    hash,
                    "Hey! I am using Connectly."
                ],
                (err) => {

                    if (err) {
                        return res.status(500)
                            .send(err.message);
                    }


                    // IMPORTANT:
                    // Do NOT create req.session.user here.
                    // The user must login manually.

                    res.redirect("/login");

                }
            );

        }
    );

});


// =====================================================
// LOGOUT
// =====================================================

router.get("/logout", (req, res) => {

    req.session.destroy(() => {

        res.redirect("/login");

    });

});


module.exports = router;