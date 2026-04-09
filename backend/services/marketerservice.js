const marketerRepository = require("../repositories/marketerrepository");

exports.createCampaign = async (campaignData) => {
  return await marketerRepository.createCampaign(campaignData);
};

exports.getDashboard = async (marketerId) => {

const data = await marketerRepository.getMarketerDashboard(marketerId);

return {

totalCampaigns: Number(data.summary.totalCampaigns) || 0,
approved: Number(data.summary.approved) || 0,
pending: Number(data.summary.pending) || 0,
rejected: Number(data.summary.rejected) || 0,
expired: Number(data.summary.expired) || 0,

// Facebook
views: Number(data.summary.views) || 0,
clicks: Number(data.summary.clicks) || 0,
likes: Number(data.summary.likes) || 0,
shares: Number(data.summary.shares) || 0,
comments: Number(data.summary.comments) || 0,

// Instagram
insta_views: Number(data.summary.insta_views) || 0,
insta_likes: Number(data.summary.insta_likes) || 0,
insta_shares: Number(data.summary.insta_shares) || 0,
insta_comments: Number(data.summary.insta_comments) || 0,

campaigns: data.campaigns

};

};


exports.getMyCampaigns = async (marketerId) => {

const campaigns = await marketerRepository.getMyCampaigns(marketerId);

return campaigns;

};