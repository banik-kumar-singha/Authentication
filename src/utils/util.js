import crypto from "crypto";


const generateOtp = () => {
    const otp = Math.floor(100000 + Math.random() * 900000);
    return otp;
};


// export const generateOtp = () => crypto.randomInt(100000, 1000000).toString();

const getOtpHtml = (otp) => {
    return`<doctype html>
<html>
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>OTP Verification</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            background-color: #f4f4f4;
            margin: 0;
            padding: 0;
        }
        .container {
            max-width: 600px;
            margin: 50px auto;
            background-color: #ffffff;
            padding: 20px;
            border-radius: 8px;
            box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
        }
        h1 {
            color: #333333;
        }
        p {
            color: #555555;
        }
        .otp {
            font-size: 24px;
            font-weight: bold;
            color: #007BFF;
            margin: 20px 0;
        }
        .footer {
            margin-top: 30px;
            font-size: 12px;
            color: #999999;
        }
    </style>
</head>
<body>
    <div class="container">
        <h1>OTP Verification</h1>
        <p>Your One-Time Password (OTP) is:</p>
        <div class="otp">${otp}</div>
        <p>Please use this OTP to complete your verification process. This OTP is valid for a limited time.</p>
        <div class="footer">
            &copy; ${new Date().getFullYear()} Your Company. All rights reserved.
        </div>
    </div>
</body>
</html>`; 
};

export { generateOtp, getOtpHtml };