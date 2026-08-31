const mongoose=require("mongoose");

const OTPSchema=new mongoose.Schema({
    email:{
        type:String,
        required:true
    },
    otp:{
        type:String,
        required:true

    },
    action:{
        type:String,
        enum:['account-verification','event-booking'],
        required:true
    },
    createdAt:{type:Date,default:Date.now,expires:300}
})

const OTPModel=mongoose.model("OTP",OTPSchema);
module.exports=OTPModel;