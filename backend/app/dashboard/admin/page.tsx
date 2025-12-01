'use client';

import { useEffect, useState } from 'react';

interface Stats {
  totalStudents: number;
  totalTeachers: number;
  totalModules: number;
  totalCourses: number;
  todayAttendanceCount: number;
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchStats() {
      const token = localStorage.getItem('token');
      if (!token) {
        window.location.href = '/';
        return;
      }

      const res = await fetch('/api/admin/dashboard', {
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Erreur chargement statistiques');
      } else {
        setStats(data);
      }
    }

    fetchStats();
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Dashboard Administrateur</h1>

      {error && <p className="text-red-500 mb-4">{error}</p>}

      {stats ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <StatCard title="Étudiants" value={stats.totalStudents} />
          <StatCard title="Enseignants" value={stats.totalTeachers} />
          <StatCard title="Modules" value={stats.totalModules} />
          <StatCard title="Cours" value={stats.totalCourses} />
          <StatCard
            title="Présences aujourd'hui"
            value={stats.todayAttendanceCount}
          />
        </div>
      ) : (
        !error && <p>Chargement...</p>
      )}
    </div>
  );
}

function StatCard({ title, value }: { title: string; value: number }) {
  return (
    <div className="bg-white rounded shadow p-4">
      <h2 className="text-sm text-gray-500">{title}</h2>
      <p className="text-2xl font-bold">{value}</p>
    </div>
  );
}
