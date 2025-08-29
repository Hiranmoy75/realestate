-- Create recommended_properties table
CREATE TABLE IF NOT EXISTS recommended_properties (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id UUID NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  recommendation_score DECIMAL(3,2) DEFAULT 0.0,
  reason TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_recommended_properties_user_id ON recommended_properties(user_id);
CREATE INDEX IF NOT EXISTS idx_recommended_properties_property_id ON recommended_properties(property_id);
CREATE INDEX IF NOT EXISTS idx_recommended_properties_score ON recommended_properties(recommendation_score DESC);

-- Enable RLS
ALTER TABLE recommended_properties ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
CREATE POLICY "Users can view all recommended properties" ON recommended_properties
  FOR SELECT USING (true);

CREATE POLICY "Users can insert their own recommendations" ON recommended_properties
  FOR INSERT WITH CHECK (auth.uid() = user_id OR user_id IS NULL);

CREATE POLICY "Users can update their own recommendations" ON recommended_properties
  FOR UPDATE USING (auth.uid() = user_id OR user_id IS NULL);

-- Insert sample recommended properties
INSERT INTO recommended_properties (property_id, recommendation_score, reason) 
SELECT 
  p.id,
  ROUND((RANDOM() * 2 + 3)::numeric, 2) as recommendation_score,
  CASE 
    WHEN RANDOM() < 0.3 THEN 'Trending in your area'
    WHEN RANDOM() < 0.6 THEN 'Perfect for your budget'
    ELSE 'Highly rated by similar users'
  END as reason
FROM properties p
ORDER BY RANDOM()
LIMIT 8;
