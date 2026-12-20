import { Router } from "express";
import { db } from "../config/database.js";

const router = Router();

router.get("/", async (_req, res) => {
    try {
        const [rows] = await db.query("SELECT * FROM books");
        res.json(rows);
    } catch (error) {
        console.error("Error fetching books:", error);
        res.status(500).json({ error: "Failed to fetch books" });
    }
});

router.post("/", async (req, res) => {
    try {
        const { title, author, publicationYear } = req.body;

        if (
            typeof title !== "string" ||
            typeof author !== "string" ||
            title.trim() === "" ||
            author.trim() === "" ||
            !Number.isInteger(publicationYear) ||
            publicationYear < 1 ||
            publicationYear > new Date().getFullYear()
        ) {
            res.status(400).json({
                error: "Invalid book data"
            });
            return;
        }

        const [result] = await db.execute(
            "INSERT INTO books (title, author, publication_year) VALUES (?, ?, ?)",
            [title.trim(), author.trim(), publicationYear]
        );

        res.status(201).json({
            message: "Book added successfully",
            bookId: (result as import("mysql2").ResultSetHeader).insertId
        });
    } catch (error) {
        console.error("Error adding book:", error);
        res.status(500).json({ error: "Failed to add book" });
    }
});

export default router;