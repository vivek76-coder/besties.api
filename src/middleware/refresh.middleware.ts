import { NextFunction, Request, Response } from "express";
import { CatchError, TryError } from "../util/Error";
import AuthModel from "../model/auth.model";
import moment from "moment";
import { sessionInterface } from "./auth.middleware";
import mongoose from "mongoose";

const RefreshToken = async(req: sessionInterface, res: Response, next: NextFunction)=>{
    try{
        
        const refreshToken = req.cookies.refreshToken
        if(!refreshToken)
            throw TryError("failed to refresh Token", 401)

        const user = await AuthModel.findOne({refreshToken: refreshToken})
        if(!user)
            throw TryError("failed to refresh Token", 401)

        const today = moment()
        const expiry = moment(user.Expiry)
        const isExpired = today.isAfter(expiry)

        if(isExpired)
            throw TryError("failed to refresh Token", 401)

        req.session = {
            id: new mongoose.Types.ObjectId(user.id),
            fullname: user.fullname,
            mobile: user.mobile,
            email: user.email,
            image: user.image
        }

        next()
    } catch(err: unknown){
        CatchError(err, res, "failed to refresh Token")
    }
}

export default RefreshToken