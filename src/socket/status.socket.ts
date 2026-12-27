import { Server } from "socket.io"
import jwt, { JwtPayload } from 'jsonwebtoken'
const statusSocket = (io: Server)=>{
    const userOnline = new Map()
    io.on("connection", (socket)=>{
        try{
            const rawCookie = socket.handshake.headers.cookie || ""
            const accessToken = rawCookie.split(";").find(c => c.trim().startsWith("accessToken="))?.split("=")[1]
            if(!accessToken)
                throw new Error("access token not found")
            const user = jwt.verify(accessToken, process.env.AUTH_SECRETE!) as JwtPayload
            userOnline.set(socket.id, user)
            io.emit("online", Array.from(userOnline.values()))

            socket.on("get-online", ()=>{
                io.emit("online", Array.from(userOnline.values()))
            })
            socket.on("disconnect", ()=>{
                userOnline.delete(socket.id)
                io.emit("online", Array.from(userOnline.values()))
            })
        }
        catch(err){
            if(err instanceof Error){
                console.log(err.message)
                socket.disconnect()
            }
        }
    })
}

export default statusSocket