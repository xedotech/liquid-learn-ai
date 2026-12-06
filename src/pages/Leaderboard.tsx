import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/components/auth/AuthProvider';
import { supabase } from '@/integrations/supabase/client';
import { Trophy, Medal, Crown, Coins, TrendingUp, User, Calendar } from 'lucide-react';

interface LeaderboardEntry {
  user_id: string;
  weekly_xp: number;
  weekly_bcd: number;
  courses_completed: number;
  rank: number;
  profiles: {
    full_name: string;
    username: string;
    total_xp: number;
    level: number;
  };
}

interface AllTimeEntry {
  user_id: string;
  full_name: string;
  username: string;
  total_xp: number;
  total_bcd: number;
  level: number;
  rank: number;
}

const Leaderboard = () => {
  const { user } = useAuth();
  const [weeklyLeaderboard, setWeeklyLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [allTimeLeaderboard, setAllTimeLeaderboard] = useState<AllTimeEntry[]>([]);
  const [activeTab, setActiveTab] = useState<'weekly' | 'alltime'>('weekly');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadLeaderboards();
  }, []);

  const loadLeaderboards = async () => {
    try {
      // Get current week start
      const now = new Date();
      const startOfWeek = new Date(now.setDate(now.getDate() - now.getDay()));
      startOfWeek.setHours(0, 0, 0, 0);

      // Load weekly leaderboard
      const { data: weeklyData, error: weeklyError } = await supabase
        .from('weekly_leaderboard')
        .select(`
          *,
          profiles!inner(full_name, username, total_xp, level)
        `)
        .eq('week_start', startOfWeek.toISOString().split('T')[0])
        .order('weekly_xp', { ascending: false })
        .limit(50);

      if (weeklyError) {
        console.error('Weekly leaderboard error:', weeklyError);
      } else {
        const rankedWeekly = (weeklyData || []).map((entry, index) => ({
          ...entry,
          rank: index + 1
        }));
        setWeeklyLeaderboard(rankedWeekly);
      }

      // Load all-time leaderboard
      const { data: allTimeData, error: allTimeError } = await supabase
        .from('profiles')
        .select('user_id, full_name, username, total_xp, total_bcd, level')
        .order('total_xp', { ascending: false })
        .limit(50);

      if (allTimeError) {
        console.error('All-time leaderboard error:', allTimeError);
      } else {
        const rankedAllTime = (allTimeData || []).map((entry, index) => ({
          ...entry,
          rank: index + 1
        }));
        setAllTimeLeaderboard(rankedAllTime);
      }

    } catch (error) {
      console.error('Error loading leaderboards:', error);
    } finally {
      setLoading(false);
    }
  };

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Crown className="w-6 h-6 text-yellow-400" />;
      case 2:
        return <Medal className="w-6 h-6 text-gray-400" />;
      case 3:
        return <Medal className="w-6 h-6 text-amber-600" />;
      default:
        return <span className="w-6 h-6 flex items-center justify-center text-sm font-bold">#{rank}</span>;
    }
  };

  const getRankBadgeVariant = (rank: number) => {
    switch (rank) {
      case 1:
        return "default";
      case 2:
        return "secondary";
      case 3:
        return "outline";
      default:
        return "outline";
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen pt-24 px-4 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 px-4">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <Card className="glass-card">
          <CardHeader className="text-center">
            <CardTitle className="text-3xl font-bold liquid-gradient flex items-center justify-center gap-2">
              <Trophy className="w-8 h-8" />
              Leaderboard
            </CardTitle>
            <CardDescription>
              Compete with learners worldwide and climb the ranks!
            </CardDescription>
          </CardHeader>
        </Card>

        {/* Tab Buttons */}
        <div className="flex gap-2">
          <Button
            variant={activeTab === 'weekly' ? 'default' : 'outline'}
            onClick={() => setActiveTab('weekly')}
            className="glass-button flex-1"
          >
            <Calendar className="w-4 h-4 mr-2" />
            Weekly
          </Button>
          <Button
            variant={activeTab === 'alltime' ? 'default' : 'outline'}
            onClick={() => setActiveTab('alltime')}
            className="glass-button flex-1"
          >
            <TrendingUp className="w-4 h-4 mr-2" />
            All Time
          </Button>
        </div>

        {/* Weekly Leaderboard */}
        {activeTab === 'weekly' && (
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="w-5 h-5" />
                This Week's Top Learners
              </CardTitle>
              <CardDescription>
                Rankings based on XP earned this week
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {weeklyLeaderboard.length === 0 ? (
                <div className="text-center py-8">
                  <Trophy className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                  <p className="text-muted-foreground">No weekly rankings yet</p>
                  <p className="text-sm text-muted-foreground">Start learning to appear on the leaderboard!</p>
                </div>
              ) : (
                weeklyLeaderboard.map((entry) => (
                  <div
                    key={entry.user_id}
                    className={`flex items-center gap-4 p-4 rounded-lg ${
                      entry.user_id === user?.id 
                        ? 'bg-primary/20 border border-primary/30' 
                        : 'bg-glass-bg/50'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      {getRankIcon(entry.rank)}
                      <div className="w-10 h-10 rounded-full bg-gradient-iridescent flex items-center justify-center">
                        <User className="w-5 h-5 text-white" />
                      </div>
                    </div>
                    
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold">
                          {entry.profiles.full_name || entry.profiles.username}
                        </h3>
                        {entry.user_id === user?.id && (
                          <Badge variant="outline" className="text-xs">You</Badge>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground">
                        Level {entry.profiles.level} • @{entry.profiles.username}
                      </p>
                    </div>

                    <div className="text-right space-y-1">
                      <div className="flex items-center gap-2">
                        <Trophy className="w-4 h-4 text-yellow-400" />
                        <span className="font-semibold">{entry.weekly_xp} XP</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Coins className="w-4 h-4 text-blue-400" />
                        <span className="text-sm">{entry.weekly_bcd} BCD</span>
                      </div>
                      {entry.courses_completed > 0 && (
                        <p className="text-xs text-muted-foreground">
                          {entry.courses_completed} courses completed
                        </p>
                      )}
                    </div>

                    <Badge variant={getRankBadgeVariant(entry.rank)}>
                      #{entry.rank}
                    </Badge>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        )}

        {/* All-Time Leaderboard */}
        {activeTab === 'alltime' && (
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5" />
                All-Time Champions
              </CardTitle>
              <CardDescription>
                The greatest learners of all time
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {allTimeLeaderboard.length === 0 ? (
                <div className="text-center py-8">
                  <Trophy className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                  <p className="text-muted-foreground">No rankings yet</p>
                  <p className="text-sm text-muted-foreground">Be the first to start learning!</p>
                </div>
              ) : (
                allTimeLeaderboard.map((entry) => (
                  <div
                    key={entry.user_id}
                    className={`flex items-center gap-4 p-4 rounded-lg ${
                      entry.user_id === user?.id 
                        ? 'bg-primary/20 border border-primary/30' 
                        : 'bg-glass-bg/50'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      {getRankIcon(entry.rank)}
                      <div className="w-10 h-10 rounded-full bg-gradient-iridescent flex items-center justify-center">
                        <User className="w-5 h-5 text-white" />
                      </div>
                    </div>
                    
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold">
                          {entry.full_name || entry.username}
                        </h3>
                        {entry.user_id === user?.id && (
                          <Badge variant="outline" className="text-xs">You</Badge>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground">
                        Level {entry.level} • @{entry.username}
                      </p>
                    </div>

                    <div className="text-right space-y-1">
                      <div className="flex items-center gap-2">
                        <Trophy className="w-4 h-4 text-yellow-400" />
                        <span className="font-semibold">{entry.total_xp} XP</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Coins className="w-4 h-4 text-blue-400" />
                        <span className="text-sm">{entry.total_bcd} BCD</span>
                      </div>
                    </div>

                    <Badge variant={getRankBadgeVariant(entry.rank)}>
                      #{entry.rank}
                    </Badge>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default Leaderboard;