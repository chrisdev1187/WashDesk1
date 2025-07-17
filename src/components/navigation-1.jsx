"use client";
import React from "react";
import { FaHome, FaCalendarAlt, FaCar, FaCashRegister, FaList, FaCog, FaPlus, FaBullhorn, FaAward } from 'react-icons/fa';
import Link from 'next/link';

export default function Navigation({ currentPath }) {
  const navItems = [
    { name: "Dashboard", path: "/", icon: <FaHome /> },
    { name: "New Booking", path: "/booking", icon: <FaPlus /> },
    { name: "Queue", path: "/queue-page", icon: <FaList /> },
    { name: "Valet", path: "/valet-management", icon: <FaCar /> },
    { name: "Cash Up", path: "/cash-up-page", icon: <FaCashRegister /> },
    { name: "Calendar", path: "/calendar", icon: <FaCalendarAlt /> },
    { name: "Marketing", path: "/marketing-page", icon: <FaBullhorn /> },
    { name: "Rewards", path: "/rewards-page", icon: <FaAward /> },
    { name: "Settings", path: "/settings", icon: <FaCog /> },
  ];

  const renderNavItem = ({ name, path, icon }) => {
    const isActive = currentPath === path;
    const linkClasses = `group flex items-center p-3 rounded-lg transition-all duration-200 relative overflow-hidden focus:outline-none ${
      isActive 
        ? 'bg-primary-accent text-white shadow-blue-neon-glow' 
        : 'text-black hover:text-white hover:bg-black hover:scale-105 transition-transform duration-200 ease-in-out'
    }`;
    
    return (
      <Link href={path} key={name}>
        <div className={linkClasses}>
          <div className="mr-3">{React.cloneElement(icon, { className: `h-6 w-6 ${isActive ? 'text-white' : 'text-black group-hover:text-white'}` })}</div>
          <span className="font-medium">{name}</span>
          {!isActive && <span className="absolute bottom-0 left-0 w-full h-0.5 bg-primary-accent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></span>}
        </div>
      </Link>
    );
  };

  return (
    <nav className="flex flex-col flex-1">
      <div className="flex-1 space-y-2">
        {navItems.map(renderNavItem)}
      </div>
    </nav>
  );
}