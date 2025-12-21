import { useEffect, useState } from "react";
import api from "../services/api";
import DashboardLayout from "../layouts/DashboardLayout";
import AddMedicineModal from "../components/AddMedicineModal";
import { toast } from "react-toastify";

const Medicines = () => {
  const [medicines, setMedicines] = useState([]);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);

  // ----------------------------
  // Fetch medicines
  // ----------------------------
  const fetchMedicines = async () => {
    try {
      const res = await api.get("/medicines");
      setMedicines(res.data);
    } catch (err) {
      toast.error("Failed to load medicines");
    }
  };

  useEffect(() => {
    fetchMedicines();
  }, []);

  // ----------------------------
  // Delete medicine
  // ----------------------------
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this medicine?")) return;

    try {
      await api.delete(`/medicines/${id}`);
      toast.success("Medicine deleted");
      fetchMedicines();
    } catch (err) {
      toast.error("Failed to delete medicine");
    }
  };

  // ----------------------------
  // Search filter
  // ----------------------------
  const filteredMedicines = medicines.filter((m) =>
    m.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <DashboardLayout title="Medicines">
      {/* Header Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">

        {/* Left */}
        <div>
          <h2 className="text-lg font-semibold">
            My Medicines
            <span className="ml-2 text-sm bg-teal-100 text-teal-700 px-2 py-1 rounded-full">
              {medicines.length}
            </span>
          </h2>
          <p className="text-sm text-gray-500">
            Manage your daily medicines and schedules
          </p>
        </div>

        {/* Right */}
        <div className="flex gap-2">
          <input
            type="text"
            placeholder="Search..."
            className="border px-3 py-2 rounded-md w-56"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <input
            type="date"
            className="border px-3 py-2 rounded-md text-sm"
          />

          <button
            onClick={() => setShowModal(true)}
            className="bg-teal-600 text-white px-4 py-2 rounded-md hover:bg-teal-700"
          >
            + Add Medicine
          </button>
        </div>
      </div>

      {/* Medicine List */}
      <div className="grid gap-4">
        {filteredMedicines.length === 0 && (
          <div className="bg-white p-6 rounded-xl text-center text-gray-500">
            No medicines found
          </div>
        )}

        {filteredMedicines.map((m) => (
          <div
            key={m._id}
            className="bg-white rounded-xl shadow-sm border hover:shadow-md transition p-4 flex justify-between items-center"
          >
            {/* Left Info */}
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-teal-100 text-teal-700 flex items-center justify-center rounded-lg">
                💊
              </div>

              <div>
                <h3 className="font-medium text-gray-800">
                  {m.name}
                </h3>
                <p className="text-sm text-gray-500">
                  {m.dosage || "—"} • Qty {m.quantityPerDose || "—"}
                </p>
                {m.instructions && (
                  <p className="text-xs text-gray-400">
                    {m.instructions}
                  </p>
                )}
              </div>
            </div>

            {/* Right Actions */}
            <div className="flex items-center gap-3">
              <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full">
                Active
              </span>

              <button
                className="text-sm px-3 py-1 border rounded hover:bg-gray-100"
                onClick={() => toast.info("Edit feature coming soon")}
              >
                Edit
              </button>

              <button
                onClick={() => handleDelete(m._id)}
                className="text-sm px-3 py-1 border border-red-200 text-red-600 rounded hover:bg-red-50"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Add Medicine Modal */}
      {showModal && (
        <AddMedicineModal
          onClose={() => setShowModal(false)}
          onSuccess={fetchMedicines}
        />
      )}
    </DashboardLayout>
  );
};

export default Medicines;
