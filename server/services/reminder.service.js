import cron from "node-cron";
import Schedule from "../models/Schedule.model.js";
import Medicine from "../models/Medicine.model.js";
import User from "../models/User.model.js";
import { sendMail } from "../config/mail.js";

cron.schedule("* * * * *", async () => {
  try {
    const now = new Date();
    const currentTime = now.toTimeString().slice(0, 5); // HH:mm
    const currentDay = now.toLocaleString("en-US", { weekday: "short" });

    const schedules = await Schedule.find({
      times: currentTime
    });

    for (const schedule of schedules) {
      if (
        schedule.frequency === "CUSTOM" &&
        !schedule.days.includes(currentDay)
      )
        continue;

      const medicine = await Medicine.findById(schedule.medicineId);
      const user = await User.findById(schedule.userId);

      if (!medicine || !user) continue;

      await sendMail({
        to: user.email,
        subject: "Medicine Reminder",
        html: `
          <h3>Time to take your medicine</h3>
          <p><b>Medicine:</b> ${medicine.name}</p>
          <p><b>Dosage:</b> ${medicine.dosage}</p>
          <p><b>Time:</b> ${currentTime}</p>
        `
      });
    }
  } catch (error) {
    console.log("Reminder Error:", error.message);
  }
});
