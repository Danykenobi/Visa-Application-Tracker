// dashboardController.js
const Visa = require("../models/visa");
const { Types } = require("mongoose");

exports.getDashboardData = async (req, res) => {
  try {
    const userId = req.user.id;
    const userObjectId = new Types.ObjectId(String(userId));

    // Build a date 60 days ago
    const date60DaysAgo = new Date();
    date60DaysAgo.setDate(date60DaysAgo.getDate() - 60);

    // Fetch counts grouped by visaType and status, and totals filtered by date for last 60 days

    const totalRequests = await Visa.countDocuments({ userId: userObjectId });
    const totalPVV = await Visa.countDocuments({ userId: userObjectId, visaType: "PVV" });
    const totalSAWP = await Visa.countDocuments({ userId: userObjectId, visaType: "SAWP" });
    const totalLPA = await Visa.countDocuments({ userId: userObjectId, visaType: "LPA" });

    const totalLast60Days = await Visa.countDocuments({ userId: userObjectId, createdAt: { $gte: date60DaysAgo } });
    const totalPVVLast60Days = await Visa.countDocuments({ userId: userObjectId, visaType: "PVV", createdAt: { $gte: date60DaysAgo } });
    const totalSAWPLast60Days = await Visa.countDocuments({ userId: userObjectId, visaType: "SAWP", createdAt: { $gte: date60DaysAgo } });
    const totalLPALast60Days = await Visa.countDocuments({ userId: userObjectId, visaType: "LPA", createdAt: { $gte: date60DaysAgo } });

    const totalNotStarted = await Visa.countDocuments({ userId: userObjectId, requestStatus: "Not Started" });
    const totalPending = await Visa.countDocuments({ userId: userObjectId, requestStatus: "Pending" });
    const totalApproved = await Visa.countDocuments({ userId: userObjectId, requestStatus: "Approved" });
    const totalRejected = await Visa.countDocuments({ userId: userObjectId, requestStatus: "Rejected" });

    const AllRequests = await Visa.find({ userId: userObjectId }).sort({ createdAt: -1 });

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
      AllRequests,
    });
  } catch (err) {
    console.error("Error getting dashboard data", err);
    res.status(500).json({ message: "Server error getting dashboard data" });
  }
};
