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
    PostgrestVersion: "17.2"
  }
  public: {
    Tables: {
      habit_logs: {
        Row: {
          created_at: string
          habit_id: string
          id: string
          log_date: string
          note: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          habit_id: string
          id?: string
          log_date?: string
          note?: string
          user_id?: string
        }
        Update: {
          created_at?: string
          habit_id?: string
          id?: string
          log_date?: string
          note?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "habit_logs_habit_id_fkey"
            columns: ["habit_id"]
            isOneToOne: false
            referencedRelation: "habits"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "habit_logs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      habits: {
        Row: {
          archived: boolean
          category: string
          color: string
          created_at: string
          id: string
          name: string
          scheduled_days: number[]
          updated_at: string
          user_id: string
          weekly_goal: number
        }
        ComputedFields: never
        Insert: {
          archived?: boolean
          category?: string
          color?: string
          created_at?: string
          id?: string
          name: string
          scheduled_days?: number[]
          updated_at?: string
          user_id?: string
          weekly_goal?: number
        }
        Update: {
          archived?: boolean
          category?: string
          color?: string
          created_at?: string
          id?: string
          name?: string
          scheduled_days?: number[]
          updated_at?: string
          user_id?: string
          weekly_goal?: number
        }
        Relationships: [
          {
            foreignKeyName: "habits_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      journal_entries: {
        Row: {
          content: string
          created_at: string
          entry_date: string
          extra_photos: string[]
          id: string
          mood: string
          photo_path: string | null
          sections: NonNullable<Json>
          tags: string[]
          template: string
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          content: string
          created_at?: string
          entry_date?: string
          extra_photos?: string[]
          id?: string
          mood?: string
          photo_path?: string | null
          sections?: NonNullable<Json>
          tags?: string[]
          template?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          content?: string
          created_at?: string
          entry_date?: string
          extra_photos?: string[]
          id?: string
          mood?: string
          photo_path?: string | null
          sections?: NonNullable<Json>
          tags?: string[]
          template?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "journal_entries_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      journey_reflections: {
        Row: {
          completed_at: string
          day_index: number
          id: string
          mood: string
          prompt: string
          reflection: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string
          day_index: number
          id?: string
          mood?: string
          prompt?: string
          reflection: string
          user_id?: string
        }
        Update: {
          completed_at?: string
          day_index?: number
          id?: string
          mood?: string
          prompt?: string
          reflection?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "journey_reflections_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      journey_settings: {
        Row: {
          created_at: string
          daily_intention: string
          intention_date: string | null
          journey_start_date: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          daily_intention?: string
          intention_date?: string | null
          journey_start_date?: string
          user_id: string
        }
        Update: {
          created_at?: string
          daily_intention?: string
          intention_date?: string | null
          journey_start_date?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "journey_settings_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      memories: {
        Row: {
          created_at: string
          id: string
          is_pinned: boolean
          memory_date: string
          note: string
          photo_path: string | null
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_pinned?: boolean
          memory_date?: string
          note?: string
          photo_path?: string | null
          title: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          created_at?: string
          id?: string
          is_pinned?: boolean
          memory_date?: string
          note?: string
          photo_path?: string | null
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "memories_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      milestones: {
        Row: {
          achieved_at: string | null
          day_index: number
          id: string
          reflection: string
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          achieved_at?: string | null
          day_index: number
          id?: string
          reflection?: string
          title: string
          user_id?: string
        }
        Update: {
          achieved_at?: string | null
          day_index?: number
          id?: string
          reflection?: string
          title?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "milestones_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      monthly_goals: {
        Row: {
          created_at: string
          done_at: string | null
          id: string
          kind: string
          month: string
          note: string
          progress: number
          target: number
          title: string
          unit: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          done_at?: string | null
          id?: string
          kind: string
          month: string
          note?: string
          progress?: number
          target?: number
          title: string
          unit?: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          created_at?: string
          done_at?: string | null
          id?: string
          kind?: string
          month?: string
          note?: string
          progress?: number
          target?: number
          title?: string
          unit?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "monthly_goals_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      notices: {
        Row: {
          body: string
          created_at: string
          id: string
          kind: string
          period_key: string
          pushed_at: string | null
          read_at: string | null
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          id?: string
          kind: string
          period_key: string
          pushed_at?: string | null
          read_at?: string | null
          title: string
          user_id: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          kind?: string
          period_key?: string
          pushed_at?: string | null
          read_at?: string | null
          title?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notices_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          character_color: string
          created_at: string
          display_name: string
          doll_activity: string | null
          doll_moved_at: string | null
          doll_room: string | null
          id: string
          onboarding_complete: boolean
          stars: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          character_color?: string
          created_at?: string
          display_name?: string
          doll_activity?: string | null
          doll_moved_at?: string | null
          doll_room?: string | null
          id: string
          onboarding_complete?: boolean
          stars?: number
          updated_at?: string
        }
        Update: {
          character_color?: string
          created_at?: string
          display_name?: string
          doll_activity?: string | null
          doll_moved_at?: string | null
          doll_room?: string | null
          id?: string
          onboarding_complete?: boolean
          stars?: number
          updated_at?: string
        }
        Relationships: []
      }
      progress_events: {
        Row: {
          created_at: string
          id: string
          points: number
          source_id: string
          source_type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          points: number
          source_id: string
          source_type: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          points?: number
          source_id?: string
          source_type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "progress_events_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      push_subscriptions: {
        Row: {
          created_at: string
          endpoint: string
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          endpoint: string
          id?: string
          user_id?: string
        }
        Update: {
          created_at?: string
          endpoint?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "push_subscriptions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      reminder_settings: {
        Row: {
          created_at: string
          hour: number
          monthly_enabled: boolean
          timezone: string
          updated_at: string
          user_id: string
          weekday: number
          weekly_enabled: boolean
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          hour?: number
          monthly_enabled?: boolean
          timezone?: string
          updated_at?: string
          user_id?: string
          weekday?: number
          weekly_enabled?: boolean
        }
        Update: {
          created_at?: string
          hour?: number
          monthly_enabled?: boolean
          timezone?: string
          updated_at?: string
          user_id?: string
          weekday?: number
          weekly_enabled?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "reminder_settings_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      reward_catalog: {
        Row: {
          category: string
          description: string
          icon: string
          is_default: boolean
          key: string
          name: string
          required_stars: number
          room: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          category: string
          description: string
          icon?: string
          is_default?: boolean
          key: string
          name: string
          required_stars?: number
          room: string
          sort_order?: number
        }
        Update: {
          category?: string
          description?: string
          icon?: string
          is_default?: boolean
          key?: string
          name?: string
          required_stars?: number
          room?: string
          sort_order?: number
        }
        Relationships: []
      }
      room_decor: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          reward_key: string
          room: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          reward_key: string
          room: string
          user_id?: string
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          reward_key?: string
          room?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "room_decor_reward_key_fkey"
            columns: ["reward_key"]
            isOneToOne: false
            referencedRelation: "reward_catalog"
            referencedColumns: ["key"]
          },
          {
            foreignKeyName: "room_decor_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      scrapbook_meanings: {
        Row: {
          created_at: string
          meaning: string
          month: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          meaning: string
          month: string
          user_id: string
        }
        Update: {
          created_at?: string
          meaning?: string
          month?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "scrapbook_meanings_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      scrapbooks: {
        Row: {
          created_at: string
          include_photos: boolean
          include_words: boolean
          month: string
          seed: number
          symbol: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          include_photos?: boolean
          include_words?: boolean
          month: string
          seed: number
          symbol: string
          user_id?: string
        }
        Update: {
          created_at?: string
          include_photos?: boolean
          include_words?: boolean
          month?: string
          seed?: number
          symbol?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "scrapbooks_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      skill_evidence: {
        Row: {
          created_at: string
          earned_on: string
          file_path: string | null
          id: string
          kind: string
          note: string
          skill_id: string
          title: string
          url: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          earned_on: string
          file_path?: string | null
          id?: string
          kind: string
          note?: string
          skill_id: string
          title: string
          url?: string | null
          user_id?: string
        }
        Update: {
          created_at?: string
          earned_on?: string
          file_path?: string | null
          id?: string
          kind?: string
          note?: string
          skill_id?: string
          title?: string
          url?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "skill_evidence_skill_id_user_id_fkey"
            columns: ["skill_id", "user_id"]
            isOneToOne: false
            referencedRelation: "skills"
            referencedColumns: ["id", "user_id"]
          },
          {
            foreignKeyName: "skill_evidence_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      skill_milestones: {
        Row: {
          created_at: string
          done_on: string | null
          id: string
          skill_id: string
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          done_on?: string | null
          id?: string
          skill_id: string
          title: string
          user_id?: string
        }
        Update: {
          created_at?: string
          done_on?: string | null
          id?: string
          skill_id?: string
          title?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "skill_milestones_skill_id_user_id_fkey"
            columns: ["skill_id", "user_id"]
            isOneToOne: false
            referencedRelation: "skills"
            referencedColumns: ["id", "user_id"]
          },
          {
            foreignKeyName: "skill_milestones_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      skill_sessions: {
        Row: {
          created_at: string
          id: string
          minutes: number
          note: string
          session_date: string
          skill_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          minutes: number
          note?: string
          session_date?: string
          skill_id: string
          user_id?: string
        }
        Update: {
          created_at?: string
          id?: string
          minutes?: number
          note?: string
          session_date?: string
          skill_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "skill_sessions_skill_id_fkey"
            columns: ["skill_id"]
            isOneToOne: false
            referencedRelation: "skills"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "skill_sessions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      skills: {
        Row: {
          archived: boolean
          category: string
          created_at: string
          id: string
          name: string
          parent_id: string | null
          scheduled_days: number[]
          track: string | null
          updated_at: string
          user_id: string
          weekly_goal_minutes: number
        }
        ComputedFields: never
        Insert: {
          archived?: boolean
          category?: string
          created_at?: string
          id?: string
          name: string
          parent_id?: string | null
          scheduled_days?: number[]
          track?: string | null
          updated_at?: string
          user_id?: string
          weekly_goal_minutes?: number
        }
        Update: {
          archived?: boolean
          category?: string
          created_at?: string
          id?: string
          name?: string
          parent_id?: string | null
          scheduled_days?: number[]
          track?: string | null
          updated_at?: string
          user_id?: string
          weekly_goal_minutes?: number
        }
        Relationships: [
          {
            foreignKeyName: "skills_parent_fkey"
            columns: ["parent_id", "user_id"]
            isOneToOne: false
            referencedRelation: "skills"
            referencedColumns: ["id", "user_id"]
          },
          {
            foreignKeyName: "skills_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_unlocks: {
        Row: {
          reward_key: string
          unlocked_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          reward_key: string
          unlocked_at?: string
          user_id: string
        }
        Update: {
          reward_key?: string
          unlocked_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_unlocks_reward_key_fkey"
            columns: ["reward_key"]
            isOneToOne: false
            referencedRelation: "reward_catalog"
            referencedColumns: ["key"]
          },
          {
            foreignKeyName: "user_unlocks_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      award_progress: {
        Args: { p_source_id: string; p_source_type: string }
        Returns: {
          newly_unlocked: string[]
          total_stars: number
        }[]
      }
      check_my_notices: { Args: { p_timezone: string }; Returns: undefined }
      create_due_notices: { Args: { p_user?: string }; Returns: number }
      reward_story: {
        Args: { p_key: string }
        Returns: {
          habit: number
          happened_at: string
          journal: number
          label: string
          memory: number
          reflection: number
          skill: number
          source_type: string
          stars_after: number
        }[]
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
