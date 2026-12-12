import mongoose from "mongoose";

const taskSchema = new mongoose.Schema({
  project: { type: mongoose.Schema.Types.ObjectId, ref: "Project", required: true },
  title: { type: String, required: true, trim: true },
  assignee: { type: String, default: "Unassigned" },
  status: { type: String, enum: ["To Do", "In Progress", "Done"], default: "To Do" }
}, { timestamps: true });

export default mongoose.model("Task", taskSchema);
