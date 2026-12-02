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
      account_exits: {
        Row: {
          certificates_earned: number
          chapters_completed: number
          comment: string | null
          exit_type: string
          exited_on: string
          id: string
          level_reached: string | null
          reason: string | null
          subscription_tier: string | null
        }
        ComputedFields: never
        Insert: {
          certificates_earned?: number
          chapters_completed?: number
          comment?: string | null
          exit_type: string
          exited_on?: string
          id?: string
          level_reached?: string | null
          reason?: string | null
          subscription_tier?: string | null
        }
        Update: {
          certificates_earned?: number
          chapters_completed?: number
          comment?: string | null
          exit_type?: string
          exited_on?: string
          id?: string
          level_reached?: string | null
          reason?: string | null
          subscription_tier?: string | null
        }
        Relationships: []
      }
      bundle_activations: {
        Row: {
          created_at: string
          email: string
          expires_at: string
          grant_id: string
          id: string
          last_email_at: string | null
          level: string | null
          plan: string
          status: string
          token_hash: string
          used_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          expires_at?: string
          grant_id: string
          id?: string
          last_email_at?: string | null
          level?: string | null
          plan: string
          status?: string
          token_hash: string
          used_at?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          expires_at?: string
          grant_id?: string
          id?: string
          last_email_at?: string | null
          level?: string | null
          plan?: string
          status?: string
          token_hash?: string
          used_at?: string | null
        }
        Relationships: []
      }
      certificate_emails: {
        Row: {
          certificate_id: string
          id: string
          level: string
          sent_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          certificate_id: string
          id?: string
          level: string
          sent_at?: string
          user_id: string
        }
        Update: {
          certificate_id?: string
          id?: string
          level?: string
          sent_at?: string
          user_id?: string
        }
        Relationships: []
      }
      certificates: {
        Row: {
          certificate_id: string
          id: string
          issued_at: string
          level: string
          score: number
          total: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          certificate_id: string
          id?: string
          issued_at?: string
          level: string
          score: number
          total: number
          user_id: string
        }
        Update: {
          certificate_id?: string
          id?: string
          issued_at?: string
          level?: string
          score?: number
          total?: number
          user_id?: string
        }
        Relationships: []
      }
      course_progress: {
        Row: {
          chapter_id: string
          completed: boolean
          created_at: string
          id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          chapter_id: string
          completed?: boolean
          created_at?: string
          id?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          chapter_id?: string
          completed?: boolean
          created_at?: string
          id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      device_tokens: {
        Row: {
          id: string
          platform: string
          token: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          platform: string
          token: string
          updated_at?: string
          user_id: string
        }
        Update: {
          id?: string
          platform?: string
          token?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      do_not_contact: {
        Row: {
          added_at: string
          email: string
        }
        ComputedFields: never
        Insert: {
          added_at?: string
          email: string
        }
        Update: {
          added_at?: string
          email?: string
        }
        Relationships: []
      }
      exam_attempts: {
        Row: {
          created_at: string
          id: string
          level: string
          passed: boolean
          score: number
          total: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          level: string
          passed?: boolean
          score: number
          total: number
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          level?: string
          passed?: boolean
          score?: number
          total?: number
          user_id?: string
        }
        Relationships: []
      }
      level_ratings: {
        Row: {
          comment: string | null
          created_at: string
          id: string
          level: string
          rating: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          comment?: string | null
          created_at?: string
          id?: string
          level: string
          rating: number
          user_id: string
        }
        Update: {
          comment?: string | null
          created_at?: string
          id?: string
          level?: string
          rating?: number
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_id: string | null
          avatar_url: string | null
          country_flag: string | null
          country_name: string | null
          created_at: string
          deactivated_at: string | null
          display_name: string | null
          email: string | null
          full_name: string | null
          id: string
          is_active: boolean
          last_active_date: string | null
          level: Database["public"]["Enums"]["user_level"]
          mobile: string | null
          nationality: string | null
          nationality_code: string | null
          nationality_flag: string | null
          nationality_name: string | null
          notification_prefs: NonNullable<Json>
          referral_code: string | null
          referred_at: string | null
          referred_by_user_id: string | null
          streak_days: number
          telegram_id: string | null
          theme: string
          updated_at: string
          xp_points: number
        }
        ComputedFields: never
        Insert: {
          avatar_id?: string | null
          avatar_url?: string | null
          country_flag?: string | null
          country_name?: string | null
          created_at?: string
          deactivated_at?: string | null
          display_name?: string | null
          email?: string | null
          full_name?: string | null
          id: string
          is_active?: boolean
          last_active_date?: string | null
          level?: Database["public"]["Enums"]["user_level"]
          mobile?: string | null
          nationality?: string | null
          nationality_code?: string | null
          nationality_flag?: string | null
          nationality_name?: string | null
          notification_prefs?: NonNullable<Json>
          referral_code?: string | null
          referred_at?: string | null
          referred_by_user_id?: string | null
          streak_days?: number
          telegram_id?: string | null
          theme?: string
          updated_at?: string
          xp_points?: number
        }
        Update: {
          avatar_id?: string | null
          avatar_url?: string | null
          country_flag?: string | null
          country_name?: string | null
          created_at?: string
          deactivated_at?: string | null
          display_name?: string | null
          email?: string | null
          full_name?: string | null
          id?: string
          is_active?: boolean
          last_active_date?: string | null
          level?: Database["public"]["Enums"]["user_level"]
          mobile?: string | null
          nationality?: string | null
          nationality_code?: string | null
          nationality_flag?: string | null
          nationality_name?: string | null
          notification_prefs?: NonNullable<Json>
          referral_code?: string | null
          referred_at?: string | null
          referred_by_user_id?: string | null
          streak_days?: number
          telegram_id?: string | null
          theme?: string
          updated_at?: string
          xp_points?: number
        }
        Relationships: [
          {
            foreignKeyName: "profiles_referred_by_user_id_fkey"
            columns: ["referred_by_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      referral_mirror: {
        Row: {
          friend_email: string | null
          friend_name: string | null
          invited_at: string | null
          key: string
          origin_portal: string
          owner_user_id: string | null
          purchased_at: string | null
          referrer_email: string
          rewarded_at: string | null
          signed_up_at: string | null
          status: string
          updated_at: string
          vertical: string
        }
        ComputedFields: never
        Insert: {
          friend_email?: string | null
          friend_name?: string | null
          invited_at?: string | null
          key: string
          origin_portal: string
          owner_user_id?: string | null
          purchased_at?: string | null
          referrer_email: string
          rewarded_at?: string | null
          signed_up_at?: string | null
          status: string
          updated_at?: string
          vertical?: string
        }
        Update: {
          friend_email?: string | null
          friend_name?: string | null
          invited_at?: string | null
          key?: string
          origin_portal?: string
          owner_user_id?: string | null
          purchased_at?: string | null
          referrer_email?: string
          rewarded_at?: string | null
          signed_up_at?: string | null
          status?: string
          updated_at?: string
          vertical?: string
        }
        Relationships: [
          {
            foreignKeyName: "referral_mirror_owner_user_id_fkey"
            columns: ["owner_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      referral_paid_purchases: {
        Row: {
          amount_usd: number
          paid_at: string
          session_id: string
          user_id: string | null
          vertical: string
        }
        ComputedFields: never
        Insert: {
          amount_usd: number
          paid_at: string
          session_id: string
          user_id?: string | null
          vertical?: string
        }
        Update: {
          amount_usd?: number
          paid_at?: string
          session_id?: string
          user_id?: string | null
          vertical?: string
        }
        Relationships: [
          {
            foreignKeyName: "referral_paid_purchases_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      referral_signup_claims: {
        Row: {
          created_at: string
          referral_code: string
          user_id: string
          vertical: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          referral_code: string
          user_id: string
          vertical?: string
        }
        Update: {
          created_at?: string
          referral_code?: string
          user_id?: string
          vertical?: string
        }
        Relationships: [
          {
            foreignKeyName: "referral_signup_claims_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      referral_wallet_codes: {
        Row: {
          amount_cents: number
          cancelled_at: string | null
          code: string
          expires_at: string
          id: string
          issued_at: string
          kind: string
          redeemed_at: string | null
          referral_id: string
          user_id: string
          vertical: string
        }
        ComputedFields: never
        Insert: {
          amount_cents?: number
          cancelled_at?: string | null
          code: string
          expires_at: string
          id?: string
          issued_at: string
          kind: string
          redeemed_at?: string | null
          referral_id: string
          user_id: string
          vertical?: string
        }
        Update: {
          amount_cents?: number
          cancelled_at?: string | null
          code?: string
          expires_at?: string
          id?: string
          issued_at?: string
          kind?: string
          redeemed_at?: string | null
          referral_id?: string
          user_id?: string
          vertical?: string
        }
        Relationships: [
          {
            foreignKeyName: "referral_wallet_codes_referral_id_fkey"
            columns: ["referral_id"]
            isOneToOne: false
            referencedRelation: "referrals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "referral_wallet_codes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      referrals: {
        Row: {
          created_at: string
          friend_code: string | null
          friend_code_expires_at: string | null
          friend_code_redeemed_at: string | null
          friend_email_sent_at: string | null
          friend_issued_at: string | null
          friend_promotion_id: string | null
          id: string
          invite_email_sent_at: string | null
          joined_email_sent_at: string | null
          order_amount_usd: number | null
          purchased_at: string | null
          referred_email: string
          referred_user_id: string | null
          referrer_user_id: string
          reward_code: string | null
          reward_email_sent_at: string | null
          reward_expires_at: string | null
          reward_issued_at: string | null
          reward_promotion_id: string | null
          reward_redeemed_at: string | null
          signed_up_at: string | null
          source: string
          status: string
          stripe_session_id: string | null
          vertical: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          friend_code?: string | null
          friend_code_expires_at?: string | null
          friend_code_redeemed_at?: string | null
          friend_email_sent_at?: string | null
          friend_issued_at?: string | null
          friend_promotion_id?: string | null
          id?: string
          invite_email_sent_at?: string | null
          joined_email_sent_at?: string | null
          order_amount_usd?: number | null
          purchased_at?: string | null
          referred_email: string
          referred_user_id?: string | null
          referrer_user_id: string
          reward_code?: string | null
          reward_email_sent_at?: string | null
          reward_expires_at?: string | null
          reward_issued_at?: string | null
          reward_promotion_id?: string | null
          reward_redeemed_at?: string | null
          signed_up_at?: string | null
          source?: string
          status?: string
          stripe_session_id?: string | null
          vertical?: string
        }
        Update: {
          created_at?: string
          friend_code?: string | null
          friend_code_expires_at?: string | null
          friend_code_redeemed_at?: string | null
          friend_email_sent_at?: string | null
          friend_issued_at?: string | null
          friend_promotion_id?: string | null
          id?: string
          invite_email_sent_at?: string | null
          joined_email_sent_at?: string | null
          order_amount_usd?: number | null
          purchased_at?: string | null
          referred_email?: string
          referred_user_id?: string | null
          referrer_user_id?: string
          reward_code?: string | null
          reward_email_sent_at?: string | null
          reward_expires_at?: string | null
          reward_issued_at?: string | null
          reward_promotion_id?: string | null
          reward_redeemed_at?: string | null
          signed_up_at?: string | null
          source?: string
          status?: string
          stripe_session_id?: string | null
          vertical?: string
        }
        Relationships: [
          {
            foreignKeyName: "referrals_referred_user_id_fkey"
            columns: ["referred_user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "referrals_referrer_user_id_fkey"
            columns: ["referrer_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      stripe_processed_sessions: {
        Row: {
          kind: string | null
          processed_at: string
          session_id: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          kind?: string | null
          processed_at?: string
          session_id: string
          user_id?: string | null
        }
        Update: {
          kind?: string | null
          processed_at?: string
          session_id?: string
          user_id?: string | null
        }
        Relationships: []
      }
      subscriptions: {
        Row: {
          amount: number
          amount_paid_cents: number | null
          cancelled_at: string | null
          created_at: string
          currency: string
          id: string
          promo_code: string | null
          purchased_at: string | null
          status: string
          stripe_session_id: string | null
          tier: Database["public"]["Enums"]["subscription_tier"]
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          amount?: number
          amount_paid_cents?: number | null
          cancelled_at?: string | null
          created_at?: string
          currency?: string
          id?: string
          promo_code?: string | null
          purchased_at?: string | null
          status?: string
          stripe_session_id?: string | null
          tier?: Database["public"]["Enums"]["subscription_tier"]
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          amount?: number
          amount_paid_cents?: number | null
          cancelled_at?: string | null
          created_at?: string
          currency?: string
          id?: string
          promo_code?: string | null
          purchased_at?: string | null
          status?: string
          stripe_session_id?: string | null
          tier?: Database["public"]["Enums"]["subscription_tier"]
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      support_tickets: {
        Row: {
          category: string
          created_at: string
          email: string
          id: string
          message: string
          name: string | null
          source: string
          status: string
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          category: string
          created_at?: string
          email: string
          id?: string
          message: string
          name?: string | null
          source?: string
          status?: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          category?: string
          created_at?: string
          email?: string
          id?: string
          message?: string
          name?: string | null
          source?: string
          status?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      sync_events: {
        Row: {
          event_id: string
          origin_portal: string
          received_at: string
          type: string
        }
        ComputedFields: never
        Insert: {
          event_id: string
          origin_portal: string
          received_at?: string
          type: string
        }
        Update: {
          event_id?: string
          origin_portal?: string
          received_at?: string
          type?: string
        }
        Relationships: []
      }
      sync_outbox: {
        Row: {
          attempts: number
          created_at: string
          event_id: string
          id: string
          last_error: string | null
          next_attempt_at: string
          payload: NonNullable<Json>
          status: string
          type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          created_at?: string
          event_id?: string
          id?: string
          last_error?: string | null
          next_attempt_at?: string
          payload?: NonNullable<Json>
          status?: string
          type: string
          updated_at?: string
        }
        Update: {
          attempts?: number
          created_at?: string
          event_id?: string
          id?: string
          last_error?: string | null
          next_attempt_at?: string
          payload?: NonNullable<Json>
          status?: string
          type?: string
          updated_at?: string
        }
        Relationships: []
      }
      task_submissions: {
        Row: {
          ai_feedback: string | null
          created_at: string
          file_path: string | null
          id: string
          kind: string
          level: string
          link_url: string | null
          note: string | null
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          ai_feedback?: string | null
          created_at?: string
          file_path?: string | null
          id?: string
          kind: string
          level: string
          link_url?: string | null
          note?: string | null
          status?: string
          user_id: string
        }
        Update: {
          ai_feedback?: string | null
          created_at?: string
          file_path?: string | null
          id?: string
          kind?: string
          level?: string
          link_url?: string | null
          note?: string | null
          status?: string
          user_id?: string
        }
        Relationships: []
      }
      upgrade_nudges: {
        Row: {
          id: string
          level: string
          sent_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          level: string
          sent_at?: string
          user_id: string
        }
        Update: {
          id?: string
          level?: string
          sent_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      wallet_code_mirror: {
        Row: {
          amount_cents: number
          code: string
          expires_at: string | null
          issued_at: string | null
          kind: string
          origin_portal: string
          owner_email: string
          owner_user_id: string | null
          referral_key: string | null
          status: string
          updated_at: string
          vertical: string
        }
        ComputedFields: never
        Insert: {
          amount_cents?: number
          code: string
          expires_at?: string | null
          issued_at?: string | null
          kind: string
          origin_portal: string
          owner_email: string
          owner_user_id?: string | null
          referral_key?: string | null
          status: string
          updated_at?: string
          vertical?: string
        }
        Update: {
          amount_cents?: number
          code?: string
          expires_at?: string | null
          issued_at?: string | null
          kind?: string
          origin_portal?: string
          owner_email?: string
          owner_user_id?: string | null
          referral_key?: string | null
          status?: string
          updated_at?: string
          vertical?: string
        }
        Relationships: [
          {
            foreignKeyName: "wallet_code_mirror_owner_user_id_fkey"
            columns: ["owner_user_id"]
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
      claim_signup_referral: {
        Args: { p_code: string; p_source?: string; p_user_id: string }
        Returns: string
      }
      disarm_portal_sync_outbox_if_idle: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      generate_referral_code: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      link_invited_signup: { Args: { p_user_id: string }; Returns: string }
      record_referral_paid_purchase: {
        Args: {
          p_amount: number
          p_paid_at: string
          p_session_id: string
          p_user_id: string
        }
        Returns: string
      }
    }
    Enums: {
      app_role: "admin" | "user"
      subscription_tier: "course" | "course_ai"
      user_level: "beginner" | "intermediate" | "advanced"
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
    Enums: {
      app_role: ["admin", "user"],
      subscription_tier: ["course", "course_ai"],
      user_level: ["beginner", "intermediate", "advanced"],
    },
  },
} as const
