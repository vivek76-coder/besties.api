import { Request, Response } from "express"
import AuthModel from "../model/auth.model"
import { CatchError, TryError } from "../util/Error"
import { sessionInterface } from "../middleware/auth.middleware"
import FriendModel from "../model/friendModel"

export const addFriend = async (req: sessionInterface, res: Response)=>{
    
    try{
      req.body.id = req.session?.id
      const data = await FriendModel.create(req.body)
      res.json(data)
    } catch(err: unknown) {
        CatchError(err, res, "failed to fetch addFriend")
    }
}

export const fetchFriends = async (req: sessionInterface, res: Response)=>{
    
    try{
      const user = req.session?.id
      const friends = await FriendModel.find({user: user})
      if(!friends || friends.length === 0)
        throw TryError("no friend Found", 404)
      res.json(friends)
    } catch(err: unknown) {
        CatchError(err, res, "failed to fetch addFriend")
    }
}

export const friendSuggestion = async (req: Request, res: Response)=>{
    
    try{
       const friends =  await AuthModel.aggregate([
            {$sample: {
                size: 5
                }
            },
            {
                $project: {
                    fullname: 1,
                    email: 1,
                    image: 1
                    
                }
            }
        ])
        if(!friends)
            throw TryError("failed to fetch friendSuggesstion", 400)
        res.json(friends)
    } catch(err: unknown) {
        CatchError(err, res, "failed to fetch friendSuggesstion")
    } 
}