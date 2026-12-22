import express from "express";
import morgan from "morgan";
import Authrouter from "./routes/auth.route.js";
import cookieParser from "cookie-parser"


const app = express();

app.use(express.json()); // to read json data
app.use(morgan("dev")); // return which api, methode, hit on which api, status code
app.use(cookieParser()) // to store tokens in cookie


app.use("/api/auth", Authrouter);

export default app;