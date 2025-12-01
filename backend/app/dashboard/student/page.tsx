'use client';

import { useEffect, useState } from 'react';

interface AttendanceItem {
  id: number;
  status: string;
  timestamp: string;
  course: {
    id: number;
    date: string;
    room: string | null;
    module: {
      name: string;
    };
  };
}

export default function StudentDashboard() {
  const [attendance, setAttendance] = useState<AttendanceItem[]>([]);
  const [error, setError] = useState<string | null>(null);

  const STUDENT_ID = 1; // MVP: à remplacer par l’id récupéré depuis un endpoint profil

  useEffect(() => {
    async function fetchAttendance() {
      const token = localStorage.getItem('token');
      if (!token) {
        window.location.href = '/';
        return;
      }

      const res = await fetch(`/api/attendance/student/${STUDENT_ID}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Erreur chargement assiduité');
      } else {
        setAttendance(data.attendance ?? []);
      }
    }

    fetchAttendance();
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">
        Tableau de bord étudiant – Assiduité
      </h1>

      {error && <p className="text-red-500 mb-4">{error}</p>}

      <table className="min-w-full bg-white rounded shadow overflow-hidden">
        <thead>
          <tr className="bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
            <th className="px-4 py-2">Date</th>
            <th className="px-4 py-2">Module</th>
            <th className="px-4 py-2">Salle</th>
            <th className="px-4 py-2">Statut</th>
            <th className="px-4 py-2">Heure</th>
          </tr>
        </thead>
        <tbody className="text-sm">
          {attendance.map((item) => {
            const date = new Date(item.timestamp);
            return (
              <tr key={item.id} className="border-t">
                <td className="px-4 py-2">
                  {date.toLocaleDateString()}
                </td>
                <td className="px-4 py-2">
                  {item.course.module.name}
                </td>
                <td className="px-4 py-2">
                  {item.course.room || '-'}
                </td>
                <td className="px-4 py-2">
                  {item.status}
                </td>
                <td className="px-4 py-2">
                  {date.toLocaleTimeString()}
                </td>
              </tr>
            );
          })}
          {attendance.length === 0 && (
            <tr>
              <td className="px-4 py-4 text-center" colSpan={5}>
                Aucun enregistrement de présence pour le moment.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
