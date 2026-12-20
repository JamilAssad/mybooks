import express, { type Request, type Response, type NextFunction } from "express";
import booksRouter from "./routes/books.js";
import healthRouter from "./routes/health.js";
import { appConfig } from "./config/app.js";

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static("public"));

app.use("/books", booksRouter);
app.use("/health", healthRouter);

app.get("/info", (_req, res) => {
    res.json({
        ...appConfig,
        uptime: process.uptime()
    });
});

app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    console.error("Unexpected error:", err);

    res.status(500).json({
        error: "Internal Server Error"
    });
});

app.listen(PORT, () => {
    console.log(`MyBooks server is running on port ${PORT}`);
});