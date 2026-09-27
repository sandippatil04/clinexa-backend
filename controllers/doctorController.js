import doctorModel from "../models/doctorModel.js";

const getDoctors = async (req, res) => {
  try {
    const doctors = await doctorModel.find({}, { password: 0 }).sort({ date: -1 });
    res.json({ success: true, doctors });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

const getDoctor = async (req, res) => {
  try {
    const doctor = await doctorModel.findById(req.params.id, { password: 0 });
    if (!doctor) return res.status(404).json({ success: false, message: "Doctor not found" });
    res.json({ success: true, doctor });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

export { getDoctors, getDoctor };
