const db = require("../config/db");

exports.createCampaign = async (data) => {

    const query = `

INSERT INTO campaigns
(
campaign_name,
description,
price,
image,
target_audience,
expiry_date,
marketer_id,
status
)

VALUES (?,?,?,?,?,?,?,?)

`;

    const values = [

        data.campaign_name,
        data.description,
        data.price,
        data.image,
        data.target_audience,
        data.expiry_date,
        data.marketer_id,
        "pending"

    ];

    const [result] = await db.query(query, values);

    return result;

};

exports.getMarketerDashboard = async (marketerId) => {

const summaryQuery = `

SELECT 
COUNT(*) as totalCampaigns,

SUM(status='approved') as approved,
SUM(status='pending') as pending,
SUM(status='rejected') as rejected,
SUM(status='expired') as expired,

-- Facebook
SUM(views) as views,
SUM(clicks) as clicks,
SUM(likes) as likes,
SUM(shares) as shares,
SUM(comments) as comments,

-- Instagram
SUM(insta_views) as insta_views,
SUM(insta_likes) as insta_likes,
SUM(insta_shares) as insta_shares,
SUM(insta_comments) as insta_comments,

-- YouTube
SUM(youtube_views) as yt_views,
SUM(youtube_likes) as yt_likes,
SUM(youtube_comments) as yt_comments

FROM campaigns
WHERE marketer_id = ?

`;

const campaignsQuery = `
SELECT 
id,
campaign_name,

-- Facebook
views,
clicks,
likes,
shares,
comments,

-- Instagram
insta_views,
insta_likes,
insta_shares,
insta_comments,

-- YouTube
youtube_views as yt_views,
youtube_likes as yt_likes,
youtube_comments as yt_comments

FROM campaigns
WHERE marketer_id = ?
ORDER BY created_at DESC
`;

const [summary] = await db.query(summaryQuery, [marketerId]);
const [campaigns] = await db.query(campaignsQuery, [marketerId]);

return {
summary: summary[0],
campaigns
};

};


exports.getMyCampaigns = async (marketerId) => {

    const [rows] = await db.query(

        `SELECT 
id,
campaign_name,
description,
price,
target_audience,
expiry_date,
status,
image
FROM campaigns
WHERE marketer_id = ?
ORDER BY id DESC`,

        [marketerId]

    );

    return rows;

};