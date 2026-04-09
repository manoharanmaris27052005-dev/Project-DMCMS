const cron = require("node-cron");
const socialService = require("../services/social.service");

cron.schedule("* * * * *", async () => {

console.log("Fetching Social Insights...");

await socialService.fetchFacebookInsights();

await socialService.fetchInstagramInsights();

await socialService.fetchYouTubeInsights();
});