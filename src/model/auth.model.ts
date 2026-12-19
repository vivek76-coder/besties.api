import { Schema, Model, model } from "mongoose";
import bcrypt from "bcrypt"

const authSchema = new Schema({
    image: {
        type: String,
        default: null
    },
    fullname: {
        type: String,
        lowercase: true,
        required: true,
        trim: true
    },
    email:{
        type: String,
        required: true,
        trim: true,
        unique: true
    },
    mobile: {
        type: String,
        required: true,
        trim: true,
        unique: true
    },
    password: {
        type: String,
        required: true,
        trim: true
    }
})

authSchema.pre('save', async function(){
    this.password = await bcrypt.hash(this.password.toString(), 12)
})

const AuthModel = model('auth', authSchema)

export default AuthModel