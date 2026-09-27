import express from "express";
import { addDoctor, loginAdmin, getDashboard, getDoctorsAdmin, toggleDoctorAvailability, getAllAppointments, completeAppointment } from "../controllers/adminController.js";
import upload from "../middlewares/multer.js";
import authAdmin from "../middlewares/authAdmin.js";

const adminRouter = express.Router();
adminRouter.post("/login", loginAdmin);
adminRouter.post("/add-doctor", authAdmin, upload.single("image"), addDoctor);
adminRouter.get("/dashboard", authAdmin, getDashboard);
adminRouter.get("/doctors", authAdmin, getDoctorsAdmin);
adminRouter.post("/change-availability", authAdmin, toggleDoctorAvailability);
adminRouter.get("/appointments", authAdmin, getAllAppointments);
adminRouter.post("/complete-appointment", authAdmin, completeAppointment);
export default adminRouter;
