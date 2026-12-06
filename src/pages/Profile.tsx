import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { useAuth } from '@/components/auth/AuthProvider';
import { supabase } from '@/integrations/supabase/client';
import { User, Trophy, Coins, BookOpen, TrendingUp, Calendar, Award } from 'lucide-react';

interface Profile {
  full_name: string;
  username: string;
  total_xp: number;
  total_bcd: number;
  level: number;
  current_streak: number;
  longest_streak: number;
}

interface UserStats {
  coursesCreated: number;
  coursesCompleted: number;
  lessonsCompleted: number;
  averageScore: number;
}

const Profile = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [stats, setStats] = useState<UserStats>({
    coursesCreated: 0,
    coursesCompleted: 0,
    lessonsCompleted: 0,
    averageScore: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      loadProfile();
    }
  }, [user]);

  const loadProfile = async () => {
    try {
      // Load profile
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', user?.id)
        .single();

      if (profileError) throw profileError;
      setProfile(profileData);

      // Load user stats
      const [coursesCreated, coursesCompleted, attempts] = await Promise.all([
        supabase.from('courses').select('id', { count: 'exact' }).eq('creator_id', user?.id),
        supabase.from('user_progress').select('id', { count: 'exact' }).eq('user_id', user?.id).eq('status', 'completed'),
        supabase.from('lesson_attempts').select('is_correct').eq('user_id', user?.id)
      ]);

      const totalAttempts = attempts.data?.length || 0;
      const correctAttempts = attempts.data?.filter(a => a.is_correct).length || 0;

      setStats({
        coursesCreated: coursesCreated.count || 0,
        coursesCompleted: coursesCompleted.count || 0,
        lessonsCompleted: totalAttempts,
        averageScore: totalAttempts > 0 ? Math.round((correctAttempts / totalAttempts) * 100) : 0
      });

    } catch (error: any) {
      console.error('Error loading profile:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen pt-24 px-4 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen pt-24 px-4 flex items-center justify-center">
        <Card className="glass-card">
          <CardContent className="pt-6">
            <p>Profile not found</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const xpForNextLevel = (profile.level || 1) * 100;
  const currentLevelXp = (profile.total_xp || 0) % 100;
  const levelProgress = (currentLevelXp / 100) * 100;

  return (
    <div className="min-h-screen pt-24 px-4">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Profile Header */}
        <Card className="glass-card">
          <CardHeader>
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-gradient-iridescent flex items-center justify-center">
                <User className="w-8 h-8 text-white" />
              </div>
              <div className="flex-1">
                <CardTitle className="text-2xl liquid-gradient">
                  {profile.full_name || 'Anonymous User'}
                </CardTitle>
                <CardDescription>@{profile.username}</CardDescription>
                <div className="flex items-center gap-4 mt-2">
                  <Badge variant="outline" className="glass-button">
                    Level {profile.level || 1}
                  </Badge>
                  <div className="flex items-center gap-1">
                    <Trophy className="w-4 h-4 text-yellow-400" />
                    <span className="text-sm">{profile.total_xp || 0} XP</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Coins className="w-4 h-4 text-blue-400" />
                    <span className="text-sm">{profile.total_bcd || 0} BCD</span>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="space-y-2 mt-4">
              <div className="flex justify-between text-sm">
                <span>Level Progress</span>
                <span>{currentLevelXp} / 100 XP</span>
              </div>
              <Progress value={levelProgress} className="glass-button" />
            </div>
          </CardHeader>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Courses Created */}
          <Card className="glass-card">
            <CardContent className="pt-6">
              <div className="flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-primary" />
                <div>
                  <p className="text-2xl font-bold">{stats.coursesCreated}</p>
                  <p className="text-sm text-muted-foreground">Courses Created</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Courses Completed */}
          <Card className="glass-card">
            <CardContent className="pt-6">
              <div className="flex items-center gap-2">
                <Award className="w-5 h-5 text-green-400" />
                <div>
                  <p className="text-2xl font-bold">{stats.coursesCompleted}</p>
                  <p className="text-sm text-muted-foreground">Courses Completed</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Current Streak */}
          <Card className="glass-card">
            <CardContent className="pt-6">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-orange-400" />
                <div>
                  <p className="text-2xl font-bold">{profile.current_streak || 0}</p>
                  <p className="text-sm text-muted-foreground">Day Streak</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Average Score */}
          <Card className="glass-card">
            <CardContent className="pt-6">
              <div className="flex items-center gap-2">
                <Trophy className="w-5 h-5 text-purple-400" />
                <div>
                  <p className="text-2xl font-bold">{stats.averageScore}%</p>
                  <p className="text-sm text-muted-foreground">Average Score</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Learning Stats */}
        <Card className="glass-card">
          <CardHeader>
            <CardTitle>Learning Statistics</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center">
                <p className="text-3xl font-bold liquid-gradient">{stats.lessonsCompleted}</p>
                <p className="text-sm text-muted-foreground">Lessons Completed</p>
              </div>
              <div className="text-center">
                <p className="text-3xl font-bold liquid-gradient">{profile.longest_streak || 0}</p>
                <p className="text-sm text-muted-foreground">Longest Streak</p>
              </div>
              <div className="text-center">
                <p className="text-3xl font-bold liquid-gradient">{profile.level || 1}</p>
                <p className="text-sm text-muted-foreground">Current Level</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Recent Achievements */}
        <Card className="glass-card">
          <CardHeader>
            <CardTitle>Recent Achievements</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {profile.level && profile.level >= 2 && (
                <div className="flex items-center gap-3 p-3 bg-primary/10 rounded-lg">
                  <Trophy className="w-6 h-6 text-yellow-400" />
                  <div>
                    <p className="font-semibold">Level Up!</p>
                    <p className="text-sm text-muted-foreground">Reached Level {profile.level}</p>
                  </div>
                </div>
              )}
              
              {stats.coursesCompleted > 0 && (
                <div className="flex items-center gap-3 p-3 bg-green-500/10 rounded-lg">
                  <Award className="w-6 h-6 text-green-400" />
                  <div>
                    <p className="font-semibold">Course Master</p>
                    <p className="text-sm text-muted-foreground">Completed {stats.coursesCompleted} course{stats.coursesCompleted > 1 ? 's' : ''}</p>
                  </div>
                </div>
              )}

              {profile.current_streak && profile.current_streak >= 3 && (
                <div className="flex items-center gap-3 p-3 bg-orange-500/10 rounded-lg">
                  <TrendingUp className="w-6 h-6 text-orange-400" />
                  <div>
                    <p className="font-semibold">Streak Master</p>
                    <p className="text-sm text-muted-foreground">{profile.current_streak} day learning streak</p>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Profile;