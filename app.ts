import express from "express";
import weatherRouter from "./src/routes/weatherRouter"

const app = express();

app.use(express.json());
app.use("/analytics", weatherRouter);

export default app;