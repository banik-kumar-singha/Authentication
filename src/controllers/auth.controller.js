import { User } from "../models/user.model.js";
import crypto from "crypto"; // in-built in node.js
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import config from "../config/config.js";
import { sessionModel } from "../models/session.model.js";
import { sendEmail } from "../services/email.service.js";
import { OptModel } from "../models/opt.model.js";
import { generateOtp, getOtpHtml } from "../utils/util.js";


const register = async (req, res) => {
   const { userName, email, password } = req.body;

   if (!userName || !email || !password) {
      throw new Error("All fields are required");
   }

   const userExists = await User.findOne({
      $or: [{ userName: userName }, { email: email }],
   });

   if (userExists) {
      throw new Error("User already exists");
   }
   const hashedPassword = crypto
      .createHash("sha256")
      .update(password)
      .digest("hex");
   //    const hashedPassword = User.pre("save", async function (next) {
   //       if (!user.isModified("password")) {
   //          return next();
   //       }
   //       password = await bcrypt.hash(password, 10);
   //       next();
   //    });

   const user = await User.create({
      userName,
      email,
      password: hashedPassword,
   });

   const otp = generateOtp();
   const html = getOtpHtml(otp);
   // const otpHash = crypto.createHash("sha256").update(otp).digest("hex");
   const otpHash = crypto.createHash("sha256").update(String(otp)).digest("hex"); 

   await OptModel.create({
      email: user.email,
      user: user._id,
      otpHash,
   });

   await sendEmail(user.email, "Verify your email", `Your OTP is ${otp}`, html);

   /*
   const refreshToken = jwt.sign(
      {
         id: user._id,
      },
      config.jwt_secret,
      {
         expiresIn: "7d",
      }
   );

   const refreshTokenHash = crypto.createHash("sha256").update(refreshToken).digest("hex");

  const session = await sessionModel.create({
      userId: user._id,
      refreshTokenHash,
      ip: req.ip,
      userAgent: req.headers["user-agent"],// we get browser info from the request headers
   });

   const accessToken = jwt.sign(
      {
         id: user._id,
         sessionId: session._id, 
      },
      config.jwt_secret,
      {
         expiresIn: "15m",
      }
   );

   res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: true,
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
   });
*/
   res.status(201).json({
      message: "User registered successfully",
      user: {
         id: user._id,
         userName: user.userName,
         email: user.email,
         verified: user.verified,
      },
      // accessToken,
   });
};

const getMe = async (req, res) => {
   // Tokens comes in the format "Bearer <token>", so we need to split the string and get the token part and then verify it using jwt.verify() method. If the token is valid, we can get the user id from the decoded token and then find the user in the database using that id.
   const token = req.headers.authorization?.split(" ")[1];

   if (!token) {
      res.status(401).json({
         message: "Token is missing",
      });
   }

   const decode = jwt.verify(token, config.jwt_secret);
   // when we create a token using jwt.sign() method where we pass the user id as the payload, it is stored in the token as a property called "id". So when we decode the token using jwt.verify() method, we can access the user id using decode.id.
   if (!decode) {
      res.status(401).json({
         message: "Token is invalid",
      });
   }

   console.log(decode);

   const user = await User.findById(decode.id); // when we read this line we got decode.id as undefined because we are not passing the user id as the payload when we create the token using jwt.sign() method. So we need to pass the user id as the payload when we create the token using jwt.sign() method.

   if (!user) {
      res.status(404).json({
         message: "User not found",
      });
   }

   res.status(200).json({
      message: "User found",
      user: {
         id: user._id,
         userName: user.userName,
         email: user.email,
      },
   });
};

const refreshToken = async (req, res) => {
   const refreshToken = req.cookies.refreshToken;

   if (!refreshToken) {
      return res.status(401).json({
         message: "Refresh Token not found!",
      });
   }

   const decoded = jwt.verify(refreshToken, config.jwt_secret);

   const refreshTokenHash = crypto.createHash("sha256").update(refreshToken).digest("hex"); // we are hashing the refresh token because we are storing the hashed refresh token in the database for security reasons. So when we get the refresh token from the cookie, we need to hash it and then compare it with the hashed refresh token stored in the database.

   const session = await sessionModel.findOne({ refreshTokenHash, revoked: false });
   
   if (!session) { 
      return res.status(401).json({
         message: "Invalid refresh token!",
      });
   }

   // const user = await User.findById(decoded.id)

   const accessToken = jwt.sign({ id: decoded.id }, config.jwt_secret, {
      expiresIn: "10min",
   });

   const newRefreshToken = jwt.sign(
      {
         id: decoded.id,
      },
      config.jwt_secret,
      {
         expiresIn: "7d",
      }
   );

   const newRefreshTokenHash = crypto.createHash("sha256").update(newRefreshToken).digest("hex");
   
   session.refreshTokenHash = newRefreshTokenHash;
   await session.save();


   res.cookie("refreshToken", newRefreshToken, {
      httpOnly: true,
      secure: true,
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
   });

   res.status(201).json({
      message: "Access Token generated successfully",
      accessToken,
   });
};


const login = async (req, res) => {
   const { email, password } = req.body;

   if (!email || !password) {
      throw new Error("All fields are required");
   }

   const user = await User.findOne({ $or: [{ email }, { password  }] }); // we are allowing user to login using either email or username

   if (!user) {
      return res.status(401).json({
         message: "Invalid email or password",
      });
   }


   if (!user.verified) {
      return res.status(401).json({
         message: "Please verify your email before logging in",
      });
   }

   const hashedPassword = crypto.createHash("sha256").update(password).digest("hex");

   if (hashedPassword !== user.password) {
      return res.status(401).json({
         message: "Invalid email or password",
      });
   }

   const refreshToken = jwt.sign(
      {
         id: user._id,
      },
      config.jwt_secret,
      {
         expiresIn: "7d",
      }
   );

   const refreshTokenHash = crypto.createHash("sha256").update(refreshToken).digest("hex");

   const session = await sessionModel.create({
      userId: user._id,
      refreshTokenHash,
      ip: req.ip,
      userAgent: req.headers["user-agent"],// we get browser info from the request headers
   });

   const accessToken = jwt.sign(
      {
         id: user._id,
         sessionId: session._id, 
      },
      config.jwt_secret,
      {
         expiresIn: "15m",
      }
   );

   res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: true,
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
   });

   res.status(200).json({
      message: "Logged in successfully",
      user: {
         id: user._id,
         userName: user.userName,
         email: user.email,
      },
      accessToken,
   });

}

const logout = async (req, res) => {
   const refreshToken = req.cookies.refreshToken;

   if (!refreshToken) {
      return res.status(401).json({
         message: "Refresh Token not found!",
      });
   }

   const refreshTokenHash = crypto.createHash("sha256").update(refreshToken).digest("hex"); // we are hashing the refresh token because we are storing the hashed refresh token in the database for security reasons. So when we get the refresh token from the cookie, we need to hash it and then compare it with the hashed refresh token stored in the database.

   // const decoded = jwt.verify(refreshToken, config.jwt_secret);
   const session = await sessionModel.findOne({ refreshTokenHash,revoked:false });
   
   if (!session) {
      return res.status(401).json({
         message: "Invalid refresh token!",
      });
   }

   session.revoked = true;
   await session.save();

   res.clearCookie("refreshToken");

   res.status(200).json({
      message: "Logged out successfully",
   });

}

const logoutAll = async (req, res) => {
   const refreshToken = req.cookies.refreshToken;

   if (!refreshToken) {
      return res.status(401).json({
         message: "Refresh Token not found!",
      });
   }
   const decoded = jwt.verify(refreshToken, config.jwt_secret);
   
   await sessionModel.updateMany({ userId: decoded.id, revoked: false }, { revoked: true });

   res.clearCookie("refreshToken");

   res.status(200).json({
      message: "Logged out from all devices successfully",
   });

}


const verifyEmailOtp = async (req, res) => {
   const { email, otp } = req.body;
   
   if (!email || !otp) {
      return res.status(400).json({
         message: "Email and OTP are required",
      });
   }

   const otpHash = crypto.createHash("sha256").update(otp).digest("hex");  
   
   const otpRecord = await OptModel.findOne({ email, otpHash });

   if (!otpRecord) {
      return res.status(400).json({
         message: "Invalid OTP",
      });
   }
   
   const user = await User.findByIdAndUpdate(otpRecord.user, { verified: true }, { new: true });

   user.verified = true;
   await user.save();

   await OptModel.deleteMany({ email, user: otpRecord.user  }); // delete all OTP records for this user after successful verification

   res.status(200).json({
      message: "Email verified successfully",
      user: {
         id: user._id,
         userName: user.userName,
         email: user.email,
         verified: user.verified,
      },
   });
}



export { register, getMe, refreshToken,logout, logoutAll,login, verifyEmailOtp };