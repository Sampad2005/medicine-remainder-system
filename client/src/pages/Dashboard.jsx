import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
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
  const navigate = useNavigate();
  const [medicines, setMedicines] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [todayLogs, setTodayLogs] = useState([]);
   const [historyLogs, setHistoryLogs] = useState([]);

  const loadData = async () => {
    try {
      const [medRes, schRes, logRes, histRes] = await Promise.all([
        api.get("/medicines"),
        api.get("/schedules"),
        api.get("/intake/today"),
        api.get("/intake/history")
      ]);
      setMedicines(medRes.data);
      setSchedules(schRes.data);
      setTodayLogs(logRes.data);
      setHistoryLogs(histRes.data);
    } catch {
      toast.error("Failed to load dashboard");
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // refresh only logs periodically so the graph and statuses stay current
  const refreshLogs = async () => {
    try {
      const [todayRes, histRes] = await Promise.all([
        api.get("/intake/today"),
        api.get("/intake/history"),
      ]);
      setTodayLogs(todayRes.data);
      setHistoryLogs(histRes.data);
    } catch {
      // ignore transient errors in background refresh
    }
  };

  useEffect(() => {
    const id = setInterval(refreshLogs, 60000); // every 60s
    return () => clearInterval(id);
  }, []);

  const markTaken = async (medicineId, time) => {
    try {
      const now = new Date();
      const hhmm = now.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false });
      await api.post("/intake/mark", {
        medicineId,
        date: new Date(),
        time: time || hhmm,
        status: "TAKEN",
      });
      await refreshLogs();
      toast.success("Marked as taken");
    } catch {
      toast.error("Failed to mark intake");
    }
  };

  const todayTimeline = schedules
    .flatMap((s) =>
      (s?.times || []).map((time) => {
        const medId = typeof s.medicineId === "string" ? s.medicineId : s.medicineId?._id;
        const med = medicines.find((m) => m._id === medId);
        const log = todayLogs.find((l) => {
          const logMedId = typeof l.medicineId === "string" ? l.medicineId : l.medicineId?._id;
          return logMedId === medId && l.time === time;
        });
        return {
          time,
          medicine: med,
          status: log?.status || "UPCOMING"
        };
      })
    )
    .filter((item) => !!item.medicine)
    .sort((a, b) => a.time.localeCompare(b.time));

  const nextDose = useMemo(() => {
    const now = new Date();
    const current = now
      .toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false });
    const today = now.toLocaleString("en-US", { weekday: "short" });

    // filter schedules valid for today
    const validSchedules = schedules.filter((s) => {
      const medId = typeof s.medicineId === "string" ? s.medicineId : s.medicineId?._id;
      const hasMed = medicines.some((m) => m._id === medId);
      const dayOk = s.frequency === "CUSTOM" ? (s.days || []).includes(today) : true;
      return hasMed && dayOk;
    });

    const times = validSchedules.flatMap((s) => s?.times || []).sort();
    const upcoming = times.find((t) => t >= current);
    return upcoming || times[0] || "—";
  }, [schedules]);

  const adherenceData = useMemo(() => {
    const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    const counts = Object.fromEntries(days.map((d) => [d, 0]));
    historyLogs.forEach((log) => {
      const day = new Date(log.date).toLocaleString("en-US", { weekday: "short" });
      if (log.status === "TAKEN" && counts[day] !== undefined) counts[day] += 1;
    });
    return days.map((day) => ({ day, taken: counts[day] }));
  }, [historyLogs]);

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
          <StatCard icon={<FiClock />} label="Next Dose" value={nextDose} />
          <StatCard icon={<FiFileText />} label="Reports" value="View" />
        </div>

        {/* CALENDAR + PROGRESS */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

          {/* CALENDAR */}
          <div className="bg-white/5 backdrop-blur border border-white/10 rounded-2xl p-6 md:col-span-2">
            <h3 className="text-sm text-gray-400 mb-4">📅 Medicine Calendar</h3>
            <div className="grid grid-cols-7 gap-3 text-center">
              {["S","M","T","W","T","F","S"].map((d, idx) => (
                <span key={`${d}-${idx}`} className="text-xs text-gray-500">{d}</span>
              ))}
              {(() => {
                const now = new Date();
                const year = now.getFullYear();
                const month = now.getMonth();
                const daysInMonth = new Date(year, month + 1, 0).getDate();
                const todayDate = now.getDate();
                return [...Array(daysInMonth)].map((_, i) => (
                <div
                  key={i}
                  className={`h-10 rounded-lg flex items-center justify-center text-sm ${
                    i + 1 === todayDate
                      ? "bg-teal-500 text-black font-semibold"
                      : "bg-white/10 text-gray-300"
                  }`}
                >
                  {i + 1}
                </div>
              ));})()}
            </div>
          </div>

          {/* DAILY PROGRESS */}
          <div className="bg-white/5 backdrop-blur border border-white/10 rounded-2xl p-6 flex flex-col justify-center items-center">
            <h3 className="text-sm text-gray-400 mb-4">Daily Progress</h3>
            {(() => {
              const taken = todayTimeline.filter((t) => t.status === "TAKEN").length;
              const total = todayTimeline.length;
              const pct = total ? Math.round((taken / total) * 100) : 0;
              return (
                <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-teal-500 to-indigo-600 flex items-center justify-center text-2xl font-bold">
                  {pct}%
                </div>
              );
            })()}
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
                <button
                  disabled={!item.medicine?._id || item.status === "TAKEN"}
                  onClick={() => item.medicine?._id && markTaken(item.medicine._id, item.time)}
                  className={`px-4 py-1.5 rounded-lg text-sm font-medium ${
                    item.status === "TAKEN"
                      ? "bg-white/10 text-gray-300 cursor-not-allowed"
                      : "bg-teal-500 text-black hover:scale-105 transition"
                  }`}
                >
                  {item.status === "TAKEN" ? "Taken" : "Take"}
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* QUICK ACTIONS */}
        <div className="flex gap-4">
          <ActionButton icon={<FiPlus />} text="Add Medicine" onClick={() => navigate('/medicines')} />
          {/* <ActionButton icon={<FiFileText />} text="View History" /> */}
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

const ActionButton = ({ icon, text, onClick }) => (
  <button onClick={onClick} className="flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-teal-500 to-indigo-500 text-black font-medium hover:scale-105 transition">
    {icon}
    {text}
  </button>
);

export default Dashboard;