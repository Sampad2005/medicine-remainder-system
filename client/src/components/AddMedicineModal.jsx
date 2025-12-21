import { useState } from "react";
import api from "../services/api";
import { toast } from "react-toastify";
import { FiX, FiClock, FiPlus } from "react-icons/fi";

const AddMedicineModal = ({ onClose, onSuccess }) => {
  const [form, setForm] = useState({
    name: "",
    dosage: "",
    quantityPerDose: "",
    instructions: ""
  });

  const [timeInput, setTimeInput] = useState("");
  const [times, setTimes] = useState([]);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const addTime = () => {
    if (!timeInput || times.includes(timeInput)) return;
    setTimes([...times, timeInput]);
    setTimeInput("");
  };

  const removeTime = (time) => {
    setTimes(times.filter((t) => t !== time));
  };

  const handleSubmit = async () => {
    if (!form.name || times.length === 0) {
      toast.error("Medicine name and at least one time required");
      return;
    }

    try {
      const medicineRes = await api.post("/medicines", {
        ...form,
        startDate: new Date()
      });

      await api.post("/schedules", {
        medicineId: medicineRes.data._id,
        times,
        frequency: "DAILY"
      });

      toast.success("Medicine added successfully");
      onSuccess();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to add medicine");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur">

      <div className="w-full max-w-md bg-gradient-to-br from-slate-900 to-black border border-white/10 rounded-2xl p-6 text-white relative">

        {/* CLOSE */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-white"
        >
          <FiX size={20} />
        </button>

        {/* HEADER */}
        <h2 className="text-xl font-semibold mb-1">
          💊 Add Medicine
        </h2>
        <p className="text-sm text-gray-400 mb-6">
          Add medicine and schedule reminders
        </p>

        {/* FORM */}
        <div className="space-y-4">

          {/* NAME */}
          <Input
            label="Medicine Name"
            name="name"
            placeholder="Paracetamol"
            onChange={handleChange}
          />

          {/* DOSAGE + QTY */}
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Dosage"
              name="dosage"
              placeholder="500mg"
              onChange={handleChange}
            />
            <Input
              label="Quantity"
              name="quantityPerDose"
              type="number"
              placeholder="1"
              onChange={handleChange}
            />
          </div>

          {/* INSTRUCTIONS */}
          <div>
            <label className="text-sm text-gray-400">
              Instructions
            </label>
            <select
              name="instructions"
              onChange={handleChange}
              className="mt-1 w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-sm focus:outline-none focus:border-teal-500"
            >
              <option value="">Select</option>
              <option value="Before food">Before food</option>
              <option value="After food">After food</option>
              <option value="With food">With food</option>
            </select>
          </div>

          {/* TIMES */}
          <div>
            <label className="text-sm text-gray-400">
              Medicine Times
            </label>

            <div className="flex gap-2 mt-1">
              <input
                type="time"
                value={timeInput}
                onChange={(e) => setTimeInput(e.target.value)}
                className="flex-1 rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-sm focus:outline-none focus:border-teal-500"
              />
              <button
                onClick={addTime}
                className="px-4 rounded-xl bg-teal-500 text-black font-medium hover:scale-105 transition"
              >
                <FiPlus />
              </button>
            </div>

            {/* TIME CHIPS */}
            {times.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-3">
                {times.map((t) => (
                  <span
                    key={t}
                    className="flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/20 text-teal-400 text-sm"
                  >
                    <FiClock />
                    {t}
                    <button
                      onClick={() => removeTime(t)}
                      className="text-xs hover:text-red-400"
                    >
                      ✕
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ACTIONS */}
        <div className="flex justify-end gap-3 mt-6">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-white/20 text-gray-300 hover:bg-white/10"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            className="px-5 py-2 rounded-xl bg-gradient-to-r from-teal-500 to-indigo-500 text-black font-medium hover:scale-105 transition"
          >
            Save Medicine
          </button>
        </div>
      </div>
    </div>
  );
};

const Input = ({ label, ...props }) => (
  <div>
    <label className="text-sm text-gray-400">{label}</label>
    <input
      {...props}
      className="mt-1 w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-sm focus:outline-none focus:border-teal-500"
    />
  </div>
);

export default AddMedicineModal;
