import { Request, Response } from "express"
import AuthModel from "../model/auth.model"
import { CatchError, TryError } from "../util/Error"
import { sessionInterface } from "../middleware/auth.middleware"
import FriendModel from "../model/friendModel"
import mongoose from "mongoose"

export const addFriend = async (req: sessionInterface, res: Response)=>{
    
    try{
      req.body.user = req.session?.id
      const data = await FriendModel.create(req.body)
      res.json(data)
    } catch(err: unknown) {
        CatchError(err, res, "failed to fetch addFriend")
    }
}

export const fetchFriends = async (req: sessionInterface, res: Response)=>{
    
    try{
      const user = req.session?.id
     const friends = await FriendModel.find({
        $or: [
            { user: user },
            { friend: user }
        ]
        })
        .populate("friend", "fullname image")
        .populate("user", "fullname image");

       const Modified =  friends.map((item: any) => ({
            ...item.toObject(),
            friend: item.friend?._id?.toString() === user ? item.user : item.friend
        }))

      res.json(Modified)
    } catch(err: unknown) {
        CatchError(err, res, "failed to fetch addFriend")
    }
}

export const deleteFriend = async (req: Request, res: Response)=>{
    try{
        await FriendModel.deleteOne({_id: req.params.id})
        res.json({message: 'delete success'})
    } catch(err: unknown) {
        CatchError(err, res, "failed to fetch addFriend")
    }
}

export const friendSuggestion = async (req: sessionInterface, res: Response)=>{
    
    try{
       const friends =  await AuthModel.aggregate([
            {$match: {
                _id: {$ne: new mongoose.Types.ObjectId(req.session?.id)}
            }},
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
        
       const modified =  await Promise.all(friends.map(async (item)=>{
            const count = await FriendModel.countDocuments({status: "accepted", $or:[
                {user: new mongoose.Types.ObjectId(req.session?.id), friend: item._id},
                {user: item._id,friend: new mongoose.Types.ObjectId(req.session?.id)}
            ]})
            return count ===0 ? item : null
        }))

       const filtered =  modified.filter((item)=>item !==null)
        res.json(filtered)
    } catch(err: unknown) {
        CatchError(err, res, "failed to fetch friendSuggesstion")
    } 
}

export const friendRequest = async (req: sessionInterface, res: Response)=>{
    try{
       if(!req.session)
        throw TryError("failed to fetch friend request", 401)
       const friends = await FriendModel.find(
        {friend: req.session.id, status: 'requested'}
        ).populate('user', "fullname image")
        res.json(friends)
    } catch(err: unknown) {
        CatchError(err, res, "failed to fetch friend request")
    } 
}

export const updateFriendStatus = async (req: sessionInterface, res: Response)=>{
    try{
       const data = await FriendModel.findByIdAndUpdate(req.params.id, {status: req.body.status}, {new : true})
       res.json(data)
    } catch(err: unknown) {
        CatchError(err, res, "failed to fetch friend request")
    } 
}