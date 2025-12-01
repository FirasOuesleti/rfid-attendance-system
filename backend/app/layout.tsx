import './globals.css';
import React from 'react';

export const metadata = {
  title: 'Système de Gestion d’Assiduité',
  description: 'RFID attendance – ISET Béja',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body className="min-h-screen bg-gray-100 text-gray-900">
        <div className="max-w-6xl mx-auto py-6 px-4">{children}</div>
      </body>
    </html>
  );
}
