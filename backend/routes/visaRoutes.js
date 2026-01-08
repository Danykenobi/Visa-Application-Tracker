const express = require("express");
const {
    addVisaReq,
    getAllVisaReq,
    deleteVisaReq,
    downloadVisaExcel
} = require("../controllers/visaController");
const { protect } = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

const router = express.Router();

router.post("/add", protect, upload.fields([
    { name: "cvUpload", maxCount: 1 },
    { name: "photoUpload", maxCount: 1 },
    { name: "passportCopyUpload", maxCount: 1 },
    { name: "voeLetterUpload", maxCount: 1 },
    { name: "idCardUpload", maxCount: 1 }
]), addVisaReq);
router.get("/get", protect, getAllVisaReq);
router.get("/downloadexcel", protect, downloadVisaExcel);
router.delete("/:id", protect, deleteVisaReq);

module.exports = router;