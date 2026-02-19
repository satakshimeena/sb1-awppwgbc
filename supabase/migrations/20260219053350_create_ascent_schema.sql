/*
  # Create ASCENT Application Schema

  ## Overview
  This migration creates the complete database schema for ASCENT - Smart Life Growth System.
  A personal productivity and growth platform with goals, tasks, rewards, and insights.

  ## New Tables

  ### 1. `goals`
  Stores user goals with progress tracking and categorization.
  - `id` (uuid, primary key)
  - `title` (text) - Goal name
  - `description` (text) - Detailed description
  - `category` (text) - finance, health, career, skill, personal
  - `progress` (integer) - 0-100 percentage
  - `deadline` (date) - Target completion date
  - `status` (text) - active, completed, archived
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  ### 2. `tasks`
  Stores tasks that can be linked to goals.
  - `id` (uuid, primary key)
  - `title` (text) - Task name
  - `description` (text) - Task details
  - `priority` (text) - low, medium, high
  - `status` (text) - pending, in_progress, completed
  - `deadline` (date) - Due date
  - `goal_id` (uuid, optional foreign key to goals)
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  ### 3. `rewards`
  Stores rewards linked to goals with unlock status.
  - `id` (uuid, primary key)
  - `title` (text) - Reward name
  - `description` (text) - Reward details
  - `goal_id` (uuid, foreign key to goals)
  - `is_unlocked` (boolean) - Unlock status
  - `created_at` (timestamptz)

  ### 4. `tips`
  Stores motivational tips and insights by category.
  - `id` (uuid, primary key)
  - `category` (text) - finance, health, career, skill, personal, general
  - `content` (text) - Tip content
  - `type` (text) - motivation, insight, advice
  - `created_at` (timestamptz)

  ## Security
  - Enable RLS on all tables
  - Allow all operations for demonstration purposes
  - In production, these should be restricted to authenticated users

  ## Notes
  - All tables use UUID primary keys
  - Timestamps automatically track creation and updates
  - Foreign keys maintain referential integrity
  - Default values ensure data consistency
*/

-- Create goals table
CREATE TABLE IF NOT EXISTS goals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text DEFAULT '',
  category text NOT NULL CHECK (category IN ('finance', 'health', 'career', 'skill', 'personal')),
  progress integer DEFAULT 0 CHECK (progress >= 0 AND progress <= 100),
  deadline date,
  status text DEFAULT 'active' CHECK (status IN ('active', 'completed', 'archived')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create tasks table
CREATE TABLE IF NOT EXISTS tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text DEFAULT '',
  priority text DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high')),
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed')),
  deadline date,
  goal_id uuid REFERENCES goals(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create rewards table
CREATE TABLE IF NOT EXISTS rewards (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text DEFAULT '',
  goal_id uuid REFERENCES goals(id) ON DELETE CASCADE,
  is_unlocked boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- Create tips table
CREATE TABLE IF NOT EXISTS tips (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category text NOT NULL CHECK (category IN ('finance', 'health', 'career', 'skill', 'personal', 'general')),
  content text NOT NULL,
  type text DEFAULT 'advice' CHECK (type IN ('motivation', 'insight', 'advice')),
  created_at timestamptz DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE rewards ENABLE ROW LEVEL SECURITY;
ALTER TABLE tips ENABLE ROW LEVEL SECURITY;

-- Create policies (permissive for demo purposes)
CREATE POLICY "Allow all operations on goals"
  ON goals FOR ALL
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow all operations on tasks"
  ON tasks FOR ALL
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow all operations on rewards"
  ON rewards FOR ALL
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow read access to tips"
  ON tips FOR SELECT
  USING (true);

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for updated_at
CREATE TRIGGER update_goals_updated_at
  BEFORE UPDATE ON goals
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_tasks_updated_at
  BEFORE UPDATE ON tasks
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Insert sample tips
INSERT INTO tips (category, content, type) VALUES
  ('general', 'Start your day by setting three clear priorities. Focus brings results.', 'advice'),
  ('finance', 'Save at least 20% of your income. Your future self will thank you.', 'advice'),
  ('health', 'Consistency beats intensity. Even 15 minutes of exercise daily makes a difference.', 'motivation'),
  ('career', 'Invest in learning new skills. Growth happens outside your comfort zone.', 'insight'),
  ('skill', 'Practice deliberately. Quality practice outweighs quantity every time.', 'advice'),
  ('personal', 'Reflect weekly on your progress. Self-awareness drives growth.', 'insight'),
  ('general', 'Small daily improvements lead to remarkable results over time.', 'motivation'),
  ('finance', 'Track every expense. Awareness is the first step to financial freedom.', 'advice'),
  ('health', 'Sleep is recovery. Prioritize 7-8 hours for optimal performance.', 'insight'),
  ('career', 'Network genuinely. Relationships open doors that skills alone cannot.', 'advice')
ON CONFLICT DO NOTHING;