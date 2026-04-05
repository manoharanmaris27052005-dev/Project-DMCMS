const adminService = require("../services/admin.service");
const socialService = require("../services/social.service");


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
// =====================
// Approve Campaign
// =====================
exports.approveCampaign = async (req, res) => {

    try {

        const { facebook, instagram, twitter } = req.body;

        const campaign = await adminService.approveCampaign(req.params.id);

        console.log("Campaign Approved:", campaign.id);

        if (facebook) {
            await socialService.postFacebook(campaign);
        }

        if (instagram) {
            await socialService.postInstagram(campaign);
        }

        if (twitter) {
            await socialService.postTwitter(campaign);
        }

        res.json({
            success: true,
            message: "Campaign approved & posted"
        });

    } catch (error) {

        console.log(error);

        res.status(500).json({
            success: false,
            message: "Error approving"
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