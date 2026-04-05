const express = require("express");
const router = express.Router();
const db = require("../config/db");

// Public Campaigns
router.get("/", async (req, res) => {

    try {

        const [rows] = await db.query(`
SELECT 
id,
campaign_name,
price,
image
FROM campaigns
WHERE status='approved'
ORDER BY id DESC
`);

        res.json({
            success: true,
            data: rows
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        });

    }

});

module.exports = router;