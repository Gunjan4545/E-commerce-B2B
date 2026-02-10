-- Fix vendor joined_at column
UPDATE vendor SET joined_at = NOW() WHERE joined_at IS NULL;