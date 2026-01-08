const express = require("express");
const { protect } = require("../middleware/adminAuthMiddleware");
const { getAdminDashboardData } = require("../controllers/adminDashboardController");

const router = express.Router();

router.get("/", protect, getAdminDashboardData);

module.exports = router;