const mongoose = require('mongoose');

const ExpenseSchema = new mongoose.Schema({
    panchayatId: { type: mongoose.Schema.Types.ObjectId, ref: 'Panchayat', required: true },
    projectName: { type: String, required: true },
    category: { type: String, enum: ['Infrastructure', 'Water', 'Sanitation', 'Education', 'Other'], required: true },
    amountSpent: { type: Number, required: true },
    date: { type: Date, required: true },
    status: { type: String, enum: ['Planned', 'In Progress', 'Completed'], default: 'Planned' },
    description: String,
    images: [String] // Array of image URLs/paths
});

module.exports = mongoose.model('Expense', ExpenseSchema);
