import mongoose from "mongoose";

const connectDB = async () => {
  mongoose.connection.on("connected", () => console.log("Database Connected"));
  mongoose.connection.on("error", (error) => console.error("MongoDB error:", error.message));
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is missing");
  await mongoose.connect(`${uri}/prescripto`);
};
export default connectDB;
