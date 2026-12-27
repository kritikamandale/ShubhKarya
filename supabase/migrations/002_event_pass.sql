BEGIN;
ALTER TABLE events ADD COLUMN pass_code varchar(40),
 ADD COLUMN milestones jsonb NOT NULL DEFAULT '[]'
 CHECK (jsonb_typeof(milestones)='array' AND milestones <@ '["Planning started","Vendors being finalized","Venue confirmed","Bookings in progress","Event preparation"]'::jsonb);

CREATE FUNCTION sk_code(kind text, day date) RETURNS text LANGUAGE sql VOLATILE AS $$
 SELECT 'SK-' || CASE kind WHEN 'wedding' THEN 'WED' WHEN 'engagement' THEN 'ENG'
 WHEN 'birthday' THEN 'BDY' WHEN 'puja' THEN 'POO' ELSE 'EVT' END
 || '-' || to_char(day,'YY') || '-' || upper(encode(gen_random_bytes(12),'hex'))
$$;

UPDATE events SET pass_code=sk_code(event_type::text,event_date) WHERE pass_code IS NULL;
ALTER TABLE events ALTER COLUMN pass_code SET NOT NULL,
 ADD CONSTRAINT events_pass_code_unique UNIQUE(pass_code),
 ADD CONSTRAINT events_pass_format CHECK(pass_code ~ '^SK-[A-Z]{3}-[0-9]{2}-[0-9A-F]{24}$');

CREATE FUNCTION sk_assign_pass() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF TG_OP='INSERT' THEN
   NEW.pass_code := sk_code(NEW.event_type::text,NEW.event_date);
 ELSIF OLD.pass_code IS DISTINCT FROM NEW.pass_code THEN
   RAISE EXCEPTION 'Permanent Event ID';
 END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER sk_permanent_pass BEFORE INSERT OR UPDATE ON events
 FOR EACH ROW EXECUTE FUNCTION sk_assign_pass();

-- Repair template JSON double encoding from the original create handler.
DO $$
DECLARE col text;
BEGIN
 FOREACH col IN ARRAY ARRAY['checklist','timeline','metadata'] LOOP
   EXECUTE format('UPDATE events SET %1$I=(%1$I #>> ''{}'')::jsonb WHERE jsonb_typeof(%1$I)=''string'' AND left(%1$I #>> ''{}'',1) IN (''['',''{'')',col);
 END LOOP;
END $$;
COMMIT;