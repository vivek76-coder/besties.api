import { Router } from "express";
import { forgetPassword, login, signup } from "../controller/auth.controller";

const authRouter = Router()
authRouter.post("/signup", signup)
authRouter.post("/login", login)
authRouter.post('/forget-password', forgetPassword)

export default authRouter