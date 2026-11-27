import mongoose from "mongoose";
import {
  CATEGORIES,
  CONTACT_PREFERENCES,
  REPORT_STATUSES,
  REPORT_TYPES,
} from "../utils/constants.js";

const reportSchema = new mongoose.Schema(
  {
    type: { type: String, enum: REPORT_TYPES, required: true, index: true },
    itemName: { type: String, required: true, trim: true, maxlength: 120 },
    category: { type: String, enum: CATEGORIES, required: true, index: true },
    description: { type: String, required: true, trim: true, maxlength: 2000 },
    date: { type: Date, required: true, index: true },
    location: { type: String, required: true, trim: true, maxlength: 120, index: true },
    photoPath: { type: String, default: "" },
    contactPreference: {
      type: String,
      enum: CONTACT_PREFERENCES,
      default: "in-app",
    },
    status: { type: String, enum: REPORT_STATUSES, default: "open", index: true },
    reporter: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    privateNotes: { type: String, default: "", maxlength: 1000 },
  },
  { timestamps: true }
);

reportSchema.index({ itemName: "text", description: "text", location: "text" });

export const Report = mongoose.model("Report", reportSchema);
