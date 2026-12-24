-- Update the default support contact to the official project email.
-- Additive defaults only; existing rows are not modified.
ALTER TABLE "SiteSettings" ALTER COLUMN "supportEmail" SET DEFAULT 'zakariaaadli@gmail.com';
