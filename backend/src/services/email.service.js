require('dotenv').config();
const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: { 
    type: 'OAuth2',
    user: process.env.EMAIL_USER,
    clientId: process.env.CLIENT_ID,
    clientSecret: process.env.CLIENT_SECRET,
    refreshToken: process.env.REFRESH_TOKEN,
  },
});

// Verify the connection configuration
transporter.verify((error, success) => {
  if (error) {
    console.error('Error connecting to email server:', error);
  } else {
    console.log('Email server is ready to send messages');
  } 
});

// Function to send email
const sendEmail = async (to, subject, text, html) => {
  try {
    const info = await transporter.sendMail({
      from: `"Backend Ledger" <${process.env.EMAIL_USER}>`, // sender address
      to, // list of receivers
      subject, // Subject line
      text, // plain text body
      html, // html body
    });

    console.log('Message sent: %s', info.messageId);
    console.log('Preview URL: %s', nodemailer.getTestMessageUrl(info));
  } catch (error) {
    console.error('Error sending email:', error);
  }
};

async function sendRegistrationEmail(userEmail ,name){
    const subject = 'Welcome to Backend Ledger';
    const text = `Hello ${name} , \n\n ThankYou for joining backend-ledger `
    const html = `<p>Hello ${name}, </p> <p> Thank You for registering </p>`
    await sendEmail(userEmail, subject , text, html)

}


async function sendTransactionEmail(userEmail, name, amount, toAccount) {
    const subject = "Transaction Successful";

    const text = `
        Hello ${name},

        Your transaction has been successfully processed.

        Amount: ₹${amount}
        To Account: ${toAccount}
        Status: Successful

        Thank you for banking with us.
    `;

    const html = `
        <h2>Transaction Successful</h2>
        <p>Hello <strong>${name}</strong>,</p>
        <p>Your transaction has been successfully processed.</p>

        <p><strong>Amount:</strong> ₹${amount}</p>
        <p><strong>To Account:</strong> ${toAccount}</p>
        <p><strong>Status:</strong> Successful</p>

        <p>Thank you for banking with us.</p>
    `;

    await sendEmail(userEmail, subject, text, html);
}

async function sendTransactionFailureEmail(userEmail, name, amount, toAccount) {
    const subject = "Transaction Failed";

    const text = `
        Hello ${name},

        Unfortunately, your transaction could not be processed.

        Amount: ₹${amount}
        To Account: ${toAccount}
        Status: Failed

        Please check your account details and available balance before trying again.

        If you believe this is an error, please contact support.
    `;

    const html = `
        <h2>Transaction Failed</h2>
        <p>Hello <strong>${name}</strong>,</p>
        <p>Unfortunately, your transaction could not be processed.</p>

        <p><strong>Amount:</strong> ₹${amount}</p>
        <p><strong>To Account:</strong> ${toAccount}</p>
        <p><strong>Status:</strong> Failed</p>

        <p>Please check your account details and available balance before trying again.</p>
        <p>If you believe this is an error, please contact support.</p>
    `;

    await sendEmail(userEmail, subject, text, html);
}

module.exports = {sendRegistrationEmail,sendTransactionEmail, sendTransactionFailureEmail};