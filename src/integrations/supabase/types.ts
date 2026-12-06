export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      courses: {
        Row: {
          average_rating: number | null
          content_type: string
          created_at: string
          creator_id: string
          description: string | null
          difficulty_level: number | null
          estimated_duration: number | null
          id: string
          is_public: boolean | null
          original_content: string | null
          thumbnail_url: string | null
          title: string
          total_lessons: number | null
          total_participants: number | null
          updated_at: string
        }
        Insert: {
          average_rating?: number | null
          content_type: string
          created_at?: string
          creator_id: string
          description?: string | null
          difficulty_level?: number | null
          estimated_duration?: number | null
          id?: string
          is_public?: boolean | null
          original_content?: string | null
          thumbnail_url?: string | null
          title: string
          total_lessons?: number | null
          total_participants?: number | null
          updated_at?: string
        }
        Update: {
          average_rating?: number | null
          content_type?: string
          created_at?: string
          creator_id?: string
          description?: string | null
          difficulty_level?: number | null
          estimated_duration?: number | null
          id?: string
          is_public?: boolean | null
          original_content?: string | null
          thumbnail_url?: string | null
          title?: string
          total_lessons?: number | null
          total_participants?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "courses_creator_id_fkey"
            columns: ["creator_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      lesson_attempts: {
        Row: {
          attempt_number: number | null
          bcd_earned: number | null
          created_at: string
          id: string
          is_correct: boolean
          lesson_id: string
          time_taken: number | null
          user_answer: string
          user_id: string
          xp_earned: number | null
        }
        Insert: {
          attempt_number?: number | null
          bcd_earned?: number | null
          created_at?: string
          id?: string
          is_correct: boolean
          lesson_id: string
          time_taken?: number | null
          user_answer: string
          user_id: string
          xp_earned?: number | null
        }
        Update: {
          attempt_number?: number | null
          bcd_earned?: number | null
          created_at?: string
          id?: string
          is_correct?: boolean
          lesson_id?: string
          time_taken?: number | null
          user_answer?: string
          user_id?: string
          xp_earned?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "lesson_attempts_lesson_id_fkey"
            columns: ["lesson_id"]
            isOneToOne: false
            referencedRelation: "lessons"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lesson_attempts_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      lessons: {
        Row: {
          audio_url: string | null
          bcd_reward: number | null
          content: string
          correct_answer: string
          course_id: string
          created_at: string
          explanation: string | null
          id: string
          image_url: string | null
          lesson_number: number
          options: Json | null
          question: string
          question_type: string
          title: string
          xp_reward: number | null
        }
        Insert: {
          audio_url?: string | null
          bcd_reward?: number | null
          content: string
          correct_answer: string
          course_id: string
          created_at?: string
          explanation?: string | null
          id?: string
          image_url?: string | null
          lesson_number: number
          options?: Json | null
          question: string
          question_type: string
          title: string
          xp_reward?: number | null
        }
        Update: {
          audio_url?: string | null
          bcd_reward?: number | null
          content?: string
          correct_answer?: string
          course_id?: string
          created_at?: string
          explanation?: string | null
          id?: string
          image_url?: string | null
          lesson_number?: number
          options?: Json | null
          question?: string
          question_type?: string
          title?: string
          xp_reward?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "lessons_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          current_streak: number | null
          full_name: string | null
          id: string
          level: number | null
          longest_streak: number | null
          total_bcd: number | null
          total_xp: number | null
          updated_at: string
          user_id: string
          username: string | null
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          current_streak?: number | null
          full_name?: string | null
          id?: string
          level?: number | null
          longest_streak?: number | null
          total_bcd?: number | null
          total_xp?: number | null
          updated_at?: string
          user_id: string
          username?: string | null
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          current_streak?: number | null
          full_name?: string | null
          id?: string
          level?: number | null
          longest_streak?: number | null
          total_bcd?: number | null
          total_xp?: number | null
          updated_at?: string
          user_id?: string
          username?: string | null
        }
        Relationships: []
      }
      user_progress: {
        Row: {
          completed_at: string | null
          completed_lessons: number | null
          course_id: string
          current_lesson: number | null
          id: string
          last_accessed: string | null
          score: number | null
          started_at: string
          status: string | null
          total_lessons: number | null
          user_id: string
        }
        Insert: {
          completed_at?: string | null
          completed_lessons?: number | null
          course_id: string
          current_lesson?: number | null
          id?: string
          last_accessed?: string | null
          score?: number | null
          started_at?: string
          status?: string | null
          total_lessons?: number | null
          user_id: string
        }
        Update: {
          completed_at?: string | null
          completed_lessons?: number | null
          course_id?: string
          current_lesson?: number | null
          id?: string
          last_accessed?: string | null
          score?: number | null
          started_at?: string
          status?: string | null
          total_lessons?: number | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_progress_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_progress_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      weekly_leaderboard: {
        Row: {
          courses_completed: number | null
          created_at: string
          id: string
          rank: number | null
          user_id: string
          week_start: string
          weekly_bcd: number | null
          weekly_xp: number | null
        }
        Insert: {
          courses_completed?: number | null
          created_at?: string
          id?: string
          rank?: number | null
          user_id: string
          week_start: string
          weekly_bcd?: number | null
          weekly_xp?: number | null
        }
        Update: {
          courses_completed?: number | null
          created_at?: string
          id?: string
          rank?: number | null
          user_id?: string
          week_start?: string
          weekly_bcd?: number | null
          weekly_xp?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "weekly_leaderboard_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DefaultSchema = Database[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof (Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        Database[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? (Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      Database[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof Database },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof Database },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends { schema: keyof Database }
  ? Database[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
