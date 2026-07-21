const mongoose = require('mongoose');

const officerSchema = new mongoose.Schema({
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  id: { type: String, required: true },
  status: { type: String, enum: ['on_duty', 'off_duty'], default: 'off_duty' },
  latitude: { type: Number, default: null },
  longitude: { type: Number, default: null },
  current_incident_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Incident', default: null }
}, { timestamps: true });

module.exports = mongoose.model('Officer', officerSchema);