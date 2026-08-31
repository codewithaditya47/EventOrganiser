const nodemailer=require("nodemailer");

const transport=nodemailer.createTransport({
    service:'gmail',
    auth:{
        user:process.env.Admin_email,
        pass:process.env.Admin_password
    }
})

const sendBookingEmail=async (userEmail,username,eventTitle)=>{
  const mailOptions={
    from:process.env.Admin_email,
    to:userEmail,
    subject:`Booking  confirmation.${eventTitle}`,
    html:`<body style="margin:0; padding:0; background-color:#f4f4f4; font-family:Arial, sans-serif;">

    <div style="max-width:500px; margin:40px auto; background:#ffffff; padding:30px; border-radius:8px;">

        <h2 style="color:#333; margin-top:0;">
            Booking Confirmation.
        </h2>

        <p style="color:#555; font-size:15px;">
            Hello ${username},
        </p>
 

        <div style="
            background:#f1f1f1;
            padding:15px;
            text-align:center;
            border-radius:6px;
            margin:25px 0;
        ">
        </div>
        <p style="color:#555; font-size:14px;">
            Thank you for booking through Eventora,<br>
            <strong>Eventora Team</strong>
        </p>

    </div>

</body>`

  }

  await transport.sendMail(mailOptions);
  console.log(`Email has baeen sent to ${userEmail}`);
}


const SendOTPEmail=async (userEmail,otp,type)=>{

    const title=type=='account-verification'?'Verify your Eventora Account.':'Eventora Booking Verification.';

  
    const message=type=='account-verification'?'Please verify your Eventora account using the OTP provided below.':'Please verify and confirm your booking using the OTP provided below.';

    const mailOptions={
        from:process.env.Admin_email,
        to:userEmail,
        subject:title,
        html:`<body style="margin:0; padding:0; background-color:#f4f4f4; font-family:Arial, sans-serif;">

  <div style="max-width:600px; margin:40px auto; background:#ffffff; padding:40px 30px; border-radius:10px; box-shadow:0 2px 10px rgba(0,0,0,0.08);">

    <h1 style="color:#333333; text-align:center; margin-bottom:20px;">
      ${title}
    </h1>

    <p style="font-size:16px; color:#555555; line-height:1.6;">
      Hello,
    </p>

    <p style="font-size:16px; color:#555555; line-height:1.6;">
       ${message}
    </p>

    <div style="text-align:center; margin:30px 0;">
      <span style="
        display:inline-block;
        background:#f0f4ff;
        color:#2563eb;
        font-size:32px;
        font-weight:bold;
        letter-spacing:8px;
        padding:15px 25px;
        border-radius:8px;
      ">
        ${otp}
      </span>
    </div>

    <p style="font-size:14px; color:#777777; text-align:center;">
      This OTP is valid for <strong>5 minutes</strong>.
    </p>

    <p style="font-size:14px; color:#777777; line-height:1.6;">
      If you did not request this verification code, you can safely ignore this email.
    </p>

    <hr style="border:none; border-top:1px solid #eeeeee; margin:30px 0;" />

    <p style="font-size:12px; color:#999999; text-align:center;">
      © 2026 Your Application. All rights reserved.
    </p>

  </div>

</body>  
        `
    }

    await transport.sendMail(mailOptions);
    console.log(`MAIL HAS BEEN SENT ON EMAIL ID ${userEmail}.`);


}

module.exports={sendBookingEmail,SendOTPEmail};


