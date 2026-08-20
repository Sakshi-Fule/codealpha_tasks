const express = require("express");
const router = express.Router();
const pool = require("../config/db");
const upload = require("../config/multer");
const fs = require("fs");
const path = require("path");

// =========================
// Admin Login Page
// =========================
router.get("/login", (req, res) => {
    res.render("admin/admin_login");
});

// =========================
// Admin Login
// =========================
router.post("/login", (req, res) => {

    const { username, password } = req.body;

    // Temporary Login Credentials
    if (
    username === process.env.ADMIN_USERNAME &&
    password === process.env.ADMIN_PASSWORD
) {

    req.session.admin = {
        username: username
    };

    return res.redirect("/admin/dashboard");

}

    res.render("admin/admin_login", {
        error: "Invalid Username or Password"
    });

});

// =========================
// Protect Admin Routes
// =========================
router.use((req, res, next) => {

    // Prevent browser from showing cached admin pages
    res.set("Cache-Control", "no-store, no-cache, must-revalidate, private");
    res.set("Pragma", "no-cache");
    res.set("Expires", "0");

    // Check admin session
    if (!req.session || !req.session.admin) {
        return res.redirect("/admin/login");
    }

    next();

});

// =========================
// Admin Dashboard
// =========================
router.get("/dashboard", (req, res) => {

    // Total Products
    pool.query(
        "SELECT COUNT(*) AS totalProducts FROM products",
        (err, products) => {

            if (err) return res.send(err);

            // Total Customers
            pool.query(
                "SELECT COUNT(*) AS totalCustomers FROM users",
                (err, users) => {

                    if (err) return res.send(err);

                    // Total Orders
                    pool.query(
                        "SELECT COUNT(*) AS totalOrders FROM orders",
                        (err, orders) => {

                            if (err) return res.send(err);

                            // Total Revenue
                            pool.query(
                                "SELECT IFNULL(SUM(total),0) AS totalRevenue FROM orders",
                                (err, revenue) => {

                                    if (err) return res.send(err);

                                    // Pending Orders
                                    pool.query(
                                        "SELECT COUNT(*) AS pendingOrders FROM orders WHERE status = 'Pending'",
                                        (err, pending) => {

                                            if (err) return res.send(err);

                                            // Completed Orders
                                            pool.query(
                                                "SELECT COUNT(*) AS completedOrders FROM orders WHERE status = 'Completed'",
                                                (err, completed) => {

                                                    if (err) return res.send(err);

                                                    // Today's Sales
                                                    pool.query(
                                                        `SELECT IFNULL(SUM(total),0) AS todaySales
                                                         FROM orders
                                                         WHERE DATE(order_date) = CURDATE()`,
                                                        (err, today) => {

                                                            if (err) return res.send(err);

                                                            // Highest Order
                                                            pool.query(
                                                                "SELECT IFNULL(MAX(total),0) AS highestOrder FROM orders",
                                                                (err, highest) => {

                                                                    if (err) return res.send(err);

                                                                    // Average Order
                                                                    pool.query(
                                                                        "SELECT IFNULL(AVG(total),0) AS averageOrder FROM orders",
                                                                        (err, average) => {

                                                                            if (err) return res.send(err);

                                                                            // Send all data to dashboard
                                                                            res.render("admin/dashboard", {

                                                                                totalProducts:
                                                                                    products[0].totalProducts,

                                                                                totalCustomers:
                                                                                    users[0].totalCustomers,

                                                                                totalOrders:
                                                                                    orders[0].totalOrders,

                                                                                totalRevenue:
                                                                                    revenue[0].totalRevenue,

                                                                                pendingOrders:
                                                                                    pending[0].pendingOrders,

                                                                                completedOrders:
                                                                                    completed[0].completedOrders,

                                                                                todaySales:
                                                                                    today[0].todaySales,

                                                                                highestOrder:
                                                                                    highest[0].highestOrder,

                                                                                averageOrder:
                                                                                    average[0].averageOrder

                                                                            });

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

                                }
                            );

                        }
                    );

                }
            );

        }
    );

});

// =========================
// Products Page + Search
// =========================
router.get("/products", (req, res) => {

    const search = (req.query.search || "").trim();

    // Remove spaces from the search term
    const searchWithoutSpaces = search.replace(/\s+/g, "");

    const searchValue = `%${searchWithoutSpaces.toLowerCase()}%`;

    const sql = `
        SELECT *
        FROM products
        WHERE
            LOWER(REPLACE(name, ' ', '')) LIKE ?
            OR LOWER(REPLACE(category, ' ', '')) LIKE ?
            OR LOWER(REPLACE(description, ' ', '')) LIKE ?
        ORDER BY id DESC
    `;

    pool.query(
        sql,
        [searchValue, searchValue, searchValue],
        (err, products) => {

            if (err) return res.send(err);

            res.render("admin/products", {

                products,

                search,

                deleted: req.query.deleted === "true",

                updated: req.query.updated === "true"

            });

        }
    );

});

// =========================
// Add Product Page
// =========================
router.get("/products/add", (req, res) => {

    res.render("admin/addProduct");

});

// =========================
// Save Product
// =========================
router.post("/products/add", upload.single("image"), (req, res) => {

    console.log(req.body);
    console.log(req.file);

    const {
        name,
        description,
        price,
        stock,
        category
    } = req.body;

    const image = req.file.filename;

    const sql = `
        INSERT INTO products
        (name, description, price, image, stock, category)
        VALUES (?, ?, ?, ?, ?, ?)
    `;

    pool.query(
        sql,
        [name, description, price, image, stock, category],
        (err) => {

            if (err) return res.send(err);

            res.redirect("/admin/products");

        }
    );

});

// =========================
// Delete Product
// =========================
router.get("/products/delete/:id", (req, res) => {

    const id = req.params.id;

    // Get image name first
    pool.query(
        "SELECT image FROM products WHERE id = ?",
        [id],
        (err, result) => {

            if (err) return res.send(err);

            if (result.length > 0) {

                const imageName = result[0].image;

                const imagePath = path.join(
                    __dirname,
                    "../public/images",
                    imageName
                );

                // Delete image if it exists
                if (fs.existsSync(imagePath)) {
                    fs.unlinkSync(imagePath);
                }
            }

            // Delete product from database
            pool.query(
                "DELETE FROM products WHERE id = ?",
                [id],
                (err) => {

                    if (err) return res.send(err);

                    res.redirect("/admin/products?deleted=true");

                }
            );

        }
    );

});

// =========================
// Edit Product Page
// =========================
router.get("/products/edit/:id", (req, res) => {

    const id = req.params.id;

    pool.query(
        "SELECT * FROM products WHERE id = ?",
        [id],
        (err, results) => {

            if (err) return res.send(err);

            if (results.length === 0) {
                return res.status(404).send("Product not found");
            }

            res.render("admin/editProduct", {
                product: results[0]
            });

        }
    );

});

// =========================
// Update Product
// =========================
router.post(
    "/products/edit/:id",
    upload.single("image"),
    (req, res) => {

        const id = req.params.id;

        const {
            name,
            description,
            price,
            stock,
            category
        } = req.body;


        // First get the existing product
        pool.query(
            "SELECT image FROM products WHERE id = ?",
            [id],
            (err, results) => {

                if (err) return res.send(err);

                if (results.length === 0) {
                    return res.status(404).send("Product not found");
                }


                const oldImage = results[0].image;


                // =================================
                // If NEW image was uploaded
                // =================================

                if (req.file) {

                    const newImage = req.file.filename;

                    const oldImagePath = path.join(
                        __dirname,
                        "../public/images",
                        oldImage
                    );


                    // Delete old image
                    if (oldImage && fs.existsSync(oldImagePath)) {
                        fs.unlinkSync(oldImagePath);
                    }


                    // Update product WITH new image
                    const sql = `
                        UPDATE products
                        SET name = ?,
                            description = ?,
                            price = ?,
                            stock = ?,
                            category = ?,
                            image = ?
                        WHERE id = ?
                    `;

                    pool.query(
                        sql,
                        [
                            name,
                            description,
                            price,
                            stock,
                            category,
                            newImage,
                            id
                        ],
                        (err) => {

                            if (err) return res.send(err);

                            res.redirect("/admin/products?updated=true");

                        }
                    );

                }

                // =================================
                // If NO new image was uploaded
                // =================================

                else {

                    const sql = `
                        UPDATE products
                        SET name = ?,
                            description = ?,
                            price = ?,
                            stock = ?,
                            category = ?
                        WHERE id = ?
                    `;

                    pool.query(
                        sql,
                        [
                            name,
                            description,
                            price,
                            stock,
                            category,
                            id
                        ],
                        (err) => {

                            if (err) return res.send(err);

                            res.redirect("/admin/products?updated=true");

                        }
                    );

                }

            }
        );

    }
);

// =========================
// Orders Page
// =========================
router.get("/orders", (req, res) => {

    const sql = `
        SELECT
            orders.id,
            orders.total,
            orders.order_date,
            orders.payment_method,
            orders.status,
            users.fullname
        FROM orders
        JOIN users
            ON orders.user_id = users.id
        ORDER BY orders.id DESC
    `;

    pool.query(sql, (err, orders) => {

        if (err) return res.send(err);

            res.render("admin/orders", {
    orders,
    updated: req.query.updated
});
        });

    });

// =========================
// View Order Details
// =========================
router.get("/orders/:id", (req, res) => {

    const orderId = req.params.id;

    // Get order + customer information
    const orderSql = `
        SELECT
            orders.id,
            orders.total,
            orders.order_date,
            orders.payment_method,
            orders.status,
            users.fullname,
            users.email
        FROM orders
        JOIN users
            ON orders.user_id = users.id
        WHERE orders.id = ?
    `;

    pool.query(orderSql, [orderId], (err, orderResults) => {

        if (err) return res.send(err);

        if (orderResults.length === 0) {
            return res.status(404).send("Order not found");
        }

        // Get products belonging to this order
        const itemsSql = `
            SELECT
                order_items.quantity,
                order_items.price,
                products.name,
                products.image
            FROM order_items
            JOIN products
                ON order_items.product_id = products.id
            WHERE order_items.order_id = ?
        `;

        pool.query(itemsSql, [orderId], (err, items) => {

            if (err) return res.send(err);

            res.render("admin/orderDetails", {

                order: orderResults[0],

                items

            });

        });

    });

});

// =========================
// Update Order Status
// =========================
router.post("/orders/:id/status", (req, res) => {

    const orderId = req.params.id;
    const { status } = req.body;

    const allowedStatuses = [
        "Pending",
        "Processing",
        "Shipped",
        "Completed",
        "Cancelled"
    ];

    // Check that the status is valid
    if (!allowedStatuses.includes(status)) {
        return res.status(400).send("Invalid order status");
    }

    pool.query(
        "UPDATE orders SET status = ? WHERE id = ?",
        [status, orderId],
        (err) => {

            if (err) return res.send(err);

           res.redirect("/admin/orders?updated=true");

        }
    );

});

// =========================
// Customers Page
// =========================
router.get("/customers", (req, res) => {

    const search = req.query.search || "";

    const sql = `
        SELECT
            id,
            fullname,
            email,
            created_at
        FROM users
        WHERE fullname LIKE ?
           OR email LIKE ?
        ORDER BY id DESC
    `;

    const searchValue = `%${search}%`;

    pool.query(
        sql,
        [searchValue, searchValue],
        (err, customers) => {

            if (err) return res.send(err);

            res.render("admin/customers", {
                customers,
                search
            });

        }
    );

});

// =========================
// View Customer Details
// =========================
router.get("/customers/:id", (req, res) => {

    const customerId = req.params.id;

    const customerSql = `
        SELECT
            id,
            fullname,
            email,
            created_at
        FROM users
        WHERE id = ?
    `;

    pool.query(customerSql, [customerId], (err, customerResults) => {

        if (err) return res.send(err);

        if (customerResults.length === 0) {
            return res.status(404).send("Customer not found");
        }

        // Get customer's orders
        const ordersSql = `
            SELECT
                id,
                total,
                payment_method,
                status,
                order_date
            FROM orders
            WHERE user_id = ?
            ORDER BY id DESC
        `;

        pool.query(ordersSql, [customerId], (err, orders) => {

            if (err) return res.send(err);

            res.render("admin/customerDetails", {

                customer: customerResults[0],

                orders

            });

        });

    });

});

// =========================
// Admin Logout
// =========================
router.get("/logout", (req, res) => {

    req.session.destroy((err) => {

        if (err) {
            console.log("Admin logout failed:", err);
            return res.status(500).send("Logout failed");
        }

        res.clearCookie("ecommerce.sid", {
    path: "/"
});

        // Prevent browser from using cached admin pages
        res.set("Cache-Control", "no-store, no-cache, must-revalidate, private");
        res.set("Pragma", "no-cache");
        res.set("Expires", "0");

        return res.redirect("/admin/login");
    });

});

module.exports = router;