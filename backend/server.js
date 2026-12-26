require("dotenv").config()
const cors = require("cors")

const express = require("express")
const app = express()
app.set("trust proxy", 1)

const connectDB = require("./config/db.js")
const authRoutes = require("./routes/authRoutes.js")
const incomeRoutes = require("./routes/incomeRoutes.js")
const expenseRoutes = require("./routes/expenseRoutes.js")
const quickieRoutes = require("./routes/quickieRoutes.js")
const dashboardRoutes = require("./routes/dashboardRoutes.js")


// Middleware to handle CORS
app.use(
    cors({
        origin: process.env.CLIENT_URL || "*",
        // This line tells your server who is allowed to make requests to it (like sending or getting data).
        methods: ["GET", "POST", "PUT", "DELETE"],
        allowedHeaders: ["Content-type", "Authorization"],
    })
)

app.use(express.json());

app.use("/api/v1", async (req, res, next) => {
    try {
        await connectDB()
        next()
    } catch (error) {
        console.error("Database connection failed:", error)
        res.status(503).json({ message: "Database unavailable" })
    }
})

app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/income", incomeRoutes);
app.use("/api/v1/expense", expenseRoutes);
app.use("/api/v1/quickies", quickieRoutes);
app.use("/api/v1/dashboard", dashboardRoutes);

app.get('/api/v1/health', async (req, res) => {
    try {
        const connection = await connectDB();
        await connection.db.command({ ping: 1 });
        res.status(200).json({ status: 'ok' });
    } catch (error) {
        console.error('Database health check failed:', error);
        res.status(503).json({ message: 'Database unavailable' });
    }
});

app.get('/', (req, res) => {
    res.send('Hello, World!');
});

if (!process.env.VERCEL) {
    const port = process.env.PORT || 5000;
    app.listen(port, () => {
        console.log(`server running on port ${port}`)
    })
}

module.exports = app
