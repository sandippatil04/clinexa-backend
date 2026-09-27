import express from "express";
import { getDoctors, getDoctor } from "../controllers/doctorController.js";

const doctorRouter = express.Router();
doctorRouter.get("/list", getDoctors);
doctorRouter.get("/:id", getDoctor);
export default doctorRouter;
