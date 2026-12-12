import express from "express";
import multer from "multer";
import documentRoutes from "./routes/documentRoutes.js";

const app = express();

app.use(express.json());
app.use("/api/documents", documentRoutes);

app.get("/", (req, res) => {
  res.json({ message: "Server is running" });
});

app.use((error, req, res, next) => {
  if (res.headersSent) {
    next(error);
    return;
  }

  const statusCode =
    error.statusCode ||
    error.status ||
    (error instanceof multer.MulterError
      ? error.code === "LIMIT_FILE_SIZE"
        ? 413
        : 400
      : 500);

  if (statusCode >= 500) {
    console.error(error);
  }

  res.status(statusCode).json({
    error:
      statusCode >= 500
        ? "An unexpected server error occurred."
        : error.message,
  });
});

app.listen(5000, () => {
  console.log("Server listening on port 5000");
});
