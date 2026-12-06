import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/components/auth/AuthProvider';
import heroImage from '@/assets/hero-liquid-learning.jpg';

const Index = () => {
  const { user } = useAuth();

  return (
    <div className="min-h-screen pt-20">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <img 
          src={heroImage} 
          alt="LiquidLearn Hero" 
          className="absolute inset-0 w-full h-screen object-cover opacity-30"
        />
        <div className="relative z-10 flex items-center justify-center min-h-screen px-4">
          <div className="text-center space-y-8 max-w-4xl animate-fade-in">
            <h1 className="text-6xl md:text-8xl font-bold liquid-gradient animate-glow">
              LiquidLearn
            </h1>
            <p className="text-xl md:text-2xl text-muted-foreground">
              Revolutionary AI-powered learning platform with liquid glass design
            </p>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Upload any content and watch as AI transforms it into personalized, 
              gamified courses. Earn BCD coins, compete on leaderboards, and 
              revolutionize your learning experience.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              {user ? (
                <Link to="/dashboard">
                  <Button size="lg" className="glass-button glow-effect hover-scale text-lg px-8 py-4">
                    Go to Dashboard
                  </Button>
                </Link>
              ) : (
                <>
                  <Link to="/auth?mode=signup">
                    <Button size="lg" className="glass-button glow-effect hover-scale text-lg px-8 py-4">
                      Start Learning
                    </Button>
                  </Link>
                  <Link to="/auth">
                    <Button variant="outline" size="lg" className="glass-button hover-scale text-lg px-8 py-4">
                      Sign In
                    </Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Index;
