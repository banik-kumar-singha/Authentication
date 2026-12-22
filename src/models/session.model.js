import mongoose from "mongoose";

const sessionSchema =  new mongoose.Schema({
    userId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"user",
        required:[true,"userId is required"]
    },
    refreshTokenHash:{
        type:String,
        required:[true,"refreshTokenHash is required"]
    },
    ip:{
        type:String,
        required:[true,"ip is required"]
    },
    userAgent:{ // we get browser info from the request headers
        type:String,
        required:[true,"userAgent is required"]
    },
    revoked:{
        type:Boolean,
        default:false
    },
    
},{timestamps:true})

export const sessionModel = mongoose.model("session",sessionSchema)