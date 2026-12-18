import { GetObjectCommand, HeadObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { Request, Response } from "express";
import { CatchError, TryError } from "../util/Error";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import path from "node:path";


const conn = new S3Client({
    region: process.env.REGION,
    endpoint: `https://s3.${process.env.REGION}.amazonaws.com`,
    credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
        secretAccessKey: process.env.AWS_ACCESS_SECRETE_KEY!
    }
})

const isFileExist = async (path: string) => {
    try {

        const command  = new HeadObjectCommand({
                Bucket: process.env.S3_BUCKET,
                Key: path
            })

        await conn.send(command);

        return true

    } catch (error: any) {
            return false;
    }
};


    export const downloadFile = async (req: Request, res: Response)=>{
        try{
            const path = req.body?.path

            if(!path)
                throw TryError('path is not define', 404)
            
            const option = {
                Bucket: process.env.S3_BUCKET,
                Key: path
            }

            const isFile = await isFileExist(path)
            
            if(!isFile )
                throw TryError('file doest not exist', 404)
            
            const command = new GetObjectCommand(option)

            const url = await getSignedUrl(conn, command, {expiresIn: 60})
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

           if(!path  || !type)
             throw TryError("path and type are required", 404)

            const command =  new PutObjectCommand({
            Bucket: process.env.S3_BUCKET,
            Key: path,
            ContentType: type
           })

           const url = await getSignedUrl(conn, command, {expiresIn: 60})
           res.json({url})
        } catch(err: unknown)
        {
            CatchError(err, res, "failed to upload File")
        }
    }