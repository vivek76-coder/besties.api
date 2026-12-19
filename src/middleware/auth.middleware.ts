import { NextFunction, Request, Response } from "express"
import { CatchError, TryError } from "../util/Error"
import jwt, { JwtPayload } from "jsonwebtoken"
import mongoose from "mongoose"

export interface payloadInterface {
    id: mongoose.Types.ObjectId
    fullname: string
    mobile: string
    email: string
    image: string | null | undefined
}

export interface sessionInterface extends Request {
    session?: payloadInterface
}

const AuthMiddleware = async(req: sessionInterface, res: Response, next: NextFunction)=>{
    try{
        const accessToken = req.cookies.accessToken
        if(!accessToken)
            throw TryError("Unauthorise",401)

        const payload = await jwt.verify(accessToken, process.env.AUTH_SECRETE!) as JwtPayload

        req.session = {
            id: payload.id,
            fullname: payload.fullname,
            email: payload.email,
            mobile: payload.mobile,
            image: payload.image
        }
        next()
    } catch(err: unknown) {
        CatchError(err, res,"Unauthorised")
    }
}

export default AuthMiddleware