const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
    username: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { type: String, enum: ['admin', 'panchayat_offical'], default: 'panchayat_offical' },
    panchayatId: { type: mongoose.Schema.Types.ObjectId, ref: 'Panchayat' } // If linked to specific panchayat
});

module.exports = mongoose.model('User', UserSchema);
