import { Router } from "express";
import { requireAuth, signToken } from "../middleware/auth.js";
import { User } from "../models/User.js";
import { sanitizeUser, validateLogin, validateRegistration } from "../utils/validation.js";

const router = Router();

router.post("/register", async (req, res, next) => {
  try {
    const errors = validateRegistration(req.body);
    if (errors.length) return res.status(400).json({ message: errors[0], errors });

    const existing = await User.findOne({ email: req.body.email.toLowerCase().trim() });
    if (existing) return res.status(409).json({ message: "An account with this email already exists." });

    const user = await User.create({
      name: req.body.name.trim(),
      email: req.body.email.toLowerCase().trim(),
      password: req.body.password,
      studentId: req.body.studentId.trim(),
      phone: (req.body.phone || "").trim(),
    });
    const token = signToken(user);
    res.status(201).json({ token, user: sanitizeUser(user) });
  } catch (err) {
    next(err);
  }
});

router.post("/login", async (req, res, next) => {
  try {
    const errors = validateLogin(req.body);
    if (errors.length) return res.status(400).json({ message: errors[0], errors });

    const user = await User.findOne({ email: req.body.email.toLowerCase().trim() }).select("+password");
    if (!user || !(await user.comparePassword(req.body.password))) {
      return res.status(401).json({ message: "Incorrect email or password." });
    }
    const token = signToken(user);
    const safe = user.toObject();
    delete safe.password;
    res.json({ token, user: safe });
  } catch (err) {
    next(err);
  }
});

router.get("/me", requireAuth, (req, res) => {
  res.json({ user: sanitizeUser(req.user) });
});

export default router;
