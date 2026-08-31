const mongoose=require("mongoose");

const BookingSchema=new mongoose.Schema({
    userId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:'Users'
    },
    eventId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:'events'
    },
    status:{
        type:String,
        enum:['confirmed','cancelled','pending'],
        default:'pending'
    },
    paymentStatus:{
        type:String,
        enum:['not paid','paid'],
        default:'paid'
    },
    amount:{
        type:Number,
        required:true,
        default:0
    },
    bookedAt:{
        type:Date,
        default:Date.now
    },

},{
    timestamps:true
})

const BookingModel=mongoose.model("booking",BookingSchema);

module.exports=BookingModel;