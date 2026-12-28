const userModel = require('../models/user.model');
const jwt = require('jsonwebtoken')
const emailService = require('../services/email.service')
const tokenBlackListModel = require('../models/blackList.model')
/**
 * - user register controller
 * - /api/auth/register
 */
async function userRegisterController(req, res) {
    const { email, name, password } = req.body
    const isExisting = await userModel.findOne({ email: email })
    if(isExisting){
        return res.status(422).json({ // .json sends response immediately
            message: "User already exists",
            status: "Failed"
        })
    }
    const user = await userModel.create({
        email,name,password
    })
    const token = jwt.sign({userId:user._id},process.env.jwt_secret,{expiresIn:"3d"})
    res.cookie("token",token)
    res.status(201).json({
        user:{ 
            _id: user._id,
            email:user.email,
            name:user.name
        },
        token // we are already passing 'token' in cookies, so this is optional
    })
    await emailService.sendRegistrationEmail(user.email , user.name)   // FIX IN FUTTURE  (not wrong, but a little bug)
}
/**
 * - User Login Function
 * - POST /api/auth/login
 */
async function userLoginController(req,res) {
    const {email,password} = req.body
    const user = await userModel.findOne({email}).select("+password") // because password had select: false in userModel
    if(!user){
        res.status(401).json({
            message: "Email or password is INVALID"
        })
    }
    const isValidPassword = await user.comparePassword(password)
    if(!isValidPassword){
        res.status(401).json({
            message: "Email or password is INVALID"
        })
    }
    const token = jwt.sign({userId:user._id},process.env.jwt_secret,{expiresIn:"3d"})
    res.cookie("token",token) 
    res.status(200).json({
        user:{ 
            _id: user._id, 
            email:user.email,
            name:user.name
        },
        token // we are already passing 'token' in cookies, so this is optional
    })
    
}


/**
 * USER Logout Function
 * - POST /api/auth/logout
 */

async function userLogoutController(req,res){
    const token = req.cookies.token || req.headers.authorization?.split(" ")[1]
    if(!token){
        return res.status(200).json({
            message: "User Logged out successfully"
        })
    }
    await tokenBlackListModel.create({
        token: token
    })
    res.clearCookie("token")
    return res.status(200).json({
        message: "User logged out successfully"
    })
}

module.exports = { userRegisterController , userLoginController, userLogoutController }