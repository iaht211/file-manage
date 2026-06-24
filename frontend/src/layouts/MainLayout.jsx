import { NavLink, Outlet } from 'react-router-dom';
import { Archive, CloudUpload, FolderArchive, Settings } from 'lucide-react';

export const MainLayout = () => {
  return (
    <div className="app-shell">
      <div className="aurora aurora-one" />
      <div className="aurora aurora-two" />

      <header className="app-header">
        <div className="brand">
          <div className="brand-icon"><Archive size={24} /></div>
          <div>
            <p className="eyebrow">File Manage</p>
            <strong>ZIP Upload Center</strong>
          </div>
        </div>

        <nav className="nav-links" aria-label="Điều hướng chính">
          <NavLink to="/upload"><CloudUpload size={18} /> Upload</NavLink>
          <NavLink to="/files"><FolderArchive size={18} /> Files</NavLink>
          <NavLink to="/settings"><Settings size={18} /> Settings</NavLink>
        </nav>
      </header>

      <main className="page-container">
        <Outlet />
      </main>
    </div>
  );
};
