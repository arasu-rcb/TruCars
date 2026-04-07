const mongoose = require('mongoose');

const rtoSchema = new mongoose.Schema({
  state: {
    type: String,
    required: true
  },
  district: {
    type: String,
    required: true
  },
  rtoCode: {
    type: String,
    required: true,
    unique: true
  },
  officeName: {
    type: String
  },
  area: {
    type: String
  }
});

module.exports = mongoose.model('RTO', rtoSchema);