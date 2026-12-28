import * as router from 'next/router'

import React from 'react'

import * as civic from '@statstrade/feature/civic/pages.jsx'

import * as places from '@statstrade/feature/profile/place-picker.jsx'

import * as auth from '@statstrade/edge/remote/util-supabase.jsx'

import * as categories from '@statstrade/feature/civic/category-catalogue.jsx'

import * as journey from '@statstrade/web-main/lib/auth-journey.jsx'

import * as page_api from '@statstrade/edge/substrate/page-api.jsx'

import * as setup from '@statstrade/feature/profile/account-setup.jsx'

// statstrade-web.feature.profile.preferences/Subjects [3] 
export var Subjects = [
  "Politics",
  "Economy",
  "Business",
  "Housing",
  "Infrastructure",
  "Energy",
  "Health",
  "Education",
  "Environment"
];

// statstrade-web.feature.profile.preferences/Empty [4] 
export var Empty = {"home":null,"areas":[],"subjects":[],"complete":false};

// statstrade-web.feature.profile.preferences/preferenceList [5] 
export function preferenceList(values){
  return Array.isArray(values) ? values.filter(function (v){
    return (typeof v) == "string";
  }).slice(0,30) : [];
}

// statstrade-web.feature.profile.preferences/guestPreferences [7] 
export function guestPreferences(){
  try{
    let data = JSON.parse(localStorage.getItem("statstrade-reader-preferences")) || {};
    return {
      "home":((typeof data.home) == "string") ? data.home : null,
      "areas":preferenceList(data.areas),
      "subjects":preferenceList(data.subjects),
      "complete":data.complete == true
    };
  }
  catch(e){
    return Object.assign({},Empty);
  }
}

// statstrade-web.feature.profile.preferences/PreferencesForm [12] 
export function PreferencesForm({initial,save,busy,error,member,illustrative}){
  let categoryRows = categories.useCategories();
  let route = router.useRouter();
  let catalogue = page_api.usePageApi("areas");
  let areas = catalogue.data.areas || [];
  let states = areas.filter(function (a){
    return ["state","territory"].includes(a.kind);
  });
  let [values,setValues] = React.useState(initial);
  let homeArea = areas.find(function (area){
    return area.id == values.home;
  });
  function areaTitle(id){
    let area = areas.find(function (row){
      return row.id == id;
    });
    return (area && area.title) || id;
  }
  let contextLabel = values.areas.filter(function (id){
    return !(id == values.home);
  }).map(areaTitle).join(" · ");
  let account = setup.useAccount(member && (route.pathname == "/account/onboarding"));
  let [step,setStep] = React.useState(0);
  let expanded = member && (route.pathname == "/account/onboarding");
  let pageStep = expanded ? (step - 1) : step;
  let resumed = React.useRef(false);
  let [message,setMessage] = React.useState(null);
  let [saving,setSaving] = React.useState(false);
  let heading = React.useRef(null);
  let onboarding = route.pathname == "/account/onboarding";
  React.useEffect(function (){
    if(!member){
      setValues(initial);
    }
  },[initial]);
  React.useEffect(function (){
    if(heading.current){
      heading.current.focus();
    }
  },[step]);
  React.useEffect(function (){
    if(expanded && account.data && !resumed.current){
      resumed.current = true;
      setStep(
        Math.min(3,(account.data.progress && account.data.progress.step) || 0)
      );
    }
  },[account.data]);
  function field(key,value){
    setValues(function (old){
      return Object.assign({},old,{[[key]]:value});
    });
    setMessage(null);
  }
  function toggle(key,value,checked){
    setValues(function (old){
      let next = checked ? Array.from(new Set(old[key].concat([value]))) : old[key].filter(function (v){
        return !(value == v);
      });
      return Object.assign(
        {},
        old,
        {[[key]]:next},
        ((key == "areas") && (old.home == value) && !checked) ? {"home":null} : {}
      );
    });
    setMessage(null);
  }
  function location(next){
    setValues(function (old){
      let ids = next ? [next.state,next.region].filter(Boolean) : [];
      return Object.assign({},old,{
        "home":next && (next.region || next.state || null),
        "areas":Array.from(new Set(ids))
      });
    });
    setMessage(null);
  }
  function destination(){
    return route.query.returnTo ? journey.safeReturnTo(route.query.returnTo) : "/?view=for-you";
  }
  function finish(){
    setSaving(true);
    setMessage(null);
    (expanded ? account.save({
      "op":"preferences",
      "preferences":{
            "home":values.home,
            "areas":values.areas,
            "subjects":values.subjects,
            "complete":true
          }
    }).then(function (){
      return account.save({"op":"complete"});
    }) : save({
      "home":values.home,
      "areas":values.areas,
      "subjects":values.subjects,
      "complete":true
    })).then(async function (){
      onboarding ? route.push(destination()) : setMessage(
        member ? "Preferences saved to your account." : "Preferences saved on this device."
      );
    }).catch(function (e){
      setMessage(e.message);
    }).finally(function (){
      setSaving(false);
    });
  }
  function advance(){
    if(expanded && (step == 0)){
      let form = document.getElementById("st-onboarding-profile");
      if(!form || !form.reportValidity()){
        return;
      }
      account.save(JSON.parse(form.elements.profile_payload.value)).then(function (){
        setStep(1);
      }).catch(function (){
        null;
      });
      return;
    }
    if(expanded && ((step == 1) || (step == 2))){
      setSaving(true);
      account.save({
        "op":"preferences",
        "preferences":{
                "home":values.home,
                "areas":values.areas,
                "subjects":values.subjects,
                "complete":step == 2
              }
      }).then(function (){
        setStep(step + 1);
      }).catch(function (e){
        setMessage(e.message);
      }).finally(function (){
        setSaving(false);
      });
      return;
    }
    (onboarding && (step < (expanded ? 3 : 2))) ? setStep(step + 1) : finish();
  }
  return (
    <section className="st-page st-preferences-page">
      <header className="st-compact-heading">
        <h1 ref={heading} tabIndex={-1}>{expanded ? "statstrade.com.au" : "My district"}</h1>
      </header>
      {onboarding ? (
        <nav
          className="st-onboarding-steps"
          aria-label="Onboarding progress">
          {(expanded ? ["Profile","Location","Categories","Instagram"] : ["Location","Categories","Review"]).map(function (label,index){
            return (
              <span key={label} aria-current={(step == index) ? "step" : null}>{(index + 1) + ". " + label}</span>);
          })}
        </nav>) : null}
      {(expanded && (step == 0)) ? (
        <setup.ProfileStep account={account}/>) : null}
      <section hidden={onboarding && !(pageStep == 0)}>
        <civic.Status api={catalogue}/>
        <places.PlacePicker areas={areas} values={values} onLocation={location}/>
      </section>
      {(!onboarding || (pageStep == 1)) ? (
        <fieldset className="st-category-picker">
          <legend>Categories</legend>
          <span className="st-selection-count" role="status">{values.subjects.length + " selected"}</span>
          {(!illustrative && (categoryRows.length == 0)) ? (
            <p role="status">No categories available</p>) : null}
          <div className="st-category-grid">
            {(illustrative ? Subjects : Array.from(new Set(categoryRows.map(function (row){
              return row.name;
            }).concat(values.subjects || [])))).map(function (subject){
              return (
                <label
                  key={subject}
                  className={"st-category-tile " + (values.subjects.includes(subject) ? "is-selected" : "")}>
                  <input
                    type="checkbox"
                    ariaLabel={subject}
                    checked={values.subjects.includes(subject)}
                    onChange={function (e){
                        toggle("subjects",subject,e.target.checked);
                      }}/>
                  <span className="st-category-symbol" aria-hidden={true}>{subject.slice(0,1)}</span>
                  <span className="st-category-name">{subject}</span>
                  <span className="st-category-check" aria-hidden={true}>✓</span>
                </label>);
            })}
          </div>
        </fieldset>) : null}
      {(!expanded && (!onboarding || (step == 2))) ? (
        <section
          className="st-onboarding-review"
          aria-label="Review preferences">
          <div className="st-review-heading">
            <h2>Review</h2>
            <span className="st-review-ready" aria-hidden={true}>✓</span>
          </div>
          <dl className="st-review-details">
            <div className="st-review-row">
              <dt>
                <span>My district</span>
                {onboarding ? (
                  <button
                    type="button"
                    className="st-review-edit"
                    onClick={function (){
                        setStep(0);
                      }}>Edit location
                  </button>) : null}
              </dt>
              <dd>
                <strong>
                  {(homeArea && homeArea.title) || values.home || "No location selected"}
                </strong>
                {contextLabel ? (
                  <span className="st-review-context">{contextLabel}</span>) : null}
              </dd>
            </div>
            <div className="st-review-row">
              <dt>
                <span>Categories</span>
                {onboarding ? (
                  <button
                    type="button"
                    className="st-review-edit"
                    onClick={function (){
                        setStep(1);
                      }}>Edit categories
                  </button>) : null}
              </dt>
              <dd>
                {(values.subjects.length > 0) ? (
                  <ul className="st-review-categories">
                    {values.subjects.map(function (subject){
                      return (
                        <li key={subject}>{subject}</li>);
                    })}
                  </ul>) : (
                  <span className="st-review-context">No categories selected</span>)}
              </dd>
            </div>
          </dl>
        </section>) : null}
      {((expanded && (step == 3)) || false) ? (
        <section><h2>Instagram</h2><setup.InstagramStep account={account}/></section>) : null}
      {account.error ? (
        <p role="alert">{account.error}</p>) : null}
      {error ? (
        <p role="alert">{error}</p>) : null}
      {message ? (
        <p role="status">{message}</p>) : null}
      <div className="st-cluster">
        {(onboarding && (step > 0)) ? (
          <button
            disabled={saving}
            onClick={function (){
                setStep(step - 1);
              }}>Back
          </button>) : null}
        <button
          className="st-primary-button"
          disabled={busy || saving || account.busy || (expanded && !account.data) || !(catalogue.owner.status == "ready")}
          onClick={advance}>
          {saving ? "Saving…" : ((onboarding && (step < (expanded ? 3 : 2))) ? "Continue" : (onboarding ? "Done" : "Save preferences"))}
        </button>
        {(expanded && (step == 3)) ? (
          <button
            className="st-secondary-button"
            onClick={finish}
            disabled={saving}>Skip Instagram
          </button>) : (
          <a
            href={route.query.returnTo ? journey.safeReturnTo(route.query.returnTo) : "/"}>Skip
          </a>)}
      </div>
    </section>);
}

// statstrade-web.feature.profile.preferences/MemberPreferences [96] 
export function MemberPreferences(){
  let api = page_api.usePageApi("preferences");
  let route = router.useRouter();
  let entry = React.useContext(auth.AuthEntryContext);
  React.useEffect(function (){
    if((api.owner.status == "ready") && (route.pathname == "/account/onboarding")){
      journey.clearSignupIntent();
    }
  },[api.owner.status]);
  let snapshot = React.useRef(null);
  if(api.owner.status == "ready"){
    snapshot.current = api.data;
  }
  let initial = React.useMemo(function (){
    return (snapshot.current && (snapshot.current.complete || snapshot.current.updated_at)) ? snapshot.current : guestPreferences();
  },[snapshot.current]);
  if(!snapshot.current){
    return (
      <section className="st-page"><civic.Status api={api}/></section>);
  }
  return (
    <PreferencesForm
      initial={initial}
      member={true}
      busy={api.busy}
      error={api.error}
      save={function (values){
          return api.mutations.save_preferences.mutateAsync({"m":values});
        }}/>);
}

// statstrade-web.feature.profile.preferences/PreferencesPage [106] 
export function PreferencesPage(){
  let context = React.useContext(page_api.PageContext);
  let entry = React.useContext(auth.AuthEntryContext);
  let [initial,setInitial] = React.useState(Empty);
  React.useEffect(function (){
    setInitial(guestPreferences());
  },[]);
  if(context.actor && !(entry && entry.worker && entry.worker.ready)){
    return (
      <p role="status">Connecting your preferences…</p>);
  }
  return context.actor ? (
    <MemberPreferences key={context.actor}/>) : (
    <PreferencesForm
      initial={initial}
      member={false}
      save={function (values){
          try{
            localStorage.setItem("statstrade-reader-preferences",JSON.stringify(values));
            return Promise.resolve(values);
          }
          catch(e){
            return Promise.reject(new Error(
              "Device storage is unavailable. Sign in to save your preferences."
            ));
          }
        }}/>);
}