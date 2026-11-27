import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { Claim } from "../models/Claim.js";
import { Report } from "../models/Report.js";
import { User } from "../models/User.js";
import { validateClaim } from "../utils/validation.js";

const router = Router();

router.post("/", requireAuth, async (req, res, next) => {
  try {
    const errors = validateClaim(req.body);
    if (errors.length) return res.status(400).json({ message: errors[0], errors });
    const report = await Report.findById(req.body.reportId);
    if (!report) return res.status(404).json({ message: "Report not found." });
    if (String(report.reporter) === String(req.user._id)) {
      return res.status(400).json({ message: "You cannot claim your own report." });
    }
    if (["returned", "closed"].includes(report.status)) {
      return res.status(400).json({ message: "This item is no longer available to claim." });
    }

    const existing = await Claim.findOne({ report: report._id, claimant: req.user._id });
    if (existing) return res.status(409).json({ message: "You already submitted a claim for this item." });

    const claim = await Claim.create({
      report: report._id,
      claimant: req.user._id,
      message: req.body.message.trim(),
      ownershipProof: req.body.ownershipProof.trim(),
    });
    report.status = "claim_pending";
    await report.save();
    res.status(201).json({ claim });
  } catch (err) {
    next(err);
  }
});

router.patch("/:id", requireAuth, async (req, res, next) => {
  try {
    const claim = await Claim.findById(req.params.id).populate("report");
    if (!claim) return res.status(404).json({ message: "Claim not found." });
    const report = claim.report;
    const isOwner = String(report.reporter) === String(req.user._id);
    const isSecurity = req.user.role === "campus_security";
    const isClaimant = String(claim.claimant) === String(req.user._id);

    const { action, ownerResponse } = req.body;

    if (action === "approve" || action === "reject") {
      if (!isOwner && !isSecurity) {
        return res.status(403).json({ message: "Only the report owner can review this claim." });
      }
      claim.status = action === "approve" ? "approved" : "rejected";
      claim.ownerResponse = (ownerResponse || "").trim();
      claim.resolvedAt = action === "reject" ? new Date() : undefined;
      await claim.save();
      if (action === "approve") {
        report.status = "verified";
        await report.save();
        await Claim.updateMany(
          { report: report._id, _id: { $ne: claim._id }, status: "pending" },
          { status: "rejected", ownerResponse: "Another claim was approved.", resolvedAt: new Date() }
        );
      } else {
        const pending = await Claim.countDocuments({ report: report._id, status: "pending" });
        if (!pending && report.status === "claim_pending") {
          report.status = "open";
          await report.save();
        }
      }
    } else if (action === "complete") {
      if (!isOwner && !isSecurity && !isClaimant) {
        return res.status(403).json({ message: "Not allowed to complete this recovery." });
      }
      if (claim.status !== "approved") {
        return res.status(400).json({ message: "Only an approved claim can be marked recovered." });
      }
      claim.status = "completed";
      claim.resolvedAt = new Date();
      report.status = "returned";
      await claim.save();
      await report.save();
    } else {
      return res.status(400).json({ message: "Unknown action." });
    }

    const populated = await Claim.findById(claim._id)
      .populate("claimant", "name studentId")
      .populate("report");
    const payload = populated.toObject();
    if (payload.status === "approved" || payload.status === "completed") {
      const owner = await User.findById(report.reporter).select("name email role");
      payload.handoff = {
        method: report.contactPreference,
        note:
          report.contactPreference === "campus-security"
            ? "Collect the item at the Campus Security Desk after showing your student ID."
            : report.contactPreference === "email-after-approval"
              ? "The report owner can now share a campus email privately through the dashboard."
              : "Continue coordination in the app. Contact details stay private until both sides agree.",
        ownerName: owner?.name,
        ownerEmail:
          report.contactPreference === "email-after-approval" && (isOwner || isClaimant || isSecurity)
            ? owner?.email
            : undefined,
      };
    }
    res.json({ claim: payload });
  } catch (err) {
    next(err);
  }
});

export default router;
