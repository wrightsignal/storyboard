/**
 * Supabase database types — hand-authored to match supabase/migrations.
 * In a future slice we can replace this with output from `supabase gen types typescript`.
 */

export type Database = {
  public: {
    Tables: {
      user_profiles: {
        Row: {
          id: string;
          display_name: string;
          avatar_url: string | null;
          is_admin: boolean;
          email_notifications_enabled: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          display_name?: string;
          avatar_url?: string | null;
          is_admin?: boolean;
          email_notifications_enabled?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          display_name?: string;
          avatar_url?: string | null;
          is_admin?: boolean;
          email_notifications_enabled?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      roadmap_items: {
        Row: {
          id: string;
          slug: string;
          title: string;
          description: string;
          category: Database["public"]["Enums"]["roadmap_category"];
          type: Database["public"]["Enums"]["item_type"] | null;
          status: Database["public"]["Enums"]["roadmap_status"];
          priority: Database["public"]["Enums"]["roadmap_priority"];
          effort: Database["public"]["Enums"]["roadmap_effort"] | null;
          target_quarter: string | null;
          sort_order: number;
          admin_notes: string | null;
          dependency_notes: string | null;
          shipped_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          slug: string;
          title: string;
          description?: string;
          category: Database["public"]["Enums"]["roadmap_category"];
          type?: Database["public"]["Enums"]["item_type"] | null;
          status?: Database["public"]["Enums"]["roadmap_status"];
          priority?: Database["public"]["Enums"]["roadmap_priority"];
          effort?: Database["public"]["Enums"]["roadmap_effort"] | null;
          target_quarter?: string | null;
          sort_order?: number;
          admin_notes?: string | null;
          dependency_notes?: string | null;
          shipped_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          slug?: string;
          title?: string;
          description?: string;
          category?: Database["public"]["Enums"]["roadmap_category"];
          type?: Database["public"]["Enums"]["item_type"] | null;
          status?: Database["public"]["Enums"]["roadmap_status"];
          priority?: Database["public"]["Enums"]["roadmap_priority"];
          effort?: Database["public"]["Enums"]["roadmap_effort"] | null;
          target_quarter?: string | null;
          sort_order?: number;
          admin_notes?: string | null;
          dependency_notes?: string | null;
          shipped_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      item_dependencies: {
        Row: {
          id: string;
          item_id: string;
          depends_on_id: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          item_id: string;
          depends_on_id: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          item_id?: string;
          depends_on_id?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      votes: {
        Row: {
          id: string;
          item_id: string;
          user_id: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          item_id: string;
          user_id: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          item_id?: string;
          user_id?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      comments: {
        Row: {
          id: string;
          item_id: string;
          user_id: string;
          parent_id: string | null;
          body: string;
          is_admin: boolean;
          is_pinned: boolean;
          is_hidden: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          item_id: string;
          user_id: string;
          parent_id?: string | null;
          body: string;
          is_admin?: boolean;
          is_pinned?: boolean;
          is_hidden?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          item_id?: string;
          user_id?: string;
          parent_id?: string | null;
          body?: string;
          is_admin?: boolean;
          is_pinned?: boolean;
          is_hidden?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      feature_requests: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          description: string;
          category: Database["public"]["Enums"]["roadmap_category"] | null;
          status: Database["public"]["Enums"]["feature_request_status"];
          merged_into_item_id: string | null;
          admin_response: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          title: string;
          description?: string;
          category?: Database["public"]["Enums"]["roadmap_category"] | null;
          status?: Database["public"]["Enums"]["feature_request_status"];
          merged_into_item_id?: string | null;
          admin_response?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          title?: string;
          description?: string;
          category?: Database["public"]["Enums"]["roadmap_category"] | null;
          status?: Database["public"]["Enums"]["feature_request_status"];
          merged_into_item_id?: string | null;
          admin_response?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      item_watchers: {
        Row: {
          id: string;
          item_id: string;
          user_id: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          item_id: string;
          user_id: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          item_id?: string;
          user_id?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      notifications_outbox: {
        Row: {
          id: string;
          recipient_user_id: string;
          kind: "status_change" | "admin_note" | "comment_reply";
          item_id: string | null;
          comment_id: string | null;
          payload: Record<string, unknown>;
          created_at: string;
          sent_at: string | null;
          error: string | null;
          attempt_count: number;
        };
        Insert: {
          id?: string;
          recipient_user_id: string;
          kind: "status_change" | "admin_note" | "comment_reply";
          item_id?: string | null;
          comment_id?: string | null;
          payload?: Record<string, unknown>;
          created_at?: string;
          sent_at?: string | null;
          error?: string | null;
          attempt_count?: number;
        };
        Update: {
          id?: string;
          recipient_user_id?: string;
          kind?: "status_change" | "admin_note" | "comment_reply";
          item_id?: string | null;
          comment_id?: string | null;
          payload?: Record<string, unknown>;
          created_at?: string;
          sent_at?: string | null;
          error?: string | null;
          attempt_count?: number;
        };
        Relationships: [];
      };
      rate_limits: {
        Row: {
          user_id: string;
          action: string;
          window_start: string;
          count: number;
        };
        Insert: {
          user_id: string;
          action: string;
          window_start: string;
          count?: number;
        };
        Update: {
          user_id?: string;
          action?: string;
          window_start?: string;
          count?: number;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      get_items_with_counts: {
        Args: Record<string, never>;
        Returns: Array<
          Database["public"]["Tables"]["roadmap_items"]["Row"] & {
            vote_count: number;
            comment_count: number;
          }
        >;
      };
      toggle_vote: {
        Args: { p_item_id: string };
        Returns: number;
      };
      is_admin: {
        Args: { uid: string };
        Returns: boolean;
      };
      bump_rate_limit: {
        Args: { p_action: string };
        Returns: number;
      };
    };
    Enums: {
      roadmap_category:
        | "backend"
        | "multi_tenancy"
        | "processes"
        | "experiments"
        | "frontend"
        | "org_people_tools"
        | "documentation"
        | "feedback_loops";
      roadmap_status:
        | "under_consideration"
        | "planned"
        | "in_progress"
        | "shipped"
        | "archived";
      roadmap_priority: "critical" | "high" | "medium" | "low";
      roadmap_effort: "xs" | "s" | "m" | "l" | "xl";
      item_type: "sprint" | "feature" | "cleanup";
      feature_request_status: "pending" | "approved" | "merged" | "archived";
      notification_kind: "status_change" | "admin_note" | "comment_reply";
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

export type RoadmapItem = Database["public"]["Tables"]["roadmap_items"]["Row"];
export type RoadmapItemWithCounts = RoadmapItem & {
  vote_count: number;
  comment_count: number;
};
export type RoadmapCategory = Database["public"]["Enums"]["roadmap_category"];
export type RoadmapStatus = Database["public"]["Enums"]["roadmap_status"];
export type RoadmapPriority = Database["public"]["Enums"]["roadmap_priority"];
export type RoadmapEffort = Database["public"]["Enums"]["roadmap_effort"];
export type ItemType = Database["public"]["Enums"]["item_type"];
