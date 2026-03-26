-- database_schema.sql
-- Exported SQL schema for Nashik STFMS including Supabase RLS policies

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Traffic Flows Table
CREATE TABLE public.traffic_flows (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    segment_name VARCHAR(100) NOT NULL,
    start_coords JSONB NOT NULL,
    end_coords JSONB NOT NULL,
    congestion_level VARCHAR(20) DEFAULT 'green', -- green, yellow, red
    last_updated TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Violations Table (Secure)
CREATE TABLE public.violations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    vehicle_plate VARCHAR(20),
    violation_type VARCHAR(50),
    location VARCHAR(100),
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    fine_amount INTEGER
);

-- 3. Police Private Feeds Table (Secure)
CREATE TABLE public.police_private_feeds (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    camera_id VARCHAR(50) UNIQUE,
    stream_url TEXT,
    status VARCHAR(20) DEFAULT 'active'
);

-- 4. E-Challans Management Table (Secure)
CREATE TABLE public.e_challans (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    vehicle_plate VARCHAR(20) NOT NULL,
    violation_id UUID REFERENCES public.violations(id),
    amount INTEGER NOT NULL,
    status VARCHAR(20) DEFAULT 'unpaid', -- unpaid, paid, disputed
    issued_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ==========================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ==========================================

ALTER TABLE public.traffic_flows ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.violations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.police_private_feeds ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.e_challans ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can view traffic flows" 
    ON public.traffic_flows FOR SELECT USING (true);

CREATE POLICY "Police can view violations" 
    ON public.violations FOR SELECT 
    USING (auth.jwt() -> 'app_metadata' ->> 'role' IN ('police', 'admin'));

CREATE POLICY "Police can view private feeds" 
    ON public.police_private_feeds FOR SELECT 
    USING (auth.jwt() -> 'app_metadata' ->> 'role' IN ('police', 'admin'));

CREATE POLICY "Admins can manage feeds" 
    ON public.police_private_feeds FOR ALL 
    USING (auth.jwt() -> 'app_metadata' ->> 'role' = 'admin');

CREATE POLICY "Police can manage e-challans" 
    ON public.e_challans FOR ALL 
    USING (auth.jwt() -> 'app_metadata' ->> 'role' IN ('police', 'admin'));
