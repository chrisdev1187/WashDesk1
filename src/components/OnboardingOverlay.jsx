'use client';

import { useState, useEffect } from 'react';
import { FaRocket, FaCheck, FaArrowRight } from 'react-icons/fa';

const OnboardingOverlay = ({ onComplete }) => {
    const [isVisible, setIsVisible] = useState(false);
    const [currentStep, setCurrentStep] = useState(1);

    useEffect(() => {
        // Check if onboarding is needed
        checkOnboardingStatus();
    }, []);

    const checkOnboardingStatus = async () => {
        try {
            const response = await fetch('/api/checkOnboardingStatus');
            const data = await response.json();
            
            if (data.needsOnboarding) {
                setIsVisible(true);
            }
        } catch (error) {
            console.error('Error checking onboarding status:', error);
        }
    };

    const handleGetStarted = () => {
        window.location.href = '/onboarding-page';
    };

    const handleSkip = () => {
        setIsVisible(false);
        if (onComplete) onComplete();
    };

    if (!isVisible) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full p-8">
                <div className="text-center">
                    <div className="w-20 h-20 bg-primary-accent rounded-full flex items-center justify-center mx-auto mb-6">
                        <FaRocket className="text-white text-3xl" />
                    </div>
                    
                    <h2 className="text-3xl font-bold text-text-charcoal mb-4">
                        Welcome to WasDesk!
                    </h2>
                    
                    <p className="text-lg text-text-medium-grey mb-8">
                        Let's get your car wash business set up in just a few minutes.
                    </p>

                    <div className="bg-background-light rounded-lg p-6 mb-8">
                        <h3 className="font-semibold text-text-charcoal mb-4">What we'll set up:</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
                            <div className="flex items-center gap-3">
                                <FaCheck className="text-green-500" />
                                <span className="text-text-charcoal">Company Information</span>
                            </div>
                            <div className="flex items-center gap-3">
                                <FaCheck className="text-green-500" />
                                <span className="text-text-charcoal">Business Settings</span>
                            </div>
                            <div className="flex items-center gap-3">
                                <FaCheck className="text-green-500" />
                                <span className="text-text-charcoal">Loyalty Programs</span>
                            </div>
                            <div className="flex items-center gap-3">
                                <FaCheck className="text-green-500" />
                                <span className="text-text-charcoal">Payment Setup</span>
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                        <button
                            onClick={handleGetStarted}
                            className="bg-primary-accent hover:bg-primary-accent/90 text-white font-bold py-3 px-8 rounded-lg transition-colors duration-300 flex items-center justify-center gap-2"
                        >
                            Get Started
                            <FaArrowRight />
                        </button>
                        
                        <button
                            onClick={handleSkip}
                            className="bg-gray-200 hover:bg-gray-300 text-text-charcoal font-semibold py-3 px-8 rounded-lg transition-colors duration-300"
                        >
                            Skip for Now
                        </button>
                    </div>

                    <p className="text-sm text-text-medium-grey mt-4">
                        You can always complete setup later from the settings menu.
                    </p>
                </div>
            </div>
        </div>
    );
};

export default OnboardingOverlay; 