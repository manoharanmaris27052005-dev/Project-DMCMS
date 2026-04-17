const adminService = require("../services/admin.service");
const socialService = require("../services/social.service");
const shortService = require("../services/shoer.service");
const path = require("path");


// =====================
// Dashboard
// =====================
exports.dashboard = async (req, res) => {

    try {

        const data = await adminService.getDashboard();

        res.json({
            success: true,
            data
        });

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }

};


// =====================
// Get Users
// =====================
exports.getUsers = async (req, res) => {

    try {

        const users = await adminService.getUsers();

        res.json({
            success: true,
            data: users
        });

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }

};


// =====================
// Get Campaigns
// =====================
exports.getCampaigns = async (req, res) => {

    try {

        const campaigns = await adminService.getCampaigns();

        res.json({
            success: true,
            data: campaigns
        });

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }

};


// =====================
// Approve Campaign
// =====================
exports.approveCampaign = async (req, res) => {

    try {

        const campaign =
            await adminService.approveCampaign(
                req.params.id
            );

        console.log(
            "Campaign Approved:",
            campaign.id
        );


        // =========================
        // CREATE YOUTUBE SHORT
        // =========================

        const imagePath = path.join(
            __dirname,
            "../uploads",
            campaign.image
        );

        const videoPath = path.join(
            __dirname,
            "../uploads",
            `short_${campaign.id}.mp4`
        );

        console.log(
            "Creating YouTube Short..."
        );

        await shortService.createShort(
            imagePath,
            videoPath
        );


        // =========================
        // AUTO POST
        // =========================

        console.log("Posting to Facebook...");
        await socialService.postFacebook(
            campaign
        );


        console.log("Posting to Instagram...");
        await socialService.postInstagram(
            campaign
        );


        console.log(
            "Posting to YouTube Short..."
        );

        await socialService.postYouTube(
            campaign,
            videoPath
        );


        res.json({
            success: true,
            message:
                "Campaign auto posted successfully"
        });

    } catch (error) {

        console.log("Approve Campaign Error:", error);

        res.status(500).json({
            success: false,
            message:
                "Error approving campaign"
        });

    }

};


// =====================
// Reject Campaign
// =====================
exports.rejectCampaign = async (req, res) => {

    try {

        const id = req.params.id;

        await adminService.rejectCampaign(id);

        res.json({
            success: true
        });

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }
};

exports.deleteCampaign = async (req, res) => {
    try {

        const id = req.params.id;

        await adminService.deleteCampaign(id);

        res.json({
            success: true,
            message: "Campaign deleted successfully"
        });

    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message
        });
    }
};