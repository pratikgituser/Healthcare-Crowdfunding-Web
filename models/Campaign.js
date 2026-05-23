const mongoose = require('mongoose');

const campaignSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  goal: { type: Number, required: true },
  raised: { type: Number, default: 0 },
  donors: { type: Number, default: 0 },
  image: { type: String, default: '' },
  status: { type: String, default: 'active' }
});

module.exports = mongoose.model('Campaign', campaignSchema);
