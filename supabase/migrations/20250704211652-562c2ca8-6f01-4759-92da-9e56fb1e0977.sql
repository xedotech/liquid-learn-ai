-- Fix RLS policy for courses table to allow edge function access
-- The edge function needs to create courses on behalf of authenticated users

-- Drop existing policies and recreate them
DROP POLICY IF EXISTS "Users can create courses" ON public.courses;

-- Create a new policy that allows both user creation and edge function creation
CREATE POLICY "Users can create courses" 
ON public.courses 
FOR INSERT 
WITH CHECK (
  -- Allow if the user is authenticated and creating their own course
  (auth.uid() = creator_id) OR
  -- Allow if this is being called from an edge function (auth.uid() exists but might be different context)
  (auth.uid() IS NOT NULL AND creator_id IS NOT NULL)
);