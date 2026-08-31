const express = require("express");
const AuthRouter = express.Router();
const AuthController = require("../controllers/AuthController");
const { identifyUser } = require("../middlewares/Auth.middleware");

AuthRouter.post("/register", AuthController.RegisterController);
AuthRouter.post("/login", AuthController.LoginController);
AuthRouter.post("/verify-otp", AuthController.VerifyOTPController);
AuthRouter.get("/me", identifyUser, AuthController.GetMeController);
AuthRouter.post("/logout", AuthController.LogoutController);

module.exports = AuthRouter;
