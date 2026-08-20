const express = require("express");
const router = express.Router();
const db = require("../config/db");

// Show Cart
router.get("/cart", (req, res) => {

    if (!req.session.user) {
        return res.redirect("/login");
    }

    const userId = req.session.user.id;

    const sql = `
        SELECT cart.id,
               cart.quantity,
               products.id AS product_id,
               products.name,
               products.price,
               products.image
        FROM cart
        JOIN products
        ON cart.product_id = products.id
        WHERE cart.user_id = ?
    `;

    db.query(sql, [userId], (err, cartItems) => {

    if (err) throw err;

    let total = 0;

    cartItems.forEach(item => {
        total += item.price * item.quantity;
    });

    res.render("cart", {
        cartItems,
        total
    });

});

});

// Add Product to Cart
router.post("/cart/add/:id", (req, res) => {

    if (!req.session.user) {
        return res.redirect("/login");
    }

    const userId = req.session.user.id;
    const productId = req.params.id;

    // Check if product already exists in cart
    db.query(
        "SELECT * FROM cart WHERE user_id = ? AND product_id = ?",
        [userId, productId],
        (err, result) => {

            if (err) throw err;

            if (result.length > 0) {

                // Increase quantity
                db.query(
                    "UPDATE cart SET quantity = quantity + 1 WHERE id = ?",
                    [result[0].id],
                    (err) => {

                        if (err) throw err;

                        res.redirect("/cart");

                    }
                );

            } else {

                // Add new product
                db.query(
                    "INSERT INTO cart(user_id, product_id, quantity) VALUES(?,?,1)",
                    [userId, productId],
                    (err) => {

                        if (err) throw err;

                        res.redirect("/cart");

                    }
                );

            }

        }
    );

});

// Remove Item from Cart
router.post("/cart/remove/:id", (req, res) => {

    const cartId = req.params.id;

    db.query(
        "DELETE FROM cart WHERE id = ?",
        [cartId],
        (err) => {

            if (err) throw err;

            res.redirect("/cart");

        }
    );

});

// Increase Quantity
router.post("/cart/increase/:id", (req, res) => {

    const cartId = req.params.id;

    db.query(
        "UPDATE cart SET quantity = quantity + 1 WHERE id = ?",
        [cartId],
        (err) => {

            if (err) throw err;

            res.redirect("/cart");

        }
    );

});

// Decrease Quantity
router.post("/cart/decrease/:id", (req, res) => {

    const cartId = req.params.id;

    db.query(
        "SELECT quantity FROM cart WHERE id = ?",
        [cartId],
        (err, result) => {

            if (err) throw err;

            if (result[0].quantity > 1) {

                db.query(
                    "UPDATE cart SET quantity = quantity - 1 WHERE id = ?",
                    [cartId],
                    (err) => {

                        if (err) throw err;

                        res.redirect("/cart");

                    }
                );

            } else {

                db.query(
                    "DELETE FROM cart WHERE id = ?",
                    [cartId],
                    (err) => {

                        if (err) throw err;

                        res.redirect("/cart");

                    }
                );

            }

        }
    );

});

// Buy Now (Single Product Checkout)
router.get("/checkout/:productId", (req, res) => {

    if (!req.session.user) {
        return res.redirect("/login");
    }

    const userId = req.session.user.id;
    const productId = req.params.productId;

    const sql = `
        SELECT
            cart.id,
            cart.product_id,
            cart.quantity,
            products.name,
            products.price,
            products.image
        FROM cart
        JOIN products
        ON cart.product_id = products.id
        WHERE cart.user_id = ? AND cart.product_id = ?
    `;

    db.query(sql, [userId, productId], (err, items) => {

        if (err) throw err;

        if (items.length === 0) {
            return res.send("Product not found in cart.");
        }

        const total = items[0].price * items[0].quantity;

        res.render("checkout", {
            items,
            total
        });

    });

});

// Checkout All Cart Items
router.get("/checkout", (req, res) => {

    if (!req.session.user) {
        return res.redirect("/login");
    }

    const userId = req.session.user.id;

    const sql = `
        SELECT
            cart.id,
            cart.product_id,
            cart.quantity,
            products.name,
            products.price,
            products.image
        FROM cart
        JOIN products
        ON cart.product_id = products.id
        WHERE cart.user_id = ?
    `;

    db.query(sql, [userId], (err, items) => {

        if (err) throw err;

        let total = 0;

        items.forEach(item => {
            total += item.price * item.quantity;
        });

        res.render("checkout", {
            items,
            total
        });

    });

});

// Payment Page
router.get("/payment/:productId", (req, res) => {

    if (!req.session.user) {
        return res.redirect("/login");
    }

    const productId = req.params.productId;

    res.render("payment", {
        productId
    });

});

router.post("/place-order", (req, res) => {

    if (!req.session.user) {
        return res.redirect("/login");
    }

    const userId = req.session.user.id;
    const productId = req.body.productId;
    const paymentMethod = req.body.payment;

    console.log("BODY:", req.body);
    console.log("Product ID:", productId);

    const sql = `
        SELECT cart.*, products.price
        FROM cart
        JOIN products
        ON cart.product_id = products.id
        WHERE cart.user_id = ? AND cart.product_id = ?
    `;

    db.query(sql, [userId, productId], (err, result) => {

        if (err) throw err;

        if (result.length === 0) {
            return res.send("Product not found.");
        }

        const item = result[0];
        const total = item.price * item.quantity;

        db.query(
            "INSERT INTO orders(user_id, total, payment_method) VALUES (?, ?, ?)",
            [userId, total, paymentMethod],
            (err, orderResult) => {

                if (err) throw err;

                const orderId = orderResult.insertId;

                db.query(
                    "INSERT INTO order_items(order_id, product_id, quantity, price) VALUES (?, ?, ?, ?)",
                    [
                        orderId,
                        item.product_id,
                        item.quantity,
                        item.price
                    ],
                    (err) => {

                        if (err) throw err;

                        db.query(
                            "DELETE FROM cart WHERE id = ?",
                            [item.id],
                            (err) => {

                                if (err) throw err;

                                res.redirect("/order-success");

                            }
                        );

                    }
                );

            }
        );

    });

});

// Order Success Page
router.get("/order-success", (req, res) => {

    if (!req.session.user) {
        return res.redirect("/login");
    }

    res.render("order_success");

});

// ================= MY ORDERS =================

router.get("/orders", (req, res) => {

    if (!req.session.user) {
        return res.redirect("/login");
    }

    const userId = req.session.user.id;

   const sql = `
    SELECT
        orders.id,
        orders.total,
        orders.payment_method,
        orders.order_date,
        orders.status,
        products.id AS product_id,
        products.name AS product_name,
        products.image,
        order_items.quantity
    FROM orders
    JOIN order_items
        ON orders.id = order_items.order_id
    JOIN products
        ON order_items.product_id = products.id
    WHERE orders.user_id = ?
    ORDER BY orders.id DESC
`;

    db.query(sql, [userId], (err, orders) => {

        if (err) throw err;

        res.render("orders", {
            orders
        });

    });

});

// ================= BUY AGAIN =================

router.post("/orders/buy-again/:id", (req, res) => {

    if (!req.session.user) {
        return res.redirect("/login");
    }

    const userId = req.session.user.id;
    const productId = req.params.id;

    db.query(
        "SELECT * FROM cart WHERE user_id = ? AND product_id = ?",
        [userId, productId],
        (err, result) => {

            if (err) throw err;

            if (result.length > 0) {

                db.query(
                    "UPDATE cart SET quantity = quantity + 1 WHERE id = ?",
                    [result[0].id],
                    (err) => {

                        if (err) throw err;

                        res.redirect("/cart");

                    }
                );

            } else {

                db.query(
                    "INSERT INTO cart(user_id, product_id, quantity) VALUES(?,?,1)",
                    [userId, productId],
                    (err) => {

                        if (err) throw err;

                        res.redirect("/cart");

                    }
                );

            }

        }
    );

});

module.exports = router;