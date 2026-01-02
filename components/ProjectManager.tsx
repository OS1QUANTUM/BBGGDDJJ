
import React, { useEffect, useState } from 'react';
import { storageService } from '../services/storageService';
import { Project } from '../types';

interface ProjectManagerProps {
  onLoad: (project: Project) => void;
  onSaveCurrent: (name: string) => void;
  onOpenDriveSuite: () => void;
  currentProjectName: string;
}

const ProjectManager: React.FC<ProjectManagerProps> = ({ onLoad, onSaveCurrent, onOpenDriveSuite, currentProjectName }) => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [newName, setNewName] = useState('');
  const [isOpen, setIsOpen] = useState(false);

  const fetchProjects = async () => {
    const all = await storageService.getAllProjects();
    setProjects(all.sort((a, b) => b.updatedAt - a.updatedAt));
  };

  useEffect(() => {
    if (isOpen) fetchProjects();
  }, [isOpen]);

  const handleSave = () => {
    if (!newName.trim()) return;
    onSaveCurrent(newName);
    setNewName('');
    fetchProjects();
  };

  const handleDelete = async (id: string) => {
    await storageService.deleteProject(id);
    fetchProjects();
  };

  return (
    <div className="bg-slate-900 rounded-2xl border border-slate-800 p-4 shadow-xl">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-indigo-400 flex items-center gap-2">
          <i className="fas fa-database"></i>
          Project Environment DB
        </h2>
        <div className="flex gap-1">
          <button 
            onClick={onOpenDriveSuite}
            className="text-[8px] font-mono text-emerald-400 bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-800/30 hover:bg-emerald-900/60 transition-colors flex items-center gap-1.5"
          >
            <i className="fas fa-network-wired text-[7px]"></i>
            DRIVE SUITE
          </button>
          <button 
            onClick={() => setIsOpen(!isOpen)}
            className="text-[8px] font-mono text-slate-500 bg-slate-950 px-2 py-0.5 rounded border border-slate-800 hover:text-indigo-400 transition-colors"
          >
            {isOpen ? 'CLOSE ARCHIVE' : 'BROWSE ARCHIVE'}
          </button>
        </div>
      </div>

      {!isOpen ? (
        <div className="flex gap-2">
          <input 
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Name your sonic structure..."
            className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-xs focus:ring-1 focus:ring-indigo-500 outline-none text-slate-200"
          />
          <button 
            onClick={handleSave}
            className="px-4 bg-indigo-600 rounded-xl text-xs font-bold transition-all hover:bg-indigo-500 shadow-lg shadow-indigo-600/20"
          >
            SAVE
          </button>
        </div>
      ) : (
        <div className="space-y-2 max-h-60 overflow-y-auto custom-scrollbar pr-2">
          {projects.length === 0 ? (
            <div className="text-center py-8 text-slate-600 text-[10px] uppercase tracking-widest italic">
              Archive is empty
            </div>
          ) : (
            projects.map(p => (
              <div key={p.id} className="group bg-slate-950/60 border border-slate-800/60 rounded-xl p-3 flex items-center justify-between hover:border-indigo-500/40 transition-all">
                <div>
                  <div className="text-[10px] font-bold text-slate-200">{p.name}</div>
                  <div className="text-[7px] font-mono text-slate-600 uppercase mt-1">
                    Updated: {new Date(p.updatedAt).toLocaleString()} | ID: {p.id.slice(0, 8)}
                  </div>
                </div>
                <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button 
                    onClick={() => { onLoad(p); setIsOpen(false); }}
                    className="p-1.5 bg-indigo-600/20 text-indigo-400 rounded-lg text-[10px] hover:bg-indigo-600/40"
                  >
                    <i className="fas fa-folder-open"></i>
                  </button>
                  <button 
                    onClick={() => handleDelete(p.id)}
                    className="p-1.5 bg-rose-600/20 text-rose-400 rounded-lg text-[10px] hover:bg-rose-600/40"
                  >
                    <i className="fas fa-trash"></i>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default ProjectManager;
