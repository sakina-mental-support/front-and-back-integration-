const User = require("../models/User");
const Survey = require("../models/Survey");

const getRecommendations = async (userId) => {
  const user = await User.findById(userId);
  const survey = await Survey.findOne({ user: userId });

  if (!survey) {
    const error = new Error("Survey required before recommendations");
    error.statusCode = 400;
    throw error;
  }

  // دلوقتي placeholder logic
  let recommendations = [];

  if (user.isHighRisk) {
    recommendations.push("Consider talking to a professional");
  }

  if (survey.favoriteActivities?.length) {
    recommendations.push(
      `Try doing: ${survey.favoriteActivities[0]}`
    );
  }

  return {
    userStatus: {
      isHighRisk: user.isHighRisk,
    },
    surveyData: survey,
    recommendations,
  };
};

module.exports = {
  getRecommendations,
};