function Footer({ darkMode }) {
  return (
    <footer className={`mt-10 border-t py-6 text-center text-sm ${darkMode ? 'border-slate-700 text-slate-400' : 'border-slate-200 text-slate-500'}`}>
      Built as a beginner-friendly AI interview assistant project.
    </footer>
  );
}

export default Footer;
