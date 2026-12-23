import mongoose, { model, Schema } from "mongoose";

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
        type: ['rejected', 'accepted', 'requested'],
        default: 'requested'
    },
    type:{
        type: ['sent', 'recieved'],
        default: 'sent'
    }
},{timestamps: true})
const FriendModel = model('/friends', friendSchema)

export default FriendModel