/*
  # Social Media Manager Schema

  ## Overview
  Complete database schema for a Buffer-like social media management application.

  ## New Tables
  
  ### 1. `profiles`
  Extended user profile information
  - `id` (uuid, primary key, references auth.users)
  - `email` (text, user's email)
  - `full_name` (text, user's display name)
  - `avatar_url` (text, profile picture URL)
  - `created_at` (timestamptz, account creation time)
  - `updated_at` (timestamptz, last update time)

  ### 2. `social_accounts`
  Connected social media accounts
  - `id` (uuid, primary key)
  - `user_id` (uuid, references profiles)
  - `platform` (text, e.g., 'twitter', 'facebook', 'linkedin', 'instagram')
  - `account_name` (text, display name for the account)
  - `account_handle` (text, @username or handle)
  - `avatar_url` (text, platform profile picture)
  - `is_active` (boolean, whether account is currently connected)
  - `connected_at` (timestamptz, connection timestamp)
  - `created_at` (timestamptz)

  ### 3. `posts`
  Scheduled and published posts
  - `id` (uuid, primary key)
  - `user_id` (uuid, references profiles)
  - `social_account_id` (uuid, references social_accounts)
  - `content` (text, post content)
  - `media_urls` (jsonb, array of media URLs)
  - `status` (text, 'draft', 'scheduled', 'published', 'failed')
  - `scheduled_for` (timestamptz, when to publish)
  - `published_at` (timestamptz, actual publish time)
  - `platform_post_id` (text, ID from the social platform)
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  ### 4. `post_analytics`
  Analytics and metrics for published posts
  - `id` (uuid, primary key)
  - `post_id` (uuid, references posts)
  - `views` (integer, number of views)
  - `likes` (integer, number of likes)
  - `comments` (integer, number of comments)
  - `shares` (integer, number of shares)
  - `clicks` (integer, number of link clicks)
  - `engagement_rate` (numeric, calculated engagement percentage)
  - `last_updated` (timestamptz, last metrics update)

  ## Security
  - Enable RLS on all tables
  - Users can only access their own data
  - Policies for SELECT, INSERT, UPDATE, DELETE operations
*/

-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL,
  full_name text DEFAULT '',
  avatar_url text DEFAULT '',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Create social_accounts table
CREATE TABLE IF NOT EXISTS social_accounts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  platform text NOT NULL CHECK (platform IN ('twitter', 'facebook', 'linkedin', 'instagram', 'threads', 'tiktok')),
  account_name text NOT NULL,
  account_handle text NOT NULL,
  avatar_url text DEFAULT '',
  is_active boolean DEFAULT true,
  connected_at timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE social_accounts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own social accounts"
  ON social_accounts FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own social accounts"
  ON social_accounts FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own social accounts"
  ON social_accounts FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own social accounts"
  ON social_accounts FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Create posts table
CREATE TABLE IF NOT EXISTS posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  social_account_id uuid NOT NULL REFERENCES social_accounts(id) ON DELETE CASCADE,
  content text NOT NULL,
  media_urls jsonb DEFAULT '[]'::jsonb,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'scheduled', 'published', 'failed')),
  scheduled_for timestamptz,
  published_at timestamptz,
  platform_post_id text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE posts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own posts"
  ON posts FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own posts"
  ON posts FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own posts"
  ON posts FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own posts"
  ON posts FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Create post_analytics table
CREATE TABLE IF NOT EXISTS post_analytics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id uuid NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  views integer DEFAULT 0,
  likes integer DEFAULT 0,
  comments integer DEFAULT 0,
  shares integer DEFAULT 0,
  clicks integer DEFAULT 0,
  engagement_rate numeric DEFAULT 0,
  last_updated timestamptz DEFAULT now(),
  UNIQUE(post_id)
);

ALTER TABLE post_analytics ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view analytics for own posts"
  ON post_analytics FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM posts
      WHERE posts.id = post_analytics.post_id
      AND posts.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert analytics for own posts"
  ON post_analytics FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM posts
      WHERE posts.id = post_analytics.post_id
      AND posts.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update analytics for own posts"
  ON post_analytics FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM posts
      WHERE posts.id = post_analytics.post_id
      AND posts.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM posts
      WHERE posts.id = post_analytics.post_id
      AND posts.user_id = auth.uid()
    )
  );

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_social_accounts_user_id ON social_accounts(user_id);
CREATE INDEX IF NOT EXISTS idx_posts_user_id ON posts(user_id);
CREATE INDEX IF NOT EXISTS idx_posts_status ON posts(status);
CREATE INDEX IF NOT EXISTS idx_posts_scheduled_for ON posts(scheduled_for);
CREATE INDEX IF NOT EXISTS idx_post_analytics_post_id ON post_analytics(post_id);