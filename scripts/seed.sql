-- ChangeFlow Seed Data
-- Run this after applying the migration to populate dev/demo data.
-- This requires at least one user in auth.users.
-- Usage:
--   1. Create a user via Supabase Auth (email: james.wilson@meridian.co.uk)
--   2. Note the user's UUID
--   3. Replace 'USER_UUID_HERE' below with the real UUID
--   4. Run this script against your Supabase database

-- ============================================================================
-- INSTRUCTIONS: Replace these UUIDs with real auth.users IDs after sign-up
-- ============================================================================
-- For development, create these users in your Supabase dashboard:
--   james.wilson@meridian.co.uk  (User 1 - Project Manager)
--   sarah.chen@meridian.co.uk    (User 2 - Commercial Manager)
--   mike.thompson@structura.co.uk (User 3 - Engineer)
--   emma.davis@arcdesign.co.uk   (User 4 - Engineer)
--   raj.patel@meridian.co.uk     (User 5 - QS)

-- ============================================================================
-- NOTE: This script uses placeholder UUIDs. In a real setup, replace them
-- with actual auth.users UUIDs after creating users via Supabase Auth.
-- For now, use the mock data mode (NEXT_PUBLIC_USE_MOCK_DATA=true).
-- ============================================================================

-- Organisations
INSERT INTO organisations (id, name, type) VALUES
  ('11111111-0000-0000-0000-000000000001', 'Meridian Construction Ltd', 'gc'),
  ('11111111-0000-0000-0000-000000000002', 'Structura Engineering', 'consultant'),
  ('11111111-0000-0000-0000-000000000003', 'Arc Design Studio', 'consultant');

-- Projects
INSERT INTO projects (id, name, description, contract_type, value, status, start_date, expected_completion) VALUES
  (
    '22222222-0000-0000-0000-000000000001',
    'King''s Cross Station Redevelopment',
    'Major refurbishment of the eastern concourse including structural steel modifications, new cladding systems, and MEP upgrades. NEC4 Option C target cost contract.',
    'NEC',
    45000000,
    'active',
    '2024-03-01',
    '2026-09-30'
  ),
  (
    '22222222-0000-0000-0000-000000000002',
    'Battersea Residential Tower',
    'New-build 32-storey residential tower with commercial podium. JCT Design & Build 2016.',
    'JCT',
    78000000,
    'active',
    '2024-06-01',
    '2027-03-31'
  ),
  (
    '22222222-0000-0000-0000-000000000003',
    'Manchester Arena Fit-Out',
    'Interior fit-out and M&E installation for new hospitality suites.',
    'NEC',
    12000000,
    'on_hold',
    '2024-09-01',
    '2025-06-30'
  );

-- Project Organisations
INSERT INTO project_organisations (project_id, organisation_id, relationship) VALUES
  ('22222222-0000-0000-0000-000000000001', '11111111-0000-0000-0000-000000000001', 'gc'),
  ('22222222-0000-0000-0000-000000000001', '11111111-0000-0000-0000-000000000002', 'consultant'),
  ('22222222-0000-0000-0000-000000000001', '11111111-0000-0000-0000-000000000003', 'consultant'),
  ('22222222-0000-0000-0000-000000000002', '11111111-0000-0000-0000-000000000001', 'gc'),
  ('22222222-0000-0000-0000-000000000003', '11111111-0000-0000-0000-000000000001', 'gc');

-- Design Changes (for King's Cross project)
INSERT INTO design_changes (id, project_id, title, description, change_type, source, priority, status, affected_trades, drawing_references, cost_impact_estimate, time_impact_days, nec_compensation_event, jct_variation, created_at, updated_at, submitted_at) VALUES
  (
    '33333333-0000-0000-0000-000000000001',
    '22222222-0000-0000-0000-000000000001',
    'Revised steel connection details at Grid F-7',
    'Architect has issued revised connection details for the primary steel frame at grid intersection F-7.',
    'design_revision', 'architect', 'critical', 'under_review',
    ARRAY['Structural Steel', 'Connections'],
    ARRAY['S-101 Rev C', 'S-102 Rev B'],
    85000, 14, true, false,
    '2024-11-01T10:30:00Z', '2024-11-15T14:20:00Z', '2024-11-02T09:00:00Z'
  ),
  (
    '33333333-0000-0000-0000-000000000002',
    '22222222-0000-0000-0000-000000000001',
    'Client instruction: Additional glazing to south elevation',
    'Client has instructed additional full-height glazing panels to the south elevation, levels 3-5.',
    'client_instruction', 'client', 'high', 'approved',
    ARRAY['Glazing', 'Curtain Walling', 'Structural Steel'],
    ARRAY['A-301 Rev D', 'A-302 Rev B'],
    320000, 21, true, false,
    '2024-10-15T08:00:00Z', '2024-11-20T16:45:00Z', '2024-10-16T09:00:00Z'
  ),
  (
    '33333333-0000-0000-0000-000000000003',
    '22222222-0000-0000-0000-000000000001',
    'RFI Response: Foundation pile cap dimensions',
    'Response received to RFI-042 regarding pile cap dimensions at the eastern wing.',
    'rfi_response', 'contractor', 'medium', 'submitted',
    ARRAY['Piling', 'Concrete', 'Rebar'],
    ARRAY['F-101 Rev E'],
    45000, 5, false, false,
    '2024-11-10T11:00:00Z', '2024-11-10T11:00:00Z', '2024-11-10T14:00:00Z'
  ),
  (
    '33333333-0000-0000-0000-000000000004',
    '22222222-0000-0000-0000-000000000001',
    'Value engineering: Replace copper cladding with anodised aluminium',
    'Proposal to substitute copper rainscreen cladding with anodised aluminium. Estimated saving of £180,000.',
    'value_engineering', 'contractor', 'medium', 'draft',
    ARRAY['Cladding', 'Rainscreen'],
    ARRAY['A-401 Rev A'],
    -180000, 0, false, false,
    '2024-11-18T09:30:00Z', '2024-11-18T09:30:00Z', NULL
  ),
  (
    '33333333-0000-0000-0000-000000000005',
    '22222222-0000-0000-0000-000000000001',
    'Error correction: Clashing M&E services at Level 2 ceiling void',
    'Coordination clash detected between HVAC ductwork and sprinkler main.',
    'error_correction', 'subcontractor', 'high', 'rejected',
    ARRAY['HVAC', 'Sprinklers', 'Ceiling'],
    ARRAY['M-201 Rev C', 'SP-101 Rev B'],
    12000, 3, false, false,
    '2024-11-05T15:00:00Z', '2024-11-12T10:00:00Z', '2024-11-06T09:00:00Z'
  );

-- Change Comments
INSERT INTO change_comments (design_change_id, user_id, comment_text, created_at) VALUES
  ('33333333-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'Revised connection details issued as per structural calc ref SC-2024-0847.', '2024-11-01T10:35:00Z'),
  ('33333333-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'Received. Forwarding to steel subcontractor for programme impact assessment.', '2024-11-01T14:00:00Z'),
  ('33333333-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'Cost assessment underway. Preliminary estimate at £85k including abortive work.', '2024-11-04T09:15:00Z');

-- Note: For full seed data with proper user references, use the mock data mode.
-- The mock data in src/server/mock-data.ts provides a complete dataset for development.
