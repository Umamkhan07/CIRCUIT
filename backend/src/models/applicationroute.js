
import { Router } from "express";
import Application from "../models/Application.js";
import Project from "../models/Project.js";

const router = Router();

// Student applies to a project
router.post("/", async (req, res) => {
  try {
    const {
      project,
      studentName,
      studentEmail,
      skills,
      message
    } = req.body;

    if (!project || !studentName || !studentEmail) {
      return res.status(400).json({
        message: "Project, student name and email are required"
      });
    }

    const existingProject = await Project.findById(project);

    if (!existingProject) {
      return res.status(404).json({
        message: "Project not found"
      });
    }

    const existingApplication = await Application.findOne({
      project,
      studentEmail: studentEmail.toLowerCase()
    });

    if (existingApplication) {
      return res.status(409).json({
        message: "You have already applied to this project"
      });
    }

    const application = await Application.create({
      project,
      studentName,
      studentEmail,
      skills: skills || [],
      message: message || ""
    });

    res.status(201).json(application);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Creator views applications for a project
router.get("/project/:projectId", async (req, res) => {
  try {
    const applications = await Application.find({
      project: req.params.projectId
    }).sort({ createdAt: -1 });

    res.json(applications);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Creator accepts or rejects an application
router.patch("/:id", async (req, res) => {
  try {
    const { status } = req.body;

    if (!["Accepted", "Rejected"].includes(status)) {
      return res.status(400).json({
        message: "Status must be Accepted or Rejected"
      });
    }

    const application = await Application.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );

    if (!application) {
      return res.status(404).json({
        message: "Application not found"
      });
    }

    res.json(application);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;