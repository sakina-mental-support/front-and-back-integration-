const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const moodService = require("../services/moodService");

// CREATE MOOD
router.post("/", authMiddleware, async (req, res, next) => {
  try {
    const { moodLevel, note } = req.body;

    const result = await moodService.createMood(
      req.user.id,
      moodLevel,
      note
    );

    res.status(201).json({
      success: true,
      message: "Mood saved successfully ✅",
      data: result,
    });

  } catch (error) {
    next(error);
  }
});

// GET MOODS
router.get("/", authMiddleware, async (req, res, next) => {
  try {
    const moods = await moodService.getUserMoods(req.user.id);

    res.json({
      success: true,
      data: moods,
    });

  } catch (error) {
    next(error);
  }
});

module.exports = router;