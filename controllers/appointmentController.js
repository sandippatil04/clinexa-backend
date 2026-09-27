import appointmentModel from "../models/appointmentModel.js";
import doctorModel from "../models/doctorModel.js";

const getAppointments = async (req, res) => {
  try {
    const appointments = await appointmentModel.find({ userId: req.userId })
      .populate("doctorId", "-password").sort({ date: -1 });
    res.json({ success: true, appointments });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

const bookAppointment = async (req, res) => {
  try {
    const { docId, slotDate, slotTime } = req.body;
    if (!docId || !slotDate || !slotTime)
      return res.json({ success: false, message: "Doctor, date and time are required" });

    const doctor = await doctorModel.findById(docId);
    if (!doctor) return res.json({ success: false, message: "Doctor not found" });
    if (!doctor.available) return res.json({ success: false, message: "Doctor is currently unavailable" });

    const existing = await appointmentModel.findOne({ doctorId: docId, slotDate, slotTime, cancelled: false });
    if (existing) return res.json({ success: false, message: "This slot is already booked" });

    const appointment = await appointmentModel.create({
      userId: req.userId,
      doctorId: docId,
      slotDate,
      slotTime,
      amount: doctor.fees,
    });

    res.json({ success: true, message: "Appointment booked successfully", appointment });
  } catch (error) {
    if (error.code === 11000)
      return res.json({ success: false, message: "This slot is already booked" });
    res.json({ success: false, message: error.message });
  }
};

const cancelAppointment = async (req, res) => {
  try {
    const appointment = await appointmentModel.findOneAndUpdate(
      { _id: req.body.appointmentId, userId: req.userId, cancelled: false },
      { cancelled: true },
      { new: true }
    );
    if (!appointment) return res.json({ success: false, message: "Appointment not found" });
    res.json({ success: true, message: "Appointment cancelled" });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

const payAppointment = async (req, res) => {
  try {
    // This is a local/demo payment state until a real Stripe/Razorpay account is configured.
    const appointment = await appointmentModel.findOneAndUpdate(
      { _id: req.body.appointmentId, userId: req.userId, cancelled: false },
      { payment: true },
      { new: true }
    );
    if (!appointment) return res.json({ success: false, message: "Appointment not found" });
    res.json({ success: true, message: "Payment marked successful", appointment });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

export { getAppointments, bookAppointment, cancelAppointment, payAppointment };
