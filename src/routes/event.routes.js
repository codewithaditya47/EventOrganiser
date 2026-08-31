const express=require("express");
const EventRouter=express.Router();
const EventController=require("../controllers/EventController");
const {identifyUser,Admin}=require("../middlewares/Auth.middleware");
 

EventRouter.get("/getEvents", EventController.getallEventsController);
EventRouter.get("/getEventById/:id", EventController.GetEventbyIdController);
EventRouter.post("/createEvent", identifyUser, Admin, EventController.CreateEventController);
EventRouter.put("/updateEvent/:id", identifyUser, Admin, EventController.UpdateEventController);
EventRouter.delete("/deleteEvent/:id", identifyUser, Admin, EventController.DeleteEventController);

module.exports=EventRouter;


