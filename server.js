require("dotenv").config();
const app=require("./src/app");
const connectToDB=require("./src/config/database");



connectToDB();


app.listen(3000,()=>{
    console.log("Server is running on port 3000.");
})


console.log("EMAIL:", process.env.Admin_email);
console.log("PASSWORD:", process.env.Admin_password ? "LOADED" : "NOT LOADED");
