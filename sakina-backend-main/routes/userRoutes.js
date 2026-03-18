const express = require("express");
const router = express.Router();
const { body, validationResult } = require("express-validator");
const authMiddleware = require("../middleware/authMiddleware");
const userService = require("../services/userService");

// Validation middleware to check for errors
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const error = new Error(errors.array()[0].msg);
    error.statusCode = 400;
    return next(error);
  }
  next();
};

// REGISTER
router.post(
  "/register",
  [
    body("name").notEmpty().withMessage("Name is required").trim(),
    body("email").isEmail().withMessage("Please enter a valid email").normalizeEmail(),
    body("password").isLength({ min: 8 }).withMessage("Password must be at least 8 characters long")
  ],
  validate,
  async (req, res, next) => {
    try {
      const { name, email, password } = req.body;

      const result = await userService.registerUser(
        name,
        email,
        password
      );

      res.status(201).json({
        success: true,
        ...result,
      });

    } catch (error) {
      next(error);
    }
  }
);

// LOGIN
router.post(
  "/login",
  [
    body("email").isEmail().withMessage("Please enter a valid email").normalizeEmail(),
    body("password").notEmpty().withMessage("Password is required")
  ],
  validate,
  async (req, res, next) => {
    try {
      const { email, password } = req.body;

      const result = await userService.loginUser(email, password);

      res.json({
        success: true,
        ...result,
      });

    } catch (error) {
      next(error);
    }
  }
);

// PROFILE
router.get("/profile", authMiddleware, async (req, res, next) => {
  try {
    const user = await userService.getUserProfile(req.user.id);

    res.json({
      success: true,
      data: user,
    });

  } catch (error) {
    next(error);
  }
});

module.exports = router;