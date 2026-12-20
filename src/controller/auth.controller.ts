import {Request, Response} from 'express'
import AuthModel from "../model/auth.model";
import bcrypt from 'bcrypt'
import mongoose from 'mongoose';
import jwt from 'jsonwebtoken'
import { Domain } from 'node:domain';
import { CatchError, TryError } from '../util/Error';
import { payloadInterface, sessionInterface } from '../middleware/auth.middleware';
import { downloadObject } from '../util/s3';
import {v4 as uuid} from 'uuid'
import moment from 'moment';

const accessTokenExpiry = '10m'
const tenMinuteInMs = 10*60*1000
const sevenDayInMs = 7*24*60*60*1000
type TokenType = 'at' | 'rt'

interface ErrorMessage extends Error {
    status?: number
}

const generateToken = (payload: payloadInterface)=>{
        const accessToken = jwt.sign(payload, process.env.AUTH_SECRETE!, {expiresIn: accessTokenExpiry})
        const refreshToken = uuid()
        return {
            refreshToken,
            accessToken
        }
}
const getOption = (tokenType: TokenType)=>{
   return  {
            httpOnly : true,
            maxAge: tokenType === 'at' ? tenMinuteInMs : sevenDayInMs,
            Domain: 'localhost',
            secure: false
        }
}
export const signup = async(req: Request, res: Response)=>{
    try{
        await AuthModel.create(req.body)
        res.json({message: "User sucessfully created"})
    }  catch(err: unknown){
        CatchError(err, res)
    } 
}

export const login = async (req: sessionInterface, res: Response)=>{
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

       const {accessToken, refreshToken} = generateToken(payload)
       await AuthModel.updateOne({_id: user.id},{$set: {
        refreshToken: refreshToken,
        Expiry: moment().add(7, 'days').toDate()
       }})


       res.cookie("accessToken", accessToken, getOption('at'))
       res.cookie('refreshToken', refreshToken, getOption('rt'))
       res.json({message: 'login success'})

    } catch(err: unknown){
        CatchError(err, res)
    }
}

export const refreshToken = async (req: sessionInterface, res: Response)=>{
    try{
        if(!req.session)
            throw TryError("failed to refresh Token", 401)

        req.session.image = req.session.image ? await downloadObject(req.session.image) : null

        const {accessToken, refreshToken} = generateToken(req.session)

        await AuthModel.updateOne({_id: req.session.id}, {$set: {
            refreshToken: refreshToken,
            Expiry: moment().add(7, 'days').toDate()
        }})
        res.cookie("accessToken", accessToken, getOption('at'))
        res.cookie("refreshToken", refreshToken, getOption('rt'))
        res.json({message: 'token refreshed'})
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

export const  logout =(req: Request, res: Response)=>{
    try{
        const option = {
            httpOnly : true,
            maxAge: 0,
            Domain: 'localhost',
            secure: false
        }
        res.clearCookie("accessToken", option)
        res.clearCookie('refreshToken',option)
        res.json({message: "logout success"})
    } catch(err) {
        CatchError(err, res, "failed to logout")
    }
}