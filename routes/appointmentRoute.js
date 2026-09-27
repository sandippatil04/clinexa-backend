import express from "express";
import authUser from "../middlewares/authUser.js";
import { getAppointments, bookAppointment, cancelAppointment, payAppointment } from "../controllers/appointmentController.js";

const appointmentRouter = express.Router();
appointmentRouter.get("/user", authUser, getAppointments);
appointmentRouter.post("/book", authUser, bookAppointment);
appointmentRouter.post("/cancel", authUser, cancelAppointment);
appointmentRouter.post("/pay", authUser, payAppointment);
export default appointmentRouter;
