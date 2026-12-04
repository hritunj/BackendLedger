const mongoose = require("mongoose");

function connectToDB(){
    mongoose.connect(process.env.MONGO_URI)
    .then(()=>{
        console.log("server is connected to db")
    })
    .catch((err)=>{
        console.log("error connecting to db")
        process.exit(1) // if server is not able to connect to db we will stop the server as server is useless without db
    })
}

module.exports = connectToDB

