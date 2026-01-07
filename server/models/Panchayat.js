const mongoose = require('mongoose');

const PanchayatSchema = new mongoose.Schema({
    name: { type: String, required: true },
    district: { type: String, required: true },
    state: { type: String, required: true },
    code: { type: String, unique: true }, // Unique identifier if needed
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Panchayat', PanchayatSchema);
