import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { Claim } from "../models/Claim.js";
import { Report } from "../models/Report.js";

const router = Router();

router.get("/", requireAuth, async (req, res, next) => {
  try {
    const reports = await Report.find({ reporter: req.user._id }).sort({ createdAt: -1 });
    const incomingClaims = await Claim.find({ report: { $in: reports.map((r) => r._id) } })
      .populate("claimant", "name studentId")
      .populate("report", "itemName type status location")
      .sort({ createdAt: -1 });
    const myClaims = await Claim.find({ claimant: req.user._id })
      .populate("report", "itemName type status location category date")
      .sort({ createdAt: -1 });

    res.json({
      user: { id: req.user._id, name: req.user.name, role: req.user.role, studentId: req.user.studentId },
      reports,
      incomingClaims,
      myClaims,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
