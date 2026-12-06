import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/components/auth/AuthProvider';
import { supabase } from '@/integrations/supabase/client';
import { Play, Trophy, Coins, Clock, BookOpen, CheckCircle, XCircle, ArrowRight } from 'lucide-react';

interface Course {
  id: string;
  title: string;
  description: string;
  difficulty_level: number;
  estimated_duration: number;
  total_lessons: number;
  creator_id: string;
}

interface Lesson {
  id: string;
  title: string;
  content: string;
  question: string;
  question_type: string;
  options: any;
  correct_answer: string;
  explanation: string;
  lesson_number: number;
  xp_reward: number;
  bcd_reward: number;
}

interface UserProgress {
  current_lesson: number;
  completed_lessons: number;
  score: number;
}

const Course = () => {
  const { courseId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [course, setCourse] = useState<Course | null>(null);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [currentLesson, setCurrentLesson] = useState<Lesson | null>(null);
  const [userProgress, setUserProgress] = useState<UserProgress | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedAnswer, setSelectedAnswer] = useState('');
  const [showResult, setShowResult] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);

  useEffect(() => {
    if (courseId && user) {
      loadCourse();
    }
  }, [courseId, user]);

  const loadCourse = async () => {
    try {
      // Load course
      const { data: courseData, error: courseError } = await supabase
        .from('courses')
        .select('*')
        .eq('id', courseId)
        .single();

      if (courseError) throw courseError;
      setCourse(courseData);

      // Load lessons
      const { data: lessonsData, error: lessonsError } = await supabase
        .from('lessons')
        .select('*')
        .eq('course_id', courseId)
        .order('lesson_number');

      if (lessonsError) throw lessonsError;
      setLessons(lessonsData);

      // Load or create user progress
      let { data: progressData, error: progressError } = await supabase
        .from('user_progress')
        .select('*')
        .eq('course_id', courseId)
        .eq('user_id', user?.id)
        .single();

      if (progressError && progressError.code === 'PGRST116') {
        // Create new progress
        const { data: newProgress, error: createError } = await supabase
          .from('user_progress')
          .insert({
            user_id: user?.id,
            course_id: courseId,
            current_lesson: 1,
            completed_lessons: 0,
            total_lessons: lessonsData.length,
            score: 0
          })
          .select()
          .single();

        if (createError) throw createError;
        progressData = newProgress;
      }

      setUserProgress(progressData);
      
      // Set current lesson
      const lessonToShow = lessonsData.find(l => l.lesson_number === progressData?.current_lesson) || lessonsData[0];
      setCurrentLesson(lessonToShow);

    } catch (error: any) {
      toast({
        title: "Failed to load course",
        description: error.message,
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleAnswer = async () => {
    if (!selectedAnswer || !currentLesson || !user) return;

    const correct = selectedAnswer === currentLesson.correct_answer;
    setIsCorrect(correct);
    setShowResult(true);

    try {
      // Record attempt
      await supabase.from('lesson_attempts').insert({
        user_id: user.id,
        lesson_id: currentLesson.id,
        user_answer: selectedAnswer,
        is_correct: correct,
        xp_earned: correct ? currentLesson.xp_reward : 0,
        bcd_earned: correct ? currentLesson.bcd_reward : 0,
        time_taken: 30 // Mock time
      });

      if (correct) {
        // Update user progress
        const newCompletedLessons = (userProgress?.completed_lessons || 0) + 1;
        const newCurrentLesson = Math.min((userProgress?.current_lesson || 1) + 1, lessons.length);
        
        await supabase
          .from('user_progress')
          .update({
            current_lesson: newCurrentLesson,
            completed_lessons: newCompletedLessons,
            score: (userProgress?.score || 0) + currentLesson.xp_reward
          })
          .eq('course_id', courseId)
          .eq('user_id', user.id);

        // Update user profile
        const { data: profile } = await supabase
          .from('profiles')
          .select('total_xp, total_bcd')
          .eq('user_id', user.id)
          .single();

        if (profile) {
          await supabase
            .from('profiles')
            .update({
              total_xp: (profile.total_xp || 0) + currentLesson.xp_reward,
              total_bcd: (profile.total_bcd || 0) + currentLesson.bcd_reward
            })
            .eq('user_id', user.id);
        }

        setUserProgress(prev => prev ? {
          ...prev,
          current_lesson: newCurrentLesson,
          completed_lessons: newCompletedLessons,
          score: prev.score + currentLesson.xp_reward
        } : null);
      }
    } catch (error: any) {
      console.error('Error recording attempt:', error);
    }
  };

  const nextLesson = () => {
    const nextLessonData = lessons.find(l => l.lesson_number === (userProgress?.current_lesson || 1));
    if (nextLessonData) {
      setCurrentLesson(nextLessonData);
      setSelectedAnswer('');
      setShowResult(false);
    } else {
      toast({
        title: "Course Complete!",
        description: "Congratulations on finishing the course!"
      });
      navigate('/dashboard');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen pt-24 px-4 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!course || !currentLesson) {
    return (
      <div className="min-h-screen pt-24 px-4 flex items-center justify-center">
        <Card className="glass-card">
          <CardContent className="pt-6">
            <p>Course not found</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const progressPercentage = ((userProgress?.completed_lessons || 0) / course.total_lessons) * 100;

  return (
    <div className="min-h-screen pt-24 px-4">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Course Header */}
        <Card className="glass-card">
          <CardHeader>
            <div className="flex justify-between items-start">
              <div>
                <CardTitle className="text-2xl liquid-gradient">{course.title}</CardTitle>
                <CardDescription>{course.description}</CardDescription>
              </div>
              <div className="text-right space-y-2">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  <span className="text-sm">{course.estimated_duration} min</span>
                </div>
                <Badge variant="outline">Level {course.difficulty_level}</Badge>
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Progress: {userProgress?.completed_lessons || 0} / {course.total_lessons}</span>
                <span>{Math.round(progressPercentage)}%</span>
              </div>
              <Progress value={progressPercentage} className="glass-button" />
            </div>
          </CardHeader>
        </Card>

        {/* Current Lesson */}
        <Card className="glass-card">
          <CardHeader>
            <div className="flex items-center gap-2">
              <BookOpen className="w-5 h-5" />
              <CardTitle>Lesson {currentLesson.lesson_number}: {currentLesson.title}</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="prose prose-invert max-w-none">
              <p className="text-foreground leading-relaxed">{currentLesson.content}</p>
            </div>

            <div className="border-t border-glass-border pt-6">
              <h3 className="text-lg font-semibold mb-4">Check Your Understanding</h3>
              <p className="mb-4">{currentLesson.question}</p>

              {currentLesson.question_type === 'multiple_choice' && currentLesson.options && (
                <div className="space-y-2">
                  {currentLesson.options.map((option, index) => (
                    <Button
                      key={index}
                      variant={selectedAnswer === option ? "default" : "outline"}
                      className="w-full justify-start glass-button"
                      onClick={() => setSelectedAnswer(option)}
                      disabled={showResult}
                    >
                      {option}
                    </Button>
                  ))}
                </div>
              )}

              {currentLesson.question_type === 'true_false' && (
                <div className="space-y-2">
                  <Button
                    variant={selectedAnswer === 'True' ? "default" : "outline"}
                    className="w-full glass-button"
                    onClick={() => setSelectedAnswer('True')}
                    disabled={showResult}
                  >
                    True
                  </Button>
                  <Button
                    variant={selectedAnswer === 'False' ? "default" : "outline"}
                    className="w-full glass-button"
                    onClick={() => setSelectedAnswer('False')}
                    disabled={showResult}
                  >
                    False
                  </Button>
                </div>
              )}

              {!showResult ? (
                <Button
                  onClick={handleAnswer}
                  disabled={!selectedAnswer}
                  className="mt-4 glass-button glow-effect"
                >
                  Submit Answer
                </Button>
              ) : (
                <div className="mt-4 space-y-4">
                  <div className={`p-4 rounded-lg ${isCorrect ? 'bg-green-500/20 border border-green-500/30' : 'bg-red-500/20 border border-red-500/30'}`}>
                    <div className="flex items-center gap-2 mb-2">
                      {isCorrect ? (
                        <CheckCircle className="w-5 h-5 text-green-400" />
                      ) : (
                        <XCircle className="w-5 h-5 text-red-400" />
                      )}
                      <span className="font-semibold">
                        {isCorrect ? 'Correct!' : 'Incorrect'}
                      </span>
                    </div>
                    <p className="text-sm mb-2">{currentLesson.explanation}</p>
                    {isCorrect && (
                      <div className="flex items-center gap-4 text-sm">
                        <div className="flex items-center gap-1">
                          <Trophy className="w-4 h-4 text-yellow-400" />
                          <span>+{currentLesson.xp_reward} XP</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Coins className="w-4 h-4 text-blue-400" />
                          <span>+{currentLesson.bcd_reward} BCD</span>
                        </div>
                      </div>
                    )}
                  </div>
                  
                  <Button
                    onClick={nextLesson}
                    className="glass-button glow-effect"
                  >
                    {(userProgress?.current_lesson || 1) <= lessons.length ? 'Next Lesson' : 'Complete Course'}
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Course;