"use client";
import React, { useState, useEffect } from "react";
import Index from "@/components/layout-1";
import { 
  FaCalendarPlus, 
  FaList, 
  FaCog,
  FaCar,
  FaUtensils,
  FaTools,
  FaChevronDown,
  FaChevronUp,
  FaAward,
  FaCalendarAlt,
  FaShower,
  FaShoppingCart,
  FaCashRegister,
  FaBullhorn,
  FaRocket
} from "react-icons/fa";
import Link from 'next/link';

export default function HomePage() {
  const [needsOnboarding, setNeedsOnboarding] = useState(false);

  useEffect(() => {
    checkOnboardingStatus();
  }, []);

  const checkOnboardingStatus = async () => {
    try {
      const response = await fetch('/api/checkOnboardingStatus');
      const data = await response.json();
      
      if (data.success) {
        setNeedsOnboarding(data.needsOnboarding);
      }
    } catch (error) {
      console.error('Error checking onboarding status:', error);
    }
  };

  const pages = [
    {
      title: "New Booking",
      description: "Create a new booking or walk-in sale",
      icon: FaCalendarPlus,
      href: "/booking",
    },
    {
      title: "Queue Management",
      description: "Manage your service queue and track bookings",
      icon: FaList,
      href: "/queue-page",
    },
    {
      title: "Valet Management",
      description: "Manage valet services and bookings",
      icon: FaCar,
      href: "/valet-management",
    },
    {
      title: "Calendar",
      description: "View and manage bookings in calendar format",
      icon: FaCalendarAlt,
      href: "/calendar",
    },
    {
      title: "Cash Up",
      description: "Generate daily financial reports and analytics",
      icon: FaCashRegister,
      href: "/cash-up-page",
    },
    {
      title: "Marketing",
      description: "Send bulk SMS campaigns and manage customer communications",
      icon: FaBullhorn,
      href: "/marketing-page",
    },
    {
      title: "Rewards",
      description: "Manage customer loyalty programs and rewards",
      icon: FaAward,
      href: "/rewards-page",
    },
  ];

  return (
    <Index currentPath="/">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-text-dark">Dashboard</h1>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {pages.map((page) => {
            const Icon = page.icon;
            const cardContent = (
              <>
                <div className="flex items-center mb-4">
                  <Icon className="h-8 w-8 text-blue-accent" />
                  <h2 className="text-xl font-semibold ml-4 text-text-dark">{page.title}</h2>
                </div>
                <p className="text-gray-600">{page.description}</p>
              </>
            );

            return (
              <div key={page.title} className="relative">
                <Link href={page.href} legacyBehavior>
                  <a className="block p-6 bg-white text-text-dark rounded-xl shadow-lg border border-gray-200
                              transition-all duration-300 ease-in-out
                              group hover:shadow-blue-neon-glow
                              transform hover:-translate-y-1 h-full">
                    {cardContent}
                  </a>
                </Link>
              </div>
            );
          })}

          {/* Onboarding Card */}
          {needsOnboarding && (
            <div className="relative">
              <Link href="/onboarding-page" legacyBehavior>
                <a className="block p-6 bg-gradient-to-br from-blue-500 to-purple-600 text-white rounded-xl shadow-lg border border-blue-400
                            transition-all duration-300 ease-in-out
                            group hover:shadow-blue-neon-glow
                            transform hover:-translate-y-1 h-full">
                  <div className="flex items-center mb-4">
                    <FaRocket className="h-8 w-8 text-white" />
                    <h2 className="text-xl font-semibold ml-4 text-white">Complete Setup</h2>
                  </div>
                  <p className="text-blue-100">Set up your services and business configuration to get started</p>
                  <div className="mt-4 flex items-center text-blue-200">
                    <span className="text-sm">Get Started</span>
                    <FaChevronUp className="ml-2 transform rotate-90" />
                  </div>
                </a>
              </Link>
            </div>
          )}
        </div>

        {/* Settings Section */}
        <div className="mt-12">
          <div className="bg-gray-800 p-6 rounded-lg shadow-lg mb-4">
            <div className="w-full text-left text-xl font-semibold text-white py-2 flex justify-between items-center">
              <div className="flex items-center">
                <FaCog className="mr-3" />
                Settings
              </div>
            </div>
            <div className="mt-4">
              <Link href="/settings" legacyBehavior>
                <a className="inline-block bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors duration-200">
                  Manage Settings
                </a>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </Index>
  );
}