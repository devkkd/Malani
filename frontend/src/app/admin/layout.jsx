"use client";
import { AuthProvider } from '@/context/AuthContext';

export default function AdminLayout({ children }) {
  return (
    <AuthProvider>
      <div className="notranslate">
      {children}</div>
    </AuthProvider>
  );
}
