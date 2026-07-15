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
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      app_settings: {
        Row: {
          active_election_id: string | null
          id: number
          registration_open: boolean
          updated_at: string
          voting_open: boolean
        }
        Insert: {
          active_election_id?: string | null
          id?: number
          registration_open?: boolean
          updated_at?: string
          voting_open?: boolean
        }
        Update: {
          active_election_id?: string | null
          id?: number
          registration_open?: boolean
          updated_at?: string
          voting_open?: boolean
        }
        Relationships: []
      }
      audit_logs: {
        Row: {
          action: string
          created_at: string
          id: string
          metadata: Json | null
          user_id: string | null
        }
        Insert: {
          action: string
          created_at?: string
          id?: string
          metadata?: Json | null
          user_id?: string | null
        }
        Update: {
          action?: string
          created_at?: string
          id?: string
          metadata?: Json | null
          user_id?: string | null
        }
        Relationships: []
      }
      candidates: {
        Row: {
          created_at: string
          full_name: string
          id: string
          level: string
          manifesto: string | null
          matric_number: string
          photo_url: string | null
          position_id: string
          running_mate_level: string | null
          running_mate_name: string | null
          running_mate_photo_url: string | null
          running_mate_role_label: string | null
          slogan: string | null
        }
        Insert: {
          created_at?: string
          full_name: string
          id?: string
          level: string
          manifesto?: string | null
          matric_number: string
          photo_url?: string | null
          position_id: string
          running_mate_level?: string | null
          running_mate_name?: string | null
          running_mate_photo_url?: string | null
          running_mate_role_label?: string | null
          slogan?: string | null
        }
        Update: {
          created_at?: string
          full_name?: string
          id?: string
          level?: string
          manifesto?: string | null
          matric_number?: string
          photo_url?: string | null
          position_id?: string
          running_mate_level?: string | null
          running_mate_name?: string | null
          running_mate_photo_url?: string | null
          running_mate_role_label?: string | null
          slogan?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "candidates_position_id_fkey"
            columns: ["position_id"]
            isOneToOne: false
            referencedRelation: "positions"
            referencedColumns: ["id"]
          },
        ]
      }
      elections: {
        Row: {
          created_at: string
          description: string | null
          end_at: string
          id: string
          registration_deadline: string | null
          registration_end_at: string | null
          registration_start_at: string | null
          results_published: boolean
          results_published_at: string | null
          start_at: string
          status: Database["public"]["Enums"]["election_status"]
          title: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          end_at: string
          id?: string
          registration_deadline?: string | null
          registration_end_at?: string | null
          registration_start_at?: string | null
          results_published?: boolean
          results_published_at?: string | null
          start_at: string
          status?: Database["public"]["Enums"]["election_status"]
          title: string
        }
        Update: {
          created_at?: string
          description?: string | null
          end_at?: string
          id?: string
          registration_deadline?: string | null
          registration_end_at?: string | null
          registration_start_at?: string | null
          results_published?: boolean
          results_published_at?: string | null
          start_at?: string
          status?: Database["public"]["Enums"]["election_status"]
          title?: string
        }
        Relationships: []
      }
      eligible_voters: {
        Row: {
          created_at: string
          full_name: string | null
          level: string
          matric_number: string
        }
        Insert: {
          created_at?: string
          full_name?: string | null
          level: string
          matric_number: string
        }
        Update: {
          created_at?: string
          full_name?: string | null
          level?: string
          matric_number?: string
        }
        Relationships: []
      }
      email_otps: {
        Row: {
          attempts: number
          code_hash: string
          consumed_at: string | null
          created_at: string
          email: string
          expires_at: string
          id: string
          payload: Json | null
          purpose: string
        }
        Insert: {
          attempts?: number
          code_hash: string
          consumed_at?: string | null
          created_at?: string
          email: string
          expires_at: string
          id?: string
          payload?: Json | null
          purpose: string
        }
        Update: {
          attempts?: number
          code_hash?: string
          consumed_at?: string | null
          created_at?: string
          email?: string
          expires_at?: string
          id?: string
          payload?: Json | null
          purpose?: string
        }
        Relationships: []
      }
      positions: {
        Row: {
          created_at: string
          description: string | null
          display_order: number
          election_id: string
          id: string
          name: string
          num_winners: number
        }
        Insert: {
          created_at?: string
          description?: string | null
          display_order?: number
          election_id: string
          id?: string
          name: string
          num_winners?: number
        }
        Update: {
          created_at?: string
          description?: string | null
          display_order?: number
          election_id?: string
          id?: string
          name?: string
          num_winners?: number
        }
        Relationships: [
          {
            foreignKeyName: "positions_election_id_fkey"
            columns: ["election_id"]
            isOneToOne: false
            referencedRelation: "elections"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          email: string
          full_name: string | null
          id: string
          level: string
          matric_number: string
        }
        Insert: {
          created_at?: string
          email: string
          full_name?: string | null
          id: string
          level: string
          matric_number: string
        }
        Update: {
          created_at?: string
          email?: string
          full_name?: string | null
          id?: string
          level?: string
          matric_number?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      votes: {
        Row: {
          candidate_id: string
          created_at: string
          id: string
          position_id: string
          voter_id: string
        }
        Insert: {
          candidate_id: string
          created_at?: string
          id?: string
          position_id: string
          voter_id: string
        }
        Update: {
          candidate_id?: string
          created_at?: string
          id?: string
          position_id?: string
          voter_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "votes_candidate_id_fkey"
            columns: ["candidate_id"]
            isOneToOne: false
            referencedRelation: "candidates"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "votes_position_id_fkey"
            columns: ["position_id"]
            isOneToOne: false
            referencedRelation: "positions"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      admin_registered_voters: {
        Args: never
        Returns: {
          created_at: string
          email: string
          full_name: string
          id: string
          level: string
          matric_number: string
        }[]
      }
      admin_vote_receipts: {
        Args: never
        Returns: {
          level: string
          matric_number: string
          position_name: string
          voted_at: string
        }[]
      }
      bootstrap_admin: { Args: never; Returns: boolean }
      check_eligibility: {
        Args: { _matric: string }
        Returns: {
          already_registered: boolean
          full_name: string
          is_eligible: boolean
          level: string
        }[]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      public_results: {
        Args: { _election_id: string }
        Returns: {
          candidate_id: string
          candidate_name: string
          election_title: string
          photo_url: string
          position_id: string
          position_name: string
          position_order: number
          results_published: boolean
          total_position_votes: number
          vote_count: number
        }[]
      }
      public_stage: {
        Args: never
        Returns: {
          election_id: string
          election_title: string
          registration_end_at: string
          registration_open: boolean
          registration_start_at: string
          results_published: boolean
          stage: string
          voting_end_at: string
          voting_open: boolean
          voting_start_at: string
        }[]
      }
      turnout_stats: {
        Args: never
        Returns: {
          total_eligible: number
          total_registered: number
          total_voted: number
        }[]
      }
      vote_tallies: {
        Args: { _election_id: string }
        Returns: {
          candidate_id: string
          candidate_name: string
          photo_url: string
          position_id: string
          position_name: string
          vote_count: number
        }[]
      }
    }
    Enums: {
      app_role: "admin" | "voter"
      election_status: "draft" | "upcoming" | "active" | "closed" | "archived"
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "voter"],
      election_status: ["draft", "upcoming", "active", "closed", "archived"],
    },
  },
} as const
