import IntakeLog from "../models/IntakeLog.model.js";
import Medicine from "../models/Medicine.model.js";

/**
 * MARK MEDICINE AS TAKEN / MISSED
 */
export const markIntake = async (req, res) => {
  try {
    const { medicineId, date, time, status } = req.body;

    if (!medicineId || !date || !time || !status)
      return res.status(400).json({ message: "All fields are required" });

    const medicine = await Medicine.findOne({
      _id: medicineId,
      userId: req.user._id
    });

    if (!medicine)
      return res.status(404).json({ message: "Medicine not found" });

    const log = await IntakeLog.create({
      userId: req.user._id,
      medicineId,
      date,
      time,
      status
    });

    res.status(201).json(log);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * GET TODAY'S INTAKE LOG
 */
export const getTodayIntake = async (req, res) => {
  try {
    const start = new Date();
    start.setHours(0, 0, 0, 0);

    const end = new Date();
    end.setHours(23, 59, 59, 999);

    const logs = await IntakeLog.find({
      userId: req.user._id,
      date: { $gte: start, $lte: end }
    }).populate("medicineId", "name dosage");

    res.json(logs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * GET FULL INTAKE HISTORY
 */
export const getIntakeHistory = async (req, res) => {
  try {
    const logs = await IntakeLog.find({
      userId: req.user._id
    })
      .sort({ date: -1 })
      .populate("medicineId", "name dosage");

    res.json(logs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
