export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      goals: {
        Row: {
          id: string;
          title: string;
          description: string;
          category: 'finance' | 'health' | 'career' | 'skill' | 'personal';
          progress: number;
          deadline: string | null;
          status: 'active' | 'completed' | 'archived';
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          description?: string;
          category: 'finance' | 'health' | 'career' | 'skill' | 'personal';
          progress?: number;
          deadline?: string | null;
          status?: 'active' | 'completed' | 'archived';
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          title?: string;
          description?: string;
          category?: 'finance' | 'health' | 'career' | 'skill' | 'personal';
          progress?: number;
          deadline?: string | null;
          status?: 'active' | 'completed' | 'archived';
          updated_at?: string;
        };
      };
      tasks: {
        Row: {
          id: string;
          title: string;
          description: string;
          priority: 'low' | 'medium' | 'high';
          status: 'pending' | 'in_progress' | 'completed';
          deadline: string | null;
          goal_id: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          description?: string;
          priority?: 'low' | 'medium' | 'high';
          status?: 'pending' | 'in_progress' | 'completed';
          deadline?: string | null;
          goal_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          title?: string;
          description?: string;
          priority?: 'low' | 'medium' | 'high';
          status?: 'pending' | 'in_progress' | 'completed';
          deadline?: string | null;
          goal_id?: string | null;
          updated_at?: string;
        };
      };
      rewards: {
        Row: {
          id: string;
          title: string;
          description: string;
          goal_id: string | null;
          is_unlocked: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          description?: string;
          goal_id?: string | null;
          is_unlocked?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          title?: string;
          description?: string;
          goal_id?: string | null;
          is_unlocked?: boolean;
        };
      };
      tips: {
        Row: {
          id: string;
          category: 'finance' | 'health' | 'career' | 'skill' | 'personal' | 'general';
          content: string;
          type: 'motivation' | 'insight' | 'advice';
          created_at: string;
        };
        Insert: {
          id?: string;
          category: 'finance' | 'health' | 'career' | 'skill' | 'personal' | 'general';
          content: string;
          type?: 'motivation' | 'insight' | 'advice';
          created_at?: string;
        };
        Update: {
          id?: string;
          category?: 'finance' | 'health' | 'career' | 'skill' | 'personal' | 'general';
          content?: string;
          type?: 'motivation' | 'insight' | 'advice';
        };
      };
    };
  };
}
