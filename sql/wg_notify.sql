-- Trigger AFTER INSERT
CREATE OR REPLACE FUNCTION notify_wg_add() RETURNS trigger AS $$
BEGIN
  PERFORM pg_notify(
      'wg_peer',
      'add,' || NEW.publicKey || ',' || NEW.vpnIp
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER wg_peer_insert
AFTER INSERT ON sensor_registrations
FOR EACH ROW EXECUTE FUNCTION notify_wg_add();

-- Trigger AFTER DELETE
CREATE OR REPLACE FUNCTION notify_wg_del() RETURNS trigger AS $$
BEGIN
  PERFORM pg_notify('wg_peer', 'del,' || OLD.publicKey);
  RETURN OLD;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER wg_peer_delete
AFTER DELETE ON sensor_registrations
FOR EACH ROW EXECUTE FUNCTION notify_wg_del();
