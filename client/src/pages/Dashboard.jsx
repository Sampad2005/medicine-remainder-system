import { useEffect, useState } from "react";
import DashboardLayout from "../layouts/DashboardLayout";
import api from "../services/api";
import { toast } from "react-toastify";

const Dashboard = () => {
  const [medicines, setMedicines] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [todayLogs, setTodayLogs] = useState([]);

  // ----------------------------
  // Load dashboard data
  // ----------------------------
  const loadData = async () => {
    try {
      const [medRes, schRes, logRes] = await Promise.all([
        api.get("/medicines"),
        api.get("/schedules"),
        api.get("/intake/today")
      ]);

      setMedicines(medRes.data);
      setSchedules(schRes.data);
      setTodayLogs(logRes.data);
    } catch {
      toast.error("Failed to load dashboard");
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // ----------------------------
  // Build today timeline
  // ----------------------------
  const todayTimeline = schedules.flatMap((s) =>
    s.times.map((time) => {
      const med = medicines.find((m) => m._id === s.medicineId._id);
      const log = todayLogs.find(
        (l) => l.medicineId === s.medicineId._id && l.time === time
      );

      return {
        time,
        medicine: med,
        status: log?.status || "UPCOMING"
      };
    })
  ).sort((a, b) => a.time.localeCompare(b.time));

  // ----------------------------
  // Intake action
  // ----------------------------
  const markIntake = async (medicineId, time, status) => {
    try {
      await api.post("/intake/mark", {
        medicineId,
        time,
        date: new Date(),
        status
      });
      toast.success(`Marked as ${status}`);
      loadData();
    } catch {
      toast.error("Failed to update intake");
    }
  };

  return (
    <DashboardLayout title="Dashboard">
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">

        {/* LEFT MAIN */}
        <div className="lg:col-span-3 space-y-6">

          {/* Adherence streak */}
          <div className="bg-white p-5 rounded-xl border">
            <h3 className="font-semibold mb-3">Adherence Streak</h3>

            <div className="flex items-center gap-3">
              {[...Array(7)].map((_, i) => (
                <div
                  key={i}
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm ${
                    i < 5 ? "bg-green-500 text-white" : "bg-gray-200"
                  }`}
                >
                  {i + 1}
                </div>
              ))}

              <span className="ml-auto text-sm text-gray-600">
                🔥 14 Day Streak
              </span>
            </div>
          </div>

          {/* Calendar strip */}
          <div className="bg-white p-4 rounded-xl border flex justify-between">
            {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d, i) => (
              <div
                key={d}
                className={`flex flex-col items-center text-sm ${
                  i === 3 ? "text-teal-600 font-semibold" : "text-gray-500"
                }`}
              >
                <span>{d}</span>
                <span className="mt-1 w-7 h-7 rounded-full border flex items-center justify-center">
                  {18 + i}
                </span>
              </div>
            ))}
          </div>

          {/* Today medicines */}
          <div className="bg-white p-5 rounded-xl border">
            <h3 className="font-semibold mb-4">Today’s Medicines</h3>

            {todayTimeline.length === 0 && (
              <p className="text-sm text-gray-500">
                No medicines scheduled today
              </p>
            )}

            <div className="space-y-3">
              {todayTimeline.map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-3 rounded-lg border"
                >
                  <div className="flex items-center gap-4">
                    <span className="text-sm font-medium w-12">
                      {item.time}
                    </span>

                    <div>
                      <p className="font-medium">
                        {item.medicine?.name}
                      </p>
                      <p className="text-xs text-gray-500">
                        {item.medicine?.dosage} • {item.medicine?.instructions}
                      </p>
                    </div>
                  </div>

                  {item.status === "TAKEN" ? (
                    <span className="text-green-600 text-sm font-medium">
                      Taken
                    </span>
                  ) : (
                    <div className="flex gap-2">
                      <button
                        onClick={() =>
                          markIntake(item.medicine._id, item.time, "TAKEN")
                        }
                        className="px-3 py-1 bg-orange-400 text-white rounded text-sm"
                      >
                        Take
                      </button>
                      <button
                        onClick={() =>
                          markIntake(item.medicine._id, item.time, "MISSED")
                        }
                        className="px-3 py-1 border rounded text-sm"
                      >
                        Skip
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT SIDEBAR */}
        <div className="space-y-6">
          <button className="w-full bg-teal-600 text-white py-3 rounded-lg">
            + Add Medicine
          </button>

          <div className="bg-white p-4 rounded-xl border">
            <h4 className="font-semibold mb-2">Upcoming</h4>
            <p className="text-sm">Dr. Smith Visit</p>
            <p className="text-xs text-gray-500">Tomorrow, 10:00 AM</p>
          </div>

          <div className="bg-red-50 p-4 rounded-xl border border-red-200">
            <h4 className="font-semibold text-red-600">Missed Dose</h4>
            <p className="text-sm text-red-500">
              You missed your Calcium supplement yesterday.
            </p>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Dashboard;
