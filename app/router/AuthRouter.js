const express=require("express");
const AuthController=require("../controller/AuthController");
const AdminAuthCheck=require("../middleware/AdminAuthCheck")
const router=express.Router()


router.get("/register",AuthController.registerPage);
router.post("/register",AuthController.register);
router.get("/login",AuthController.loginPage);
router.post("/login",AuthController.login);

router.get("/resetPasswordLink",AuthController.resetPasswordLinkPage);
router.post("/resetPasswordLink",AuthController.resetPasswordLink);

router.get("/resetpassword/:id/:token",AuthController.resetPasswordPage);
router.post("/resetpassword/:id/:token",AuthController.resetPassword);

router.get("/dashboard",AdminAuthCheck,AuthController.AuthCheck,AuthController.dashboard);
router.get("/logout",AuthController.logout);





module.exports=router