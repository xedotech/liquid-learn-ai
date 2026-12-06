import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/components/auth/AuthProvider';
import { User, Book, Trophy, Upload, LogOut } from 'lucide-react';

const Navigation = () => {
  const { user, signOut } = useAuth();
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path;

  const navItems = [
    { path: '/dashboard', label: 'Dashboard', icon: Book },
    { path: '/create', label: 'Create Course', icon: Upload },
    { path: '/leaderboard', label: 'Leaderboard', icon: Trophy },
    { path: '/profile', label: 'Profile', icon: User },
  ];

  return (
    <nav className="glass-nav fixed top-4 left-4 right-4 z-50 flex items-center justify-between">
      <Link to="/" className="flex items-center space-x-2">
        <div className="w-8 h-8 rounded-lg bg-gradient-iridescent flex items-center justify-center">
          <Book className="w-5 h-5 text-white" />
        </div>
        <span className="text-xl font-bold liquid-gradient">LiquidLearn</span>
      </Link>

      <div className="flex items-center space-x-1">
        {user ? (
          <>
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link key={item.path} to={item.path}>
                  <Button
                    variant={isActive(item.path) ? "default" : "ghost"}
                    size="sm"
                    className={`glass-button hover-scale ${
                      isActive(item.path) ? 'glow-effect' : ''
                    }`}
                  >
                    <Icon className="w-4 h-4 mr-2" />
                    {item.label}
                  </Button>
                </Link>
              );
            })}
            <Button
              onClick={signOut}
              variant="ghost"
              size="sm"
              className="glass-button hover-scale"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Sign Out
            </Button>
          </>
        ) : (
          <div className="flex items-center space-x-2">
            <Link to="/auth">
              <Button variant="ghost" size="sm" className="glass-button hover-scale">
                Sign In
              </Button>
            </Link>
            <Link to="/auth?mode=signup">
              <Button size="sm" className="glass-button hover-scale glow-effect">
                Get Started
              </Button>
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navigation;