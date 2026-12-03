CREATE OR REPLACE FUNCTION pg_temp.assert(ok boolean,message text) RETURNS void LANGUAGE plpgsql AS $$ BEGIN IF ok IS DISTINCT FROM true THEN RAISE EXCEPTION 'FAIL: %',message; END IF; RAISE NOTICE 'ST_ASSERT:%',message; END $$;
\set ON_ERROR_STOP on
BEGIN;
CREATE SCHEMA IF NOT EXISTS stats_fn_web;
CREATE SCHEMA IF NOT EXISTS stats_rpc;
\ir ../../../resources/statsdb/web-main/instagram-webhook.sql
\ir ../../../resources/statsdb/web-main/instagram-commands.sql
\ir ../../../resources/statsdb/web-main/instagram-menu.sql
\ir ../../../resources/statsdb/web-main/instagram-shared-commands.sql
\ir ../../../resources/statsdb/web-main/instagram-shared-command-format.sql
SET LOCAL ROLE service_role;
DO $$
DECLARE item record; reply text; stamp bigint=(extract(epoch FROM clock_timestamp())*1000)::bigint; n integer=0; jobs jsonb; total integer=0;
BEGIN
 FOR item IN SELECT * FROM (VALUES
  ('/help','Welcome to Statstrade'),('/menu','Welcome to Statstrade'),('help','Welcome to Statstrade'),
  ('/help ACCOUNT','not available'),('/help diagnostics','/echo <text>'),('/help bad','Help topics:'),
  ('/site','https://statstrade.com.au'),('/privacy','https://statstrade.com.au/data-deletion'),
  ('/connect','No account link'),('/status','No account link'),('/cancel','No account link'),('/disconnect','No account link'),
  ('/ping','Pong!'),('/ping argument','Usage: /ping'),('/echo','Usage: /echo'),('/echo exact  text','exact  text'),
  ('/other','recognise'),(E'/site\n/cancel','one command at a time')) AS cases(input,expected)
 LOOP
  reply=stats_fn_web.instagram_shared_reply(item.input);
  IF position(item.expected in reply)=0 OR octet_length(reply)>1000 THEN RAISE EXCEPTION 'Unexpected command response for %: %',item.input,reply; END IF;
  n=n+1;
  PERFORM stats_rpc.web_instagram_events('831','832',jsonb_build_array(jsonb_build_object('key','shared:'||n,'kind','message','data',jsonb_build_object('sender_id',(900+n)::text,'timestamp',stamp,'text',item.input))));
 END LOOP;
 PERFORM pg_temp.assert(NOT (position(chr(10) in stats_fn_web.instagram_shared_reply('/help'))=0 OR position(chr(92)||'n' in stats_fn_web.instagram_shared_reply('/help'))>0),'Menu must contain real line breaks');
 PERFORM pg_temp.assert(NOT (stats_fn_web.instagram_shared_reply('/privacy') IS DISTINCT FROM E'Statstrade privacy: https://statstrade.com.au/privacy\nData deletion instructions: https://statstrade.com.au/data-deletion'
 OR stats_fn_web.instagram_shared_reply('/help diagnostics') IS DISTINCT FROM E'/ping — Check that Statstrade is responding\n/echo <text> — Send your text back\nDo not include passwords or private information.'
 OR stats_fn_web.instagram_shared_reply('/connect') IS DISTINCT FROM E'Member account linking is not available in this chat yet. No account link or connection code was changed.\nYou can still use /help and /site.'),'Multiline replies must preserve their exact text and line breaks');
 PERFORM pg_temp.assert(NOT (stats_fn_web.instagram_shared_reply('/echo '||repeat('x',1001)) NOT LIKE '%1,000 UTF-8 bytes%'),'echo limit');
 LOOP
  jobs=stats_rpc.web_instagram_dm_claim('831','832',clock_timestamp()-interval '10 minutes',clock_timestamp()-interval '1 minute');
  total=total+jsonb_array_length(jobs);EXIT WHEN jsonb_array_length(jobs)=0;
 END LOOP;
 IF total<>n THEN RAISE EXCEPTION 'Some shared commands did not dispatch: %/%',total,n; END IF;
 PERFORM pg_temp.assert(NOT ((SELECT count(*) FROM stats_fn_web.instagram_reply WHERE app_id='831')<>n),'Duplicate reply reservation');
 PERFORM pg_temp.assert(NOT (stats_rpc.web_instagram_dm_claim('831','832',clock_timestamp()-interval '10 minutes',clock_timestamp()-interval '1 minute')<>'[]'::jsonb),'Duplicate dispatch');
END $$;
RESET ROLE;
SET LOCAL ROLE anon;
DO $$ BEGIN
 BEGIN PERFORM stats_fn_web.instagram_shared_reply('/help'); RAISE EXCEPTION 'anon command access'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
RESET ROLE;
SET LOCAL ROLE authenticated;
DO $$ BEGIN
 BEGIN PERFORM stats_rpc.web_instagram_dm_claim('831','832',clock_timestamp(),NULL); RAISE EXCEPTION 'member dispatch access'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
RESET ROLE;
ROLLBACK;
