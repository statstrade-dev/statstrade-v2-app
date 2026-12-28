import React from 'react'

import * as auth from '@statstrade/edge/remote/util-supabase.jsx'

// statstrade-web.feature.newsroom.media-editor/MediaEditor [3] 
export function MediaEditor({publications,submissions}){
  let entry = React.useContext(auth.AuthEntryContext);
  let [selected,setSelected] = React.useState("");
  let [preview,setPreview] = React.useState(null);
  let [message,setMessage] = React.useState(null);
  let [busy,setBusy] = React.useState(false);
  function send(operation,body,form){
    setBusy(true);
    setMessage(null);
    return fetch("/api/newsroom/" + operation,{
      "method":"POST",
      "headers":Object.assign({
            "Authorization":"Bearer " + (entry && entry.session && entry.session.access_token)
          },form ? {} : {"Content-Type":"application/json"}),
      "body":form ? body : JSON.stringify(body)
    }).then(async function (res){
      let data = await res.json();
      if(!res.ok){
        throw new Error(data.error);
      }
      return data;
    }).catch(function (e){
      setMessage(e.message);
      throw e;
    }).finally(function (){
      setBusy(false);
    });
  }
  return (
    <section className="st-panel">
      <h3>Editorial images</h3>
      <p>
        Upload a rights-cleared JPEG, PNG or WebP under 4 MB, preview it privately, then publish it with its credit.
      </p>
      <label>
        Article
        <select
          value={selected}
          onChange={function (e){
              setSelected(e.target.value);
              setPreview(null);
            }}>
          <option value="">Choose an approved article</option>
          {(publications || []).map(function (p){
            let submission = (submissions || []).find(function (s){
              return s.id == p.submission_id;
            });
            return (
              <option key={p.id} value={p.id}>
                {(submission && submission.bundle.article.headline) || "Imported article"}
              </option>);
          })}
        </select>
      </label>
      <form
        className="st-civic-form"
        onSubmit={function (e){
            e.preventDefault();
            let data = new FormData(e.currentTarget);
            data.set("publication_id",selected);
            send("media-upload",data,true).then(setPreview).catch(function (){
              null;
            });
          }}>
        <label>
          Image
          <input
            name="image"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            required={true}/>
        </label>
        <label>
          Alt text
          <input name="alt" required={true} maxLength={1000}/>
        </label>
        <label>
          Credit
          <input name="credit" required={true} maxLength={1000}/>
        </label>
        <label>
          <input name="rights" type="checkbox" value="true" required={true}/>
          I have permission to publish this image.
        </label>
        <button disabled={busy || !selected}>Upload private preview</button>
      </form>
      {preview ? (
        <div>
          <img
            src={preview.preview_url}
            alt={preview.draft_alt}
            className="st-media-preview"
            referrerPolicy="no-referrer"/>
          <p>{preview.draft_credit}</p>
          <button
            className="st-primary-button"
            disabled={busy}
            onClick={function (){
                send("media-publish",{"publication_id":selected},false).then(function (){
                  setPreview(null);
                  setMessage("Editorial image published.");
                }).catch(function (){
                  null;
                });
              }}>Publish this image
          </button>
        </div>) : null}
      {message ? (
        <p role="status">{message}</p>) : null}
    </section>);
}