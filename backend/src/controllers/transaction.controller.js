const transactionModel = require('../models/transaction.model')
const ledgerModel = require('../models/ledger.model')
const accountModel = require('../models/account.model')
const emailService = require('../services/email.service')
const mongoose = require('mongoose')

/**
 * Create a new transaction
 */

async function createTransaction(req,res){

    /**
     * 1. Validate Account
     */
   
    const {fromAccount, toAccount, amount,  idempotencyKey} = req.body
    if(!fromAccount || !toAccount || !amount || !idempotencyKey) {
        return res.status(400).json({
            message: "fromAccount , toAccount , amount and idempotencyKey are required for transactions"
        })
    }

    const fromUserAccount = await accountModel.findOne({
        _id: fromAccount
    })
    const toUserAccount = await accountModel.findOne({
        _id: toAccount
    })
    
    if(!fromUserAccount || !toUserAccount){
        return res.status(400).json({
            message: "Invalid Account"
        })
    }

    /**
     * 2. Validate idempotencyKey
     */
    const isTransactionAlreadyExists = await transactionModel.findOne({
        idempotencyKey: idempotencyKey
    })

    if(isTransactionAlreadyExists){
        if(isTransactionAlreadyExists.status === "COMPLETED"){
            return res.status(200).json({
                message: "Transaction already processed",
                transaction: isTransactionAlreadyExists
            })
        }
        if(isTransactionAlreadyExists.status === "PENDING"){
            return res.status(200).json({
                message: "Transaction is still processing",
            })
        }
        if(isTransactionAlreadyExists.status === "FAILED"){
            return res.status(500).json({
                message: "Transaction processing Failed, please retry",
            })
        }
        if(isTransactionAlreadyExists.status === "REVERSED"){
            return res.status(500).json({
                message: "Transaction processing reversed, please retry",
            })
        }
    }

    /**
     * 3. Check account status
     */
    if(fromUserAccount.status !==  "ACTIVE" || toUserAccount.status !== "ACTIVE"){
        return res.status(500).json({
            message: "Both fromAccount and toAccount MUST be ACTIVE to process transaction"
        })
    }

    /**
     * 4. Derive sender's balance from ledger
     */
    const balance = fromUserAccount.getBalance()
    if(balance<amount){
        return res.status(400).json({
            message: "Insufficient balance in fromUserAccount"
        })
    }

    /**
     * 5. Create transaction (pending)
     */
    let transaction; 
    try{

    const session = await mongoose.startSession()
    session.startTransaction()
    transaction = (await transactionModel.create([{
        fromAccount,
        toAccount,
        status: "PENDING",
        amount,
        idempotencyKey
    }], {session}))[0]
    console.log(transaction)

    const debitLedgerEntry = await ledgerModel.create([{
        account: fromAccount,
        amount: amount,
        transaction: transaction._id,
        Type: "DEBIT"
    }], {session})
    
    const creditLedgerEntry = await ledgerModel.create([{
        account: toAccount,
        amount: amount,
        transaction: transaction._id,
        Type: "CREDIT"
    }], {session})

    // await new Promise(resolve => setTimeout(resolve, 15000))

    await transactionModel.findOneAndUpdate(
        {_id: transaction._id},
        {status: "COMPLETED"},
        {session}
    )

    await session.commitTransaction()
    session.endSession()
     }catch(error){
        return res.status(400).json({
            message: "Transaction is PENDING. Please retry after sometime"
        })
    }

    /**
     * 10. Send transaction email
     */
    await emailService.sendTransactionEmail(req.user.email , req.user.name, amount ,toAccount)
    return res.status(201).json({
        message: "Transaction completed successfully",
        transaction: transaction
    })
   
}

/**
 * Create Initial Funds
 */
async function createInitialFundsTransaction(req,res){
    const {toAccount, amount , idempotencyKey} = req.body
     if( !toAccount || !amount || !idempotencyKey) {
        return res.status(400).json({
            message: "toAccount , amount and idempotencyKey are required for transactions"
        })
    }
    const toUserAccount = await accountModel.findOne({
        _id : toAccount
    })
   
    if(!toUserAccount){
        return res.status(400).json({
            message: "Invalid toUser Account"
        })
    }
    const fromUserAccount = await accountModel.findOne({
        
        user: req.user._id
    })
    
    if(!fromUserAccount){
        return res.status(400).json({
            message: "System account not found"
        })
    }

     const session = await mongoose.startSession()
    session.startTransaction()
    const transaction = new transactionModel({
        fromAccount: fromUserAccount._id,
        toAccount,
        status: "PENDING",
        amount,
        idempotencyKey
    })

    const debitLedgerEntry = await ledgerModel.create([{
        account: fromUserAccount._id,
        amount: amount,
        transaction: transaction._id,
        Type: "DEBIT"
    }], {session})
    
    const creditLedgerEntry = await ledgerModel.create([{
        account: toAccount,
        amount: amount,
        transaction: transaction._id,
        Type: "CREDIT"
    }], {session})

    transaction.status = "COMPLETED"
    await transaction.save({session})
    await session.commitTransaction()
    session.endSession()
    return res.status(201).json({
        message: "Initial funds transaction completed successfully",
        transaction: transaction
    })
}

module.exports = {createTransaction , createInitialFundsTransaction}