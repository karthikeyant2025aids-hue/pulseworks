
import express from "express";
import collegeRoutes from "./routes/collegeRoutes.js";
import studentRoutes from "./routes/studentRoutes.js";

const app = express();

app.use(express.json());

// College API
app.use("/api/colleges", collegeRoutes);

// Student API
app.use("/api/students", studentRoutes);

app.get("/", (req, res) => {
    res.send("API is running successfully");
});

const PORT = 5000;

if (process.env.NODE_ENV !== "test") {
    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
}

export default app;
