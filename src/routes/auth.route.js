import { Router } from "express";
import * as authController from "../controllers/auth.controller.js"; // Import all controllers as authController e.g authController.register
// import { register } from "../controllers/auth.controller.js";

const Authrouter = Router();

Authrouter.post("/register", authController.register);

Authrouter.get("/get-me", authController.getMe);

Authrouter.get("/refresh-token", authController.refreshToken);

Authrouter.post("/login", authController.login);

Authrouter.post("/logout", authController.logout);

Authrouter.post("/logout-all", authController.logoutAll);

Authrouter.post("/verify-email-otp", authController.verifyEmailOtp);

export default Authrouter;
