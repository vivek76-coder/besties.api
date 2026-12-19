import {Request, Response} from 'express'
import AuthModel from "../model/auth.model";
import bcrypt from 'bcrypt'
import mongoose from 'mongoose';
import jwt from 'jsonwebtoken'
import { Domain } from 'node:domain';
import { CatchError, TryError } from '../util/Error';
import { payloadInterface, sessionInterface } from '../middleware/auth.middleware';
import { downloadObject } from '../util/s3';

const accessTokenExpiry = '10m'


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
        mobile: user.mobile,
        image: user.image ? await downloadObject(user.image): null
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

export const updatePictureProfile = async (req: sessionInterface, res: Response)=>{
    try{
        const path = req.body?.path
        if(!path)
            throw TryError("path is missing", 400)
        await AuthModel.updateOne({_id : req.session?.id}, {$set: {image: path}})
        const url = await downloadObject(path)
        res.json({url})
    } catch(err: unknown) {
        CatchError(err, res, "failed to update picture profile")
    }
}

