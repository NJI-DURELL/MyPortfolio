const Project = require('../models/Project');
const { scrapeOGData } = require('../utils/scraper');

// GET /api/projects  — public
const getProjects = async (_req, res) => {
  try {
    const projects = await Project.find({ isVisible: true }).sort({ createdAt: -1 });
    return res.status(200).json({ success: true, data: projects });
  } catch (err) {
    console.error('[Projects] getProjects:', err.message);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// GET /api/projects/all  — admin: includes hidden projects
const getAllProjects = async (_req, res) => {
  try {
    const projects = await Project.find().sort({ createdAt: -1 });
    return res.status(200).json({ success: true, data: projects });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// POST /api/projects  — admin
const createProject = async (req, res) => {
  const { url } = req.body;

  if (!url) {
    return res.status(400).json({ success: false, message: 'URL is required.' });
  }

  let parsed;
  try {
    parsed = new URL(url);
  } catch {
    return res.status(400).json({ success: false, message: 'Invalid URL format.' });
  }

  if (!['http:', 'https:'].includes(parsed.protocol)) {
    return res.status(400).json({ success: false, message: 'URL must use http or https.' });
  }

  try {
    const og = await scrapeOGData(url);

    const project = await Project.create({
      title:           og.title       || parsed.hostname,
      url,
      previewImageUrl: og.image       || null,
      description:     og.description || '',
    });

    return res.status(201).json({ success: true, data: project });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ success: false, message: 'This URL already exists in the portfolio.' });
    }
    console.error('[Projects] createProject:', err.message);
    return res.status(500).json({ success: false, message: 'Failed to add project.' });
  }
};

// PATCH /api/projects/:id/toggle  — admin
const toggleVisibility = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found.' });
    }
    project.isVisible = !project.isVisible;
    await project.save();
    return res.status(200).json({ success: true, data: project });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// DELETE /api/projects/:id  — admin
const deleteProject = async (req, res) => {
  try {
    const project = await Project.findByIdAndDelete(req.params.id);
    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found.' });
    }
    return res.status(200).json({ success: true, message: 'Project deleted.' });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

module.exports = { getProjects, getAllProjects, createProject, toggleVisibility, deleteProject };
