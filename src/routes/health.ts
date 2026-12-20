import { Router } from "express";
import { db } from "../config/database.js";

const router = Router();

router.get("/", async (_req, res) => {
    try {
        await db.query("SELECT 1");

        res.json({
            status: "OK",
            database: "Connected"
        });

    } catch (error) {
        console.error("Health check failed:", error);

        res.status(503).json({
            status: "ERROR",
            database: "Disconnected"
        });
    }
});

export default router;