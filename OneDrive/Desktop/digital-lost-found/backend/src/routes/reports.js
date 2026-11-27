import { Router } from "express";
import { optionalAuth, requireAuth } from "../middleware/auth.js";
import { uploadPhoto } from "../middleware/upload.js";
import { Claim } from "../models/Claim.js";
import { Report } from "../models/Report.js";
import { CATEGORIES, REPORT_TYPES } from "../utils/constants.js";
import { rankPossibleMatches } from "../utils/matches.js";
import { publicReport, validateReport } from "../utils/validation.js";

const router = Router();

function photoUrl(req, report) {
  if (!report.photoPath) return "";
  return `${req.protocol}://${req.get("host")}/uploads/${report.photoPath}`;
}

function shapeReport(req, report, extras = {}) {
  const isOwner = req.user && String(report.reporter?._id || report.reporter) === String(req.user._id);
  const body = publicReport(report, { includePrivate: Boolean(isOwner) });
  return {
    ...body,
    photoUrl: photoUrl(req, report),
    isOwner: Boolean(isOwner),
    ...extras,
  };
}

router.get("/meta", (_req, res) => {
  res.json({ categories: CATEGORIES, types: REPORT_TYPES });
});

router.get("/", optionalAuth, async (req, res, next) => {
  try {
    const { q, category, type, location, from, to, status } = req.query;
    const filter = {};
    if (category && CATEGORIES.includes(category)) filter.category = category;
    if (type && REPORT_TYPES.includes(type)) filter.type = type;
    if (location) filter.location = new RegExp(String(location).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    if (status) filter.status = status;
    if (from || to) {
      filter.date = {};
      if (from) filter.date.$gte = new Date(from);
      if (to) filter.date.$lte = new Date(to);
    }
    if (q) {
      const safe = String(q).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.$or = [
        { itemName: new RegExp(safe, "i") },
        { description: new RegExp(safe, "i") },
        { location: new RegExp(safe, "i") },
      ];
    }

    const reports = await Report.find(filter)
      .populate("reporter", "name role")
      .sort({ createdAt: -1 })
      .limit(60);

    res.json({ reports: reports.map((r) => shapeReport(req, r)) });
  } catch (err) {
    next(err);
  }
});

router.get("/:id/matches", optionalAuth, async (req, res, next) => {
  try {
    const source = await Report.findById(req.params.id);
    if (!source) return res.status(404).json({ message: "Report not found." });
    const opposite = source.type === "lost" ? "found" : "lost";
    const candidates = await Report.find({
      _id: { $ne: source._id },
      type: opposite,
      status: { $in: ["open", "claim_pending", "verified"] },
    }).populate("reporter", "name role");
    const ranked = rankPossibleMatches(source, candidates);
    res.json({
      disclaimer: "These are automated suggestions only, not confirmed matches.",
      matches: ranked.map((row) => ({
        ...shapeReport(req, row.report),
        matchScore: row.score,
        suggestionLabel: row.suggestionLabel,
      })),
    });
  } catch (err) {
    next(err);
  }
});

router.get("/:id", optionalAuth, async (req, res, next) => {
  try {
    const report = await Report.findById(req.params.id).populate("reporter", "name role");
    if (!report) return res.status(404).json({ message: "Report not found." });
    const isOwner = req.user && String(report.reporter._id) === String(req.user._id);
    const claims = isOwner
      ? await Claim.find({ report: report._id }).populate("claimant", "name studentId")
      : [];
    const myClaim = req.user
      ? await Claim.findOne({ report: report._id, claimant: req.user._id })
      : null;
    res.json({
      report: shapeReport(req, report),
      claims: isOwner ? claims : undefined,
      myClaim,
    });
  } catch (err) {
    next(err);
  }
});

router.post("/", requireAuth, (req, res, next) => {
  uploadPhoto(req, res, (err) => {
    if (err) return next(err);
    createReport(req, res, next);
  });
});

async function createReport(req, res, next) {
  try {
    const errors = validateReport(req.body);
    if (errors.length) return res.status(400).json({ message: errors[0], errors });
    const report = await Report.create({
      type: req.body.type,
      itemName: req.body.itemName.trim(),
      category: req.body.category,
      description: req.body.description.trim(),
      date: req.body.date,
      location: req.body.location.trim(),
      contactPreference: req.body.contactPreference || "in-app",
      photoPath: req.file ? req.file.filename : "",
      reporter: req.user._id,
      privateNotes: (req.body.privateNotes || "").trim(),
    });
    await report.populate("reporter", "name role");
    res.status(201).json({ report: shapeReport(req, report) });
  } catch (err) {
    next(err);
  }
}

router.patch("/:id", requireAuth, async (req, res, next) => {
  try {
    const report = await Report.findById(req.params.id);
    if (!report) return res.status(404).json({ message: "Report not found." });
    if (String(report.reporter) !== String(req.user._id) && req.user.role !== "campus_security") {
      return res.status(403).json({ message: "You can only update your own reports." });
    }
    const allowed = ["itemName", "description", "location", "category", "date", "contactPreference", "privateNotes"];
    for (const key of allowed) {
      if (req.body[key] !== undefined) report[key] = req.body[key];
    }
    const errors = validateReport({
      type: report.type,
      itemName: report.itemName,
      category: report.category,
      description: report.description,
      date: report.date,
      location: report.location,
      contactPreference: report.contactPreference,
    });
    if (errors.length) return res.status(400).json({ message: errors[0], errors });
    await report.save();
    await report.populate("reporter", "name role");
    res.json({ report: shapeReport(req, report) });
  } catch (err) {
    next(err);
  }
});

router.post("/:id/returned", requireAuth, async (req, res, next) => {
  try {
    const report = await Report.findById(req.params.id);
    if (!report) return res.status(404).json({ message: "Report not found." });
    const isOwner = String(report.reporter) === String(req.user._id);
    const isSecurity = req.user.role === "campus_security";
    if (!isOwner && !isSecurity) {
      return res.status(403).json({ message: "Only the report owner or campus security can mark an item returned." });
    }
    report.status = "returned";
    await report.save();
    await Claim.updateMany(
      { report: report._id, status: { $in: ["pending", "approved"] } },
      { status: "completed", resolvedAt: new Date() }
    );
    await report.populate("reporter", "name role");
    res.json({ report: shapeReport(req, report) });
  } catch (err) {
    next(err);
  }
});

export default router;
