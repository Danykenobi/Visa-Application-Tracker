// adminDashboardController.js
const Visa = require("../models/visa");

exports.getAdminDashboardData = async (req, res) => {
  try {
    // Build a date 60 days ago
    const date60DaysAgo = new Date();
    date60DaysAgo.setDate(date60DaysAgo.getDate() - 60);

    // Count grouped by visa type across all users
    const totalRequests = await Visa.countDocuments({});
    const totalPVV = await Visa.countDocuments({ visaType: "PVV" });
    const totalSAWP = await Visa.countDocuments({ visaType: "SAWP" });
    const totalLPA = await Visa.countDocuments({ visaType: "LPA" });

    const totalLast60Days = await Visa.countDocuments({ createdAt: { $gte: date60DaysAgo } });
    const totalPVVLast60Days = await Visa.countDocuments({ visaType: "PVV", createdAt: { $gte: date60DaysAgo } });
    const totalSAWPLast60Days = await Visa.countDocuments({ visaType: "SAWP", createdAt: { $gte: date60DaysAgo } });
    const totalLPALast60Days = await Visa.countDocuments({ visaType: "LPA", createdAt: { $gte: date60DaysAgo } });

    const totalNotStarted = await Visa.countDocuments({ requestStatus: "Not Started" });
    const totalPending = await Visa.countDocuments({ requestStatus: "Pending" });
    const totalApproved = await Visa.countDocuments({ requestStatus: "Approved" });
    const totalRejected = await Visa.countDocuments({ requestStatus: "Rejected" });

    // Fetch last 5 visa requests from all users
    const lastFiveRequests = await Visa.find({}).sort({ createdAt: -1 }).limit(5);

    res.json({
      totalRequests,
      totalPVV,
      totalSAWP,
      totalLPA,
      totalLast60Days,
      totalPVVLast60Days,
      totalSAWPLast60Days,
      totalLPALast60Days,
      totalNotStarted,
      totalPending,
      totalApproved,
      totalRejected,
      lastFiveRequests,
    });
  } catch (err) {
    console.error("Error getting admin dashboard data", err);
    res.status(500).json({ message: "Server error getting admin dashboard data" });
  }
};
