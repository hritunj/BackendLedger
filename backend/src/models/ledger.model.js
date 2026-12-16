const mongoose = require('mongoose')


const ledgerSchema = mongoose.Schema({
    account: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "account",
        required: [true, "Transaction must be associated with a from account"],
        index: true,
        immutable: true
    },
    amount: {
        type: Number,
        required: [true, "Amount is required for creating ledger"],
        min: [0, "Amount cannot be negative"],
        immutable: true
    },
    transaction:{
        type: mongoose.Schema.Types.ObjectId,
        ref: "transaction",
        required: [true, "Transaction must be associated with ledger"],
        immutable: true,
        index: true
    } , 
    Type:{
        type: String, 
        enum:{
            values : ["DEBIT" , "CREDIT"],
            message: "Type can either be DEBIT or CREDIT"
        },
        required: [true, "Type is required for ledger creation"],
        immutable: true
    }
})

function preventLedgerModification(){
    throw new Error("Ledger entries are immutable and cannot be modified or deleted") 
}

// ledgerSchema.pre('save', preventLedgerModification)
ledgerSchema.pre('save', function () {
    if (!this.isNew) {
        throw new Error("Ledger entries are immutable and cannot be modified or deleted")
    }
})

ledgerSchema.pre('updateOne', preventLedgerModification)
ledgerSchema.pre('updateMany', preventLedgerModification)
ledgerSchema.pre('findOneAndUpdate', preventLedgerModification)
ledgerSchema.pre('replaceOne', preventLedgerModification)
ledgerSchema.pre('remove', preventLedgerModification)
ledgerSchema.pre('findOneAndReplace', preventLedgerModification)

ledgerSchema.pre('deleteOne', preventLedgerModification)
ledgerSchema.pre('deleteMany', preventLedgerModification)
ledgerSchema.pre('findOneAndDelete', preventLedgerModification)

const ledgerModel = mongoose.model('ledger' , ledgerSchema)

module.exports = ledgerModel