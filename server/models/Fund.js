const mongoose = require('mongoose');

const FundSchema = new mongoose.Schema({
    panchayatId: { type: mongoose.Schema.Types.ObjectId, ref: 'Panchayat', required: true },
    schemeName: { type: String, required: true }, // e.g., MGNREGA, PMGSY
    year: { type: String, required: true }, // e.g., "2023-2024"
    totalAllocated: { type: Number, required: true },
    releaseDate: { type: Date, default: Date.now },
    description: String
});

module.exports = mongoose.model('Fund', FundSchema);
