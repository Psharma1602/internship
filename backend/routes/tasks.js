import express from 'express';
import { body, validationResult } from 'express-validator';
import Task from '../models/Task.js';
import Project from '../models/Project.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// Create Task
router.post('/', protect, [
  body('title').notEmpty().withMessage('Task title is required'),
  body('project').notEmpty().withMessage('Project ID is required')
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }

  try {
    const { title, description, project, assignee, priority, dueDate } = req.body;

    // Check if user is project member
    const projectData = await Project.findById(project);
    if (!projectData) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    const isMember = projectData.owner.toString() === req.userId || 
                     projectData.members.some(m => m.user.toString() === req.userId);
    
    if (!isMember) {
      return res.status(403).json({ success: false, message: 'Not a member of this project' });
    }

    const task = new Task({
      title,
      description,
      project,
      assignee,
      priority,
      dueDate,
      createdBy: req.userId
    });

    await task.save();
    await task.populate('assignee').populate('createdBy');
    
    res.status(201).json({ success: true, task });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get Dashboard Stats (must come before :id route)
router.get('/dashboard/stats', protect, async (req, res) => {
  try {
    const userProjects = await Project.find({ 
      $or: [
        { owner: req.userId },
        { 'members.user': req.userId }
      ]
    }).select('_id');

    const projectIds = userProjects.map(p => p._id);
    const tasks = await Task.find({
      project: { $in: projectIds }
    });

    const stats = {
      totalTasks: tasks.length,
      completedTasks: tasks.filter(t => t.status === 'Done').length,
      inProgressTasks: tasks.filter(t => t.status === 'In Progress').length,
      todoTasks: tasks.filter(t => t.status === 'Todo').length,
      overdueTasks: tasks.filter(t => new Date(t.dueDate) < new Date() && t.status !== 'Done').length
    };

    res.status(200).json({ success: true, stats });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get Tasks by Project
router.get('/project/:projectId', protect, async (req, res) => {
  try {
    const project = await Project.findById(req.params.projectId);
    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    const isMember = project.owner.toString() === req.userId || 
                     project.members.some(m => m.user.toString() === req.userId);
    
    if (!isMember) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    const tasks = await Task.find({ project: req.params.projectId })
      .populate('assignee')
      .populate('createdBy');
    
    res.status(200).json({ success: true, tasks });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get Task by ID
router.get('/:id', protect, async (req, res) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate('assignee')
      .populate('createdBy')
      .populate('project');
    
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    res.status(200).json({ success: true, task });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Update Task
router.put('/:id', protect, async (req, res) => {
  try {
    let task = await Task.findById(req.params.id);
    
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    // Check if user is project member or creator
    const project = await Project.findById(task.project);
    const isMember = project.owner.toString() === req.userId || 
                     project.members.some(m => m.user.toString() === req.userId);
    
    if (!isMember) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    const { title, description, assignee, status, priority, dueDate } = req.body;
    
    if (title) task.title = title;
    if (description) task.description = description;
    if (assignee !== undefined) task.assignee = assignee;
    if (status) task.status = status;
    if (priority) task.priority = priority;
    if (dueDate) task.dueDate = dueDate;
    
    task.updatedAt = Date.now();
    await task.save();
    await task.populate('assignee').populate('createdBy');
    
    res.status(200).json({ success: true, task });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Delete Task
router.delete('/:id', protect, async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    // Check if user is project owner or task creator
    const project = await Project.findById(task.project);
    if (project.owner.toString() !== req.userId && task.createdBy.toString() !== req.userId) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this task' });
    }

    await Task.deleteOne({ _id: req.params.id });
    res.status(200).json({ success: true, message: 'Task deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
