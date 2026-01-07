const mongoose = require('mongoose');

const MaterialSchema = new mongoose.Schema({
    expenseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Expense', required: true },
    materialName: { type: String, required: true }, // Cement, Sand, etc.
    quantity: { type: Number, required: true },
    unit: { type: String, required: true }, // Bags, Tons, etc.
    unitCost: { type: Number, required: true },
    marketPrice: { type: Number, required: true }, // For comparison
    totalCost: { type: Number, required: true },
    vendorName: String,
    purchaseDate: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Material', MaterialSchema);
