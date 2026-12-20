import { Router } from "express";
import {  getSession, login, logout, refreshToken, signup, updatePictureProfile } from "../controller/auth.controller";
import AuthMiddleware from "../middleware/auth.middleware";
import RefreshToken from "../middleware/refresh.middleware";

const authRouter = Router()
authRouter.post("/signup", signup)
authRouter.post("/login", login)
authRouter.post("/logout", logout)
authRouter.get('/refresh-token', RefreshToken, refreshToken)
authRouter.get('/session', getSession)
authRouter.put('/profile-picture',AuthMiddleware, updatePictureProfile)

export default authRouter