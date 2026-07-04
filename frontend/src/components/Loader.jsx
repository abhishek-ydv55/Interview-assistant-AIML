function Loader({ message = 'Loading...' }) {
  return (
    <div className="flex items-center gap-3 text-sm text-slate-400">
      <div className="h-4 w-4 animate-spin rounded-full border-2 border-blue-500 border-t-transparent"></div>
      <span>{message}</span>
    </div>
  );
}

export default Loader;
