const mongoose = require("mongoose")
const bcrypt = require("bcryptjs")
const userSchema = new mongoose.Schema({
    email: {
        type: String,
        required: [true, "Email is required for creating a user"],
        trim: true,
        lowercase: true,
        match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Invalid email address"],
        unique: [true, "email already exists"]
    },
    name: {
        type: String,
        required: [true, "Name is required for creating a user"]
    },
    password: {
        type: String,
        required: [true, "Password is required for creating a user"],
        minlength: [6, "Password should contain atleast 6 characters"],
        select: false
    },
    systemUser:{
        type: Boolean,
        default: false,
        immutable: true, 
        select: false
    }
}, {
    timestamps: true
})

userSchema.pre("save", async function () { 
    if (!this.isModified("password")){
        return 
    }
    const hash = await bcrypt.hash(this.password,10) 
    this.password = hash
    return 
})       // hashing the password: even if someday db is leaked atleast password will be save

userSchema.methods.comparePassword = async function (pass) {
    return await bcrypt.compare(pass, this.password)  // can skip "await" here , no issue
}

const userModel = mongoose.model("user" , userSchema)
module.exports = userModel 