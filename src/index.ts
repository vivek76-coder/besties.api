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
import { serve, setup } from 'swagger-ui-express'
import swaggerConfig from './util/swagger'
import { createServer } from 'http'
import { Server } from 'socket.io'
import statusSocket from './socket/status.socket'

const app = express()
const server = createServer(app)
server.listen(process.env.PORT || 8080, ()=>console.log(`server running on ${process.env.PORT}`))

const io = new Server(server,{cors: {
    origin: process.env.CLIENT,
    credentials: true
}})

statusSocket(io)
app.use(cors({
    origin: process.env.CLIENT,
    credentials: true
}))
app.use(cookieParser())
app.use(express.json())
app.use(express.urlencoded({extended: false}))

app.use("/api-docs", serve, setup(swaggerConfig))
app.use("/auth", authRouter)
app.use("/storage", AuthMiddleware, storageRouter)
app.use('/friends', AuthMiddleware, friendRouter)