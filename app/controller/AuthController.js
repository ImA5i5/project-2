const Admin=require("../model/AuthModel");
const bcrypt=require("bcrypt");
const jwt = require("jsonwebtoken");
const transporter=require("../config/mailConfig")

class AuthController{

    async registerPage(req,res){
        try{
            return res.render("register")
        }catch(error){
            console.log(error.message)
        }
    }

    async register(req,res){
        try{
            const {name,email,password,phone}=req.body
            if(!name || !email || !password || ! phone){
                req.flash("error","all fields are required")
                return res.redirect("/register")
            }

            //validate for name
            const nameRegex = /^[a-zA-Z ]{2,100}$/;
            if (!nameRegex.test(name)) {
                req.flash("error", "Invalid name");
                return res.redirect("/register");
            }

            //validate for email
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(email)) {
                req.flash("error", "Invalid email format");
                return res.redirect("/register");
            }

            //validate for password
            if (password.length < 8) {
                req.flash("error", "Password must be at least 6 characters");
                return res.redirect("/register");
            }

            //validate for phone
            const phoneRegex = /^[0-9]{10}$/;
            if (!phoneRegex.test(phone)) {
                req.flash("error", "Invalid phone number");
                return res.redirect("/register");
            }

            const existingAdmin=await Admin.findOne({email})
            if(existingAdmin){
                req.flash("error","Email already exists")
                return res.redirect("/register")
            }

            const salt=bcrypt.genSaltSync(10)
            const hashedPassword=await bcrypt.hash(password,salt)

            const newAdmin=new Admin({
                name,
                email,
                password:hashedPassword,
                phone,
            })

            const setAdmin=await newAdmin.save()

            if(setAdmin){
                req.flash("success", "Registration successful! Please log in.")
                return res.redirect("/login")
            }

        }catch(error){
            console.log(error.message)
            req.flash("error","Registration failed")
            return res.redirect("/register")
        }
    }

    async loginPage(req,res){
        try{
            return res.render("login")
        }catch(error){
            console.log(error.message)
        }
    }

    async login(req,res){
        try{
            const {email,password}=req.body
            if(!email || !password){
                req.flash("error","All field are required")
                return res.redirect("/login")
            }

            const admin=await Admin.findOne({email})
            if(!admin){
                req.flash("error","invalid email")
                return res.redirect("/login")
            }

            const isMatch=await bcrypt.compare(password,admin.password)

            if(!isMatch){
                req.flash("error","invalid password")
                return res.redirect("/login")
            }

            const token=jwt.sign({
                _id:admin._id,
                name:admin.name,
                email:admin.email,
                phone:admin.phone,
            },process.env.JWT_SECRET_KEY,{expiresIn:"1h"})

            if(!token){
                req.flash("error","can not generate jwt token")
                return res.redirect("/login")
            }
            res.cookie("adminToken",token)
            return res.redirect("/dashboard")

        }catch(error){
            console.log(error.message);
            req.flash("error", "Failed to log in. Try again later.");
            return res.redirect("/login");
        }
    }

    async AuthCheck(req,res,next){
        try{
           if(req.admin){
    next()
} else {
    req.flash("error","can not check Auth")
    return res.redirect("/login")
}

        }catch(error){
            console.log(error.message)
        }
    }

    async dashboard(req,res){
        try{
            
            res.render("dashboard",{data:req.admin})
        }catch(error){
            console.log(error.message)
        }
    }

    async logout(req,res){
        try{
            res.clearCookie("adminToken")
            return res.redirect("/login")
        }catch(error){
            console.log(error.message)
        }
    }

    async resetPasswordLinkPage(req,res){
        try{
            res.render("resetPasswordLink")
        }catch(error){
            console.log(error.message)
        }
    }

    async resetPasswordLink(req,res){
        try{
            const {email}=req.body
            const admin=await Admin.findOne({email})

            if(!admin){
                req.flash("error","cannot find the email")
                return res.redirect("/resetPasswordLink")
            }

            // Generate token for password reset
        const secret = admin._id + process.env.JWT_SECRET_KEY;
        const newlinktoken = jwt.sign({ userID: admin._id }, secret, { expiresIn: '20m' });

        // Reset Link and this link generate by frontend developer
        const resetLink = `${process.env.FRONTEND_HOST}/account/reset-password-confirm/${admin._id}/${newlinktoken}`;
        console.log(resetLink);

        // Send password reset email  
        await transporter.sendMail({
          from: process.env.EMAIL_FROM,
          to:admin.email,
          subject: "Password Reset Link",
          html: `<p>Hello ${admin.name},</p><p>Please <a href="${resetLink}" style="
      display: inline-block;
      padding: 10px 20px;
      background-color: #4CAF50;
      color: white;
      text-decoration: none;
      border-radius: 5px;
      font-size: 12px;
    ">
      Reset Password
    </a> to reset your password.</p>`
        });

        req.flash("success","Password reset email sent, pleace check your email")
        return res.redirect("/resetPasswordLink")



        }catch(error){
            console.log(error.message)
            req.flash("error","failed to reset password link")
            return res.redirect("/resetPasswordLink")
        }
    }

    async resetPasswordPage(req,res){
        try{
         return  res.render("resetpassword",  { id: req.params.id, token: req.params.token })
        }catch(error){
            console.log(error.message)
        }
    }

    async resetPassword(req,res){
        try{
            const {password,Confirm_Password}=req.body
            const {id,token}=req.params

            const admin=await Admin.findById(id)
            if(!admin){
                req.flash("error","admin not found")
                return res.redirect(`/resetpassword/${id}/${token}`)
            }

            // Validate token check 
            const new_secret = admin._id + process.env.JWT_SECRET_KEY;
            jwt.verify(token, new_secret);

            if(!password || !Confirm_Password){
                req.flash("error","New Password and Confirm New Password are required")
                return res.redirect(`/resetpassword/${id}/${token}`)
            }

            if(password !== Confirm_Password){
                req.flash("error","New Password and Confirm New Password don't match")
                return res.redirect(`/resetpassword/${id}/${token}`)
            }

            // Generate salt and hash the password
            const salt = await bcrypt.genSalt(10); 
            const hashedPassword = await bcrypt.hash(password, salt);

        // Update admin's password
        await Admin.findByIdAndUpdate(admin._id, { $set: { password: hashedPassword} });

        req.flash("success","Password reset successfully")
        return res.redirect("/login")

        }catch(error){

        }
    }
}
module.exports=new AuthController()