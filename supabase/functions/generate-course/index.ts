import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
const supabaseKey = Deno.env.get('SUPABASE_ANON_KEY')!;
const geminiApiKey = Deno.env.get('GEMINI_API_KEY');

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(supabaseUrl, supabaseKey, {
      auth: { persistSession: false }
    });

    // Get user from auth header
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      throw new Error('No authorization header');
    }

    const { data: { user }, error: authError } = await supabase.auth.getUser(
      authHeader.replace('Bearer ', '')
    );

    if (authError || !user) {
      throw new Error('Unauthorized');
    }

    const { content, contentType, title, difficulty = 1 } = await req.json();

    if (!content) {
      throw new Error('Content is required');
    }

    // Generate course structure with Gemini
    const coursePrompt = `
Create a comprehensive learning course from this content. Generate exactly 5 lessons that progressively build knowledge.

Content: ${content}
Content Type: ${contentType}
Difficulty Level: ${difficulty}/5

For each lesson, provide:
1. Title (engaging and descriptive)
2. Learning content (detailed explanation, 200-300 words)
3. A question to test understanding
4. Question type: "multiple_choice", "true_false", or "fill_blank"
5. 4 answer options (if multiple choice) or true/false options
6. Correct answer
7. Detailed explanation of why the answer is correct

Response format (JSON):
{
  "courseTitle": "Generated course title",
  "courseDescription": "Brief course description (100 words)",
  "estimatedDuration": 25,
  "lessons": [
    {
      "title": "Lesson title",
      "content": "Detailed lesson content...",
      "question": "Test question?",
      "questionType": "multiple_choice",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctAnswer": "Option A",
      "explanation": "Why this is correct..."
    }
  ]
}

Make the course engaging, educational, and personalized to the learning level.
`;

    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=${geminiApiKey}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: coursePrompt
          }]
        }],
        generationConfig: {
          temperature: 0.7,
          topK: 40,
          topP: 0.95,
          maxOutputTokens: 4000,
        }
      }),
    });

    if (!response.ok) {
      throw new Error(`Gemini API error: ${response.status}`);
    }

    const geminiResult = await response.json();
    const generatedText = geminiResult.candidates[0].content.parts[0].text;
    
    // Parse JSON from Gemini response
    const jsonMatch = generatedText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('Failed to parse course structure from AI response');
    }

    const courseData = JSON.parse(jsonMatch[0]);

    // Create course in database
    const { data: course, error: courseError } = await supabase
      .from('courses')
      .insert({
        title: courseData.courseTitle || title || 'AI Generated Course',
        description: courseData.courseDescription || 'AI generated course from uploaded content',
        creator_id: user.id,
        content_type: contentType,
        original_content: content,
        difficulty_level: difficulty,
        estimated_duration: courseData.estimatedDuration || 25,
        total_lessons: courseData.lessons.length,
        is_public: true
      })
      .select()
      .single();

    if (courseError) {
      throw new Error(`Failed to create course: ${courseError.message}`);
    }

    // Create lessons
    const lessons = courseData.lessons.map((lesson: any, index: number) => ({
      course_id: course.id,
      lesson_number: index + 1,
      title: lesson.title,
      content: lesson.content,
      question: lesson.question,
      question_type: lesson.questionType,
      options: lesson.options || null,
      correct_answer: lesson.correctAnswer,
      explanation: lesson.explanation,
      xp_reward: 10 + (difficulty * 2),
      bcd_reward: 5 + difficulty
    }));

    const { error: lessonsError } = await supabase
      .from('lessons')
      .insert(lessons);

    if (lessonsError) {
      throw new Error(`Failed to create lessons: ${lessonsError.message}`);
    }

    return new Response(JSON.stringify({ 
      success: true, 
      courseId: course.id,
      course: course
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Error in generate-course function:', error);
    return new Response(JSON.stringify({ 
      error: error.message 
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});