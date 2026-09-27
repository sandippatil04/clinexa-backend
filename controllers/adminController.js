import validator from "validator";
import bcrypt from "bcrypt";
import { v2 as cloudinary } from "cloudinary";
import doctorModel from "../models/doctorModel.js";
import appointmentModel from "../models/appointmentModel.js";
import userModel from "../models/userModel.js";
import jwt from "jsonwebtoken";

const addDoctor = async (req,res) => {
  try {
    const {name,email,password,speciality,degree,experience,about,fees,address} = req.body;
    const imageFile = req.file;
    if (!name || !email || !password || !speciality || !degree || !experience || !about || fees === undefined || !address || !imageFile)
      return res.json({success:false,message:"Missing Details"});
    if (!validator.isEmail(email)) return res.json({success:false,message:"Please enter a valid email"});
    if (password.length < 8) return res.json({success:false,message:"Please enter a strong password"});
    if (await doctorModel.findOne({email})) return res.json({success:false,message:"Doctor already exists"});
    const hashedPassword = await bcrypt.hash(password,10);
    const imageUpload = await cloudinary.uploader.upload(imageFile.path,{resource_type:"image"});
    const doctorData = {name,email,image:imageUpload.secure_url,password:hashedPassword,speciality,degree,experience,about,fees:Number(fees),address:JSON.parse(address),date:Date.now()};
    await new doctorModel(doctorData).save();
    res.json({success:true,message:"Doctor Added"});
  } catch(error) {
    console.log(error);
    res.json({success:false,message:error.message});
  }
};

const loginAdmin = async (req,res) => {
  try {
    const {email,password} = req.body;
    if(email === process.env.ADMIN_EMAIL && password === process.env.ADMIN_PASSWORD) {
      const token = jwt.sign(email + password,process.env.JWT_SECRET);
      return res.json({success:true,token});
    }
    res.json({success:false,message:"Invalid credentials"});
  } catch(error) { res.json({success:false,message:error.message}); }
};

const getDashboard = async (req,res) => {
  try {
    const [doctors,patients,appointments,completed] = await Promise.all([
      doctorModel.countDocuments(),
      userModel.countDocuments(),
      appointmentModel.countDocuments({cancelled:false}),
      appointmentModel.countDocuments({isCompleted:true})
    ]);
    res.json({success:true,stats:{doctors,patients,appointments,completed}});
  } catch(error) { res.json({success:false,message:error.message}); }
};

const getDoctorsAdmin = async (req,res) => {
  try {
    const doctors = await doctorModel.find({}, {password:0}).sort({date:-1});
    res.json({success:true,doctors});
  } catch(error) { res.json({success:false,message:error.message}); }
};

const toggleDoctorAvailability = async (req,res) => {
  try {
    const doctor = await doctorModel.findById(req.body.docId);
    if(!doctor) return res.json({success:false,message:"Doctor not found"});
    doctor.available = !doctor.available;
    await doctor.save();
    res.json({success:true,message:"Doctor availability updated",available:doctor.available});
  } catch(error) { res.json({success:false,message:error.message}); }
};

const getAllAppointments = async (req,res) => {
  try {
    const appointments = await appointmentModel.find({})
      .populate("doctorId","-password")
      .populate("userId","-password")
      .sort({date:-1});
    res.json({success:true,appointments});
  } catch(error) { res.json({success:false,message:error.message}); }
};

const completeAppointment = async (req,res) => {
  try {
    const appointment = await appointmentModel.findByIdAndUpdate(
      req.body.appointmentId,{isCompleted:true},{new:true}
    );
    if(!appointment) return res.json({success:false,message:"Appointment not found"});
    res.json({success:true,message:"Appointment marked completed"});
  } catch(error) { res.json({success:false,message:error.message}); }
};

export {addDoctor,loginAdmin,getDashboard,getDoctorsAdmin,toggleDoctorAvailability,getAllAppointments,completeAppointment};
