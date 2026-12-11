import {Request, Response} from 'express'
import AuthModel from "../model/auth.model";
import bcrypt from 'bcrypt'
import mongoose from 'mongoose';
import jwt from 'jsonwebtoken'
import { Domain } from 'node:domain';
import { CatchError, TryError } from '../util/Error';

const accessTokenExpiry = '10m'

interface payloadInterface {
    id: mongoose.Types.ObjectId
    fullname: string
    mobile: string
    email: string
}

interface ErrorMessage extends Error {
    status?: number
}

const generateToken = (payload: payloadInterface)=>{
        const accessToken = jwt.sign(payload, process.env.AUTH_SECRETE!, {expiresIn: accessTokenExpiry})
        return accessToken
}

export const signup = async(req: Request, res: Response)=>{
    try{
        await AuthModel.create(req.body)
        res.json({message: "User sucessfully created"})
    }  catch(err: unknown){
        CatchError(err, res)
    } 
}

export const login = async (req: Request, res: Response)=>{
    try{

       const {email, password} = req.body
       const user =  await AuthModel.findOne({email: email})
       
       if(!user)
       {
           throw TryError("user not found", 404)
       }

       const isLogin =  bcrypt.compareSync(password, user.password)

       if(!isLogin)
        {
          throw TryError("invalid credential", 401)
       }
        
       
       const payload = {
        id: user._id,
        fullname: user.fullname,
        email: user.email,
        mobile: user.mobile
       }

       const option = {
        httpOnly : true,
        maxAge: ((10*60)*1000),
        Domain: 'localhost',
        secure: false
       }

      const accessToken =  generateToken(payload)
      res.cookie("accessToken", accessToken, option)
      res.json({message : "login success"})

    } catch(err: unknown){
        CatchError(err, res)
    }
}

export const forgetPassword = (req: Request, res: Response)=>{
    try{
        res.json({message: "hello"})
    } catch(err: any){
        res.status(500).json({message: err.message})
    }
}

export const getSession = async (req: Request, res: Response)=>{
    try{
        const accessToken = req.cookies.accessToken
        
        if(!accessToken)
            throw TryError("invalid session", 401)

        const token = jwt.verify(accessToken, process.env.AUTH_SECRETE!)
        res.json({token})
    } catch(err: unknown) {

        CatchError(err, res)

    }
}

