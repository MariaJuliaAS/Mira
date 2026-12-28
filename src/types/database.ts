export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      activities: {
        Row: {
          activity_type: string
          cancelled_at: string | null
          completed_at: string | null
          course_id: string | null
          created_at: string
          deleted_at: string | null
          description: string | null
          estimated_minutes: number | null
          goal_id: string | null
          id: string
          last_rescheduled_at: string | null
          priority: string
          rescheduled_count: number
          scheduled_date: string
          start_time: string | null
          status: string
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          activity_type: string
          cancelled_at?: string | null
          completed_at?: string | null
          course_id?: string | null
          created_at?: string
          deleted_at?: string | null
          description?: string | null
          estimated_minutes?: number | null
          goal_id?: string | null
          id?: string
          last_rescheduled_at?: string | null
          priority?: string
          rescheduled_count?: number
          scheduled_date: string
          start_time?: string | null
          status?: string
          title: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          activity_type?: string
          cancelled_at?: string | null
          completed_at?: string | null
          course_id?: string | null
          created_at?: string
          deleted_at?: string | null
          description?: string | null
          estimated_minutes?: number | null
          goal_id?: string | null
          id?: string
          last_rescheduled_at?: string | null
          priority?: string
          rescheduled_count?: number
          scheduled_date?: string
          start_time?: string | null
          status?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "activities_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activities_goal_id_fkey"
            columns: ["goal_id"]
            isOneToOne: false
            referencedRelation: "goals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activities_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      books: {
        Row: {
          author: string | null
          course_id: string | null
          cover_color: string
          cover_path: string | null
          created_at: string
          current_page: number
          deleted_at: string | null
          description: string | null
          finished_at: string | null
          goal_id: string | null
          id: string
          notes: string | null
          rating: number | null
          started_at: string | null
          status: string
          title: string
          total_pages: number | null
          updated_at: string
          user_id: string
        }
        Insert: {
          author?: string | null
          course_id?: string | null
          cover_color?: string
          cover_path?: string | null
          created_at?: string
          current_page?: number
          deleted_at?: string | null
          description?: string | null
          finished_at?: string | null
          goal_id?: string | null
          id?: string
          notes?: string | null
          rating?: number | null
          started_at?: string | null
          status?: string
          title: string
          total_pages?: number | null
          updated_at?: string
          user_id: string
        }
        Update: {
          author?: string | null
          course_id?: string | null
          cover_color?: string
          cover_path?: string | null
          created_at?: string
          current_page?: number
          deleted_at?: string | null
          description?: string | null
          finished_at?: string | null
          goal_id?: string | null
          id?: string
          notes?: string | null
          rating?: number | null
          started_at?: string | null
          status?: string
          title?: string
          total_pages?: number | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "books_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "books_goal_id_fkey"
            columns: ["goal_id"]
            isOneToOne: false
            referencedRelation: "goals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "books_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      courses: {
        Row: {
          access_url: string | null
          completed_at: string | null
          completed_lessons: number
          cover_color: string
          cover_icon: string
          cover_path: string | null
          created_at: string
          deleted_at: string | null
          description: string | null
          expected_end_date: string | null
          goal_id: string | null
          id: string
          platform: string | null
          position: number
          start_date: string | null
          started_at: string | null
          status: string
          title: string
          total_hours: number | null
          total_lessons: number | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          access_url?: string | null
          completed_at?: string | null
          completed_lessons?: number
          cover_color?: string
          cover_icon?: string
          cover_path?: string | null
          created_at?: string
          deleted_at?: string | null
          description?: string | null
          expected_end_date?: string | null
          goal_id?: string | null
          id?: string
          platform?: string | null
          position?: number
          start_date?: string | null
          started_at?: string | null
          status?: string
          title: string
          total_hours?: number | null
          total_lessons?: number | null
          updated_at?: string
          user_id?: string
        }
        Update: {
          access_url?: string | null
          completed_at?: string | null
          completed_lessons?: number
          cover_color?: string
          cover_icon?: string
          cover_path?: string | null
          created_at?: string
          deleted_at?: string | null
          description?: string | null
          expected_end_date?: string | null
          goal_id?: string | null
          id?: string
          platform?: string | null
          position?: number
          start_date?: string | null
          started_at?: string | null
          status?: string
          title?: string
          total_hours?: number | null
          total_lessons?: number | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "courses_goal_id_fkey"
            columns: ["goal_id"]
            isOneToOne: false
            referencedRelation: "goals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "courses_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      goals: {
        Row: {
          archived_at: string | null
          category: string | null
          completed_at: string | null
          created_at: string
          deleted_at: string | null
          description: string | null
          id: string
          status: string
          target_date: string | null
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          archived_at?: string | null
          category?: string | null
          completed_at?: string | null
          created_at?: string
          deleted_at?: string | null
          description?: string | null
          id?: string
          status?: string
          target_date?: string | null
          title: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          archived_at?: string | null
          category?: string | null
          completed_at?: string | null
          created_at?: string
          deleted_at?: string | null
          description?: string | null
          id?: string
          status?: string
          target_date?: string | null
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "goals_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_path: string | null
          created_at: string
          full_name: string
          id: string
          onboarding_completed_at: string | null
          timezone: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          avatar_path?: string | null
          created_at?: string
          full_name: string
          id: string
          onboarding_completed_at?: string | null
          timezone?: string
          updated_at?: string
        }
        Update: {
          avatar_path?: string | null
          created_at?: string
          full_name?: string
          id?: string
          onboarding_completed_at?: string | null
          timezone?: string
          updated_at?: string
        }
        Relationships: []
      }
      study_goal_history: {
        Row: {
          created_at: string
          daily_hours_goal: number
          id: string
          updated_at: string
          user_id: string
          valid_from: string
          weekly_days_goal: number
          weekly_hours_goal: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          daily_hours_goal: number
          id?: string
          updated_at?: string
          user_id?: string
          valid_from: string
          weekly_days_goal: number
          weekly_hours_goal: number
        }
        Update: {
          created_at?: string
          daily_hours_goal?: number
          id?: string
          updated_at?: string
          user_id?: string
          valid_from?: string
          weekly_days_goal?: number
          weekly_hours_goal?: number
        }
        Relationships: [
          {
            foreignKeyName: "study_goal_history_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      study_sessions: {
        Row: {
          activity_id: string | null
          book_id: string | null
          content_topic: string | null
          course_id: string | null
          created_at: string
          deleted_at: string | null
          duration_minutes: number | null
          ended_at: string | null
          goal_id: string | null
          id: string
          is_review: boolean
          notes: string | null
          pages_read: number | null
          pause_count: number
          paused_at: string | null
          paused_seconds: number
          questions_correct: number | null
          questions_total: number | null
          session_date: string
          source: string
          started_at: string
          status: string
          tracked_seconds: number
          updated_at: string
          user_id: string
          video_minutes: number | null
        }
        ComputedFields: never
        Insert: {
          activity_id?: string | null
          content_topic?: string | null
          course_id?: string | null
          created_at?: string
          deleted_at?: string | null
          duration_minutes?: number | null
          ended_at?: string | null
          goal_id?: string | null
          id?: string
          is_review?: boolean
          notes?: string | null
          pages_read?: number | null
          pause_count?: number
          paused_at?: string | null
          paused_seconds?: number
          questions_correct?: number | null
          questions_total?: number | null
          session_date: string
          source?: string
          started_at?: string
          status?: string
          tracked_seconds?: number
          updated_at?: string
          user_id?: string
          video_minutes?: number | null
        }
        Update: {
          activity_id?: string | null
          content_topic?: string | null
          course_id?: string | null
          created_at?: string
          deleted_at?: string | null
          duration_minutes?: number | null
          ended_at?: string | null
          goal_id?: string | null
          id?: string
          is_review?: boolean
          notes?: string | null
          pages_read?: number | null
          pause_count?: number
          paused_at?: string | null
          paused_seconds?: number
          questions_correct?: number | null
          questions_total?: number | null
          session_date?: string
          source?: string
          started_at?: string
          status?: string
          tracked_seconds?: number
          updated_at?: string
          user_id?: string
          video_minutes?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "study_sessions_activity_id_fkey"
            columns: ["activity_id"]
            isOneToOne: false
            referencedRelation: "activities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "study_sessions_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "study_sessions_goal_id_fkey"
            columns: ["goal_id"]
            isOneToOne: false
            referencedRelation: "goals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "study_sessions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_settings: {
        Row: {
          created_at: string
          display_prefs: NonNullable<Json>
          notification_prefs: NonNullable<Json>
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          display_prefs?: NonNullable<Json>
          notification_prefs?: NonNullable<Json>
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          display_prefs?: NonNullable<Json>
          notification_prefs?: NonNullable<Json>
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_settings_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      current_study_goals: {
        Row: {
          daily_hours_goal: number | null
          id: string | null
          user_id: string | null
          valid_from: string | null
          weekly_days_goal: number | null
          weekly_hours_goal: number | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "study_goal_history_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      complete_onboarding: {
        Args: {
          p_daily_hours?: number
          p_goal_category?: string
          p_goal_description?: string
          p_goal_target_date?: string
          p_goal_title?: string
          p_weekly_days?: number
          p_weekly_hours?: number
        }
        Returns: Json
      }
      complete_study_session: {
        Args: {
          p_book_id?: string
          p_complete_activity?: boolean
          p_content_topic?: string
          p_duration_minutes: number
          p_is_review?: boolean
          p_notes?: string
          p_pages_read?: number
          p_questions_correct?: number
          p_questions_total?: number
          p_session_id: string
          p_video_minutes?: number
        }
        Returns: {
          activity_id: string | null
          book_id: string | null
          content_topic: string | null
          course_id: string | null
          created_at: string
          deleted_at: string | null
          duration_minutes: number | null
          ended_at: string | null
          goal_id: string | null
          id: string
          is_review: boolean
          notes: string | null
          pages_read: number | null
          pause_count: number
          paused_at: string | null
          paused_seconds: number
          questions_correct: number | null
          questions_total: number | null
          session_date: string
          source: string
          started_at: string
          status: string
          tracked_seconds: number
          updated_at: string
          user_id: string
          video_minutes: number | null
        }
        SetofOptions: {
          from: "*"
          to: "study_sessions"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      discard_study_session: {
        Args: { p_session_id: string }
        Returns: boolean
      }
      pause_study_session: {
        Args: { p_session_id: string }
        Returns: {
          activity_id: string | null
          book_id: string | null
          content_topic: string | null
          course_id: string | null
          created_at: string
          deleted_at: string | null
          duration_minutes: number | null
          ended_at: string | null
          goal_id: string | null
          id: string
          is_review: boolean
          notes: string | null
          pages_read: number | null
          pause_count: number
          paused_at: string | null
          paused_seconds: number
          questions_correct: number | null
          questions_total: number | null
          session_date: string
          source: string
          started_at: string
          status: string
          tracked_seconds: number
          updated_at: string
          user_id: string
          video_minutes: number | null
        }
        SetofOptions: {
          from: "*"
          to: "study_sessions"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      reorder_courses: { Args: { p_course_ids: string[] }; Returns: undefined }
      reschedule_activity: {
        Args: {
          p_activity_id: string
          p_clear_start_time?: boolean
          p_new_date: string
          p_new_start_time?: string
        }
        Returns: {
          activity_type: string
          cancelled_at: string | null
          completed_at: string | null
          course_id: string | null
          created_at: string
          deleted_at: string | null
          description: string | null
          estimated_minutes: number | null
          goal_id: string | null
          id: string
          last_rescheduled_at: string | null
          priority: string
          rescheduled_count: number
          scheduled_date: string
          start_time: string | null
          status: string
          title: string
          updated_at: string
          user_id: string
        }
        SetofOptions: {
          from: "*"
          to: "activities"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      resume_study_session: {
        Args: { p_session_id: string }
        Returns: {
          activity_id: string | null
          book_id: string | null
          content_topic: string | null
          course_id: string | null
          created_at: string
          deleted_at: string | null
          duration_minutes: number | null
          ended_at: string | null
          goal_id: string | null
          id: string
          is_review: boolean
          notes: string | null
          pages_read: number | null
          pause_count: number
          paused_at: string | null
          paused_seconds: number
          questions_correct: number | null
          questions_total: number | null
          session_date: string
          source: string
          started_at: string
          status: string
          tracked_seconds: number
          updated_at: string
          user_id: string
          video_minutes: number | null
        }
        SetofOptions: {
          from: "*"
          to: "study_sessions"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      set_study_goals: {
        Args: {
          p_daily_hours: number
          p_weekly_days: number
          p_weekly_hours: number
        }
        Returns: {
          created_at: string
          daily_hours_goal: number
          id: string
          updated_at: string
          user_id: string
          valid_from: string
          weekly_days_goal: number
          weekly_hours_goal: number
        }
        SetofOptions: {
          from: "*"
          to: "study_goal_history"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      soft_delete_activity: {
        Args: { p_activity_id: string }
        Returns: boolean
      }
      soft_delete_book: {
        Args: { p_book_id: string }
        Returns: boolean
      }
      soft_delete_course: {
        Args: { p_course_id: string; p_delete_open_activities?: boolean }
        Returns: boolean
      }
      soft_delete_goal: {
        Args: { p_delete_open_activities?: boolean; p_goal_id: string }
        Returns: boolean
      }
      soft_delete_study_session: {
        Args: { p_session_id: string }
        Returns: boolean
      }
      start_study_session: {
        Args: {
          p_activity_id?: string
          p_book_id?: string
          p_content_topic?: string
          p_course_id?: string
          p_goal_id?: string
          p_session_date?: string
        }
        Returns: {
          activity_id: string | null
          book_id: string | null
          content_topic: string | null
          course_id: string | null
          created_at: string
          deleted_at: string | null
          duration_minutes: number | null
          ended_at: string | null
          goal_id: string | null
          id: string
          is_review: boolean
          notes: string | null
          pages_read: number | null
          pause_count: number
          paused_at: string | null
          paused_seconds: number
          questions_correct: number | null
          questions_total: number | null
          session_date: string
          source: string
          started_at: string
          status: string
          tracked_seconds: number
          updated_at: string
          user_id: string
          video_minutes: number | null
        }
        SetofOptions: {
          from: "*"
          to: "study_sessions"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      update_study_session: {
        Args: {
          p_activity_id?: string
          p_book_id?: string
          p_content_topic?: string
          p_course_id?: string
          p_duration_minutes: number
          p_goal_id?: string
          p_is_review?: boolean
          p_notes?: string
          p_pages_read?: number
          p_questions_correct?: number
          p_questions_total?: number
          p_session_id: string
          p_video_minutes?: number
        }
        Returns: {
          activity_id: string | null
          book_id: string | null
          content_topic: string | null
          course_id: string | null
          created_at: string
          deleted_at: string | null
          duration_minutes: number | null
          ended_at: string | null
          goal_id: string | null
          id: string
          is_review: boolean
          notes: string | null
          pages_read: number | null
          pause_count: number
          paused_at: string | null
          paused_seconds: number
          questions_correct: number | null
          questions_total: number | null
          session_date: string
          source: string
          started_at: string
          status: string
          tracked_seconds: number
          updated_at: string
          user_id: string
          video_minutes: number | null
        }
        SetofOptions: {
          from: "*"
          to: "study_sessions"
          isOneToOne: true
          isSetofReturn: false
        }
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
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
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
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
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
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
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
