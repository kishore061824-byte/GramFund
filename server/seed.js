const mongoose = require('mongoose');
const Panchayat = require('./models/Panchayat');
const Fund = require('./models/Fund');
const Expense = require('./models/Expense');
const Material = require('./models/Material');

require('dotenv').config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/gramfund';

mongoose.connect(MONGO_URI)
    .then(() => {
        console.log('MongoDB Connected for Seeding');
        seedData();
    })
    .catch(err => console.error(err));

const seedData = async () => {
    try {
        await Panchayat.deleteMany({});
        await Fund.deleteMany({});
        await Expense.deleteMany({});
        await Material.deleteMany({});

        console.log('Cleared existing data...');

        // 1. Create Panchayats
        const panchayat1 = await new Panchayat({
            name: 'Rampur',
            district: 'Varanasi',
            state: 'Uttar Pradesh',
            code: 'UP-VAR-RAM-001'
        }).save();

        const panchayat2 = await new Panchayat({
            name: 'Lakshmipur',
            district: 'Thanjavur',
            state: 'Tamil Nadu',
            code: 'TN-THA-LAK-002'
        }).save();

        console.log('Created Panchayats');

        // 2. Create Funds for Rampur
        await new Fund({
            panchayatId: panchayat1._id,
            schemeName: 'MGNREGA',
            year: '2023-2024',
            totalAllocated: 500000,
            description: 'Funds for rural employment guarantee.'
        }).save();

        await new Fund({
            panchayatId: panchayat1._id,
            schemeName: 'Swachh Bharat Mission',
            year: '2023-2024',
            totalAllocated: 200000,
            description: 'Funds for sanitation projects.'
        }).save();

        // Funds for Lakshmipur
        await new Fund({
            panchayatId: panchayat2._id,
            schemeName: 'PMGSY (Roads)',
            year: '2023-2024',
            totalAllocated: 1200000,
            description: 'Prime Minister Gram Sadak Yojana'
        }).save();

        console.log('Created Funds');

        // 3. Create Expenses for Rampur
        const roadExpense = await new Expense({
            panchayatId: panchayat1._id,
            projectName: 'Village Road Repair',
            category: 'Infrastructure',
            amountSpent: 150000,
            date: new Date('2023-05-10'),
            status: 'Completed',
            description: 'Repairing the main road connecting to the highway.'
        }).save();

        const waterExpense = await new Expense({
            panchayatId: panchayat1._id,
            projectName: 'Well Construction',
            category: 'Water',
            amountSpent: 80000,
            date: new Date('2023-08-15'),
            status: 'In Progress',
            description: 'Digging a new community well.'
        }).save();

        // Expenses for Lakshmipur
        const roadExpenseTN = await new Expense({
            panchayatId: panchayat2._id,
            projectName: 'New Road Laying',
            category: 'Infrastructure',
            amountSpent: 800000,
            date: new Date('2023-09-20'),
            status: 'In Progress',
            description: 'Laying a new tar road.'
        }).save();

        console.log('Created Expenses');

        // 4. Create Materials for Rampur Road Project
        await new Material({
            expenseId: roadExpense._id,
            materialName: 'Cement',
            quantity: 100,
            unit: 'Bags',
            unitCost: 400,
            marketPrice: 380, // Slightly higher purchase price
            totalCost: 40000,
            vendorName: 'Local Hardware Store'
        }).save();

        await new Material({
            expenseId: roadExpense._id,
            materialName: 'Sand',
            quantity: 5,
            unit: 'Trucks',
            unitCost: 5000,
            marketPrice: 4800,
            totalCost: 25000,
            vendorName: 'River Sand Suppliers'
        }).save();

        await new Material({
            expenseId: roadExpenseTN._id,
            materialName: 'Tar',
            quantity: 50,
            unit: 'Barrels',
            unitCost: 2000,
            marketPrice: 1900,
            totalCost: 100000,
            vendorName: 'Highway Suppliers'
        }).save();

        console.log('Created Materials');

        console.log('Database Seeded Successfully');
        mongoose.connection.close();
    } catch (err) {
        console.error(err);
        mongoose.connection.close();
    }
};
