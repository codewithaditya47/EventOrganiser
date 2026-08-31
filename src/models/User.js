const mongoose=require("mongoose");

const UserSchema=new mongoose.Schema({
    name:{
        type:String,
        required:[true,"Name is required."]
    },
    email:{
        type:String,
        required:[true,"Email is required."]
    },
    password:{
        type:String,
        required:[true,"Paassword is required for verification"]
    },
    phone:{
        type:Number,
        required:[true,"Phone number is required to contact."]
    },
    role:{
        type:String,
        enum:['user','admin'],
        default:'user'
    },
    isVerified:{
        type:Boolean,
        defaut:false
    }

},{
    timestamps:true
}
)

const UserModel=mongoose.model("Users",UserSchema);
module.exports=UserModel;