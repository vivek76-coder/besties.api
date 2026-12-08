import {Request, Response} from 'express'
import AuthModel from "../model/auth.model";
import bcrypt from 'bcrypt'
import mongoose from 'mongoose';
import jwt from 'jsonwebtoken'

const accessTokenExpiry = '10m'

interface payloadInterface {
    id: mongoose.Types.ObjectId
    fullname: string
    mobile: string
    email: string
}

const generateToken = (payload: payloadInterface)=>{
        const accessToken = jwt.sign(payload, process.env.AUTH_SECRETE!, {expiresIn: accessTokenExpiry})
        return accessToken
}
export const signup = async(req: Request, res: Response)=>{
    try{
        await AuthModel.create(req.body)
        res.json({message: "User sucessfully created"})
    }  catch(err: any){
        res.status(500).json({message: err.message})
    } 
}

export const login = async (req: Request, res: Response)=>{
    try{

       const {email, password} = req.body
       const user =  await AuthModel.findOne({email: email})
       
       if(!user)
        throw new Error("user not found")

       const isLogin =  bcrypt.compareSync(password, user.password)

       if(!isLogin)
        throw new Error("invalid credential")
       
       const payload = {
        id: user._id,
        fullname: user.fullname,
        email: user.email,
        mobile: user.mobile
       }

       const option = {
        httpOnly : true,
        maxAge: ((10*60)*1000)
       }

      const accessToken =  generateToken(payload)
      res.cookie("accessToken", accessToken, option)
      res.json({message : "login success"})

    } catch(err: any){
        res.status(500).json({message: err.message})
    }
}

export const forgetPassword = (req: Request, res: Response)=>{
    try{
        res.json({message: "hello"})
    } catch(err: any){
        res.status(500).json({message: err.message})
    }
}