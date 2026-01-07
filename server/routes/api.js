const express = require('express');
const router = express.Router();

const Panchayat = require('../models/Panchayat');
const Fund = require('../models/Fund');
const Expense = require('../models/Expense');
const Material = require('../models/Material');
const User = require('../models/User');

const multer = require('multer');
const csv = require('csv-parser');
const xlsx = require('xlsx');
const jwt = require('jsonwebtoken');
const fs = require('fs');

const upload = multer({ dest: 'uploads/' });

const JWT_SECRET = process.env.JWT_SECRET || 'gramfund_secret_key';

const verifyToken = (req, res, next) => {
    const token = req.headers['authorization'];
    if (!token) return res.status(403).json({ message: 'No token provided' });

    jwt.verify(token.split(' ')[1], JWT_SECRET, (err, decoded) => {
        if (err) return res.status(401).json({ message: 'Unauthorized' });
        req.id = decoded.id;
        next();
    });
};

// --- Panchayat Routes ---

// Get all panchayats (for selection)
router.get('/panchayats', async (req, res) => {
    try {
        const panchayats = await Panchayat.find();
        res.json(panchayats);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Get dashboard data for a specific panchayat
// Get dashboard data for a specific panchayat
router.get('/panchayat/:id/dashboard', async (req, res) => {
    try {
        const { id } = req.params;
        const { year } = req.query;

        const query = { panchayatId: id };
        if (year) query.year = year;

        const funds = await Fund.find(query);
        // Recent expenses
        const expenses = await Expense.find({ panchayatId: id }).sort({ date: -1 }).limit(5);

        // Aggregate totals
        const allExpenses = await Expense.find({ panchayatId: id });
        const totalAllocated = funds.reduce((acc, curr) => acc + curr.totalAllocated, 0);
        const totalSpent = allExpenses.reduce((acc, curr) => acc + curr.amountSpent, 0);

        // Category-wise spending
        const categoryExpenses = allExpenses.reduce((acc, curr) => {
            acc[curr.category] = (acc[curr.category] || 0) + curr.amountSpent;
            return acc;
        }, {});

        res.json({
            totalAllocated,
            totalSpent,
            remaining: totalAllocated - totalSpent,
            categoryExpenses,
            funds,
            expenses
        });

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// --- Admin / Data Entry Routes ---

// Get Expenses with Filtering & Pagination (Protected)
router.get('/expenses', verifyToken, async (req, res) => {
    try {
        const { page = 1, limit = 10, search, category, status } = req.query;
        const query = {};

        if (search) query.projectName = { $regex: search, $options: 'i' };
        if (category) query.category = category;
        if (status) query.status = status;

        const expenses = await Expense.find(query)
            .sort({ date: -1 })
            .limit(limit * 1)
            .skip((page - 1) * limit)
            .populate('panchayatId', 'name');

        const count = await Expense.countDocuments(query);

        res.json({
            expenses,
            totalPages: Math.ceil(count / limit),
            currentPage: page
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Bulk Import Projects (Protected)
router.post('/upload/projects', verifyToken, upload.single('file'), async (req, res) => {
    if (!req.file) return res.status(400).json({ message: 'No file uploaded' });

    const results = [];
    const filePath = req.file.path;

    const processData = async (data) => {
        if (!data.projectName || !data.amountSpent) return;

        const panchayat = await Panchayat.findOne();

        const newExpense = new Expense({
            panchayatId: data.panchayatId || panchayat._id,
            projectName: data.projectName,
            category: data.category || 'Other',
            amountSpent: Number(data.amountSpent),
            date: data.date ? new Date(data.date) : new Date(),
            status: data.status || 'Planned',
            description: data.description || 'Imported project'
        });
        await newExpense.save();
    };

    try {
        if (req.file.mimetype === 'text/csv' || req.file.originalname.endsWith('.csv')) {
            fs.createReadStream(filePath)
                .pipe(csv())
                .on('data', (data) => results.push(data))
                .on('end', async () => {
                    for (const item of results) {
                        await processData(item);
                    }
                    fs.unlinkSync(filePath);
                    res.json({ message: 'CSV Imported successfully' });
                });
        } else {
            const workbook = xlsx.readFile(filePath);
            const sheetName = workbook.SheetNames[0];
            const data = xlsx.utils.sheet_to_json(workbook.Sheets[sheetName]);
            for (const item of data) {
                await processData(item);
            }
            fs.unlinkSync(filePath);
            res.json({ message: 'Excel Imported successfully' });
        }
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Add Fund
router.post('/funds', async (req, res) => {
    try {
        const newFund = new Fund(req.body);
        const savedFund = await newFund.save();
        res.status(201).json(savedFund);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// Add Expense
router.post('/expenses', async (req, res) => {
    try {
        const newExpense = new Expense(req.body);
        const savedExpense = await newExpense.save();
        res.status(201).json(savedExpense);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// Add Material
router.post('/materials', async (req, res) => {
    try {
        const newMaterial = new Material(req.body);
        const savedMaterial = await newMaterial.save();
        // Optionally update the total expense amount if logic dictates
        res.status(201).json(savedMaterial);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// Get Materials for an Expense
router.get('/expenses/:id/materials', async (req, res) => {
    try {
        const materials = await Material.find({ expenseId: req.params.id });
        res.json(materials);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Login (JWT)
router.post('/login', async (req, res) => {
    const { username, password } = req.body;
    try {
        const user = await User.findOne({ username });
        if (!user || user.password !== password) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        const token = jwt.sign({ id: user._id, role: user.role }, JWT_SECRET, { expiresIn: '1d' });

        res.json({
            success: true,
            token,
            user: { username: user.username, role: user.role, panchayatId: user.panchayatId }
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
