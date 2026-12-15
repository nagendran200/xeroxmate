
import "dotenv/config";
import app from "./app.js";

const PORT = Number(process.env.PORT) || 5001;

const server = app.listen(PORT, () => {
  console.log(`XeroxMate API running at http://localhost:${PORT}`);
});

process.on("SIGINT", () => {
  server.close(() => {
    console.log("XeroxMate API server stopped");
    process.exit(0);
  });
});

process.on("SIGTERM", () => {
  server.close(() => {
    console.log("XeroxMate API server stopped");
    process.exit(0);
  });
});
