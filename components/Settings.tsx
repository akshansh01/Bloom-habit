import React, { useState, useEffect } from 'react';
import { StorageService } from '../services/storage';
import { HardDrive, AlertCircle, CheckCircle, FolderOpen } from 'lucide-react';

const Settings: React.FC = () => {
  const [mode, setMode] = useState<'localstorage' | 'filesystem'>('localstorage');
  const [status, setStatus] = useState<string>('');

  useEffect(() => {
    setMode(StorageService.getMode());
  }, []);

  const handleConnect = async () => {
    setStatus('Requesting access...');
    const success = await StorageService.connectToFileSystem();
    if (success) {
      setMode('filesystem');
      setStatus('Successfully connected to file!');
      // Refresh the page data potentially? Or the App handles it.
      // For now, we rely on the App state being in sync via saves.
    } else {
      setStatus('Connection cancelled or failed.');
    }
  };

  const handleDisconnect = async () => {
    await StorageService.disconnectFileSystem();
    setMode('localstorage');
    setStatus('Disconnected. Using browser storage.');
  };

  return (
    <div className="animate-fade-in space-y-8">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-slate-800 mb-2">Data & Storage</h1>
        <p className="text-slate-500">Manage where your habit data is stored.</p>
      </header>

      <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
        <div className="flex items-start gap-4 mb-6">
          <div className={`p-3 rounded-2xl ${mode === 'filesystem' ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-100 text-slate-500'}`}>
            <HardDrive size={24} />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-800">Local File System</h2>
            <p className="text-slate-500 mt-1">
              {mode === 'filesystem' 
                ? "Your data is continuously saved to a JSON file on your computer." 
                : "Sync your data to a real JSON file on your hard drive."}
            </p>
          </div>
        </div>

        {status && (
          <div className="mb-6 p-4 bg-slate-50 rounded-xl text-sm font-medium text-slate-600 flex items-center gap-2">
            <AlertCircle size={16} />
            {status}
          </div>
        )}

        <div className="space-y-4">
          {mode === 'filesystem' ? (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-emerald-600 font-medium bg-emerald-50 p-4 rounded-xl border border-emerald-100">
                <CheckCircle size={20} />
                Connected to file system
              </div>
              <button
                onClick={handleDisconnect}
                className="px-6 py-3 bg-white border-2 border-slate-200 text-slate-600 font-bold rounded-xl hover:bg-slate-50 transition-colors"
              >
                Stop Syncing
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <button
                onClick={handleConnect}
                className="w-full sm:w-auto px-6 py-3 bg-slate-800 text-white font-bold rounded-xl hover:bg-slate-700 hover:shadow-lg transition-all flex items-center justify-center gap-2"
              >
                <FolderOpen size={20} />
                Connect / Create Local File
              </button>
              <p className="text-xs text-slate-400 max-w-md">
                This uses the File System Access API. You will be prompted to select a location to create or open a <code>.json</code> file.
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="bg-indigo-50 p-6 rounded-2xl border border-indigo-100">
        <h3 className="font-bold text-indigo-900 mb-2">Why use a local file?</h3>
        <ul className="list-disc list-inside text-sm text-indigo-800 space-y-1">
          <li>You own your data completely.</li>
          <li>You can back up the file to Dropbox/Drive/Git.</li>
          <li>It persists even if you clear your browser history.</li>
        </ul>
      </div>
    </div>
  );
};

export default Settings;
