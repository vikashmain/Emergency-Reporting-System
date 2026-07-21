const mongoose = require('mongoose');
const incidentSchema = new mongoose.Schema({
  type: { type: String, required: true },
  photo_url: { type: String, default: null },
  description: { type: String },
  latitude: { type: Number, required: true },
  longitude: { type: Number, required: true },
  status: { type: String, enum: ['Pending', 'Assigned', 'In Progress', 'Resolved'], default: 'Pending' },
  assigned_officer_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Officer', default: null },
  assigned_at: { type: Date, default: null },
  // ✅ NEW FIELDS FOR TRACKING & ANONYMITY
  reported_by: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  is_anonymous: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model('Incident', incidentSchema);