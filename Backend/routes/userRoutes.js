import express from "express";
import { getCurrentUser, loginUser, registerUser, updatepasswoed, updateProfile } from "../controllers/userController.js";
import authMiddleware from "../middleware/auth.js";

const userRouter = express.Router();
userRouter.post("/register", registerUser);
userRouter.post("/login", loginUser);

//Protected Routes
userRouter.get("/me", authMiddleware, getCurrentUser);
userRouter.put("/profile",authMiddleware,updateProfile);
userRouter.put("/password", authMiddleware, updatepasswoed);

export default userRouter;