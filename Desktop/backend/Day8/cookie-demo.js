import express from "express";
import cookieParser from "cookie-parser";
const app = express();
// Middleware
app.use(cookieParser());
// 1. Create a Cookie
app.get("/set-cookie", (req, res) => {
    res.cookie("username", "JK", {
        httpOnly: true,
        maxAge: 60 * 60 * 1000
    });
    res.send("Cookie stored successfully!");
});
// 2. Read a Cookie
app.get("/get-cookie", (req, res) => {
    const username = req.cookies.username;
    res.send(`Welcome ${username}`);
});
app.listen(3000, () => {
    console.log("Server running on port 3000");
});