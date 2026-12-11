import { Response } from "express"
interface ErrorMessage extends Error{
    status?: number
}


export const TryError = (message: string, status: number)=>{
        const err: ErrorMessage = new Error(message)
               err.status = status
               return err
}

export const CatchError = (err: unknown, res: Response, message: string = "Internal Server Error")=>{
    if(err instanceof Error)
        {
            const msg = process.env.NODE_ENV === "dev" ? err.message : message
            const status  = (err as ErrorMessage).status || 500
            res.status(status).json({message: msg})
        }
}
 