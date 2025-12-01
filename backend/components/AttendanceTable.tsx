// backend/components/AttendanceTable.tsx
'use client';

import React from 'react';

export interface AttendanceCourse {
  id: number;
  date: string;
  room: string | null;
  module: {
    name: string;
  };
}

export interface AttendanceRow {
  id: number;
  status: string;
  timestamp: string;
  course: AttendanceCourse;
}

interface AttendanceTableProps {
  rows: AttendanceRow[];
  emptyMessage?: string;
}

export const AttendanceTable: React.FC<AttendanceTableProps> = ({
  rows,
  emptyMessage = 'Aucun enregistrement de présence pour le moment.',
}) => {
  return (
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
        {rows.map((item) => {
          const d = new Date(item.timestamp);
          return (
            <tr key={item.id} className="border-t">
              <td className="px-4 py-2">
                {d.toLocaleDateString()}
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
                {d.toLocaleTimeString()}
              </td>
            </tr>
          );
        })}
        {rows.length === 0 && (
          <tr>
            <td className="px-4 py-4 text-center" colSpan={5}>
              {emptyMessage}
            </td>
          </tr>
        )}
      </tbody>
    </table>
  );
};
