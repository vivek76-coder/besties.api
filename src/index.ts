import dotenv from 'dotenv'
dotenv.config()

import mongoose from 'mongoose'
mongoose.connect(process.env.DB!)

import express from 'express'
import cors from 'cors'
import authRouter from './router/auth.router'
import cookieParser from 'cookie-parser'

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