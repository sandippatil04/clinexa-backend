import jwt from "jsonwebtoken";

const authAdmin = async (req,res,next) => {
  try {
    const token = req.headers.atoken || req.headers.authorization?.replace("Bearer ","");
    if(!token) return res.status(401).json({success:false,message:"Not Authorized Login Again"});
    const decoded = jwt.verify(token,process.env.JWT_SECRET);
    if(decoded !== process.env.ADMIN_EMAIL + process.env.ADMIN_PASSWORD)
      return res.status(401).json({success:false,message:"Not Authorized Login Again"});
    next();
  } catch(error) {
    res.status(401).json({success:false,message:"Not Authorized Login Again"});
  }
};
export default authAdmin;
