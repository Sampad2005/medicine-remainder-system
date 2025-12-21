import { NavLink } from "react-router-dom";

const Sidebar = () => {
  const linkClass = ({ isActive }) =>
    `flex items-center px-4 py-2 rounded-md text-sm font-medium transition
     ${
       isActive
         ? "bg-orange-400 text-white"
         : "text-gray-600 hover:bg-gray-100"
     }`;

  return (
    <div className="w-64 min-h-screen bg-white border-r flex flex-col">
      
      {/* Logo */}
      <div className="flex items-center gap-2 px-6 py-5 border-b">
        <div className="w-8 h-8 bg-teal-600 rounded-md"></div>
        <span className="font-semibold text-lg text-teal-600">
          MediRemind
        </span>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-2">
        <NavLink to="/dashboard" className={linkClass}>
          Dashboard
        </NavLink>

        <NavLink to="/medicines" className={linkClass}>
          Medicines
        </NavLink>

        <NavLink to="/appointments" className={linkClass}>
          Appointments
        </NavLink>

        <NavLink to="/history" className={linkClass}>
          History
        </NavLink>

        <NavLink to="/settings" className={linkClass}>
          Settings
        </NavLink>
      </nav>

      {/* Logout */}
      <div className="px-4 py-4 border-t">
        <button
          onClick={() => {
            localStorage.removeItem("token");
            window.location.href = "/login";
          }}
          className="text-sm text-gray-600 hover:text-red-500"
        >
          Logout
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
