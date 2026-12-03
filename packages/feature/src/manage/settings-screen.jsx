import React from 'react'

import * as messaging from '@statstrade/feature/manage/messaging.jsx'

import * as spending from '@statstrade/feature/reputation/spending-settings.jsx'

import * as page_api from '@statstrade/edge/substrate/page-api.jsx'

import * as threads from '@statstrade/feature/reputation/threads-publish.jsx'

// statstrade-web.feature.manage.settings-screen/Tabs [6] 
export var Tabs = [
  "General",
  "Visibility",
  "Points bank",
  "Team",
  "API keys",
  "Messaging"
];

// statstrade-web.feature.manage.settings-screen/SettingsStyles [7] 
export var SettingsStyles = ".st-settings{max-width:1040px;margin:auto;padding:28px;font-size:13px}.st-settings h1{font-size:28px}.st-settings h2{font-size:19px}.st-settings nav,.st-settings-actions{display:flex;gap:10px;flex-wrap:wrap;margin:20px 0}.st-settings-form{display:grid;gap:16px}.st-settings-field{display:grid;gap:6px}.st-settings input:not([type=checkbox]),.st-settings textarea,.st-settings select{padding:10px;border:1px solid var(--st-border,#aac6c5);border-radius:6px;background:transparent;color:inherit;max-width:100%;width:100%;box-sizing:border-box}.st-settings textarea{min-height:100px}.st-settings table{width:100%;border-collapse:collapse}.st-settings td,.st-settings th{text-align:left;padding:12px;border-bottom:1px solid #aac6c5}.st-settings .st-table-wrap{overflow:auto}.st-settings code{overflow-wrap:anywhere}.st-settings button:not([class]){border:1px solid #aac6c5;border-radius:6px;padding:8px 12px;background:transparent;color:inherit;font:inherit;cursor:pointer}.st-settings button:disabled{opacity:.5}.st-settings form>label{display:block;margin:10px 0}@media(max-width:600px){.st-settings{padding:16px}}";

// statstrade-web.feature.manage.settings-screen/Editor [8] 
export function Editor({title,source,fields,save}){
  let [draft,setDraft] = React.useState(source || {});
  let [dirty,setDirty] = React.useState(false);
  let [busy,setBusy] = React.useState(false);
  let [message,setMessage] = React.useState(null);
  let [error,setError] = React.useState(null);
  React.useEffect(function (){
    if(!dirty){
      setDraft(source || {});
    }
  },[JSON.stringify(source),dirty]);
  React.useEffect(function (){
    function guard(e){
      if(dirty){
        e.preventDefault();
        e.returnValue = "";
      }
    }
    window.addEventListener("beforeunload",guard);
    return function (){
      window.removeEventListener("beforeunload",guard);
    };
  },[dirty]);
  return (
    <form
      className="st-panel st-settings-form"
      data-dirty={dirty}
      onSubmit={function (e){
          e.preventDefault();
          setBusy(true);
          setError(null);
          setMessage(null);
          let clean = {};
          fields.forEach(function (f){
            clean[f.key] = draft[f.key];
          });
          Promise.resolve().then(function (){
            if(clean.title && ("" == clean.title.trim())){
              throw new Error("Enter a display name.");
            }
            if(clean.website){
              let url = new URL(clean.website);
              if(!["http:","https:"].includes(url.protocol)){
                throw new Error("Use an HTTP or HTTPS website URL.");
              }
            }
            return save(clean);
          }).then(function (){
            setDirty(false);
            setMessage("Changes saved.");
          }).catch(function (e){
            setError(e.message);
          }).finally(function (){
            setBusy(false);
          });
        }}>
      <h2>{title}</h2>
      {fields.map(function (f){
        function change(e){
          let next = Object.assign({},draft);
          next[f.key] = ((f.type == "checkbox") ? e.target.checked : e.target.value);
          setDraft(next);
          setDirty(true);
          setMessage(null);
        }
        return (
          <label key={f.key} className="st-settings-field">
            <span>{f.label}</span>
            {(f.type == "textarea") ? (
              <textarea value={draft[f.key] || ""} onChange={change} maxLength={4000}/>) : ((f.type == "checkbox") ? (
              <input
                type="checkbox"
                checked={true == draft[f.key]}
                onChange={change}/>) : (
              <input
                type={f.type || "text"}
                required={f.required}
                value={draft[f.key] || ""}
                onChange={change}
                maxLength={500}/>))}
          </label>);
      })}
      {error ? (
        <p role="alert">{error}</p>) : null}
      {message ? (
        <p role="status">{message}</p>) : null}
      <div className="st-settings-actions">
        <button className="st-primary-button" disabled={busy || !dirty}>{busy ? "Saving…" : "Save changes"}</button>
        <button
          type="button"
          className="st-secondary-button"
          disabled={busy}
          onClick={function (){
              setDraft(source || {});
              setDirty(false);
              setMessage(null);
              setError(null);
            }}>Cancel
        </button>
      </div>
    </form>);
}

// statstrade-web.feature.manage.settings-screen/SettingsScreen [34] 
export function SettingsScreen(){
  let context = React.useContext(page_api.PageContext);
  let api = page_api.usePageApi("settings");
  let [activeSection,setTab] = React.useState("General");
  React.useEffect(function (){
    if(new URLSearchParams(window.location.search).get("messaging") == "instagram"){
      setTab("Messaging");
    }
  },[context.brand]);
  let [error,setError] = React.useState(null);
  let [message,setMessage] = React.useState(null);
  let [secret,setSecret] = React.useState(null);
  let [email,setEmail] = React.useState("");
  let [keyLabel,setKeyLabel] = React.useState("");
  let [scopes,setScopes] = React.useState(["task:read"]);
  let brand = api.data.brand || {};
  let previous = React.useRef(context.brand);
  React.useEffect(function (){
    if(!(previous.current == context.brand)){
      previous.current = context.brand;
      setSecret(null);
      setEmail("");
      setKeyLabel("");
      setError(null);
      setMessage(null);
      setTab(
        (new URLSearchParams(window.location.search).get("messaging") == "instagram") ? "Messaging" : "General"
      );
    }
  },[context.brand]);
  function run(name,input){
    setError(null);
    setMessage(null);
    return api.mutations[page_api.keyName(name)].mutateAsync(input);
  }
  function action(name,input,confirmation){
    if(confirmation && !window.confirm(confirmation)){
      return;
    }
    run(name,input).then(function (){
      setMessage("Changes saved.");
    }).catch(function (e){
      setError(e.message);
    });
  }
  let ready = api.owner.status == "ready";
  return (
    <main className="st-settings" key={context.brand}>
      <header>
        <p className="st-section-label">Organisation workspace</p>
        <h1>Settings</h1>
        <p>
          {brand.title || "Choose an organisation to manage its settings."}
        </p>
      </header>
      <style dangerouslySetInnerHTML={{"__html":SettingsStyles}}/>
      {!context.actor ? (
        <p>Sign in to manage organisation settings.</p>) : (!context.brand ? (
        <p>Select an organisation using the organisation selector.</p>) : (!ready ? (
        <p role={api.error ? "alert" : "status"}>{api.error || "Loading settings…"}</p>) : (
        <div>
          <nav aria-label="Settings sections">
            {Tabs.map(function (name){
              return (
                <button
                  key={name}
                  type="button"
                  className={(activeSection == name) ? "st-primary-button" : "st-secondary-button"}
                  aria-current={(activeSection == name) ? "page" : null}
                  onClick={function (){
                      if((0 == document.querySelectorAll(".st-settings [data-dirty=true]").length) || window.confirm("Discard unsaved changes?")){
                        setTab(name);
                        setSecret(null);
                        api.setInput({"offset":0});
                      }
                    }}>{name}
                </button>);
            })}
          </nav>
          {(activeSection == "General") ? (
            <div>
              <p>
                {"Organisation identifier: " + (brand.name || brand.id || "")}
              </p>
              <Editor
                key={context.brand + ":general"}
                title="General information"
                source={brand}
                fields={[
                    {"key":"title","label":"Display name","required":true},
                    {"key":"tagline","label":"Tagline"},
                    {"key":"description","label":"Description","type":"textarea"},
                    {"key":"website","label":"Website","type":"url"},
                    {"key":"location","label":"Location"}
                  ]}
                save={function (m){
                    return run("update-settings",{"m":m});
                  }}/>
            </div>) : null}
          {(activeSection == "Visibility") ? (
            <div>
              <p>
                Discoverability controls inclusion in public listings. The timezone is used for organisation preferences; daily spending accrual uses Melbourne calendar days.
              </p>
              <Editor
                key={context.brand + ":visibility"}
                title="Visibility and timezone"
                source={api.data.settings || {"timezone":"Australia/Melbourne","is_discoverable":true}}
                fields={[
                    {
                      "key":"timezone",
                      "label":"Timezone (IANA name)",
                      "required":true
                    },
                    {
                      "key":"is_discoverable",
                      "label":"Include in public listings",
                      "type":"checkbox"
                    }
                  ]}
                save={function (m){
                    try{
                      new Intl.DateTimeFormat("en",{"timeZone":m.timezone});
                    }
                    catch(e){
                      return Promise.reject(
                        new Error("Enter a valid IANA timezone, such as Australia/Melbourne.")
                      );
                    }
                    return run("settings-update",{"m":m});
                  }}/>
            </div>) : null}
          {(activeSection == "Points bank") ? (
            <spending.SpendingSettings/>) : null}
          {(activeSection == "Messaging") ? (
            <div><messaging.MessagingSettings/><threads.ThreadsConnection/></div>) : null}
          {(activeSection == "Team") ? (
            <section className="st-panel">
              <h2>Team access</h2>
              <form
                onSubmit={function (e){
                    e.preventDefault();
                    run("organisation-invite-email-create",{"email":email}).then(function (){
                      setEmail("");
                      setMessage("Invitation created.");
                    }).catch(function (e){
                      setError(e.message);
                    });
                  }}>
                <label>
                  Invite by email
                  <input
                    type="email"
                    required={true}
                    value={email}
                    onChange={function (e){
                        setEmail(e.target.value);
                      }}/>
                </label>
                <button className="st-primary-button" disabled={api.busy}>Create invitation</button>
              </form>
              <h3>Members</h3>
              {(0 == (api.data.members || []).length) ? (
                <p>No members on this page.</p>) : null}
              <div className="st-table-wrap">
                <table>
                  <thead><tr><th>Member</th><th>Role</th><th>Access</th></tr></thead>
                  <tbody>
                    {(api.data.members || []).map(function (member){
                      let lockedMember = (member.level == "owner") || (member.id == context.actor);
                      return (
                        <tr key={member.id}>
                          <td>
                            {member.handle || ((member.first_name || "") + " " + (member.last_name || ""))}
                          </td>
                          <td>
                            {lockedMember ? member.level : (
                              <select
                                aria-label={"Role for " + (member.handle || member.id)}
                                value={member.level}
                                disabled={api.busy}
                                onChange={function (e){
                                    action("add-member",{
                                      "member_id":member.id,
                                      "level":e.target.value,
                                      "scope":member.scope
                                    },"Change this member’s role?");
                                  }}>
                                <option value="member">Member</option>
                                <option value="admin">Admin</option>
                              </select>)}
                          </td>
                          <td>
                            {lockedMember ? "Protected" : (
                              <button
                                type="button"
                                disabled={api.busy}
                                onClick={function (){
                                    action(
                                      "remove-member",
                                      {"member_id":member.id},
                                      "Remove this member’s access?"
                                    );
                                  }}>Remove
                              </button>)}
                          </td>
                        </tr>);
                    })}
                  </tbody>
                </table>
              </div>
              <h3>Invitations</h3>
              {(0 == (api.data.invites || []).length) ? (
                <p>No invitations.</p>) : null}
              {(api.data.invites || []).map(function (invite){
                return (
                  <div key={invite.id}>
                    <span>{invite.email + " · " + invite.status + " "}</span>
                    {(invite.status == "pending") ? (
                      <button
                        disabled={api.busy}
                        onClick={function (){
                            action(
                              "revoke-invite",
                              {"email":invite.email},
                              "Revoke this invitation?"
                            );
                          }}>Revoke invitation
                      </button>) : null}
                  </div>);
              })}
            </section>) : null}
          {(activeSection == "API keys") ? (
            <section className="st-panel">
              <h2>Scoped API keys</h2>
              <form
                onSubmit={function (e){
                    e.preventDefault();
                    run("create-api-key",{"label":keyLabel,"scopes":scopes}).then(function (result){
                      setSecret(result.data.key);
                      setKeyLabel("");
                    }).catch(function (e){
                      setError(e.message);
                    });
                  }}>
                <label>
                  Key label
                  <input
                    required={true}
                    value={keyLabel}
                    onChange={function (e){
                        setKeyLabel(e.target.value);
                      }}/>
                </label>
                {["task:read","task:evidence:write"].map(function (scope){
                  return (
                    <label key={scope}>
                      <input
                        type="checkbox"
                        checked={scopes.includes(scope)}
                        onChange={function (e){
                            setScopes(e.target.checked ? scopes.concat([scope]) : scopes.filter(function (s){
                              return !(s == scope);
                            }));
                          }}/>
                      {scope}
                    </label>);
                })}
                <button
                  disabled={api.busy || (scopes.length == 0)}
                  className="st-primary-button">Create API key
                </button>
              </form>
              {secret ? (
                <div role="status">
                  <p>Copy this key now. It will not be shown again.</p>
                  <code>{secret}</code>
                  <button
                    onClick={function (){
                        navigator.clipboard.writeText(secret).then(function (){
                          setMessage("Key copied.");
                        }).catch(function (){
                          setError("Copy the displayed key manually.");
                        });
                      }}>Copy key
                  </button>
                  <button
                    onClick={function (){
                        setSecret(null);
                      }}>Dismiss key
                  </button>
                </div>) : null}
              {(0 == (api.data.api_keys || []).length) ? (
                <p>No API keys.</p>) : null}
              {(api.data.api_keys || []).map(function (key){
                return (
                  <article key={key.lookup_string}>
                    <h3>{key.label || "Untitled key"}</h3>
                    <p>{(key.scopes || []).join(", ")}</p>
                    <p>{key.is_revoked ? "Revoked" : "Active"}</p>
                    {!key.is_revoked ? (
                      <button
                        disabled={api.busy}
                        onClick={function (){
                            action(
                              "revoke-api-key",
                              {"key_lookup":key.lookup_string},
                              "Revoke this API key?"
                            );
                          }}>Revoke key
                      </button>) : null}
                  </article>);
              })}
            </section>) : null}
          {["Team","API keys"].includes(activeSection) ? (
            <div className="st-settings-actions">
              <button
                disabled={api.busy || (0 == (api.data.pagination.offset || 0))}
                onClick={function (){
                    api.setInput(
                      {"offset":Math.max(0,(api.data.pagination.offset || 0) - 50)}
                    );
                  }}>Previous
              </button>
              <button
                disabled={api.busy}
                onClick={function (){
                    api.setInput({"offset":(api.data.pagination.offset || 0) + 50});
                  }}>Next
              </button>
            </div>) : null}
          {(error || api.error) ? (
            <p role="alert">{error || api.error}</p>) : null}
          {message ? (
            <p role="status">{message}</p>) : null}
        </div>)))}
    </main>);
}