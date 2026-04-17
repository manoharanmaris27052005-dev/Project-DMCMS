const axios = require("axios");
const db = require("../config/db");

const TEST_MODE = false;


// =======================================
// FACEBOOK POST
// =======================================
exports.postFacebook = async (campaign) => {

    try {

        const PAGE_ID = process.env.FB_PAGE_ID;
        const ACCESS_TOKEN = process.env.FB_ACCESS_TOKEN;
        const BASE_URL = process.env.BASE_URL;

        const campaignLink =
            `${BASE_URL}/marketplace.html?campaign=${campaign.id}`;

        const imageUrl =
            `${BASE_URL}/uploads/${campaign.image}`;

        const response = await axios.post(
            `https://graph.facebook.com/v18.0/${PAGE_ID}/photos`,
            {
                url: imageUrl,
                caption: `
🚀 New Campaign Live!

${campaign.campaign_name}

Price: ₹${campaign.price}

Buy Now 👇
${campaignLink}
`
            },
            {
                params: {
                    access_token: ACCESS_TOKEN
                }
            }
        );

        console.log("📘 Posted to Facebook with image");
        console.log("Facebook Raw Response:", response.data);

        const postId = response.data.post_id;

        if (!postId) {
            console.log("⚠️ No Post ID returned");
            return;
        }

        console.log("Facebook Post ID:", postId);

        await db.query(
            `UPDATE campaigns 
             SET facebook_post_id=?, posted_facebook=1 
             WHERE id=?`,
            [postId, campaign.id]
        );

    } catch (error) {

        console.log(
            "Facebook Error:",
            error.response?.data || error.message
        );

    }

};




// =======================================
// INSTAGRAM POST
// =======================================
exports.postInstagram = async (campaign) => {

    try {

        const IG_ID = process.env.IG_BUSINESS_ID;
        const ACCESS_TOKEN = process.env.FB_ACCESS_TOKEN;
        const BASE_URL = process.env.BASE_URL;

        const imageUrl =
            `${BASE_URL}/uploads/${campaign.image}`;


        // Create Media
        const media = await axios.post(
            `https://graph.facebook.com/v18.0/${IG_ID}/media`,
            {
                image_url: imageUrl,
                caption: `
🚀 ${campaign.campaign_name}

Price: ₹${campaign.price}

Buy Now 👇
${BASE_URL}/marketplace.html?campaign=${campaign.id}

#Marketing #Campaign
`,
                access_token: ACCESS_TOKEN
            }
        );

        console.log("Instagram Media Created:", media.data.id);

        await new Promise(resolve => setTimeout(resolve, 5000));


        // Publish Media
        const publish = await axios.post(
            `https://graph.facebook.com/v18.0/${IG_ID}/media_publish`,
            {
                creation_id: media.data.id,
                access_token: ACCESS_TOKEN
            }
        );

        console.log("📸 Posted to Instagram");

        await db.query(
            `UPDATE campaigns 
             SET instagram_post_id=?, posted_instagram=1 
             WHERE id=?`,
            [publish.data.id, campaign.id]
        );

    } catch (error) {

        console.log(
            "Instagram Error:",
            error.response?.data || error.message
        );

    }

};


// =======================================
// FETCH INSTAGRAM INSIGHTS
// =======================================
exports.fetchInstagramInsights = async () => {

    try {

        console.log("Fetching Instagram insights...");

        const [campaigns] = await db.query(
            "SELECT id, instagram_post_id FROM campaigns WHERE posted_instagram=1"
        );

        for (const campaign of campaigns) {

            if (!campaign.instagram_post_id) continue;

            try {

                console.log("Fetching:", campaign.instagram_post_id);

                let likes = 0;
                let comments = 0;
                let shares = 0;
                let saves = 0;
                let views = 0;


                // ========================
                // BASIC POST DATA
                // ========================
                const postData = await axios.get(
                    `https://graph.facebook.com/v18.0/${campaign.instagram_post_id}`,
                    {
                        params: {
                            fields: "like_count,comments_count",
                            access_token: process.env.FB_ACCESS_TOKEN
                        }
                    }
                );

                likes =
                    postData.data?.like_count || 0;

                comments =
                    postData.data?.comments_count || 0;



                // ========================
                // INSIGHTS DATA
                // ========================
                const insights = await axios.get(
                    `https://graph.facebook.com/v18.0/${campaign.instagram_post_id}/insights`,
                    {
                        params: {
                            metric: "reach,saved,shares,total_interactions",
                            access_token: process.env.FB_ACCESS_TOKEN
                        }
                    }
                );


                insights.data.data.forEach(metric => {

                    if (metric.name === "reach")
                        views = metric.values[0].value;

                    if (metric.name === "shares")
                        shares = metric.values[0].value;

                    if (metric.name === "saved")
                        saves = metric.values[0].value;

                });



                // ========================
                // UPDATE DATABASE
                // ========================
                await db.query(
                    `UPDATE campaigns 
                     SET insta_views=?, 
                         insta_likes=?, 
                         insta_comments=?, 
                         insta_shares=?, 
                         insta_saves=? 
                     WHERE id=?`,
                    [
                        views,
                        likes,
                        comments,
                        shares,
                        saves,
                        campaign.id
                    ]
                );


                console.log(
                    `📸 Instagram Campaign ${campaign.id}
Views: ${views}
Likes: ${likes}
Comments: ${comments}
Shares: ${shares}
Saves: ${saves}`
                );


            } catch (campaignError) {

                console.log(
                    `❌ Instagram Campaign ${campaign.id} Error`,
                    campaignError.response?.data ||
                    campaignError.message
                );

            }

        }

    } catch (error) {

        console.log(
            "Instagram Insights Error",
            error.response?.data || error.message
        );

    }

};




// =======================================
// FETCH FACEBOOK INSIGHTS
// =======================================
exports.fetchFacebookInsights = async () => {

    try {

        console.log("Fetching Facebook insights...");

        const [campaigns] = await db.query(
            "SELECT id, facebook_post_id FROM campaigns WHERE posted_facebook=1"
        );

        for (const campaign of campaigns) {

            if (!campaign.facebook_post_id) continue;

            try {

                console.log("Fetching:", campaign.facebook_post_id);

                let views = 0;
                let clicks = 0;
                let likes = 0;
                let comments = 0;
                let shares = 0;


                // ========================
                // FETCH POST DATA
                // ========================
                const response = await axios.get(
                    `https://graph.facebook.com/v18.0/${campaign.facebook_post_id}`,
                    {
                        params: {
                            fields: "reactions.summary(true),comments.summary(true),shares",
                            access_token: process.env.FB_ACCESS_TOKEN
                        }
                    }
                );


                likes =
                    response.data?.reactions?.summary?.total_count || 0;

                comments =
                    response.data?.comments?.summary?.total_count || 0;

                shares =
                    response.data?.shares?.count || 0;


                // Optional: approximate views & clicks
                views = likes + comments + shares;
                clicks = comments + shares;


                await db.query(
                    `UPDATE campaigns 
                     SET views=?, clicks=?, likes=?, shares=?, comments=? 
                     WHERE id=?`,
                    [
                        views,
                        clicks,
                        likes,
                        shares,
                        comments,
                        campaign.id
                    ]
                );


                console.log(
                    `📊 Campaign ${campaign.id}
Views:${views}
Clicks:${clicks}
Likes:${likes}
Comments:${comments}
Shares:${shares}`
                );


            } catch (campaignError) {

                console.log(
                    `❌ Campaign ${campaign.id} Error`,
                    campaignError.response?.data ||
                    campaignError.message
                );

            }

        }

    } catch (error) {

        console.log(
            "Insights Error",
            error.response?.data || error.message
        );

    }

};

// // =======================================
// // TWITTER (X) POST
// // =======================================
// const { TwitterApi } = require("twitter-api-v2");

// exports.postTwitter = async (campaign) => {

//     try {

//         const BASE_URL = process.env.BASE_URL;

//         const campaignLink =
//             `${BASE_URL}/marketplace.html?campaign=${campaign.id}`;

//         const imageUrl =
//             `${BASE_URL}/uploads/${campaign.image}`;


//         const client = new TwitterApi({
//             appKey: process.env.TWITTER_API_KEY,
//             appSecret: process.env.TWITTER_API_SECRET,
//             accessToken: process.env.TWITTER_ACCESS_TOKEN,
//             accessSecret: process.env.TWITTER_ACCESS_SECRET,
//         });

//         const rwClient = client.readWrite;

//         // Upload image
//         const mediaId =
//             await rwClient.v1.uploadMedia(imageUrl);

//         // Tweet
//         const tweet = await rwClient.v2.tweet({
//             text: `🚀 ${campaign.campaign_name}

// Price: ₹${campaign.price}

// Buy Now 👇
// ${campaignLink}

// #Marketing #Campaign`,
//             media: {
//                 media_ids: [mediaId]
//             }
//         });

//         console.log("🐦 Posted to Twitter");

//         await db.query(
//             `UPDATE campaigns 
//              SET twitter_post_id=?, posted_twitter=1 
//              WHERE id=?`,
//             [tweet.data.id, campaign.id]
//         );

//     } catch (error) {

//         console.log(
//             "Twitter Error:",
//             error.response?.data || error.message
//         );

//     }

// };

// =======================================
// YOUTUBE POST
// =======================================
const fs = require("fs");
const { google } = require("googleapis");


exports.postYouTube = async (campaign, videoPath) => {

    try {

        const auth = new google.auth.OAuth2(
            process.env.YOUTUBE_CLIENT_ID,
            process.env.YOUTUBE_CLIENT_SECRET
        );

        auth.setCredentials({
            refresh_token: process.env.YOUTUBE_REFRESH_TOKEN
        });

        const youtube = google.youtube({
            version: "v3",
            auth
        });


        const BASE_URL = process.env.BASE_URL;

        const campaignLink =
            `${BASE_URL}/marketplace.html?campaign=${campaign.id}`;


        const response = await youtube.videos.insert({

            part: "snippet,status",

            requestBody: {
                snippet: {
                    title: campaign.campaign_name,
                    description: `
Price: ₹${campaign.price}

Buy Now:
${campaignLink}

#shorts #marketing
`,
                    tags: ["marketing", "campaign", "shorts"]
                },

                status: {
                    privacyStatus: "public"
                }

            },

            media: {
                body: fs.createReadStream(videoPath)
            }

        });
        const videoId = response.data.id;

        await db.query(
            `UPDATE campaigns 
SET youtube_video_id=?, posted_youtube=1 
WHERE id=?`,
            [
                videoId,
                campaign.id
            ]
        );

        console.log("▶️ Posted to YouTube Short");
        console.log("YouTube Video ID:", response.data.id);

    } catch (error) {

        console.log(
            "YouTube Error:",
            error.response?.data || error.message
        );

    }

};
exports.fetchYouTubeInsights = async () => {

    try {

        console.log("Fetching YouTube insights...");

        const auth = new google.auth.OAuth2(
            process.env.YOUTUBE_CLIENT_ID,
            process.env.YOUTUBE_CLIENT_SECRET
        );

        auth.setCredentials({
            refresh_token: process.env.YOUTUBE_REFRESH_TOKEN
        });

        const youtube = google.youtube({
            version: "v3",
            auth
        });

        const youtubeAnalytics = google.youtubeAnalytics({
            version: "v2",
            auth
        });

        // ✅ Generate Today's Date (Required by YouTube API)
        const today = new Date()
            .toISOString()
            .split("T")[0];

        // Get campaigns
        const [campaigns] = await db.query(
            "SELECT id, youtube_video_id FROM campaigns WHERE youtube_video_id IS NOT NULL"
        );

        for (const campaign of campaigns) {

            try {

                // Skip if no video id
                if (!campaign.youtube_video_id) continue;

                // Get Video Statistics
                const response = await youtube.videos.list({
                    part: "statistics",
                    id: campaign.youtube_video_id
                });

                // Handle missing video
                if (!response.data.items.length) {
                    console.log(
                        `YouTube Campaign ${campaign.id} - Video not found`
                    );
                    continue;
                }

                const stats = response.data.items[0].statistics;

                const views =
                    parseInt(stats.viewCount) || 0;

                const likes =
                    parseInt(stats.likeCount) || 0;

                const comments =
                    parseInt(stats.commentCount) || 0;


                // ✅ Get Shares from Analytics
                let shares = 0;

                try {

                    const analytics =
                        await youtubeAnalytics.reports.query({
                            ids: "channel==MINE",
                            startDate: "2020-01-01",
                            endDate: today,
                            metrics: "shares",
                            filters: `video==${campaign.youtube_video_id}`
                        });

                    shares =
                        analytics.data.rows?.[0]?.[0] || 0;

                } catch (analyticsError) {

                    console.log(
                        `Shares fetch failed for Campaign ${campaign.id}`,
                        analyticsError.message
                    );

                }


                // Update Database
                await db.query(
                    `UPDATE campaigns
                    SET youtube_views=?,
                        youtube_likes=?,
                        youtube_comments=?,
                        youtube_shares=?
                    WHERE id=?`,
                    [
                        views,
                        likes,
                        comments,
                        shares,
                        campaign.id
                    ]
                );


                console.log(`
▶️ YouTube Campaign ${campaign.id}
Views: ${views}
Likes: ${likes}
Comments: ${comments}
Shares: ${shares}
`);

            } catch (err) {

                console.log(
                    `YouTube Campaign ${campaign.id} error`,
                    err.message
                );

            }

        }

    } catch (error) {

        console.log(
            "YouTube Insights Error",
            error.message
        );

    }

};