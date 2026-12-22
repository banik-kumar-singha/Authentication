import dotenv from "dotenv";
dotenv.config();

if (!process.env.MONGODB) {
  throw new Error("MONGODB environment variable is not set");
}

if (!process.env.JWT_SECRET) {
  throw new Error("JWT_SECRET environment variable is not set");
}

if (!process.env.PORT) {
  throw new Error("PORT environment variable is not set");
}
if (!process.env.GOOGLE_CLIENT_ID) {
  throw new Error("GOOGLE_CLIENT_ID environment variable is not set");
}
if (!process.env.GOOGLE_CLIENT_SECRET) {
  throw new Error("GOOGLE_CLIENT_SECRET environment variable is not set");
}
if (!process.env.GOOGLE_REFRESH_TOKEN) {
  throw new Error("GOOGLE_REFRESH_TOKEN environment variable is not set");
}
if (!process.env.GOOGLE_ACCESS_TOKEN) {
  throw new Error("GOOGLE_ACCESS_TOKEN environment variable is not set");
}
if (!process.env.GOOGEL_USER) {
  throw new Error("GOOGEL_USER environment variable is not set");
}

const config = {
  mongodb: process.env.MONGODB,
  jwt_secret : process.env.JWT_SECRET,
  port : process.env.PORT,
  google_client_id : process.env.GOOGLE_CLIENT_ID,
  google_client_secret : process.env.GOOGLE_CLIENT_SECRET,
  google_refresh_token : process.env.GOOGLE_REFRESH_TOKEN,
  google_access_token : process.env.GOOGLE_ACCESS_TOKEN,
  google_user : process.env.GOOGEL_USER
};

export default config;