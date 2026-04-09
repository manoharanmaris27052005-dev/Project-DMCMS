const express = require("express");
const router = express.Router();

const reportController = require("../controllers/report.controller");

router.post("/dashboard-report", reportController.generateDashboardReport);
router.post("/campaign-report", reportController.generateCampaignReport);

module.exports = router;