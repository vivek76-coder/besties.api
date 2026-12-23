import { GetObjectCommand, HeadObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { Request, Response } from "express";
import { CatchError, TryError } from "../util/Error";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { downloadObject, isFileExist, uploadObject } from "../util/s3";

    export const downloadFile = async (req: Request, res: Response)=>{
        try{
            const path = req.body?.path

            if(!path)
                throw TryError('path is not define', 404)
            
            const isFile = await isFileExist(path)
            
            if(!isFile )
                throw TryError('file doest not exist', 404)

            const url = await downloadObject(path)
            res.json({url})
        } catch(err: unknown)
        {
            CatchError(err, res, "failed to validate")
        }
    }

    export const uploadFile = async (req: Request, res: Response)=>{
        try{
           const path = req.body?.path
           const type = req.body?.type
           const status = req.body?.status

           if(!path  || !type || !status)
             throw TryError("path and type and status are required", 404)

            const url = await uploadObject(path, type, status)
            res.json({url})
        } catch(err: unknown)
        {
            CatchError(err, res, "failed to upload File")
        }
    }