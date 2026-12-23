import mongoose, { model, Schema } from "mongoose";
import { TryError } from "../util/Error";

const friendSchema = new Schema({
    user: {
        type: mongoose.Types.ObjectId,
        ref: 'auth'
    },
    friend: {
        type: mongoose.Types.ObjectId,
        ref: 'auth'
    },
    status:{
        type: String,
        enum: ['accepted', 'requested'],
        default: 'requested'
    }
},{timestamps: true})

friendSchema.pre('save', async function(){    
        const count = await model('friend').countDocuments({user: this.user, friend: this.friend})
        
        if(count > 0 )
            throw new Error("friend request aready sent")
})
const FriendModel = model('friend', friendSchema)

export default FriendModel