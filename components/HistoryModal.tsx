
import React from 'react';
import type { HistoryEntry } from '../types';
import { TrashIcon, PrintIconSimple } from './icons';

interface HistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  history: HistoryEntry[];
  setHistory: React.Dispatch<React.SetStateAction<HistoryEntry[]>>;
  onPrint: (entry: HistoryEntry) => void;
}

const HistoryModal: React.FC<HistoryModalProps> = ({ isOpen, onClose, history, setHistory, onPrint }) => {
  if (!isOpen) return null;

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this history entry?')) {
        setHistory(prev => prev.filter(entry => entry.id !== id));
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] flex flex-col">
        <div className="p-4 border-b flex justify-between items-center">
          <h2 className="text-xl font-bold text-slate-800">Riwayat Jadwal</h2>
          <button onClick={onClose} className="text-3xl font-light text-slate-500 hover:text-slate-800">&times;</button>
        </div>
        <div className="p-4 overflow-y-auto">
          {history.length === 0 ? (
            <p className="text-slate-500 text-center py-8">Belum ada riwayat yang tersimpan.</p>
          ) : (
            <div className="space-y-6">
              {[...history].reverse().map(entry => (
                <div key={entry.id} className="border border-slate-200 rounded-lg p-4">
                  <div className="flex justify-between items-center mb-2">
                    <h3 className="font-semibold text-slate-700">Jadwal tanggal: {new Date(entry.date).toLocaleDateString()}</h3>
                    <div className="flex items-center gap-2">
                        <button onClick={() => onPrint(entry)} title="Cetak Jadwal Ini" className="p-1 text-slate-500 hover:text-sky-600">
                            <PrintIconSimple />
                        </button>
                        <button onClick={() => handleDelete(entry.id)} title="Hapus Entri" className="p-1">
                            <TrashIcon />
                        </button>
                    </div>
                  </div>
                  <div className="text-sm text-slate-600">
                    {Object.entries(entry.schedule).map(([location, tasks]) => (
                      <div key={location} className="mb-2">
                        <p className="font-medium text-slate-800">{location}:</p>
                        <ul className="list-disc list-inside ml-4">
                          {tasks.map(({ task, students }) => (
                            <li key={task.id}>
                              {task.name}: {students.map(s => s.name).join(', ') || 'Kosong'}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                    {entry.unassigned.length > 0 && (
                        <div>
                            <p className="font-medium text-red-600">Tidak Bertugas:</p>
                            <p>{entry.unassigned.map(s => s.name).join(', ')}</p>
                        </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="p-4 border-t text-right">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-sky-600 text-white rounded-md hover:bg-sky-700 transition"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};

export default HistoryModal;
