import dotenv from "dotenv";
import express from "express";
import cors from "cors";
import { reelsRouter } from "./routes/reels.ts";

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 5000;

app.use(cors());
app.use(express.json());

app.use("/api/reels", reelsRouter);
app.use("/api/feed", reelsRouter);

app.listen(PORT, () => {
    console.log("server is running on port", PORT);
});
