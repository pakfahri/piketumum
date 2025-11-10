
import React, { useState, useCallback, useMemo, useEffect } from 'react';
import type { Student, Task, ScheduleData, HistoryEntry, DragData } from './types';
import useLocalStorage from './hooks/useLocalStorage';
import { generateSchedule, exportToCsv, parseStudents, parseTasks } from './utils/helpers';
import DataInput from './components/DataInput';
import HistoryModal from './components/HistoryModal';
import { GenerateIcon, SaveIcon, HistoryIcon, ExportIcon, PrintIcon } from './components/icons';

const PrintableHistoryView: React.FC<{ entry: HistoryEntry | null }> = ({ entry }) => {
    if (!entry) return null;
    const { schedule, unassigned, date } = entry;

    return (
        <div className="hidden print:block p-8 font-sans">
            <div className="text-center mb-8 border-b-2 border-black pb-4">
                <h1 className="text-3xl font-bold text-black">Jadwal Piket</h1>
                <p className="text-lg text-slate-700 mt-2">
                    Tanggal: {new Date(date).toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                </p>
            </div>
            <div className="space-y-6">
                {Object.entries(schedule).map(([location, assignedTasks]) => (
                    <div key={location} className="p-4 border-2 border-black rounded-lg break-inside-avoid">
                        <h3 className="text-xl font-bold text-black mb-3">{location}</h3>
                        <div className="space-y-3">
                            {assignedTasks.map(({ task, students }) => (
                                <div key={task.id} className="p-3 border-l-4 border-slate-400">
                                    <p className="font-semibold text-slate-800">{task.name}</p>
                                    <div className="mt-2 pl-2">
                                        {students.length > 0 ? (
                                            <ul className="list-disc list-inside">
                                                {students.map(student => (
                                                    <li key={student.id}>{student.name} ({student.class})</li>
                                                ))}
                                            </ul>
                                        ) : (
                                            <p className="text-sm text-slate-500 italic">Belum ada petugas</p>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                ))}
                {unassigned.length > 0 && (
                    <div className="p-4 border-2 border-black rounded-lg bg-slate-100 break-inside-avoid">
                        <h3 className="text-xl font-bold text-black mb-2">Siswa Tidak Bertugas</h3>
                        <p className="text-slate-800">{unassigned.map(s => s.name).join(', ')}</p>
                    </div>
                )}
            </div>
        </div>
    );
};


const App: React.FC = () => {
    const [studentsText, setStudentsText] = useLocalStorage('studentsText', '');
    const [savedStudents, setSavedStudents] = useLocalStorage<Student[]>('savedStudents', []);
    const [tasksText, setTasksText] = useLocalStorage('tasksText', '');
    const [schedule, setSchedule] = useState<ScheduleData | null>(null);
    const [unassigned, setUnassigned] = useState<Student[]>([]);
    const [history, setHistory] = useLocalStorage<HistoryEntry[]>('scheduleHistory', []);
    const [isHistoryOpen, setIsHistoryOpen] = useState(false);
    const [draggedItem, setDraggedItem] = useState<DragData | null>(null);
    const [scheduleToPrint, setScheduleToPrint] = useState<HistoryEntry | null>(null);

    const tasks = useMemo(() => parseTasks(tasksText), [tasksText]);
    
    const handleSaveStudents = useCallback(() => {
        const parsed = parseStudents(studentsText);
        setSavedStudents(parsed);
    }, [studentsText, setSavedStudents]);

    const handleToggleGender = useCallback((studentId: string) => {
        setSavedStudents(prevStudents => 
            prevStudents.map(student => 
                student.id === studentId 
                ? { ...student, gender: student.gender === 'L' ? 'P' : 'L' }
                : student
            )
        );
    }, [setSavedStudents]);

    const handleGenerate = useCallback(() => {
        if (savedStudents.length === 0 || tasks.length === 0) {
            alert('Silakan masukkan dan simpan data siswa, serta masukkan data tugas terlebih dahulu.');
            return;
        }
        const { schedule: newSchedule, unassigned: newUnassigned } = generateSchedule(savedStudents, tasks);
        setSchedule(newSchedule);
        setUnassigned(newUnassigned);
    }, [savedStudents, tasks]);

    const handleSaveToHistory = useCallback(() => {
        if (!schedule) {
            alert('Tidak ada jadwal untuk disimpan. Buat jadwal terlebih dahulu.');
            return;
        }
        const newEntry: HistoryEntry = {
            id: new Date().toISOString(),
            date: new Date().toISOString(),
            schedule,
            unassigned,
        };
        setHistory(prev => [...prev, newEntry]);
        alert('Jadwal berhasil disimpan ke riwayat!');
    }, [schedule, unassigned, setHistory]);

    const handlePrintHistory = useCallback((entry: HistoryEntry) => {
        setScheduleToPrint(entry);
    }, []);

    useEffect(() => {
        if (scheduleToPrint) {
            const timer = setTimeout(() => {
                window.print();
                setScheduleToPrint(null); // Reset after print dialog is closed
            }, 100);
            return () => clearTimeout(timer);
        }
    }, [scheduleToPrint]);
    
    const handleDragStart = (e: React.DragEvent<HTMLDivElement>, student: Student, sourceLocation: string, sourceTaskId: string) => {
        const dragData: DragData = { student, sourceLocation, sourceTaskId };
        setDraggedItem(dragData);
        e.dataTransfer.effectAllowed = 'move';
        // Add a class for visual feedback
        e.currentTarget.classList.add('opacity-50', 'scale-95');
    };

    const handleDragEnd = (e: React.DragEvent<HTMLDivElement>) => {
        setDraggedItem(null);
        e.currentTarget.classList.remove('opacity-50', 'scale-95');
    };
    
    const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
    };
    
    const handleDrop = (e: React.DragEvent<HTMLDivElement>, targetLocation: string, targetTask: Task) => {
        e.preventDefault();
        e.currentTarget.classList.remove('bg-sky-100');
        if (!draggedItem || !schedule) return;

        const { student, sourceLocation, sourceTaskId } = draggedItem;

        // Gender check
        if (targetTask.genderRestriction && targetTask.genderRestriction !== student.gender) {
            alert(`Tugas "${targetTask.name}" khusus untuk jenis kelamin ${targetTask.genderRestriction === 'L' ? 'Laki-laki' : 'Perempuan'}.`);
            return;
        }

        // Prevent dropping in the same place
        if (sourceLocation === targetLocation && sourceTaskId === targetTask.id) {
            return;
        }

        const newSchedule = JSON.parse(JSON.stringify(schedule));

        // Remove from source
        const sourceTask = newSchedule[sourceLocation]?.find(t => t.task.id === sourceTaskId);
        if (sourceTask) {
            sourceTask.students = sourceTask.students.filter((s: Student) => s.id !== student.id);
        }

        // Add to destination
        const destTask = newSchedule[targetLocation]?.find(t => t.task.id === targetTask.id);
        if (destTask) {
            // Avoid duplicates
            if (!destTask.students.some((s: Student) => s.id === student.id)) {
                destTask.students.push(student);
            }
        }
        
        setSchedule(newSchedule);
    };

    const handleDragEnter = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.currentTarget.classList.add('bg-sky-100');
    };

    const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.currentTarget.classList.remove('bg-sky-100');
    };

    return (
        <>
            <PrintableHistoryView entry={scheduleToPrint} />
            <div className="min-h-screen bg-slate-100 font-sans text-slate-800 print:hidden">
                <header className="bg-white shadow-md sticky top-0 z-10">
                    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-4">
                        <h1 className="text-2xl sm:text-3xl font-bold text-sky-700">Generator Jadwal Piket</h1>
                        <p className="text-sm text-slate-500 mt-1">Buat jadwal tugas secara otomatis, adil, dan mudah.</p>
                    </div>
                </header>

                <main className="container mx-auto p-4 sm:p-6 lg:p-8">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        <div className="lg:col-span-1 space-y-4">
                           <div className="bg-white p-6 rounded-lg shadow-lg">
                               <DataInput
                                   studentsText={studentsText}
                                   setStudentsText={setStudentsText}
                                   tasksText={tasksText}
                                   setTasksText={setTasksText}
                                   savedStudents={savedStudents}
                                   onSaveStudents={handleSaveStudents}
                                   onToggleGender={handleToggleGender}
                               />
                           </div>
                           <div className="bg-white p-6 rounded-lg shadow-lg space-y-3 sticky top-24">
                               <h3 className="text-lg font-semibold text-slate-800 border-b pb-2">3. Aksi</h3>
                               <button onClick={handleGenerate} className="w-full flex items-center justify-center text-white bg-sky-600 hover:bg-sky-700 font-bold py-2 px-4 rounded-md transition duration-300 shadow-sm">
                                   <GenerateIcon /> Buat Jadwal Otomatis
                               </button>
                               <div className="grid grid-cols-2 gap-3">
                                   <button onClick={handleSaveToHistory} className="w-full flex items-center justify-center text-white bg-emerald-600 hover:bg-emerald-700 font-bold py-2 px-4 rounded-md transition duration-300 shadow-sm disabled:bg-slate-400" disabled={!schedule}>
                                       <SaveIcon /> Simpan
                                   </button>
                                   <button onClick={() => setIsHistoryOpen(true)} className="w-full flex items-center justify-center text-white bg-indigo-500 hover:bg-indigo-600 font-bold py-2 px-4 rounded-md transition duration-300 shadow-sm">
                                       <HistoryIcon /> Riwayat
                                   </button>
                                   <button onClick={() => schedule && exportToCsv(schedule)} className="w-full flex items-center justify-center text-white bg-orange-500 hover:bg-orange-600 font-bold py-2 px-4 rounded-md transition duration-300 shadow-sm disabled:bg-slate-400" disabled={!schedule}>
                                       <ExportIcon /> Ekspor
                                   </button>
                                   <button onClick={() => window.print()} className="w-full flex items-center justify-center text-white bg-rose-500 hover:bg-rose-600 font-bold py-2 px-4 rounded-md transition duration-300 shadow-sm disabled:bg-slate-400" disabled={!schedule}>
                                       <PrintIcon /> Cetak
                                   </button>
                               </div>
                           </div>
                        </div>

                        <div className="lg:col-span-2">
                           <div className="bg-white p-6 rounded-lg shadow-lg min-h-[60vh] print:shadow-none print:p-0">
                                <h2 className="text-xl font-bold text-slate-800 mb-4 pb-2 border-b print:text-center print:text-2xl print:mb-6">Hasil Jadwal Piket</h2>
                                {!schedule ? (
                                    <div className="flex flex-col items-center justify-center h-full text-center text-slate-500 py-16">
                                        <p className="text-lg">Jadwal akan ditampilkan di sini.</p>
                                        <p className="mt-2">Lengkapi data di samping dan klik "Buat Jadwal Otomatis".</p>
                                    </div>
                                ) : (
                                    <div className="space-y-6">
                                        {Object.entries(schedule).map(([location, assignedTasks]) => (
                                            <div key={location} className="p-4 border border-slate-200 rounded-lg bg-slate-50 print:border-2 print:border-black print:break-inside-avoid">
                                                <h3 className="text-lg font-bold text-sky-800 mb-3">{location}</h3>
                                                <div className="space-y-3">
                                                    {assignedTasks.map(({ task, students }) => (
                                                        <div key={task.id} 
                                                             className="p-3 border-l-4 border-slate-300 bg-white rounded-r-md transition-all duration-300"
                                                             onDrop={(e) => handleDrop(e, location, task)}
                                                             onDragOver={handleDragOver}
                                                             onDragEnter={handleDragEnter}
                                                             onDragLeave={handleDragLeave}
                                                        >
                                                            <p className="font-semibold text-slate-700">
                                                                {task.name}
                                                                {task.genderRestriction && <span className={`ml-2 text-xs font-bold px-2 py-0.5 rounded-full ${task.genderRestriction === 'L' ? 'bg-blue-100 text-blue-800' : 'bg-pink-100 text-pink-800'}`}>{task.genderRestriction}</span>}
                                                            </p>
                                                            <div className="mt-2 flex flex-wrap gap-2 min-h-[2.5rem]">
                                                                {students.length > 0 ? students.map(student => (
                                                                    <div key={student.id} 
                                                                         draggable 
                                                                         onDragStart={(e) => handleDragStart(e, student, location, task.id)}
                                                                         onDragEnd={handleDragEnd}
                                                                         className={`cursor-move flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium transition-shadow duration-300 ${student.gender === 'L' ? 'bg-blue-200 text-blue-900' : 'bg-pink-200 text-pink-900'} hover:shadow-md`}>
                                                                        <span>{student.name}</span>
                                                                        <span className="text-xs opacity-70">({student.class})</span>
                                                                    </div>
                                                                )) : <p className="text-sm text-slate-400 italic px-3 py-1">Belum ada petugas</p>}
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        ))}
                                        {unassigned.length > 0 && (
                                            <div className="p-4 border border-red-200 rounded-lg bg-red-50">
                                                <h3 className="text-lg font-bold text-red-800 mb-2">Siswa Tidak Bertugas</h3>
                                                <p className="text-red-700">{unassigned.map(s => s.name).join(', ')}</p>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </main>
            </div>
            <HistoryModal isOpen={isHistoryOpen} onClose={() => setIsHistoryOpen(false)} history={history} setHistory={setHistory} onPrint={handlePrintHistory} />
        </>
    );
};

export default App;
