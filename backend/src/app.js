const express = require('express');
const cookieParser = require('cookie-parser')

// Routes: 
const authRouter = require('./routes/auth.routes')
const accountRouter = require('./routes/accounts.routes')

const app = express()
app.use(express.json())
app.use(cookieParser())

app.use('/api/auth' , authRouter)
app.use('/api/accounts',  accountRouter)

module.exports = app;