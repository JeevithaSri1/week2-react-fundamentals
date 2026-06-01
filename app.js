const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const app = express();

app.use(express.json());

// Temporary Storage
let tasks = [];
let users = [];

// Home Route
app.get("/", (req, res) => {
    res.send("Welcome to ToDo API");
});

// =========================
// TASK APIs (CRUD)
// =========================

// Create Task
app.post("/tasks", (req, res) => {

    const task = {
        id: tasks.length + 1,
        title: req.body.title
    };

    tasks.push(task);

    res.json(task);
});

// Read All Tasks
app.get("/tasks", (req, res) => {
    res.json(tasks);
});

// Update Task
app.put("/tasks/:id", (req, res) => {

    const task = tasks.find(
        t => t.id === parseInt(req.params.id)
    );

    if (!task) {
        return res.send("Task Not Found");
    }

    task.title = req.body.title;

    res.json(task);
});

// Delete Task
app.delete("/tasks/:id", (req, res) => {

    tasks = tasks.filter(
        task => task.id !== parseInt(req.params.id)
    );

    res.send("Task Deleted Successfully");
});

// =========================
// USER REGISTRATION
// =========================

app.post("/register", async (req, res) => {

    const hashedPassword =
        await bcrypt.hash(
            req.body.password,
            10
        );

    const user = {
        id: users.length + 1,
        email: req.body.email,
        password: hashedPassword
    };

    console.log(user);

    users.push(user);

    res.json({
        message: "User Registered Successfully"
    });

});

// =========================
// USER LOGIN
// =========================

app.post("/login", async (req, res) => {

    const user = users.find(
        u => u.email === req.body.email
    );

    if (!user) {
        return res.status(404).json({
            message: "User Not Found"
        });
    }

    const validPassword =
        await bcrypt.compare(
            req.body.password,
            user.password
        );

    if (!validPassword) {
        return res.status(401).json({
            message: "Invalid Password"
        });
    }

    const token = jwt.sign(
        {
            id: user.id,
            email: user.email
        },
        "mysecretkey",
        {
            expiresIn: "1h"
        }
    );

    res.json({
        message: "Login Successful",
        token: token
    });

});

// Start Server
app.listen(3000, () => {
    console.log("Server Running on Port 3000");
});