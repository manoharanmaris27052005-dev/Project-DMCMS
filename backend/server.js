const express = require("express");
const app = express();
const axios = require("axios");
app.use((req, res, next) => {
    res.setHeader("ngrok-skip-browser-warning", "true");
    next();
});

const cors = require("cors");
require("dotenv").config();
require("./cron/temp");
require("./cron/getinfo");

const authRoutes = require("./routes/auth.routes");
const adminRoutes = require("./routes/admin.routes");
const marketerRoutes = require("./routes/marketerroutes");
const paymentRoutes = require("./routes/paymentRoutes");
const reportRoutes = require("./routes/report.routes");

const path = require("path");


/* CORS CONFIG */
app.use(cors({
    origin: true,
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true
}));

app.use(express.json());

/* Routes */
app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/marketer", marketerRoutes);
app.use("/api/payment", paymentRoutes);
app.use("/api/user", require("./routes/routeUser"));
app.use("/api/campaigns", require("./routes/campaign.route"));
app.use("/api/report", reportRoutes);

app.use("/uploads", express.static("uploads"));
app.use(express.static(path.join(__dirname, "public")));
app.use(express.static(path.join(__dirname, "../frontend")));


app.get("/", (req, res) => {
    res.redirect("/auth/login.html");
});
app.get("/auth/youtube", (req, res) => {

    const scope = encodeURIComponent(
        "https://www.googleapis.com/auth/youtube.upload https://www.googleapis.com/auth/yt-analytics.readonly"
    );

    const authUrl = `https://accounts.google.com/o/oauth2/v2/auth?` +
        `client_id=${process.env.YOUTUBE_CLIENT_ID}` +
        `&redirect_uri=${process.env.BASE_URL}/auth/youtube/callback` +
        `&response_type=code` +
        `&scope=${scope}` +
        `&access_type=offline` +
        `&prompt=consent`;

    console.log("AUTH URL:", authUrl);

    res.redirect(authUrl);
});

app.get("/auth/youtube/callback", async (req, res) => {

    try {
        const code = req.query.code;

        const response = await axios.post(
            "https://oauth2.googleapis.com/token",
            {
                client_id: process.env.YOUTUBE_CLIENT_ID,
                client_secret: process.env.YOUTUBE_CLIENT_SECRET,
                code,
                grant_type: "authorization_code",
                redirect_uri: `${process.env.BASE_URL}/auth/youtube/callback`,
            }
        );

        console.log("TOKEN RESPONSE:", response.data);

        const refreshToken = response.data.refresh_token;

        console.log("NEW REFRESH TOKEN:", refreshToken);

        res.send("YouTube connected successfully!");

    } catch (error) {
        console.log("Callback Error:", error.response?.data || error.message);
        res.send("Error occurred");
    }
});
process.on("uncaughtException", (err) => {
    console.error("Uncaught Exception:", err);
});

process.on("unhandledRejection", (err) => {
    console.error("Unhandled Rejection:", err);
});


const PORT = process.env.PORT || 5001;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});