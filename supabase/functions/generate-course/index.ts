import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import {
  evaluateCorsRequest,
  extractBearerToken,
  parseAllowedOrigins,
  validateGenerateCourseInput,
} from "./helpers.ts";

interface GeneratedLesson {
  title: string;
  content: string;
  question: string;
  questionType: string;
  options?: string[] | null;
  correctAnswer: string;
  explanation: string;
}

interface GeneratedCoursePayload {
  courseTitle?: string;
  courseDescription?: string;
  estimatedDuration?: number;
  lessons: GeneratedLesson[];
}

function jsonResponse(
  body: Record<string, unknown>,
  status: number,
  headers: Record<string, string>
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...headers,
      "Content-Type": "application/json",
    },
  });
}

serve(async (req) => {
  const allowedOrigins = parseAllowedOrigins(
    Deno.env.get("ALLOWED_ORIGIN"),
    Deno.env.get("ALLOWED_ORIGINS")
  );
  const requestOrigin = req.headers.get("Origin");
  const cors = evaluateCorsRequest(req.method, requestOrigin, allowedOrigins);

  if (!cors.allowed) {
    return jsonResponse({ error: "Origin not allowed" }, cors.status, cors.headers);
  }

  if (req.method === "OPTIONS") {
    return new Response(null, { status: cors.status, headers: cors.headers });
  }

  if (req.method !== "POST") {
    return jsonResponse({ error: "Method not allowed" }, 405, cors.headers);
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const supabaseKey = Deno.env.get("SUPABASE_ANON_KEY");
  const geminiApiKey = Deno.env.get("GEMINI_API_KEY");

  if (!supabaseUrl || !supabaseKey) {
    return jsonResponse(
      { error: "Server authentication configuration is incomplete" },
      500,
      cors.headers
    );
  }

  if (!geminiApiKey) {
    return jsonResponse(
      { error: "AI generation provider is not configured" },
      500,
      cors.headers
    );
  }

  const token = extractBearerToken(req.headers.get("Authorization"));
  if (!token) {
    return jsonResponse(
      { error: "Missing or invalid authorization header" },
      401,
      cors.headers
    );
  }

  const supabase = createClient(supabaseUrl, supabaseKey, {
    auth: { persistSession: false },
    global: {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  });

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser(token);

  if (authError || !user) {
    return jsonResponse({ error: "Unauthorized" }, 401, cors.headers);
  }

  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return jsonResponse(
      { error: "Invalid JSON request body" },
      400,
      cors.headers
    );
  }

  const validation = validateGenerateCourseInput(rawBody);
  if (!validation.ok) {
    return jsonResponse({ error: validation.error }, 400, cors.headers);
  }

  const { content, contentType, title, difficulty, moduleCount } = validation.data;

  try {
    const coursePrompt = `
Create a comprehensive learning course from this content. Generate exactly ${moduleCount} lessons that progressively build knowledge.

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
  "estimatedDuration": ${moduleCount * 5},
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

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": geminiApiKey,
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [{ text: coursePrompt }],
            },
          ],
          generationConfig: {
            temperature: 0.7,
            topK: 40,
            topP: 0.95,
            maxOutputTokens: 4000,
          },
        }),
      }
    );

    if (!response.ok) {
      throw new Error(`AI provider returned status ${response.status}`);
    }

    const geminiResult = await response.json();
    const generatedText: unknown =
      geminiResult?.candidates?.[0]?.content?.parts?.[0]?.text;

    if (typeof generatedText !== "string") {
      throw new Error("AI response did not include generated text");
    }

    const jsonMatch = generatedText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error("Failed to parse course structure from AI response");
    }

    const courseData = JSON.parse(jsonMatch[0]) as GeneratedCoursePayload;
    if (!Array.isArray(courseData.lessons) || courseData.lessons.length === 0) {
      throw new Error("Generated course contains no lessons");
    }

    const boundedLessons = courseData.lessons.slice(0, moduleCount);

    const { data: course, error: courseError } = await supabase
      .from("courses")
      .insert({
        title: courseData.courseTitle || title || "AI Generated Course",
        description:
          courseData.courseDescription ||
          "AI generated course from uploaded content",
        creator_id: user.id,
        content_type: contentType,
        original_content: content,
        difficulty_level: difficulty,
        estimated_duration: courseData.estimatedDuration || moduleCount * 5,
        total_lessons: boundedLessons.length,
        is_public: true,
      })
      .select()
      .single();

    if (courseError) {
      throw new Error(`Failed to create course: ${courseError.message}`);
    }

    const lessons = boundedLessons.map((lesson, index) => ({
      course_id: course.id,
      lesson_number: index + 1,
      title: lesson.title,
      content: lesson.content,
      question: lesson.question,
      question_type: lesson.questionType,
      options: lesson.options ?? null,
      correct_answer: lesson.correctAnswer,
      explanation: lesson.explanation,
      xp_reward: 10 + difficulty * 2,
      bcd_reward: 5 + difficulty,
    }));

    const { error: lessonsError } = await supabase.from("lessons").insert(lessons);
    if (lessonsError) {
      throw new Error(`Failed to create lessons: ${lessonsError.message}`);
    }

    return jsonResponse(
      {
        success: true,
        courseId: course.id,
        course,
      },
      200,
      cors.headers
    );
  } catch (error) {
    console.error("Error in generate-course function:", error);
    return jsonResponse(
      { error: "Failed to generate course" },
      500,
      cors.headers
    );
  }
});
