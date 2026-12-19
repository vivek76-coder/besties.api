import { Router } from "express";
import { forgetPassword, getSession, login, signup, updatePictureProfile } from "../controller/auth.controller";
import AuthMiddleware from "../middleware/auth.middleware";

const authRouter = Router()
authRouter.post("/signup", signup)
authRouter.post("/login", login)
authRouter.post('/forget-password', forgetPassword)
authRouter.get('/session', getSession)
authRouter.put('/profile-picture',AuthMiddleware, updatePictureProfile)

export default authRouter