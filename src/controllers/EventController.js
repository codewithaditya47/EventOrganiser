const EventModel=require("../models/Events");
 

async function getallEventsController(req,res){

    const events=await EventModel.find().populate("createdBy","name email phone");

    return res.status(200).json({
        message:"Events fetched successfully",
        Events:events
    })
}



async function CreateEventController(req,res){
    const {title,description,date,location,category,price,totalSeats,availableSeats,image}=req.body;
    const createEvent= await EventModel.create({
        title:title,
        description:description,
        location:location,
        date:date,
        totalSeats:totalSeats,
        availableSeats: availableSeats !== undefined ? availableSeats : totalSeats,
        category:category,
        price:price,
        image:image || '',
        createdBy:req.user.id

    })

    return res.status(201).json({
        message:"Event created successfully",
        Event:createEvent
    })
}

async function GetEventbyIdController(req,res){
    const id=req.params.id;
    const findEvent=await EventModel.findById(id).populate('createdBy','name email phone');
    if(!findEvent){
        return res.status(409).json({
            message:"Event not found."
        })
    }
    return res.status(200).json({
        message:"Event found",
        Event:findEvent
    })
}

async function UpdateEventController(req, res){
    const id=req.params.id;
    const findEvent=await EventModel.findByIdAndUpdate(id,req.body,{new:true}).populate("createdBy",'name email phone');
    if(!findEvent){
        return res.status(404).json({
            message:"Event not found.",
            
        })
    }
    return res.status(200).json({
        message:"Event updated.",
        Event:findEvent
    })
}

async function DeleteEventController(req,res){
    const id=req.params.id;
    const findEvent=await EventModel.findByIdAndDelete(id);
    if(!findEvent){
        return res.status(409).json({
            message:"Event not found"
        })
    }

    return res.status(200).json({
        message:"Event deleted."
    })
}


module.exports={
    getallEventsController,
    GetEventbyIdController,
    CreateEventController,
    UpdateEventController,
    DeleteEventController
}