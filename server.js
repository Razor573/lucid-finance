import express from 'express';
import session from 'express-session';
import cookieParser from 'cookie-parser';
import multer from 'multer';
import { parse as parseCsv } from 'csv-parse/sync';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(cookieParser('dev-secret-key'));
app.use(session({
    secret: process.env.SESSION_SECRET || 'dev-session-secret-lucid-finance',
    resave: false,
    saveUninitialized: false,
    cookie: { secure: false, maxAge: 24 * 60 * 60 * 1000 }
}));

// Static files
app.use('/static', express.static(path.join(__dirname, 'static')));
app.use(express.static(path.join(__dirname, 'static')));

// Flash message middleware
app.use((req, res, next) => {
    if (!req.session.messages) req.session.messages = [];
    res.locals.messages = req.session.messages;
    req.session.messages = [];
    req.flash = (type, message) => {
        if (!req.session.messages) req.session.messages = [];
        req.session.messages.push({ type, message });
    };
    next();
});

// In-Memory Database Stores
let nextUserId = 2;
let nextTxId = 2000;
let nextBudgetId = 100;
let nextStockId = 100;

let users = [
    {
        id: 1,
        username: 'demouser',
        email: 'demo@financeapp.com',
        password: 'password123',
        base_currency: 'GBP'
    }
];

let budgets = [];
let transactions = [];
let stockHoldings = [];

// Seed database function
function initSeedData() {
    budgets = [
        { id: 1, user_id: 1, category: 'Groceries', monthly_limit: 300.00 },
        { id: 2, user_id: 1, category: 'Entertainment', monthly_limit: 150.00 },
        { id: 3, user_id: 1, category: 'Transport', monthly_limit: 150.00 },
        { id: 4, user_id: 1, category: 'Bills', monthly_limit: 650.00 },
        { id: 5, user_id: 1, category: 'Dining', monthly_limit: 200.00 }
    ];

    transactions = [];
    const startDate = new Date('2025-11-25');
    const endDate = new Date('2026-05-22');
    let curr = new Date(startDate);

    while (curr <= endDate) {
        const y = curr.getFullYear();
        const m = curr.getMonth() + 1;
        const d = curr.getDate();
        const dayOfWeek = curr.getDay(); // 0 is Sunday, 5 is Friday, 6 is Saturday
        const dateStr = curr.toISOString().split('T')[0];

        // salary
        const isMay2026 = (m === 5 && y === 2026);
        const salaryDay = isMay2026 ? 1 : 28;
        if (d === salaryDay) {
            transactions.push({
                id: ++nextTxId,
                user_id: 1,
                date: new Date(curr),
                dateStr,
                amount: isMay2026 ? 2100.00 : 3200.00,
                description: isMay2026 ? 'Monthly Salary - May' : 'Monthly TechCorp Salary Transfer',
                category: 'Salary',
                type: 'income',
                payment_method: 'Bank Transfer',
                currency: 'GBP',
                notes: 'Direct payroll deposit'
            });
        }

        // rent
        if (d === 1) {
            transactions.push({
                id: ++nextTxId,
                user_id: 1,
                date: new Date(curr),
                dateStr,
                amount: 500.00,
                description: 'Residential Rental Transfer',
                category: 'Bills',
                type: 'expense',
                payment_method: 'Bank Transfer',
                currency: 'GBP',
                notes: 'Automated standing order'
            });
        }

        // utilities
        if (d === 5) {
            transactions.push({
                id: ++nextTxId,
                user_id: 1,
                date: new Date(curr),
                dateStr,
                amount: 120.00,
                description: 'British Gas Utilities standing order',
                category: 'Bills',
                type: 'expense',
                payment_method: 'Direct Debit',
                currency: 'GBP',
                notes: ''
            });
        }

        // gym
        if (d === 10) {
            transactions.push({
                id: ++nextTxId,
                user_id: 1,
                date: new Date(curr),
                dateStr,
                amount: 45.00,
                description: 'PureGym London Monthly Membership',
                category: 'Entertainment',
                type: 'expense',
                payment_method: 'Debit Card',
                currency: 'GBP',
                notes: ''
            });
        }

        // phone
        if (d === 15) {
            transactions.push({
                id: ++nextTxId,
                user_id: 1,
                date: new Date(curr),
                dateStr,
                amount: 35.00,
                description: 'EE Mobile Monthly Direct Debit',
                category: 'Bills',
                type: 'expense',
                payment_method: 'Direct Debit',
                currency: 'GBP',
                notes: ''
            });
        }

        // groceries
        if (dayOfWeek === 6) { // Saturday
            transactions.push({
                id: ++nextTxId,
                user_id: 1,
                date: new Date(curr),
                dateStr,
                amount: (d % 2 === 0) ? 65.40 : 58.20,
                description: (d % 2 === 0) ? 'Tesco Superstore Grocery Run' : "Sainsbury's Food & Veg",
                category: 'Groceries',
                type: 'expense',
                payment_method: 'Debit Card',
                currency: 'GBP',
                notes: ''
            });
        }

        // transport
        if (dayOfWeek === 5) { // Friday
            transactions.push({
                id: ++nextTxId,
                user_id: 1,
                date: new Date(curr),
                dateStr,
                amount: 28.50,
                description: 'Transport for London contactless charge',
                category: 'Transport',
                type: 'expense',
                payment_method: 'Credit Card',
                currency: 'GBP',
                notes: ''
            });
        }

        // dining / fun
        if ([3, 12, 21, 27].includes(d) && (dayOfWeek === 5 || dayOfWeek === 6 || dayOfWeek === 0)) {
            transactions.push({
                id: ++nextTxId,
                user_id: 1,
                date: new Date(curr),
                dateStr,
                amount: 42.00,
                description: 'The Botanist Cocktail & Dinner',
                category: 'Dining',
                type: 'expense',
                payment_method: 'Credit Card',
                currency: 'GBP',
                notes: ''
            });
        }

        // shopping
        if (d === 18 && [12, 2, 4].includes(m)) {
            transactions.push({
                id: ++nextTxId,
                user_id: 1,
                date: new Date(curr),
                dateStr,
                amount: 89.99,
                description: 'Amazon UK online purchase',
                category: 'Shopping',
                type: 'expense',
                payment_method: 'Debit Card',
                currency: 'GBP',
                notes: ''
            });
        }

        curr.setDate(curr.getDate() + 1);
    }

    stockHoldings = [
        { id: 1, user_id: 1, ticker: 'AAPL', shares: 10.0, purchase_price: 175.50 },
        { id: 2, user_id: 1, ticker: 'MSFT', shares: 8.0, purchase_price: 385.00 },
        { id: 3, user_id: 1, ticker: 'TSLA', shares: 15.0, purchase_price: 170.20 },
        { id: 4, user_id: 1, ticker: 'VOD.L', shares: 500.0, purchase_price: 0.6840 }
    ];
}

initSeedData();

// Current user middleware
app.use((req, res, next) => {
    const user = req.session.userId ? users.find(u => u.id === req.session.userId) : null;
    res.locals.user = user;
    res.locals.current_user = user;
    res.locals.currentPath = req.path;
    res.locals.csrf_token = () => 'demo-csrf-token';
    next();
});

// FX conversion rates with dynamic caching
const STATIC_FX_RATES = {
    'USD_GBP': 0.78,
    'GBP_USD': 1.28,
    'EUR_GBP': 0.85,
    'GBP_EUR': 1.17,
    'USD_EUR': 0.92,
    'EUR_USD': 1.09
};

function convertCurrency(amount, fromCur, toCur) {
    if (!fromCur || !toCur || fromCur === toCur) return amount;
    fromCur = fromCur.toUpperCase();
    toCur = toCur.toUpperCase();
    const key = `${fromCur}_${toCur}`;
    if (STATIC_FX_RATES[key]) return amount * STATIC_FX_RATES[key];
    const invKey = `${toCur}_${fromCur}`;
    if (STATIC_FX_RATES[invKey]) return amount / STATIC_FX_RATES[invKey];
    return amount;
}

// Keyword-based categoriser
function categorise(description) {
    const desc = (description || '').toLowerCase();
    const groceriesKw = ['tesco', 'sainsbury', 'asda', 'lidl', 'aldi', 'morrisons', 'coop', 'waitrose', 'grocery', 'whole foods', 'supermarket', 'ocado', 'spar', 'food'];
    const transportKw = ['uber', 'trainline', 'tfl', 'bus', 'tube', 'train', 'taxi', 'shell', 'bp', 'esso', 'arriva', 'first bus', 'national express', 'metro', 'petrol', 'fuel', 'railway', 'bolt', 'parking'];
    const entertainmentKw = ['netflix', 'spotify', 'disney', 'steam', 'playstation', 'cinema', 'pub', 'bar', 'movie', 'ticketmaster', 'game', 'theatre', 'gig'];
    const diningKw = ['restaurant', 'nandos', 'deliveroo', 'just eat', 'uber eats', 'starbucks', 'costa', 'cafe', 'coffee', 'mcdonald', 'burger', 'pizza', 'botanist'];
    const billsKw = ['utility', 'electric', 'gas', 'water', 'british gas', 'council tax', 'rent', 'mortgage', 'broadband', 'bt', 'virgin media', 'sky', 'ee', 'o2', 'vodafone', 'direct debit', 'insurance', 'tax', 'mobile', 'internet'];
    const salaryKw = ['salary', 'wages', 'paycheck', 'payroll', 'dividend', 'bonus', 'freelance', 'payout', 'stripe transfer', 'monzo transfer'];
    const shoppingKw = ['amazon', 'ebay', 'zara', 'h&m', 'nike', 'apple store', 'clothing', 'retail'];
    const healthcareKw = ['pharmacy', 'boots', 'doctor', 'hospital', 'dental', 'optician', 'medicine'];

    if (salaryKw.some(w => desc.includes(w))) return 'Salary';
    if (groceriesKw.some(w => desc.includes(w))) return 'Groceries';
    if (diningKw.some(w => desc.includes(w))) return 'Dining';
    if (entertainmentKw.some(w => desc.includes(w))) return 'Entertainment';
    if (transportKw.some(w => desc.includes(w))) return 'Transport';
    if (billsKw.some(w => desc.includes(w))) return 'Bills';
    if (shoppingKw.some(w => desc.includes(w))) return 'Shopping';
    if (healthcareKw.some(w => desc.includes(w))) return 'Healthcare';
    return 'Other';
}

// High-Performance In-Memory Stock Price & History Cache (Zero Lag)
const stockCache = new Map();
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes TTL

const BASE_STOCKS = {
    'AAPL': { price: 232.40, currency: 'USD', changePct: 1.25 },
    'MSFT': { price: 432.80, currency: 'USD', changePct: 0.85 },
    'TSLA': { price: 248.50, currency: 'USD', changePct: -1.10 },
    'NVDA': { price: 122.60, currency: 'USD', changePct: 2.40 },
    'GOOGL': { price: 178.90, currency: 'USD', changePct: 0.45 },
    'AMZN': { price: 186.20, currency: 'USD', changePct: 1.15 },
    'META': { price: 512.30, currency: 'USD', changePct: 1.80 },
    'VOD.L': { price: 0.7480, currency: 'GBP', changePct: -0.20 },
    'BARC.L': { price: 2.2500, currency: 'GBP', changePct: 0.90 },
    'SHEL.L': { price: 27.800, currency: 'GBP', changePct: 0.40 }
};

async function fetchLiveStockQuote(ticker) {
    ticker = ticker.toUpperCase();
    const now = Date.now();

    // Check fast cache
    if (stockCache.has(ticker)) {
        const cached = stockCache.get(ticker);
        if (now - cached.timestamp < CACHE_TTL_MS) {
            return cached.data;
        }
    }

    // Default baseline data
    const isLse = ticker.endsWith('.L');
    const fallback = BASE_STOCKS[ticker] || {
        price: isLse ? 2.50 : 150.00,
        currency: isLse ? 'GBP' : 'USD',
        changePct: 0.50
    };

    // If Finnhub key provided in environment, attempt institutional fetch with fast timeout
    if (process.env.FINNHUB_API_KEY && !isLse) {
        try {
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 1800);
            const res = await fetch(`https://finnhub.io/api/v1/quote?symbol=${ticker}&token=${process.env.FINNHUB_API_KEY}`, {
                signal: controller.signal
            });
            clearTimeout(timeoutId);
            if (res.ok) {
                const q = await res.json();
                if (q && q.c > 0) {
                    const data = {
                        price: q.c,
                        currency: 'USD',
                        changePct: q.dp || 0.0
                    };
                    stockCache.set(ticker, { data, timestamp: now });
                    return data;
                }
            }
        } catch (e) {
            // Silently fall back to resilient cached ticks
        }
    }

    // Attempt rapid public Yahoo Finance query API (with 1.5s abort timeout)
    try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 1500);
        const res = await fetch(`https://query1.finance.yahoo.com/v8/finance/chart/${ticker}?interval=1d&range=1d`, {
            headers: { 'User-Agent': 'Mozilla/5.0' },
            signal: controller.signal
        });
        clearTimeout(timeoutId);
        if (res.ok) {
            const json = await res.json();
            const meta = json?.chart?.result?.[0]?.meta;
            if (meta && meta.regularMarketPrice > 0) {
                const prevClose = meta.chartPreviousClose || meta.previousClose || meta.regularMarketPrice;
                const changePct = prevClose > 0 ? ((meta.regularMarketPrice - prevClose) / prevClose) * 100 : 0;
                const data = {
                    price: meta.regularMarketPrice,
                    currency: meta.currency === 'GBp' ? 'GBP' : (meta.currency || (isLse ? 'GBP' : 'USD')),
                    changePct: changePct
                };
                // If GBp (pence), convert to pounds
                if (meta.currency === 'GBp') {
                    data.price = data.price / 100;
                }
                stockCache.set(ticker, { data, timestamp: now });
                return data;
            }
        }
    } catch (e) {
        // Network timeout / offline fallback
    }

    // Return instant resilient baseline
    stockCache.set(ticker, { data: fallback, timestamp: now });
    return fallback;
}

// Authentication Guard Middleware
function requireAuth(req, res, next) {
    if (!req.session.userId) {
        return res.redirect('/login');
    }
    next();
}

// Root route
app.get('/', (req, res) => {
    if (req.session.userId) {
        return res.redirect('/dashboard');
    }
    res.redirect('/login');
});

// Authentication routes
app.get('/login', (req, res) => {
    if (req.session.userId) return res.redirect('/dashboard');
    res.render('login', { form: { email: '' } });
});

app.post('/login', (req, res) => {
    const { email, password } = req.body;
    const user = users.find(u => u.email.toLowerCase() === (email || '').toLowerCase().trim());
    if (!user || user.password !== password) {
        req.flash('danger', 'Invalid email address or password.');
        return res.render('login', { form: { email } });
    }
    req.session.userId = user.id;
    req.flash('success', `Welcome back, ${user.username}!`);
    res.redirect('/dashboard');
});

app.get('/register', (req, res) => {
    if (req.session.userId) return res.redirect('/dashboard');
    res.render('register');
});

app.post('/register', (req, res) => {
    const { username, email, base_currency, password, confirm_password } = req.body;

    if (!username || !email || !password) {
        req.flash('danger', 'Please fill in all required fields.');
        return res.render('register');
    }
    if (password !== confirm_password) {
        req.flash('danger', 'Passwords do not match.');
        return res.render('register');
    }
    if (users.find(u => u.email.toLowerCase() === email.toLowerCase().trim())) {
        req.flash('danger', 'That email address is already registered.');
        return res.render('register');
    }

    const newUser = {
        id: ++nextUserId,
        username: username.trim(),
        email: email.trim().toLowerCase(),
        password: password,
        base_currency: base_currency || 'GBP'
    };
    users.push(newUser);
    req.session.userId = newUser.id;
    req.flash('success', 'Account created successfully! Welcome to LucidFinance.');
    res.redirect('/dashboard');
});

app.post('/logout', (req, res) => {
    req.session.destroy(() => {
        res.redirect('/login');
    });
});

// DASHBOARD
app.get('/dashboard', requireAuth, (req, res) => {
    const user = res.locals.user;
    const now = new Date();
    const currYear = now.getFullYear();
    const currMonth = now.getMonth();

    const userTxs = transactions.filter(t => t.user_id === user.id);
    const thisMonthTxs = userTxs.filter(t => {
        const d = new Date(t.date);
        return d.getFullYear() === currYear && d.getMonth() === currMonth;
    });

    let totalIncome = 0;
    let totalExpenses = 0;

    thisMonthTxs.forEach(t => {
        const converted = convertCurrency(t.amount, t.currency, user.base_currency);
        if (t.type === 'income') {
            totalIncome += converted;
        } else {
            totalExpenses += converted;
        }
    });

    const netSavings = totalIncome - totalExpenses;
    const savingsRate = totalIncome > 0 ? (netSavings / totalIncome) * 100 : 0;

    const userBudgets = budgets.filter(b => b.user_id === user.id);
    let overBudgetCount = 0;

    const budgetStats = userBudgets.map(b => {
        const spent = thisMonthTxs
            .filter(t => t.category.toLowerCase() === b.category.toLowerCase() && t.type === 'expense')
            .reduce((sum, t) => sum + convertCurrency(t.amount, t.currency, user.base_currency), 0);

        const actualPercent = b.monthly_limit > 0 ? (spent / b.monthly_limit) * 100 : 0;
        const displayPercent = Math.min(actualPercent, 100);
        const isOver = spent > b.monthly_limit;
        if (isOver) overBudgetCount++;

        return {
            id: b.id,
            category: b.category,
            limit: b.monthly_limit,
            spent,
            percent: displayPercent,
            actual_percent: actualPercent,
            over: isOver
        };
    });

    const monthStr = `${currYear}-${String(currMonth + 1).padStart(2, '0')}`;

    res.render('dashboard', {
        base_currency: user.base_currency,
        net_savings: netSavings,
        total_income: totalIncome,
        total_expenses: totalExpenses,
        savings_rate: savingsRate,
        over_budget_count: overBudgetCount,
        budget_stats: budgetStats,
        today_str: monthStr
    });
});

app.post('/dashboard', requireAuth, (req, res) => {
    const user = res.locals.user;
    const { category, monthly_limit } = req.body;
    const limit = parseFloat(monthly_limit);

    if (category && !isNaN(limit) && limit > 0) {
        const existing = budgets.find(b => b.user_id === user.id && b.category.toLowerCase() === category.toLowerCase());
        if (existing) {
            existing.monthly_limit = limit;
            req.flash('success', `Updated ${category} budget to ${limit.toFixed(2)}.`);
        } else {
            budgets.push({
                id: ++nextBudgetId,
                user_id: user.id,
                category,
                monthly_limit: limit
            });
            req.flash('success', `Created budget for ${category}.`);
        }
    } else {
        req.flash('danger', 'Please enter a valid monthly limit amount.');
    }
    const referer = req.get('Referer') || '/dashboard';
    res.redirect(referer);
});

// BUDGET DASHBOARD ROUTE
app.get('/budgets', requireAuth, (req, res) => {
    const user = res.locals.user;
    const now = new Date();
    const currYear = now.getFullYear();
    const currMonth = now.getMonth();

    const lastDayOfMonth = new Date(currYear, currMonth + 1, 0).getDate();
    const currentDay = now.getDate();
    const daysRemaining = Math.max(1, lastDayOfMonth - currentDay);

    const userTxs = transactions.filter(t => t.user_id === user.id);
    const thisMonthTxs = userTxs.filter(t => {
        const d = new Date(t.date);
        return d.getFullYear() === currYear && d.getMonth() === currMonth;
    });

    let monthlyIncome = 0;
    let monthlyExpenses = 0;

    thisMonthTxs.forEach(t => {
        const converted = convertCurrency(t.amount, t.currency, user.base_currency);
        if (t.type === 'income') monthlyIncome += converted;
        else monthlyExpenses += converted;
    });

    const userBudgets = budgets.filter(b => b.user_id === user.id);
    let totalBudgeted = 0;
    let totalSpent = 0;

    const budgetStats = userBudgets.map(b => {
        const spent = thisMonthTxs
            .filter(t => t.category.toLowerCase() === b.category.toLowerCase() && t.type === 'expense')
            .reduce((sum, t) => sum + convertCurrency(t.amount, t.currency, user.base_currency), 0);

        totalBudgeted += b.monthly_limit;
        totalSpent += spent;

        const actualPercent = b.monthly_limit > 0 ? (spent / b.monthly_limit) * 100 : 0;
        const isOver = spent > b.monthly_limit;

        return {
            id: b.id,
            category: b.category,
            limit: b.monthly_limit,
            spent,
            percent: Math.min(actualPercent, 100),
            actual_percent: actualPercent,
            over: isOver
        };
    });

    const remainingAllowance = totalBudgeted - totalSpent;
    const dailySafeSpend = Math.max(0, remainingAllowance / daysRemaining);

    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

    res.render('budgets', {
        base_currency: user.base_currency,
        total_budgeted: totalBudgeted,
        total_spent: totalSpent,
        remaining_allowance: remainingAllowance,
        daily_safe_spend: dailySafeSpend,
        days_remaining: daysRemaining,
        monthly_income: monthlyIncome || 3200.00,
        month_name: monthNames[currMonth] + ' ' + currYear,
        budget_stats: budgetStats
    });
});

app.post('/budget/delete/:id', requireAuth, (req, res) => {
    const user = res.locals.user;
    const id = parseInt(req.params.id, 10);
    budgets = budgets.filter(b => !(b.id === id && b.user_id === user.id));
    req.flash('success', 'Budget removed.');
    const referer = req.get('Referer') || '/budgets';
    res.redirect(referer);
});

// APIs for Chart.js
app.get('/api/spending-by-category', requireAuth, (req, res) => {
    const user = res.locals.user;
    let targetYear, targetMonth;

    if (req.query.month) {
        const parts = req.query.month.split('-');
        targetYear = parseInt(parts[0], 10);
        targetMonth = parseInt(parts[1], 10) - 1;
    } else {
        const now = new Date();
        targetYear = now.getFullYear();
        targetMonth = now.getMonth();
    }

    const monthTxs = transactions.filter(t => {
        if (t.user_id !== user.id || t.type !== 'expense') return false;
        const d = new Date(t.date);
        return d.getFullYear() === targetYear && d.getMonth() === targetMonth;
    });

    const categoryTotals = {};
    monthTxs.forEach(t => {
        const converted = convertCurrency(t.amount, t.currency, user.base_currency);
        categoryTotals[t.category] = (categoryTotals[t.category] || 0) + converted;
    });

    const labels = Object.keys(categoryTotals);
    const data = labels.map(l => parseFloat(categoryTotals[l].toFixed(2)));

    res.json({
        labels,
        data,
        month: `${targetYear}-${String(targetMonth + 1).padStart(2, '0')}`,
        currency: user.base_currency
    });
});

app.get('/api/monthly-trend', requireAuth, (req, res) => {
    const user = res.locals.user;
    const monthsCount = parseInt(req.query.months, 10) || 6;
    const now = new Date();

    const monthKeys = [];
    const monthLabels = [];
    const monthIncome = [];
    const monthExpenses = [];

    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    for (let i = monthsCount - 1; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const y = d.getFullYear();
        const m = d.getMonth();
        monthKeys.push({ year: y, month: m });
        monthLabels.push(`${monthNames[m]} ${y}`);
        monthIncome.push(0);
        monthExpenses.push(0);
    }

    transactions.filter(t => t.user_id === user.id).forEach(t => {
        const d = new Date(t.date);
        const ty = d.getFullYear();
        const tm = d.getMonth();
        const idx = monthKeys.findIndex(k => k.year === ty && k.month === tm);
        if (idx !== -1) {
            const converted = convertCurrency(t.amount, t.currency, user.base_currency);
            if (t.type === 'income') {
                monthIncome[idx] += converted;
            } else {
                monthExpenses[idx] += converted;
            }
        }
    });

    res.json({
        labels: monthLabels,
        income: monthIncome.map(v => parseFloat(v.toFixed(2))),
        expenses: monthExpenses.map(v => parseFloat(v.toFixed(2))),
        currency: user.base_currency
    });
});

// TRANSACTIONS TRACKING ROUTE
app.get('/transactions', requireAuth, (req, res) => {
    const user = res.locals.user;
    const search = (req.query.search || '').trim().toLowerCase();
    const category = (req.query.category || '').trim();
    const type = (req.query.type || '').trim().toLowerCase();
    const sort = (req.query.sort || 'date_desc').trim();
    const dateRange = (req.query.range || 'all').trim();
    const page = parseInt(req.query.page, 10) || 1;
    const perPage = 15;

    let userTxs = transactions.filter(t => t.user_id === user.id);

    // Date range filter
    const now = new Date();
    if (dateRange === 'this_month') {
        userTxs = userTxs.filter(t => {
            const d = new Date(t.date);
            return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
        });
    } else if (dateRange === 'last_month') {
        const prevMonthDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        userTxs = userTxs.filter(t => {
            const d = new Date(t.date);
            return d.getFullYear() === prevMonthDate.getFullYear() && d.getMonth() === prevMonthDate.getMonth();
        });
    } else if (dateRange === '30d') {
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        userTxs = userTxs.filter(t => new Date(t.date) >= thirtyDaysAgo);
    }

    // Search keyword
    if (search) {
        userTxs = userTxs.filter(t =>
            t.description.toLowerCase().includes(search) ||
            t.category.toLowerCase().includes(search) ||
            (t.notes && t.notes.toLowerCase().includes(search))
        );
    }

    // Category
    if (category) {
        userTxs = userTxs.filter(t => t.category.toLowerCase() === category.toLowerCase());
    }

    // Type
    if (type) {
        userTxs = userTxs.filter(t => t.type === type);
    }

    // Summary calculation for the filtered results
    let summaryIncome = 0;
    let summaryExpenses = 0;
    let incomeCount = 0;
    let expenseCount = 0;

    userTxs.forEach(t => {
        const converted = convertCurrency(t.amount, t.currency, user.base_currency);
        if (t.type === 'income') {
            summaryIncome += converted;
            incomeCount++;
        } else {
            summaryExpenses += converted;
            expenseCount++;
        }
    });

    // Sorting
    userTxs.sort((a, b) => {
        if (sort === 'date_asc') return new Date(a.date) - new Date(b.date);
        if (sort === 'amount_desc') return b.amount - a.amount;
        if (sort === 'amount_asc') return a.amount - b.amount;
        if (sort === 'desc_asc') return a.description.localeCompare(b.description);
        return new Date(b.date) - new Date(a.date); // default date_desc
    });

    const total = userTxs.length;
    const pages = Math.ceil(total / perPage) || 1;
    const start = (page - 1) * perPage;
    const pageTxs = userTxs.slice(start, start + perPage).map(t => ({
        ...t,
        convertedAmount: convertCurrency(t.amount, t.currency, user.base_currency)
    }));

    res.render('transactions', {
        transactions: pageTxs,
        base_currency: user.base_currency,
        search: req.query.search || '',
        selected_category: category,
        selected_type: type,
        sort: sort,
        date_range: dateRange,
        summary: {
            income: summaryIncome,
            expenses: summaryExpenses,
            net: summaryIncome - summaryExpenses,
            incomeCount,
            expenseCount
        },
        pagination: {
            page,
            pages,
            per_page: perPage,
            total,
            has_prev: page > 1,
            has_next: page < pages
        }
    });
});

app.post('/transactions/add', requireAuth, (req, res) => {
    const user = res.locals.user;
    const { date, description, amount, type, category, currency, payment_method, notes } = req.body;
    const numAmount = parseFloat(amount);

    if (!description || isNaN(numAmount) || numAmount <= 0) {
        req.flash('danger', 'Please provide a valid description and positive amount.');
        return res.redirect('/transactions');
    }

    const txDate = date ? new Date(date) : new Date();
    transactions.push({
        id: ++nextTxId,
        user_id: user.id,
        date: txDate,
        dateStr: txDate.toISOString().split('T')[0],
        amount: numAmount,
        description: description.trim(),
        category: category || categorise(description),
        type: type === 'income' ? 'income' : 'expense',
        payment_method: payment_method || 'Debit Card',
        currency: currency || user.base_currency,
        notes: (notes || '').trim()
    });

    req.flash('success', 'Transaction saved successfully.');
    const referer = req.get('Referer') || '/transactions';
    res.redirect(referer);
});

app.post('/transactions/edit/:id', requireAuth, (req, res) => {
    const user = res.locals.user;
    const id = parseInt(req.params.id, 10);
    const { date, description, amount, type, category, payment_method, notes } = req.body;

    const tx = transactions.find(t => t.id === id && t.user_id === user.id);
    if (!tx) {
        req.flash('danger', 'Transaction not found.');
        return res.redirect('/transactions');
    }

    const numAmount = parseFloat(amount);
    if (!description || isNaN(numAmount) || numAmount <= 0) {
        req.flash('danger', 'Please provide a valid description and positive amount.');
        return res.redirect('/transactions');
    }

    const txDate = date ? new Date(date) : new Date();
    tx.date = txDate;
    tx.dateStr = txDate.toISOString().split('T')[0];
    tx.description = description.trim();
    tx.amount = numAmount;
    tx.type = type === 'income' ? 'income' : 'expense';
    tx.category = category || tx.category;
    tx.payment_method = payment_method || tx.payment_method;
    tx.notes = (notes || '').trim();

    req.flash('success', 'Transaction updated successfully.');
    res.redirect('/transactions');
});

app.post('/transactions/delete/:id', requireAuth, (req, res) => {
    const user = res.locals.user;
    const id = parseInt(req.params.id, 10);
    transactions = transactions.filter(t => !(t.id === id && t.user_id === user.id));
    req.flash('success', 'Transaction deleted.');
    res.redirect('/transactions');
});

app.post('/transactions/bulk-delete', requireAuth, (req, res) => {
    const user = res.locals.user;
    try {
        const ids = JSON.parse(req.body.ids || '[]').map(Number);
        const countBefore = transactions.length;
        transactions = transactions.filter(t => !(t.user_id === user.id && ids.includes(t.id)));
        const deletedCount = countBefore - transactions.length;
        req.flash('success', `Deleted ${deletedCount} transaction(s).`);
    } catch (e) {
        req.flash('danger', 'Bulk delete failed.');
    }
    res.redirect('/transactions');
});

// CSV Upload Routes
app.post('/transactions/upload-scan', requireAuth, upload.single('csv_file'), (req, res) => {
    if (!req.file) {
        req.flash('danger', 'No CSV file uploaded.');
        return res.redirect('/transactions');
    }

    try {
        const content = req.file.buffer.toString('utf-8');
        const records = parseCsv(content, { trim: true, skip_empty_lines: true });

        if (!records || records.length < 2) {
            req.flash('danger', 'The uploaded CSV file is empty or missing data rows.');
            return res.redirect('/transactions');
        }

        const headers = records[0];
        const lowerHeaders = headers.map(h => h.toLowerCase());

        const defaults = {
            date: headers[lowerHeaders.findIndex(h => h.includes('date') || h.includes('time'))] || '',
            amount: headers[lowerHeaders.findIndex(h => h.includes('amount') || h.includes('value') || h.includes('total'))] || '',
            description: headers[lowerHeaders.findIndex(h => h.includes('desc') || h.includes('payee') || h.includes('memo') || h.includes('narrative'))] || '',
            category: headers[lowerHeaders.findIndex(h => h.includes('cat'))] || '',
            type: headers[lowerHeaders.findIndex(h => h.includes('type') || h.includes('dir'))] || '',
            notes: headers[lowerHeaders.findIndex(h => h.includes('note') || h.includes('ref'))] || ''
        };

        const csvB64 = req.file.buffer.toString('base64');
        res.render('csv_map', {
            headers,
            defaults,
            csv_b64: csvB64
        });
    } catch (err) {
        req.flash('danger', `Failed to parse CSV file: ${err.message}`);
        res.redirect('/transactions');
    }
});

app.post('/transactions/upload-preview', requireAuth, (req, res) => {
    const user = res.locals.user;
    const { csv_b64, map_date, map_amount, map_description, map_category, map_type, map_notes } = req.body;

    if (!csv_b64 || !map_date || !map_amount || !map_description) {
        req.flash('danger', 'Required CSV columns (Date, Amount, Description) were not mapped.');
        return res.redirect('/transactions');
    }

    try {
        const buffer = Buffer.from(csv_b64, 'base64');
        const content = buffer.toString('utf-8');
        const records = parseCsv(content, { columns: true, trim: true, skip_empty_lines: true });

        const parsedTransactions = [];
        for (const row of records) {
            const rawDate = row[map_date];
            const rawAmount = row[map_amount];
            const rawDesc = row[map_description];

            if (!rawAmount || !rawDesc) continue;

            const cleanAmountStr = String(rawAmount).replace(/[$£€,\s]/g, '');
            const parsedNum = parseFloat(cleanAmountStr);
            if (isNaN(parsedNum)) continue;

            let parsedDate = rawDate ? new Date(rawDate) : new Date();
            if (isNaN(parsedDate.getTime())) parsedDate = new Date();

            let txType = 'expense';
            if (map_type && row[map_type]) {
                const rawType = String(row[map_type]).trim().toLowerCase();
                if (['income', 'credit', 'in', 'deposit', 'receive', 'salary', 'cr'].includes(rawType)) {
                    txType = 'income';
                } else if (['expense', 'debit', 'out', 'withdrawal', 'pay', 'dr'].includes(rawType)) {
                    txType = 'expense';
                } else {
                    txType = parsedNum > 0 ? 'income' : 'expense';
                }
            } else {
                txType = parsedNum > 0 ? 'income' : 'expense';
            }

            let cat = map_category && row[map_category] ? String(row[map_category]).trim() : '';
            if (!cat || cat.toLowerCase() === 'other') {
                cat = categorise(rawDesc);
            }

            const notes = map_notes && row[map_notes] ? String(row[map_notes]).trim() : '';

            parsedTransactions.push({
                date: parsedDate.toISOString().split('T')[0],
                amount: Math.abs(parsedNum),
                description: rawDesc.substring(0, 255),
                category: cat,
                type: txType,
                currency: user.base_currency,
                notes: notes.substring(0, 255)
            });
        }

        if (parsedTransactions.length === 0) {
            req.flash('danger', 'No valid transaction records could be extracted with the selected mapping.');
            return res.redirect('/transactions');
        }

        res.render('csv_preview', {
            transactions: parsedTransactions,
            base_currency: user.base_currency,
            json_data: JSON.stringify(parsedTransactions)
        });
    } catch (err) {
        req.flash('danger', `Preview failed: ${err.message}`);
        res.redirect('/transactions');
    }
});

app.post('/transactions/upload-confirm', requireAuth, (req, res) => {
    const user = res.locals.user;
    const { transactions_json } = req.body;

    try {
        const rows = JSON.parse(transactions_json || '[]');
        if (!Array.isArray(rows) || rows.length === 0) {
            req.flash('danger', 'No transactions to import.');
            return res.redirect('/transactions');
        }

        let importedCount = 0;
        for (const row of rows) {
            transactions.push({
                id: ++nextTxId,
                user_id: user.id,
                date: new Date(row.date),
                dateStr: row.date,
                amount: parseFloat(row.amount),
                description: row.description,
                category: row.category,
                type: row.type,
                payment_method: 'Bank Import',
                currency: row.currency || user.base_currency,
                notes: row.notes || ''
            });
            importedCount++;
        }

        req.flash('success', `Successfully imported ${importedCount} transactions from bank statement.`);
        res.redirect('/transactions');
    } catch (err) {
        req.flash('danger', `Import failed: ${err.message}`);
        res.redirect('/transactions');
    }
});

// STOCKS PORTFOLIO ROUTE
app.get('/stocks', requireAuth, async (req, res) => {
    const user = res.locals.user;
    const holdings = stockHoldings.filter(h => h.user_id === user.id);

    let totalInvestedBase = 0;
    let currentValueBase = 0;

    // Fetch live quotes concurrently with zero lag
    const enrichedHoldings = await Promise.all(holdings.map(async h => {
        const live = await fetchLiveStockQuote(h.ticker);
        const purchasePriceBase = convertCurrency(h.purchase_price, live.currency, user.base_currency);
        const currentPriceBase = convertCurrency(live.price, live.currency, user.base_currency);

        const holdingInvestedBase = purchasePriceBase * h.shares;
        const holdingValueBase = currentPriceBase * h.shares;
        const netReturnBase = holdingValueBase - holdingInvestedBase;
        const returnPercent = holdingInvestedBase > 0 ? (netReturnBase / holdingInvestedBase) * 100 : 0;

        totalInvestedBase += holdingInvestedBase;
        currentValueBase += holdingValueBase;

        return {
            id: h.id,
            ticker: h.ticker,
            shares: h.shares,
            currency: live.currency,
            change_pct: live.changePct || 0,
            purchase_price: h.purchase_price,
            purchase_price_base: purchasePriceBase,
            current_price: live.price,
            current_price_base: currentPriceBase,
            total_invested_base: holdingInvestedBase,
            current_value_base: holdingValueBase,
            net_return_base: netReturnBase,
            return_percent: returnPercent
        };
    }));

    const netReturn = currentValueBase - totalInvestedBase;
    const returnPercent = totalInvestedBase > 0 ? (netReturn / totalInvestedBase) * 100 : 0;

    res.render('stocks', {
        holdings: enrichedHoldings,
        base_currency: user.base_currency,
        stats: {
            total_invested: totalInvestedBase,
            current_value: currentValueBase,
            net_return: netReturn,
            return_percent: returnPercent
        }
    });
});

app.post('/stocks/add', requireAuth, async (req, res) => {
    const user = res.locals.user;
    const { ticker, shares, purchase_price } = req.body;
    const numShares = parseFloat(shares);
    const numPrice = parseFloat(purchase_price);

    if (!ticker || isNaN(numShares) || isNaN(numPrice) || numShares <= 0 || numPrice <= 0) {
        req.flash('danger', 'Please enter valid stock ticker, shares quantity, and purchase price.');
        return res.redirect('/stocks');
    }

    const cleanTicker = ticker.trim().toUpperCase();
    const existing = stockHoldings.find(h => h.user_id === user.id && h.ticker === cleanTicker);

    if (existing) {
        // Weighted Average Price logic
        const totalCost = (existing.shares * existing.purchase_price) + (numShares * numPrice);
        const totalShares = existing.shares + numShares;
        existing.shares = totalShares;
        existing.purchase_price = totalCost / totalShares;
        req.flash('success', `Updated holding for ${cleanTicker} with weighted average purchase price.`);
    } else {
        stockHoldings.push({
            id: ++nextStockId,
            user_id: user.id,
            ticker: cleanTicker,
            shares: numShares,
            purchase_price: numPrice
        });
        req.flash('success', `Added new holding: ${cleanTicker}.`);
    }

    res.redirect('/stocks');
});

app.post('/stocks/delete/:id', requireAuth, (req, res) => {
    const user = res.locals.user;
    const id = parseInt(req.params.id, 10);
    stockHoldings = stockHoldings.filter(h => !(h.id === id && h.user_id === user.id));
    req.flash('success', 'Stock holding removed.');
    res.redirect('/stocks');
});

// Stock sparkline history API
app.get('/stocks/api/history/:ticker', requireAuth, async (req, res) => {
    const ticker = req.params.ticker.toUpperCase();
    const live = await fetchLiveStockQuote(ticker);
    const days = 30;
    const labels = [];
    const prices = [];

    const baseChange = live.changePct ? (live.changePct / 100) : 0.01;
    const basePrice = live.price * (1 - (baseChange * 3));

    for (let i = days; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        labels.push(d.toLocaleDateString('en-GB', { month: 'short', day: 'numeric' }));

        if (i === 0) {
            prices.push(parseFloat(live.price.toFixed(2)));
        } else {
            const step = (live.price - basePrice) / days;
            const wave = Math.sin(i * 0.6) * (live.price * 0.015);
            const runningPrice = basePrice + ((days - i) * step) + wave;
            prices.push(parseFloat(Math.max(0.01, runningPrice).toFixed(2)));
        }
    }

    res.json({
        labels,
        prices,
        currency: live.currency
    });
});

// Quick ticker quote API for auto-filling price in Add Modal
app.get('/stocks/api/quote/:ticker', requireAuth, async (req, res) => {
    const ticker = req.params.ticker.toUpperCase();
    const live = await fetchLiveStockQuote(ticker);
    res.json(live);
});

// SETTINGS & PREFERENCES
app.get('/settings', requireAuth, (req, res) => {
    res.render('settings');
});

app.post('/settings', requireAuth, (req, res) => {
    const user = res.locals.user;
    const { username, email, base_currency } = req.body;

    if (!username || !email) {
        req.flash('danger', 'Username and email cannot be empty.');
        return res.redirect('/settings');
    }

    const emailTaken = users.find(u => u.email.toLowerCase() === email.trim().toLowerCase() && u.id !== user.id);
    if (emailTaken) {
        req.flash('danger', 'That email address is already in use.');
        return res.redirect('/settings');
    }

    user.username = username.trim();
    user.email = email.trim().toLowerCase();
    if (['GBP', 'USD', 'EUR'].includes(base_currency)) {
        user.base_currency = base_currency;
    }

    req.flash('success', 'Profile and preferences updated successfully.');
    res.redirect('/settings');
});

app.get('/settings/export/transactions', requireAuth, (req, res) => {
    const user = res.locals.user;
    const userTxs = transactions.filter(t => t.user_id === user.id);

    let csvContent = 'Date,Description,Category,Type,PaymentMethod,Amount,Currency,Notes\n';
    userTxs.forEach(t => {
        const cleanDesc = `"${t.description.replace(/"/g, '""')}"`;
        const cleanNotes = `"${(t.notes || '').replace(/"/g, '""')}"`;
        const method = `"${(t.payment_method || 'Debit Card').replace(/"/g, '""')}"`;
        csvContent += `${t.dateStr},${cleanDesc},${t.category},${t.type},${method},${t.amount},${t.currency},${cleanNotes}\n`;
    });

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="lucidfinance-transactions.csv"');
    res.send(csvContent);
});

app.post('/settings/reset', requireAuth, (req, res) => {
    initSeedData();
    req.flash('success', 'All financial transactions and budgets have been reset to default demo data.');
    res.redirect('/dashboard');
});

// 404 Handler
app.use((req, res) => {
    res.status(404).render('404', {
        title: 'Page Not Found - LucidFinance',
        header_title: '404 - Not Found'
    });
});

// 500 Handler
app.use((err, req, res, next) => {
    console.error('Server error:', err);
    res.status(500).render('500', {
        title: 'Server Error - LucidFinance',
        header_title: '500 - Server Fault'
    });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, '0.0.0.0', () => {
    console.log(`LucidFinance server running on http://0.0.0.0:${PORT}`);
});
