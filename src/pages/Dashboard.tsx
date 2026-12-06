import React, { useState, useEffect } from 'react';
import { useAuth } from '@/components/auth/AuthProvider';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Book, Trophy, Coins, Zap, Play, Clock, Users } from 'lucide-react';
import { Link } from 'react-router-dom';

interface Profile {
  id: string;
  user_id: string;
  username: string;
  full_name: string;
  total_xp: number;
  total_bcd: number;
  current_streak: number;
  level: number;
}

interface Course {
  id: string;
  title: string;
  description: string;
  difficulty_level: number;
  estimated_duration: number;
  thumbnail_url: string;
  total_lessons: number;
  total_participants: number;
  average_rating: number;
}

interface UserProgress {
  course_id: string;
  completed_lessons: number;
  total_lessons: number;
  score: number;
  status: string;
}

const Dashboard = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [courses, setCourses] = useState<Course[]>([]);
  const [userProgress, setUserProgress] = useState<UserProgress[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      loadDashboardData();
    }
  }, [user]);

  const loadDashboardData = async () => {
    try {
      // Load user profile
      const { data: profileData } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', user!.id)
        .single();
      
      if (profileData) {
        setProfile(profileData);
      }

      // Load courses
      const { data: coursesData } = await supabase
        .from('courses')
        .select('*')
        .eq('is_public', true)
        .order('created_at', { ascending: false })
        .limit(6);
      
      if (coursesData) {
        setCourses(coursesData);
      }

      // Load user progress
      const { data: progressData } = await supabase
        .from('user_progress')
        .select('*')
        .eq('user_id', user!.id);
      
      if (progressData) {
        setUserProgress(progressData);
      }

    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getDifficultyColor = (level: number) => {
    switch (level) {
      case 1: return 'bg-green-500';
      case 2: return 'bg-blue-500';
      case 3: return 'bg-yellow-500';
      case 4: return 'bg-orange-500';
      case 5: return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const getDifficultyText = (level: number) => {
    switch (level) {
      case 1: return 'Beginner';
      case 2: return 'Easy';
      case 3: return 'Medium';
      case 4: return 'Hard';
      case 5: return 'Expert';
      default: return 'Unknown';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen pt-20 p-4">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <Card key={i} className="glass-card animate-pulse">
                <CardHeader>
                  <div className="h-4 bg-glass-primary rounded w-3/4"></div>
                  <div className="h-3 bg-glass-primary rounded w-1/2"></div>
                </CardHeader>
                <CardContent>
                  <div className="h-20 bg-glass-primary rounded"></div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-20 p-4">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Welcome Header */}
        <div className="text-center space-y-4 animate-fade-in">
          <h1 className="text-4xl font-bold liquid-gradient">
            Welcome back, {profile?.full_name || profile?.username || 'Learner'}!
          </h1>
          <p className="text-muted-foreground text-lg">
            Continue your learning journey and unlock new achievements
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 animate-slide-in-up">
          <Card className="glass-card hover-scale">
            <CardContent className="p-4 text-center">
              <Zap className="w-8 h-8 mx-auto mb-2 text-primary animate-glow" />
              <div className="text-2xl font-bold">{profile?.total_xp || 0}</div>
              <div className="text-sm text-muted-foreground">Total XP</div>
            </CardContent>
          </Card>

          <Card className="glass-card hover-scale">
            <CardContent className="p-4 text-center">
              <Coins className="w-8 h-8 mx-auto mb-2 text-yellow-400 animate-glow" />
              <div className="text-2xl font-bold">{profile?.total_bcd || 0}</div>
              <div className="text-sm text-muted-foreground">BCD Coins</div>
            </CardContent>
          </Card>

          <Card className="glass-card hover-scale">
            <CardContent className="p-4 text-center">
              <Trophy className="w-8 h-8 mx-auto mb-2 text-accent animate-glow" />
              <div className="text-2xl font-bold">{profile?.level || 1}</div>
              <div className="text-sm text-muted-foreground">Level</div>
            </CardContent>
          </Card>

          <Card className="glass-card hover-scale">
            <CardContent className="p-4 text-center">
              <div className="w-8 h-8 mx-auto mb-2 flex items-center justify-center bg-gradient-accent rounded-full">
                <span className="text-lg font-bold">🔥</span>
              </div>
              <div className="text-2xl font-bold">{profile?.current_streak || 0}</div>
              <div className="text-sm text-muted-foreground">Day Streak</div>
            </CardContent>
          </Card>
        </div>

        {/* Featured Courses */}
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold liquid-gradient">Featured Courses</h2>
            <Link to="/create">
              <Button className="glass-button hover-scale">
                Create New Course
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.map((course) => {
              const progress = userProgress.find(p => p.course_id === course.id);
              const progressPercentage = progress 
                ? (progress.completed_lessons / progress.total_lessons) * 100 
                : 0;

              return (
                <Card key={course.id} className="glass-card hover-scale group">
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="text-lg group-hover:liquid-gradient transition-all">
                          {course.title}
                        </CardTitle>
                        <CardDescription className="text-sm text-muted-foreground">
                          {course.description}
                        </CardDescription>
                      </div>
                      <Badge 
                        className={`${getDifficultyColor(course.difficulty_level)} text-white`}
                      >
                        {getDifficultyText(course.difficulty_level)}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex justify-between text-sm text-muted-foreground">
                      <div className="flex items-center">
                        <Clock className="w-4 h-4 mr-1" />
                        {course.estimated_duration}m
                      </div>
                      <div className="flex items-center">
                        <Book className="w-4 h-4 mr-1" />
                        {course.total_lessons} lessons
                      </div>
                      <div className="flex items-center">
                        <Users className="w-4 h-4 mr-1" />
                        {course.total_participants}
                      </div>
                    </div>

                    {progress && (
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>Progress</span>
                          <span>{Math.round(progressPercentage)}%</span>
                        </div>
                        <Progress value={progressPercentage} className="h-2" />
                      </div>
                    )}

                    <div className="flex space-x-2">
                      <Link to={`/course/${course.id}`} className="flex-1">
                        <Button className="w-full glass-button ripple-effect">
                          <Play className="w-4 h-4 mr-2" />
                          {progress ? 'Continue' : 'Start Course'}
                        </Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {courses.length === 0 && (
            <Card className="glass-card text-center p-8">
              <CardContent>
                <Book className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                <h3 className="text-xl font-semibold mb-2">No courses yet</h3>
                <p className="text-muted-foreground mb-4">
                  Be the first to create a course and start learning!
                </p>
                <Link to="/create">
                  <Button className="glass-button glow-effect">
                    Create Your First Course
                  </Button>
                </Link>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;