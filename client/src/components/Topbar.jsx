const Topbar = ({ title }) => {
  return (
    <div className="h-16 bg-white border-b flex items-center justify-between px-6">
      <h1 className="text-xl font-semibold text-gray-800">
        {title}
      </h1>

      <div className="w-9 h-9 rounded-full bg-gray-300"></div>
    </div>
  );
};

export default Topbar;
