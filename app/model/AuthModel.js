const mongoose=require("mongoose")
const Schema=mongoose.Schema

const AuthSchema=new Schema({
    name:{
        type:String,
        required:true
    },
    email:{
        type:String,
        required:true
    },
    phone:{
        type:"Number",
        required:true
    },
    password:{
        type:"String",
        required:true
    },
    role:{
        type:"String",
        enum:["admin","student"],
        default:"admin"
    }
},{timestamps:true})

const AuthModelTest=mongoose.model("Admin",AuthSchema)
module.exports=AuthModelTest