import 'dotenv/config'

import mongoose from 'mongoose'
mongoose.connect(process.env.DB!)

import express from 'express'
import cors from 'cors'
import authRouter from './router/auth.router'
import cookieParser from 'cookie-parser'
import storageRouter from './router/storage.router'
import AuthMiddleware from './middleware/auth.middleware'
import friendRouter from './router/friends.router'

const app = express()
app.listen(process.env.PORT || 8080, ()=>console.log(`server running on ${process.env.PORT}`))

app.use(cors({
    origin: "http://localhost:5173",
    credentials: true
}))
app.use(cookieParser())
app.use(express.json())
app.use(express.urlencoded({extended: false}))

app.use("/auth", authRouter)
app.use("/storage", AuthMiddleware, storageRouter)
app.use('/friends', AuthMiddleware, friendRouter)