-- Sólo QA. Sin cambios retrospectivos sobre el consentimiento existente.
ALTER TABLE phone_leads ALTER COLUMN consent SET DEFAULT FALSE;
