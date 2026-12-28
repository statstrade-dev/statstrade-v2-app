import React, { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { createClient } from "@supabase/supabase-js";
import { MessageCircle } from "@tamagui/lucide-icons";
import { rpc } from "@statstrade/feature/civic/knowledge-api.jsx";

function Panel({ onClose, children }) {
  const ref = useRef();
  useEffect(() => {
    const el = ref.current;
    el.showModal();
    return () => el.close();
  }, []);
  return createPortal(
    <dialog
      className="clan-panel"
      ref={ref}
      aria-label="Messages"
      onCancel={onClose}
    >
      <header>
        <strong>Messages</strong>
        <button onClick={onClose} aria-label="Close messages">
          ✕
        </button>
      </header>
      {children}
    </dialog>,
    document.body,
  );
}

export default function Inbox({ actor, token, topic }) {
  const [data, setData] = useState(null),
    [open, setOpen] = useState(false);
  const [id, select] = useState(null),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  const [revision, refresh] = React.useReducer((n) => n + 1, 0);
  const request = useCallback(
    (m, signal) => rpc("web_clan_chat", { m }, token, signal),
    [token],
  );
  const room = data?.rooms?.find((r) => r.id === id);
  useEffect(() => {
    if (!token) return;
    const abort = new AbortController();
    let active = true,
      loading = false,
      again = false;
    async function load() {
      if (!active || document.hidden) return;
      if (loading) {
        again = true;
        return;
      }
      loading = true;
      try {
        const next = await request({ op: "inbox" }, abort.signal);
        if (active) {
          setData(next);
          if (!next.enabled) {
            select(null);
            setOpen(false);
          }
        }
      } catch (e) {
        if (active) setError("Unable to refresh messages. Retrying…");
      } finally {
        loading = false;
        if (again) {
          again = false;
          load();
        }
      }
    }
    load();
    const timer = setInterval(load, open ? 7000 : 30000);
    document.addEventListener("visibilitychange", load);
    return () => {
      active = false;
      abort.abort();
      clearInterval(timer);
      document.removeEventListener("visibilitychange", load);
    };
  }, [request, revision, open]);
  useEffect(() => {
    if (!data?.enabled || !token) return;
    const client = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
      { accessToken: async () => token },
    );
    const channel = client
      .channel("User:" + actor, { config: { private: true } })
      .on("broadcast", { event: "clan-change" }, () => refresh())
      .subscribe();
    return () => {
      client.removeChannel(channel).finally(() => client.realtime.disconnect());
    };
  }, [actor, token, data?.enabled]);
  async function act(op, fields = {}) {
    if (busy) return false;
    setBusy(true);
    setError("");
    try {
      const result = await request({ op, ...fields });
      if (result.enabled === false) {
        setData(result);
        return false;
      }
      if (["create", "direct"].includes(op)) select(result.room);
      refresh();
      return true;
    } catch (e) {
      setError(e.message);
      return false;
    } finally {
      setBusy(false);
    }
  }
  if (!data?.enabled) return null;
  const count = data.rooms.reduce(
    (sum, r) => sum + (r.muted ? 0 : r.unread),
    data.invites.length,
  );
  const leader = ["owner", "admin"].includes(data.role);
  const full = data.clan && data.members.length >= data.capacity;
  const founding = !data.clan && !data.home;
  const inputLabel = data.clan
    ? "Member handle"
    : founding
      ? "Settlement name"
      : "Clan name";
  const close = () => {
    setOpen(false);
    select(null);
    setError("");
  };
  return (
    <>
      <button
        type="button"
        className="st-secondary-button"
        title="Messages"
        aria-label={"Messages, " + count + " unread"}
        onClick={() => setOpen(true)}
      >
        <MessageCircle size={18} />
        {count > 0 && <b>{count}</b>}
      </button>
      {open && (
        <Panel onClose={close}>
          {error && (
            <div role="alert">
              {error}{" "}
              <button
                onClick={() => {
                  setError("");
                  refresh();
                }}
              >
                Retry refresh
              </button>
            </div>
          )}
          {room ? (
            <Thread
              key={id}
              {...{
                room,
                request,
                act,
                topic,
                leader,
                busy,
                revision,
                refresh,
                setError,
              }}
              back={() => {
                select(null);
                setError("");
              }}
            />
          ) : (
            <div className="clan-list">
              {data.invites.map((i) => (
                <section key={i.id}>
                  <h3>Invitation · {i.name}</h3>
                  <button
                    disabled={busy || !!data.clan}
                    onClick={() => act("accept", { id: i.id })}
                  >
                    Join clan
                  </button>
                  <button
                    disabled={busy}
                    onClick={() => act("decline", { id: i.id })}
                  >
                    Decline
                  </button>
                </section>
              ))}
              {data.rooms.length > 0 && (
                <section>
                  <h3>Conversations</h3>
                  {data.rooms.map((r) => (
                    <button
                      key={r.id}
                      className="clan-row"
                      onClick={() => select(r.id)}
                    >
                      <span>
                        {r.group ? "Clan · " : "@"}
                        {r.name}
                      </span>
                      <small>
                        {r.muted ? "Muted " : ""}
                        {r.unread > 0 ? r.unread + " unread" : "›"}
                      </small>
                    </button>
                  ))}
                </section>
              )}
              <section>
                {data.clan ? (
                  <>
                    <h3>
                      {data.clan} · {data.settlement}
                    </h3>
                    <p>
                      Town Hall level {data.hallLevel} · {data.members.length} /{" "}
                      {data.capacity} players
                    </p>
                    {full && (
                      <aside>
                        This clan is full. A player must leave or the settlement
                        must unlock more places before anyone else can join.
                      </aside>
                    )}
                  </>
                ) : founding ? (
                  <>
                    <h3>Found a settlement</h3>
                    <p>
                      Your settlement starts with a level 1 Town Hall. You can
                      then create a clan here or join another clan by
                      invitation.
                    </p>
                  </>
                ) : (
                  <>
                    <h3>
                      {data.home} · Town Hall level {data.homeHall}
                    </h3>
                    <p>
                      {data.hostsClan
                        ? "This settlement already hosts a clan."
                        : data.homeHall
                          ? "Create a clan based in this settlement."
                          : "Build a Town Hall to unlock clan creation."}
                    </p>
                  </>
                )}
                {(data.clan
                  ? leader && !full
                  : founding || (data.homeHall > 0 && !data.hostsClan)) && (
                  <form
                    key={inputLabel}
                    onSubmit={async (e) => {
                      e.preventDefault();
                      const form = e.currentTarget;
                      if (
                        await act(
                          data.clan ? "invite" : founding ? "found" : "create",
                          {
                            body: form.elements.valueText.value
                              .trim()
                              .replace(/^@/, ""),
                          },
                        )
                      ) {
                        form.reset();
                        if (data.clan) setError("Invitation sent.");
                      }
                    }}
                  >
                    <input
                      name="valueText"
                      aria-label={inputLabel}
                      required
                      maxLength={48}
                      placeholder={data.clan ? "@handle" : inputLabel}
                    />
                    <button className="primary" disabled={busy}>
                      {data.clan
                        ? "Invite"
                        : founding
                          ? "Found settlement"
                          : "Create clan"}
                    </button>
                  </form>
                )}
                {data.members.map((m) => (
                  <div className="clan-row" key={m.id}>
                    <span>
                      @{m.handle} <small>{m.role}</small>
                    </span>
                    {actor !== m.id && (
                      <div>
                        <button
                          disabled={busy}
                          onClick={() => act("direct", { peer: m.id })}
                        >
                          Message
                        </button>
                        {leader && m.role !== "owner" && (
                          <select
                            aria-label={"Manage " + m.handle}
                            value=""
                            disabled={busy}
                            onChange={(e) => {
                              const op = e.target.value;
                              if (
                                op &&
                                confirm(
                                  e.target.selectedOptions[0].text +
                                    " · @" +
                                    m.handle +
                                    "?",
                                )
                              )
                                act(op, { peer: m.id });
                            }}
                          >
                            <option value="">Manage</option>
                            {data.role === "owner" && (
                              <option
                                value={
                                  m.role === "admin" ? "demote" : "promote"
                                }
                              >
                                {m.role === "admin"
                                  ? "Make member"
                                  : "Make admin"}
                              </option>
                            )}
                            {data.role === "owner" && (
                              <option value="transfer">
                                Transfer ownership
                              </option>
                            )}
                            {(data.role === "owner" || m.role === "member") && (
                              <option value="remove">Remove</option>
                            )}
                          </select>
                        )}
                      </div>
                    )}
                  </div>
                ))}
                {data.clan && data.role !== "owner" && (
                  <button
                    disabled={busy}
                    onClick={() =>
                      confirm("Leave this clan and lose access to its chat?") &&
                      act("leave")
                    }
                  >
                    Leave clan
                  </button>
                )}
              </section>
            </div>
          )}
        </Panel>
      )}
    </>
  );
}

function Thread({
  room,
  request,
  act,
  topic,
  leader,
  busy,
  revision,
  refresh,
  setError,
  back,
}) {
  const [page, setPage] = useState(null),
    [before, setBefore] = useState(null);
  const [body, write] = useState(""),
    [reply, setReply] = useState(null),
    [share, setShare] = useState(false);
  const retry = useRef({}),
    log = useRef(),
    seen = useRef();
  useEffect(() => {
    let active = true,
      loading = false;
    const abort = new AbortController();
    async function load() {
      if (document.hidden || loading) return;
      loading = true;
      try {
        const result = await request(
          { op: "history", room: room.id, before },
          abort.signal,
        );
        if (!active) return;
        if (!result.messages) {
          setPage(null);
          refresh();
          return;
        }
        setPage(result);
        const latest = result.messages[0]?.id;
        if (
          !before &&
          latest &&
          latest !== seen.current &&
          document.hasFocus() &&
          !document.hidden
        ) {
          await request(
            { op: "read", room: room.id, id: latest },
            abort.signal,
          );
          if (active) {
            seen.current = latest;
            refresh();
          }
        }
      } catch (e) {
        if (active) {
          setPage(null);
          setError(e.message);
        }
      } finally {
        loading = false;
      }
    }
    load();
    const timer = setInterval(load, 5000);
    window.addEventListener("focus", load);
    return () => {
      active = false;
      abort.abort();
      clearInterval(timer);
      window.removeEventListener("focus", load);
    };
  }, [request, room.id, before, revision]);
  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [page?.messages[0]?.id]);
  const command = (op, args) => act(op, { room: room.id, ...args });
  async function send(e) {
    e.preventDefault();
    if (!body.trim()) return;
    const fields = {
      body: body.trim(),
      reply: reply?.id,
      topic: share ? topic : null,
    };
    const key = JSON.stringify(fields);
    if (retry.current.key !== key)
      retry.current = { key, id: crypto.randomUUID() };
    if (await command("send", { ...fields, id: retry.current.id })) {
      retry.current = {};
      write("");
      setReply(null);
      setShare(false);
      setBefore(null);
    }
  }
  return (
    <>
      <div className="clan-row">
        <button onClick={back}>‹ Inbox</button>
        <strong>{room.name}</strong>
        <button
          disabled={busy}
          onClick={() => command("mute", { value: !room.muted })}
        >
          {room.muted ? "Unmute" : "Mute"}
        </button>
        {!room.group && page && (
          <button
            disabled={busy}
            onClick={() => command(page.blocked ? "unblock" : "block")}
          >
            {page.blocked ? "Unblock" : "Block"}
          </button>
        )}
      </div>
      {page?.pin && <aside>Announcement · {page.pin}</aside>}
      <div className="clan-list" ref={log}>
        {!page ? (
          "Loading conversation…"
        ) : (
          <>
            {page.messages.length === 50 && (
              <button onClick={() => setBefore(page.messages.at(-1).position)}>
                Older messages
              </button>
            )}
            {page.messages.length === 0 && (
              <p>
                {before ? "No earlier messages." : "Start the conversation."}
              </p>
            )}
            {page.messages
              .slice()
              .reverse()
              .map((x) => (
                <article key={x.id} className={x.mine ? "mine" : ""}>
                  <small>
                    {x.mine ? "You" : "@" + x.author} ·{" "}
                    {new Date(x.time).toLocaleString("en-AU", {
                      dateStyle: "short",
                      timeStyle: "short",
                    })}
                  </small>
                  {x.reply && <blockquote>{x.reply}</blockquote>}
                  <p>{x.body}</p>
                  {x.topic && (
                    <a href={"/topics/" + x.topic}>View forecast ↗</a>
                  )}
                  {page.canPost && (
                    <button onClick={() => setReply(x)}>Reply</button>
                  )}
                  {leader && room.group && (
                    <button
                      disabled={busy}
                      onClick={() =>
                        command("pin", { id: x.id, value: !x.pinned })
                      }
                    >
                      {x.pinned ? "Unpin" : "Pin"}
                    </button>
                  )}
                  {!x.mine && (
                    <button
                      disabled={busy}
                      onClick={async () => {
                        const reason = prompt(
                          "Why are you reporting this message? Moderators will see this message and your reason.",
                        );
                        if (
                          reason &&
                          (await command("report", { id: x.id, body: reason }))
                        )
                          setError("Report received.");
                      }}
                    >
                      Report
                    </button>
                  )}
                </article>
              ))}
          </>
        )}
      </div>
      {before && (
        <button onClick={() => setBefore(null)}>Latest messages ↓</button>
      )}
      {page?.canPost ? (
        <footer>
          {reply && (
            <button onClick={() => setReply(null)}>
              Replying to {reply.body.slice(0, 50)} ×
            </button>
          )}
          {topic && (
            <label>
              <input
                type="checkbox"
                checked={share}
                onChange={(e) => setShare(e.target.checked)}
              />{" "}
              Share this Topic
            </label>
          )}
          <form onSubmit={send}>
            <textarea
              required
              maxLength={2000}
              disabled={busy}
              value={body}
              onChange={(e) => write(e.target.value)}
              aria-label="Message"
              placeholder="Write a message…"
            />
            <button className="primary" disabled={busy || !body.trim()}>
              Send
            </button>
          </form>
        </footer>
      ) : (
        page && <aside>This conversation is read-only.</aside>
      )}
    </>
  );
}
