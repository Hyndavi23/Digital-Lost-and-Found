import mongoose from "mongoose";
import { CLAIM_STATUSES } from "../utils/constants.js";

const claimSchema = new mongoose.Schema(
  {
    report: { type: mongoose.Schema.Types.ObjectId, ref: "Report", required: true },
    claimant: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    message: { type: String, required: true, trim: true, maxlength: 1000 },
    ownershipProof: { type: String, required: true, trim: true, maxlength: 1000 },
    status: { type: String, enum: CLAIM_STATUSES, default: "pending", index: true },
    ownerResponse: { type: String, default: "", maxlength: 1000 },
    resolvedAt: { type: Date },
  },
  { timestamps: true }
);

claimSchema.index({ report: 1, claimant: 1 }, { unique: true });

export const Claim = mongoose.model("Claim", claimSchema);
