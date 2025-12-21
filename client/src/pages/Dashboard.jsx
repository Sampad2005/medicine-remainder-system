import { useEffect, useState } from "react";
import DashboardLayout from "../layouts/DashboardLayout";
import api from "../services/api";
import { toast } from "react-toastify";
import {
  FiClock,
  FiTrendingUp,
  FiActivity,
  FiPlus,
  FiFileText
} from "react-icons/fi";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer
} from "recharts";

const Dashboard = () => {
  const [medicines, setMedicines] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [todayLogs, setTodayLogs] = useState([]);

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

  const todayTimeline = schedules
    .flatMap((s) =>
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
    )
    .sort((a, b) => a.time.localeCompare(b.time));

  const adherenceData = [
    { day: "Mon", taken: 3 },
    { day: "Tue", taken: 4 },
    { day: "Wed", taken: 2 },
    { day: "Thu", taken: 4 },
    { day: "Fri", taken: 3 },
    { day: "Sat", taken: 4 },
    { day: "Sun", taken: 4 }
  ];

  return (
    <DashboardLayout title="Dashboard">
      <div className="min-h-screen bg-gradient-to-br from-black via-slate-900 to-slate-950 text-white p-6 space-y-8">

        {/* HEADER */}
        <div>
          <h1 className="text-2xl font-bold">Welcome back, Suresh 👋</h1>
          <p className="text-sm text-gray-400">
            Your medicine & health overview
          </p>
        </div>

        {/* STATS */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <StatCard icon={<FiActivity />} label="Today Doses" value={todayTimeline.length} />
          <StatCard icon={<FiTrendingUp />} label="Streak" value="14 Days" />
          <StatCard icon={<FiClock />} label="Next Dose" value="08:30 PM" />
          <StatCard icon={<FiFileText />} label="Reports" value="View" />
        </div>

        {/* CALENDAR + PROGRESS */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

          {/* CALENDAR */}
          <div className="bg-white/5 backdrop-blur border border-white/10 rounded-2xl p-6 md:col-span-2">
            <h3 className="text-sm text-gray-400 mb-4">📅 Medicine Calendar</h3>
            <div className="grid grid-cols-7 gap-3 text-center">
              {["S","M","T","W","T","F","S"].map(d => (
                <span key={d} className="text-xs text-gray-500">{d}</span>
              ))}
              {[...Array(30)].map((_, i) => (
                <div
                  key={i}
                  className={`h-10 rounded-lg flex items-center justify-center text-sm ${
                    i === 17
                      ? "bg-teal-500 text-black font-semibold"
                      : "bg-white/10 text-gray-300"
                  }`}
                >
                  {i + 1}
                </div>
              ))}
            </div>
          </div>

          {/* DAILY PROGRESS */}
          <div className="bg-white/5 backdrop-blur border border-white/10 rounded-2xl p-6 flex flex-col justify-center items-center">
            <h3 className="text-sm text-gray-400 mb-4">Daily Progress</h3>
            <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-teal-500 to-indigo-600 flex items-center justify-center text-2xl font-bold">
              75%
            </div>
            <p className="text-sm text-gray-400 mt-3">
              Medicines taken today
            </p>
          </div>

        </div>

        {/* GRAPH */}
        <div className="bg-white/5 backdrop-blur border border-white/10 rounded-2xl p-6">
          <h3 className="text-sm text-gray-400 mb-4">📊 Weekly Adherence</h3>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={adherenceData}>
              <XAxis dataKey="day" stroke="#9ca3af" />
              <YAxis stroke="#9ca3af" />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="taken"
                stroke="#14b8a6"
                strokeWidth={3}
                dot={{ r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* TODAY MEDICINES */}
        <div className="bg-white/5 backdrop-blur border border-white/10 rounded-2xl p-6">
          <h3 className="text-sm text-gray-400 mb-6">💊 Today’s Medicines</h3>

          <div className="space-y-4">
            {todayTimeline.map((item, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between p-4 rounded-xl border border-white/10"
              >
                <div>
                  <p className="text-sm text-teal-400">{item.time}</p>
                  <p className="font-semibold">{item.medicine?.name}</p>
                  <p className="text-xs text-gray-400">
                    {item.medicine?.dosage} • {item.medicine?.instructions}
                  </p>
                </div>

                <button className="px-4 py-1.5 rounded-lg bg-teal-500 text-black text-sm font-medium">
                  Take
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* QUICK ACTIONS */}
        <div className="flex gap-4">
          <ActionButton icon={<FiPlus />} text="Add Medicine" />
          <ActionButton icon={<FiFileText />} text="View History" />
        </div>

      </div>
    </DashboardLayout>
  );
};

const StatCard = ({ icon, label, value }) => (
  <div className="bg-white/5 backdrop-blur border border-white/10 rounded-2xl p-6">
    <div className="text-teal-400 text-xl mb-2">{icon}</div>
    <p className="text-sm text-gray-400">{label}</p>
    <h2 className="text-xl font-bold">{value}</h2>
  </div>
);

const ActionButton = ({ icon, text }) => (
  <button className="flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-teal-500 to-indigo-500 text-black font-medium hover:scale-105 transition">
    {icon}
    {text}
  </button>
);

export default Dashboard;
