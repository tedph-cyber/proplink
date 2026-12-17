-- =====================================================
-- Soft delete + security hardening
--
-- Run this in the Supabase SQL Editor.
-- Deletes are replaced with is_deleted + deleted_at flags.
-- Hard deletes from app clients are revoked.
-- =====================================================

-- -----------------------------------------------------
-- 1. Soft delete columns
-- -----------------------------------------------------
ALTER TABLE profiles
  ADD COLUMN IF NOT EXISTS is_deleted BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ;

ALTER TABLE properties
  ADD COLUMN IF NOT EXISTS is_deleted BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ;

ALTER TABLE property_media
  ADD COLUMN IF NOT EXISTS is_deleted BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ;

ALTER TABLE blog_posts
  ADD COLUMN IF NOT EXISTS is_deleted BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ;

CREATE INDEX IF NOT EXISTS idx_profiles_is_deleted ON profiles(is_deleted);
CREATE INDEX IF NOT EXISTS idx_properties_is_deleted ON properties(is_deleted);
CREATE INDEX IF NOT EXISTS idx_property_media_is_deleted ON property_media(is_deleted);
CREATE INDEX IF NOT EXISTS idx_blog_posts_is_deleted ON blog_posts(is_deleted);

-- -----------------------------------------------------
-- 2. Hide soft-deleted rows from normal reads
--    Admin ALL policies still let admins inspect records.
-- -----------------------------------------------------
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE properties ENABLE ROW LEVEL SECURITY;
ALTER TABLE property_media ENABLE ROW LEVEL SECURITY;
ALTER TABLE blog_posts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public profiles are viewable by everyone" ON profiles;
CREATE POLICY "Public profiles are viewable by everyone"
  ON profiles FOR SELECT
  USING (is_deleted = false OR auth.uid() = id);

DROP POLICY IF EXISTS "Properties are viewable by everyone" ON properties;
CREATE POLICY "Properties are viewable by everyone"
  ON properties FOR SELECT
  USING (is_deleted = false);

DROP POLICY IF EXISTS "Property media is viewable by everyone" ON property_media;
CREATE POLICY "Property media is viewable by everyone"
  ON property_media FOR SELECT
  USING (is_deleted = false);

DROP POLICY IF EXISTS "Published posts are viewable by everyone" ON blog_posts;
CREATE POLICY "Published posts are viewable by everyone"
  ON blog_posts FOR SELECT
  USING ((status = 'published' OR author_id = auth.uid()) AND is_deleted = false);

-- -----------------------------------------------------
-- 3. Allow owners/admins to soft delete via UPDATE
-- -----------------------------------------------------
DROP POLICY IF EXISTS "Users can update their own profile" ON profiles;
CREATE POLICY "Users can update their own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id AND is_deleted = false);

DROP POLICY IF EXISTS "Admins can update profiles" ON profiles;
CREATE POLICY "Admins can update profiles"
  ON profiles FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = auth.uid() AND p.role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = auth.uid() AND p.role = 'admin'
    )
  );

DROP POLICY IF EXISTS "Property owners can update media" ON property_media;
CREATE POLICY "Property owners can update media"
  ON property_media FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM properties
      WHERE properties.id = property_media.property_id
      AND properties.seller_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM properties
      WHERE properties.id = property_media.property_id
      AND properties.seller_id = auth.uid()
    )
  );

-- -----------------------------------------------------
-- 4. Stop app clients from hard-deleting rows
--    (service_role / dashboard SQL still can if needed)
-- -----------------------------------------------------
REVOKE DELETE ON TABLE profiles FROM anon, authenticated;
REVOKE DELETE ON TABLE properties FROM anon, authenticated;
REVOKE DELETE ON TABLE property_media FROM anon, authenticated;
REVOKE DELETE ON TABLE blog_posts FROM anon, authenticated;

-- -----------------------------------------------------
-- 5. Role escalation guard
-- -----------------------------------------------------
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, role, whatsapp_number, seller_type, company_name, username)
  VALUES (
    NEW.id,
    'seller',
    COALESCE(NEW.raw_user_meta_data->>'whatsapp_number', ''),
    COALESCE(NEW.raw_user_meta_data->>'seller_type', 'individual'),
    NEW.raw_user_meta_data->>'company_name',
    NEW.raw_user_meta_data->>'username'
  )
  ON CONFLICT (id) DO UPDATE SET
    seller_type     = COALESCE(EXCLUDED.seller_type, profiles.seller_type),
    company_name    = COALESCE(EXCLUDED.company_name, profiles.company_name),
    username        = COALESCE(EXCLUDED.username, profiles.username),
    whatsapp_number = CASE
      WHEN EXCLUDED.whatsapp_number = '' THEN profiles.whatsapp_number
      ELSE EXCLUDED.whatsapp_number
    END;
  RETURN NEW;
EXCEPTION
  WHEN OTHERS THEN
    RAISE WARNING 'Error creating profile for user %: %', NEW.id, SQLERRM;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.prevent_profile_role_change()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.role IS DISTINCT FROM OLD.role
     AND auth.uid() IS NOT NULL
     AND auth.role() IS DISTINCT FROM 'service_role' THEN
    RAISE EXCEPTION 'Only service_role can change profile roles';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS prevent_profile_role_change ON profiles;
CREATE TRIGGER prevent_profile_role_change
  BEFORE UPDATE ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.prevent_profile_role_change();
