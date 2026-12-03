CREATE OR REPLACE FUNCTION pg_temp.assert(ok boolean,message text) RETURNS void LANGUAGE plpgsql AS $$ BEGIN IF ok IS DISTINCT FROM true THEN RAISE EXCEPTION 'FAIL: %',message; END IF; RAISE NOTICE 'ST_ASSERT:%',message; END $$;
\set ON_ERROR_STOP on
BEGIN;
CREATE SCHEMA IF NOT EXISTS stats_fn_web;
CREATE SCHEMA IF NOT EXISTS stats_rpc;
\ir ../../../resources/statsdb/web-main/instagram-connection.sql
GRANT USAGE ON SCHEMA stats_fn_web,stats_rpc TO service_role;
SET LOCAL ROLE service_role;
DO $$
DECLARE r jsonb;
BEGIN
 r:=stats_rpc.web_instagram_oauth_begin(repeat('a',64),repeat('b',64),repeat('c',64),'1144842521271734','1072833352481481','statstrade.com.au',clock_timestamp()+interval '10 minutes');
 PERFORM pg_temp.assert(NOT (r->>'created'<>'true'),'intent was not created');
 r:=stats_rpc.web_instagram_oauth_begin(repeat('a',64),repeat('d',64),repeat('c',64),'1144842521271734','1072833352481481','statstrade.com.au',clock_timestamp()+interval '10 minutes');
 PERFORM pg_temp.assert(NOT (r->>'created'<>'false'),'ticket replay accepted');
 r:=stats_rpc.web_instagram_oauth_consume(repeat('b',64),repeat('d',64),'1144842521271734','1072833352481481','statstrade.com.au');
 PERFORM pg_temp.assert(NOT (r->>'accepted'<>'false'),'wrong browser accepted');
 r:=stats_rpc.web_instagram_oauth_consume(repeat('b',64),repeat('c',64),'1144842521271734','1072833352481481','statstrade.com.au');
 PERFORM pg_temp.assert(NOT (r->>'accepted'<>'true'),'valid state rejected');
 r:=stats_rpc.web_instagram_oauth_consume(repeat('b',64),repeat('c',64),'1144842521271734','1072833352481481','statstrade.com.au');
 PERFORM pg_temp.assert(NOT (r->>'accepted'<>'false'),'callback replay accepted');
 PERFORM stats_rpc.web_instagram_connection_save('1144842521271734','99999999999999999999','statstrade.com.au','v1.iv.ciphertext.tag',NULL,'["instagram_basic","instagram_manage_comments","instagram_manage_messages"]');
 r:=stats_rpc.web_instagram_connection_get('1144842521271734');
 PERFORM pg_temp.assert(NOT (r->>'username'<>'statstrade.com.au'),'connection not stored');
 BEGIN
  PERFORM stats_rpc.web_instagram_connection_save('1144842521271734','99999999999999999998','statstrade.com.au','v1.iv.ciphertext.tag',NULL,'[]');
  RAISE EXCEPTION 'account replacement accepted';
 EXCEPTION WHEN invalid_parameter_value THEN NULL;
 END;
END $$;
RESET ROLE;
SET LOCAL ROLE authenticated;
DO $$ BEGIN
 BEGIN
  PERFORM stats_rpc.web_instagram_connection_get('1144842521271734');
  RAISE EXCEPTION 'browser can read credential';
 EXCEPTION WHEN insufficient_privilege THEN NULL;
 END;
 BEGIN
  PERFORM stats_rpc.web_instagram_oauth_begin(repeat('1',64),repeat('2',64),repeat('3',64),'1','2','attacker',clock_timestamp()+interval '5 minutes');
  RAISE EXCEPTION 'browser can create intent';
 EXCEPTION WHEN insufficient_privilege THEN NULL;
 END;
END $$;
RESET ROLE;
ROLLBACK;
