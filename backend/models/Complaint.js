const mongoose = require('mongoose');

const complaintSchema = new mongoose.Schema({
  citizenId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  description: { type: String, required: true },
  category: { type: String }, // e.g. Roads, Electricity
  priority: { type: String }, // e.g. Low, Medium, High, Critical
  sentiment: { type: String }, // e.g. Positive, Neutral, Negative
  status: { type: String, enum: ['Pending', 'In Progress', 'Resolved'], default: 'Pending' },
  assignedDepartment: { type: String }, // Maps to departmentName
  imageUrl: { type: String },
  location: { type: String },
  timeline: [{
    status: String,
    timestamp: { type: Date, default: Date.now },
    notes: String
  }]
}, { timestamps: true });

module.exports = mongoose.model('Complaint', complaintSchema);
