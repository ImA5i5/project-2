const mongoose=require("mongoose");

const connDB=async()=>{
    try{
        const dbConn=await mongoose.connect(process.env.MONGODB_URL)
        if(dbConn){
            console.log("data base connect",dbConn.connection.host)
        }
    }catch(error){
        console.log(error.message)
    }
}

module.exports=connDB