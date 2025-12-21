import { useState } from "react";
import api from "../services/api";
import { toast } from "react-toastify";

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
    if (!timeInput) return;
    if (times.includes(timeInput)) return;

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
      // 1️⃣ Add medicine
      const medicineRes = await api.post("/medicines", {
        name: form.name,
        dosage: form.dosage,
        quantityPerDose: form.quantityPerDose,
        instructions: form.instructions,
        startDate: new Date()
      });

      // 2️⃣ Add schedule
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
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-xl w-[420px] space-y-4 relative">

        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-3 right-3 text-gray-400 hover:text-red-500"
        >
          ✕
        </button>

        <h2 className="text-lg font-semibold text-gray-800">
          Add Medicine
        </h2>

        {/* Medicine name */}
        <div>
          <label className="text-sm text-gray-600">Medicine Name</label>
          <input
            name="name"
            placeholder="Paracetamol"
            className="w-full mt-1 border p-2 rounded"
            onChange={handleChange}
          />
        </div>

        {/* Dosage + Quantity */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-sm text-gray-600">Dosage</label>
            <input
              name="dosage"
              placeholder="500mg"
              className="w-full mt-1 border p-2 rounded"
              onChange={handleChange}
            />
          </div>

          <div>
            <label className="text-sm text-gray-600">Quantity</label>
            <input
              name="quantityPerDose"
              type="number"
              placeholder="1"
              className="w-full mt-1 border p-2 rounded"
              onChange={handleChange}
            />
          </div>
        </div>

        {/* Instructions */}
        <div>
          <label className="text-sm text-gray-600">Instructions</label>
          <select
            name="instructions"
            className="w-full mt-1 border p-2 rounded"
            onChange={handleChange}
          >
            <option value="">Select</option>
            <option value="Before food">Before food</option>
            <option value="After food">After food</option>
            <option value="With food">With food</option>
          </select>
        </div>

        {/* Time picker */}
        <div>
          <label className="text-sm text-gray-600">Medicine Times</label>

          <div className="flex gap-2 mt-1">
            <input
              type="time"
              value={timeInput}
              onChange={(e) => setTimeInput(e.target.value)}
              className="border p-2 rounded w-full"
            />
            <button
              onClick={addTime}
              className="px-4 bg-teal-600 text-white rounded"
            >
              Add
            </button>
          </div>

          {/* Selected times */}
          {times.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-2">
              {times.map((t) => (
                <span
                  key={t}
                  className="flex items-center gap-1 bg-teal-100 text-teal-700 px-3 py-1 rounded-full text-sm"
                >
                  {t}
                  <button
                    onClick={() => removeTime(t)}
                    className="text-xs hover:text-red-500"
                  >
                    ✕
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-2 pt-3">
          <button
            onClick={onClose}
            className="px-4 py-2 border rounded"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            className="px-4 py-2 bg-teal-600 text-white rounded"
          >
            Save Medicine
          </button>
        </div>
      </div>
    </div>
  );
};

export default AddMedicineModal;
