const adminRepository = require("../repositories/admin.repository");
const db = require("../config/db");

// =====================
// Dashboard
// =====================

exports.getDashboard = async () => {

    const totalUsers = await adminRepository.totalUsers();
    const totalMarketers = await adminRepository.totalMarketers();
    const totalAdmins = await adminRepository.totalAdmins();

    return {
        totalUsers,
        totalMarketers,
        totalAdmins
    };

};


// =====================
// Get Users
// =====================

exports.getUsers = async () => {

    return await adminRepository.getUsers();

};


// =====================
// Get Campaigns
// =====================

exports.getCampaigns = async () => {

    return await adminRepository.getCampaigns();

};


// =====================
// Approve Campaign
// =====================

// =====================
// Approve Campaign
// =====================
exports.approveCampaign = async (id) => {

    await db.query(
        "UPDATE campaigns SET status='approved' WHERE id=?",
        [id]
    );

    const [rows] = await db.query(`
SELECT 
c.*,
u.first_name,
u.last_name
FROM campaigns c
LEFT JOIN users u 
ON c.marketer_id = u.id
WHERE c.id=?
`, [id]);

    return rows[0];

};


// =====================
// Reject Campaign
// =====================

exports.rejectCampaign = async (id) => {

    return await adminRepository.rejectCampaign(id);

};



exports.deleteCampaign = async (id) => {

    const campaign = await adminRepository.getCampaignById(id);

    if (!campaign) {
        throw new Error("Campaign not found");
    }

    await adminRepository.deleteCampaign(id);

};