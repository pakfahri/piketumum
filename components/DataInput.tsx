
import React, { useMemo } from 'react';
import type { Student, Task } from '../types';
import { parseTasks } from '../utils/helpers';
import { ProcessIcon } from './icons';

interface DataInputProps {
  studentsText: string;
  setStudentsText: (text: string) => void;
  tasksText: string;
  setTasksText: (text: string) => void;
  savedStudents: Student[];
  onSaveStudents: () => void;
  onToggleGender: (studentId: string) => void;
}

const DataInput: React.FC<DataInputProps> = ({
  studentsText,
  setStudentsText,
  tasksText,
  setTasksText,
  savedStudents,
  onSaveStudents,
  onToggleGender,
}) => {
  const tasks: Task[] = useMemo(() => parseTasks(tasksText), [tasksText]);

  const maleStudents = savedStudents.filter(s => s.gender === 'L');
  const femaleStudents = savedStudents.filter(s => s.gender === 'P');

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-slate-800 mb-2">1. Input Siswa</h3>
        <p className="text-sm text-slate-500 mb-2">
          Satu nama per baris. Kelas akan terdeteksi otomatis (cth: <code>Siti Aminah 7B</code>).
          <br />
          Untuk detail, gunakan format: <code>Nama Siswa[Tab]Kelas[Tab]L/P</code>
        </p>
        <textarea
          rows={10}
          className="w-full bg-white p-3 border border-slate-300 rounded-md shadow-sm focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition"
          placeholder="Contoh:&#10;Budi Santoso&#10;Siti Aminah 7B&#10;Joko Widodo	XI-A	L"
          value={studentsText}
          onChange={(e) => setStudentsText(e.target.value)}
        />
        <button
          onClick={onSaveStudents}
          className="w-full mt-2 flex items-center justify-center text-white bg-slate-700 hover:bg-slate-800 font-bold py-2 px-4 rounded-md transition duration-300 shadow-sm"
        >
          <ProcessIcon /> Simpan Data Siswa
        </button>
        
        {savedStudents.length > 0 && (
          <div className="mt-4">
            <h4 className="font-semibold text-slate-700 mb-2">Data Siswa Tersimpan ({savedStudents.length}):</h4>
            <p className="text-xs text-slate-500 mb-3">Klik pada nama untuk mengubah gender.</p>
            <div className="space-y-4">
                <div>
                    <h5 className="font-semibold text-blue-800 bg-blue-100 px-3 py-1 rounded-t-md">Laki-laki ({maleStudents.length})</h5>
                    <div className="p-3 bg-slate-50 border border-t-0 rounded-b-md min-h-[4rem] flex flex-wrap gap-2">
                    {maleStudents.length > 0 ? maleStudents.map(student => (
                        <button key={student.id} onClick={() => onToggleGender(student.id)} title={`Ubah ke Perempuan`}
                        className={`cursor-pointer h-fit flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium transition-shadow duration-300 bg-blue-200 text-blue-900 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500`}>
                        <span>{student.name}</span>
                        <span className="text-xs opacity-70">({student.class})</span>
                        </button>
                    )) : <p className="text-sm text-slate-400 italic">Tidak ada data.</p>}
                    </div>
                </div>
                <div>
                    <h5 className="font-semibold text-pink-800 bg-pink-100 px-3 py-1 rounded-t-md">Perempuan ({femaleStudents.length})</h5>
                    <div className="p-3 bg-slate-50 border border-t-0 rounded-b-md min-h-[4rem] flex flex-wrap gap-2">
                    {femaleStudents.length > 0 ? femaleStudents.map(student => (
                        <button key={student.id} onClick={() => onToggleGender(student.id)} title={`Ubah ke Laki-laki`}
                        className={`cursor-pointer h-fit flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium transition-shadow duration-300 bg-pink-200 text-pink-900 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-pink-500`}>
                        <span>{student.name}</span>
                        <span className="text-xs opacity-70">({student.class})</span>
                        </button>
                    )) : <p className="text-sm text-slate-400 italic">Tidak ada data.</p>}
                    </div>
                </div>
            </div>
          </div>
        )}
      </div>

      <div>
        <h3 className="text-lg font-semibold text-slate-800 mb-2">2. Input Tugas</h3>
        <p className="text-sm text-slate-500 mb-2">
          Gunakan format: <code>Tugas[Tab]Lokasi[Tab]Gender (L/P/-)</code>
          <br />
          Gender opsional, strip (-) atau kosong untuk umum.
        </p>
        <textarea
          rows={8}
          className="w-full bg-white p-3 border border-slate-300 rounded-md shadow-sm focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition"
          placeholder="Contoh:&#10;Menyapu Lantai	Ruang Kelas 1	-&#10;Membersihkan Papan	Ruang Kelas 1	&#10;Menyiram Taman	Halaman Depan	L&#10;Membersihkan Toilet	WC Putri	P"
          value={tasksText}
          onChange={(e) => setTasksText(e.target.value)}
        />
        <p className="text-xs text-slate-500 mt-1">Total Tugas: {tasks.length}</p>
      </div>
    </div>
  );
};

export default DataInput;
