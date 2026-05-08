const express = require('express');
const Complaint = require('../models/Complaint');
const jwt = require('jsonwebtoken');
const axios = require('axios'); // For communicating with AI service

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'super_secret_key_vop';
const AI_SERVICE_URL = 'http://localhost:8000'; // Default FastAPI port

// Middleware to protect routes
const auth = (req, res, next) => {
  const token = req.header('Authorization');
  if (!token) return res.status(401).json({ error: 'No token, authorization denied' });
  try {
    const decoded = jwt.verify(token.replace('Bearer ', ''), JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    res.status(401).json({ error: 'Token is not valid' });
  }
};

// Create Complaint (Citizen)
router.post('/', auth, async (req, res) => {
  try {
    const { title, description, location } = req.body;
    
    // Call AI Microservice for Category, Priority, and Sentiment
    let category = 'Other';
    let priority = 'Medium';
    let sentiment = 'Neutral';

    try {
      const aiCategoryRes = await axios.post(`${AI_SERVICE_URL}/predict/category`, { text: description });
      const aiPriorityRes = await axios.post(`${AI_SERVICE_URL}/predict/priority`, { text: description });
      const aiSentimentRes = await axios.post(`${AI_SERVICE_URL}/predict/sentiment`, { text: description });
      
      category = aiCategoryRes.data.category;
      priority = aiPriorityRes.data.priority;
      sentiment = aiSentimentRes.data.sentiment;
    } catch (aiErr) {
      console.warn('AI Service unavailable. Using defaults.', aiErr.message);
    }

    const complaint = new Complaint({
      citizenId: req.user.id,
      title,
      description,
      location,
      category,
      priority,
      sentiment,
      assignedDepartment: category, // Basic mapping: assign to department with name == category
      timeline: [{ status: 'Pending', notes: 'Complaint submitted' }]
    });

    await complaint.save();
    
    // Emit socket event to notify admins and specific department
    const io = req.app.get('io');
    io.emit('newComplaint', complaint);

    res.status(201).json(complaint);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get Complaints
router.get('/', auth, async (req, res) => {
  try {
    let query = {};
    if (req.user.role === 'Citizen') {
      query.citizenId = req.user.id;
    } else if (req.user.role === 'Department') {
      query.assignedDepartment = req.user.departmentName;
    }
    
    const complaints = await Complaint.find(query).sort({ createdAt: -1 }).populate('citizenId', 'name email');
    res.json(complaints);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update Complaint Status (Department / Admin)
router.put('/:id/status', auth, async (req, res) => {
  try {
    if (req.user.role === 'Citizen') return res.status(403).json({ error: 'Not authorized' });

    const { status, notes } = req.body;
    const complaint = await Complaint.findById(req.params.id);
    
    if (!complaint) return res.status(404).json({ error: 'Complaint not found' });
    
    complaint.status = status;
    complaint.timeline.push({ status, notes, timestamp: new Date() });
    await complaint.save();

    // Emit socket event to specific user room (citizen's ID)
    const io = req.app.get('io');
    io.to(complaint.citizenId.toString()).emit('statusUpdated', complaint);

    res.json(complaint);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Reassign Complaint (Admin)
router.put('/:id/assign', auth, async (req, res) => {
  try {
    if (req.user.role !== 'Admin') return res.status(403).json({ error: 'Not authorized' });

    const { department } = req.body;
    const complaint = await Complaint.findById(req.params.id);
    
    if (!complaint) return res.status(404).json({ error: 'Complaint not found' });
    
    complaint.assignedDepartment = department;
    complaint.timeline.push({ status: complaint.status, notes: `Reassigned to ${department} by Admin`, timestamp: new Date() });
    await complaint.save();

    res.json(complaint);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete Complaint (Admin)
router.delete('/:id', auth, async (req, res) => {
  try {
    if (req.user.role !== 'Admin') return res.status(403).json({ error: 'Not authorized' });

    const complaint = await Complaint.findByIdAndDelete(req.params.id);
    if (!complaint) return res.status(404).json({ error: 'Complaint not found' });

    res.json({ message: 'Complaint deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
