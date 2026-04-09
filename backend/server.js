const express = require("express");
const app = express();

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
    origin: [
        "http://127.0.0.1:5500",
        "http://localhost:5500"
    ],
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


/* Test Route */
app.get("/", (req, res) => {
    res.send("DMCMS API Running");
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