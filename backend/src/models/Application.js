import mongoose from "mongoose";

const applicationSchema = new mongoose.Schema({
  project: { type: mongoose.Schema.Types.ObjectId, ref: "Project", required: true, index: true },
  student: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  studentName: { type: String, required: true, trim: true },
  studentEmail: { type: String, required: true, lowercase: true, trim: true },
  skills: { type: [String], default: [] },
  roleApplied: { type: String, default: "", trim: true, maxlength: 100 },
  weeklyAvailability: { type: Number, min: 1, max: 80 },
  message: { type: String, default: "", maxlength: 2000 },
  status: { type: String, enum: ["Pending", "Accepted", "Rejected"], default: "Pending" }
}, { timestamps: true });

applicationSchema.index({ project: 1, student: 1 }, { unique: true });

export default mongoose.model("Application", applicationSchema);
