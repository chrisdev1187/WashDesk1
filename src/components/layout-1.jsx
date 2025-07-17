"use client";
import React from "react";
import Navigation from '@/components/navigation-1';

export default function Index({ currentPath, children }) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);

  return (
    <div className="flex min-h-screen bg-bg-light">
      <aside className="w-64 bg-bg-dark text-text-light p-4 flex-col shadow-2xl hidden md:flex">
        <div className="flex items-center mb-8">
          <h1 className="text-2xl font-bold text-blue-600">WashDesk</h1>
        </div>
        <Navigation currentPath={currentPath} />
      </aside>
      <div className="flex-1 flex flex-col">
        <header className="h-16 bg-black text-text-dark flex items-center justify-between px-6 shadow-sm">
          <div>
            {/* Future Top-bar content can go here */}
          </div>
        </header>
        <main className="flex-1 p-6">
          {children}
        </main>
      </div>
    </div>
  );
}