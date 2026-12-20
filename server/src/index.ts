import express from "express";
import logRoutes from "./routes/logRoutes"
import { pool } from "./config/database";
import authRoutes from "./routes/authRoutes"
import { errorHandler } from "./middlewares/errorHandler";

const app = express();
const port: number = 3000;

app.use("/api/logs",logRoutes);
app.use("/api/auth", authRoutes);



app.get('/api/health', (req, res) =>{
    res.status(200).json({
        status: "ok",
        service: "SentinelAI API"
    })
})

app.use(errorHandler);


async function startServer(): Promise<void> {
    try {
        const result = await pool.query(
            "SELECT current_database(), current_user"
        );

        console.log("PostgreSQL connected:", result.rows[0]);

        app.listen(port, () => {
            console.log("TraceForge API is running");
        });

    } catch (error) {
        console.error("Application startup failed:", error);
        await pool.end();
        process.exit(1);
    }
}

void startServer();