import React from 'react'

import * as router from 'next/router'

import * as knowledge from '@statstrade/feature/civic/knowledge-management.jsx'

import * as shared from '@statstrade/feature/civic/content-library.jsx'

import * as editorial from '@statstrade/feature/civic/editorial.jsx'

import * as page_api from '@statstrade/edge/substrate/page-api.jsx'

import * as discussion from '@statstrade/feature/civic/discussion.jsx'

import * as imports from '@statstrade/feature/newsroom/import-panel.jsx'

import * as storyline_imports from '@statstrade/feature/newsroom/storyline-import-panel.jsx'

import * as hub from '@statstrade/feature/civic/knowledge-api.jsx'

// statstrade-web.feature.civic.content-management/Sections [10]
export var Sections = [
  "Storylines",
  "Content library",
  "Topics",
  "Sources",
  "Discussion",
  "Moderation",
  "Categories",
  "Coverage",
  "Newsroom"
];

// statstrade-web.feature.civic.content-management/Styles [11]
export var Styles = ".st-content{max-width:1160px;margin:auto;padding:24px;font-size:13px}.st-content h1{font-size:30px}.st-content h2{font-size:21px}.st-content nav,.st-content-actions{display:flex;gap:10px;flex-wrap:wrap;margin:18px 0}.st-content input:not([type=checkbox]),.st-content textarea,.st-content select{padding:9px;border:1px solid #aac6c5;border-radius:6px;background:transparent;color:inherit;max-width:100%;box-sizing:border-box}.st-content form>label{display:grid;gap:6px;margin:12px 0}.st-content textarea{min-height:90px;width:100%}.st-content fieldset{border:1px solid #aac6c5;border-radius:6px;margin:14px 0;padding:14px}.st-content fieldset label{display:inline-block;margin:6px}.st-content table{width:100%;border-collapse:collapse}.st-content th,.st-content td{padding:12px;text-align:left;border-bottom:1px solid #aac6c5}.st-content-table{overflow:auto}.st-content button:disabled{opacity:.5}.st-content-status{text-transform:capitalize}.st-content .st-civic-form{padding:20px}.st-content .st-panel{margin:18px 0}@media(max-width:600px){.st-content{padding:14px}.st-content th,.st-content td{padding:8px}}";

// statstrade-web.feature.civic.content-management/CategoryForm [12]
export function CategoryForm({api,row,done}){
  let [name,setName] = React.useState(row.name || "");
  let [description,setDescription] = React.useState(row.description || "");
  let [order,setOrder] = React.useState(String(row.sort_order || 100));
  let [archived,setArchived] = React.useState(true == row.archived);
  let [error,setError] = React.useState(null);
  return (
    <form
      className="st-panel"
      onSubmit={function (e){
          e.preventDefault();
          setError(null);
          api.mutations.save_category.mutateAsync({
            "m":{
                      "name":name,
                      "description":description,
                      "sort_order":Number(order),
                      "archived":archived,
                      "expected_revision":row.revision
                    }
          }).then(function (){
            window.dispatchEvent(new Event("statstrade-categories-changed"));
            done();
          }).catch(function (e){
            setError(e.message);
          });
        }}>
      <h2>{row.name ? "Edit category" : "Create category"}</h2>
      <label>
        Category name
        <input
          required={true}
          readOnly={Boolean(row.name)}
          maxLength={100}
          value={name}
          onChange={function (e){
              setName(e.target.value);
            }}/>
      </label>
      {row.name ? (
        <p>
          The name stays stable for existing topic links. You can update its description, order and availability.
        </p>) : null}
      <label>
        Description
        <textarea
          maxLength={2000}
          value={description}
          onChange={function (e){
              setDescription(e.target.value);
            }}/>
      </label>
      <label>
        Navigation order
        <input
          type="number"
          required={true}
          step={1}
          value={order}
          onChange={function (e){
              setOrder(e.target.value);
            }}/>
      </label>
      <label>
        <input
          type="checkbox"
          checked={archived}
          onChange={function (e){
              setArchived(e.target.checked);
            }}/>
         Archive category
      </label>
      <p>
        Archived categories leave navigation and new-topic choices. Existing topics retain their category.
      </p>
      {error ? (
        <p role="alert">{error}</p>) : null}
      <div className="st-content-actions">
        <button className="st-primary-button" disabled={api.busy}>Save category</button>
        <button type="button" className="st-secondary-button" onClick={done}>Cancel</button>
      </div>
    </form>);
}

// statstrade-web.feature.civic.content-management/ContentWorkspace [28]
export function ContentWorkspace(){
  let route = router.useRouter();
  let api = page_api.usePageApi("editorial");
  let catalogue = page_api.usePageApi("areas");
  let library = hub.useKnowledge({},true);
  let [section,setSection] = React.useState("Storylines");
  let [category,setCategory] = React.useState(null);
  React.useEffect(function (){
    setCategory(null);
  },[library.brand,library.actor]);
  React.useEffect(function (){
    if(Sections.includes(route.query.section)){
      setSection(route.query.section);
    }
    if(route.query.section == "Forecasts"){
      setSection("Topics");
    }
    if(route.query.section == "Issues"){
      setSection("Storylines");
    }
  },[route.query.section]);
  let areas = catalogue.data.areas || [];
  return (
    <section className="st-content st-knowledge-workspace">
      <style>{Styles}</style>
      <header className="st-knowledge-heading">
        <div>
          <p className="st-section-label">Staff workspace</p>
          <h1>Content management</h1>
        </div>
        <button
          type="button"
          className="st-secondary-button"
          disabled={library.busy}
          onClick={library.refresh}>Refresh
        </button>
      </header>
      <nav aria-label="Content sections">
        {Sections.map(function (name){
          return (
            <button
              key={name}
              type="button"
              className={(section == name) ? "st-primary-button" : "st-secondary-button"}
              aria-current={(section == name) ? "page" : null}
              onClick={function (){
                  if((section == name) || !document.querySelector(".st-content form") || window.confirm("Leave this section? Unsaved changes will be discarded.")){
                    setCategory(null);
                    setSection(name);
                    library.refresh();
                    route.replace(
                      {"pathname":"/admin/editorial","query":{"section":name}},
                      null,
                      {"shallow":true}
                    );
                  }
                }}>{name}
            </button>);
        })}
      </nav>
      {(library.error && !(section == "Newsroom")) ? (
        <p role="alert">{library.error}</p>) : null}
      {(!library.data && !(section == "Newsroom")) ? (
        <p role="status">
          {library.error ? "Select a publisher workspace you administer using the Workspace selector." : "Loading content workspace…"}
        </p>) : (
        <div key={library.brand + ":" + library.actor}>
          {((section == "Content library") && library.actor && library.brand) ? (
            <shared.Library key={library.actor + library.brand} api={library}/>) : null}
          {(section == "Topics") ? (
            <knowledge.TopicManager api={library} areas={areas}/>) : null}
          {(section == "Storylines") ? (
            <knowledge.IssueManager api={library} areas={areas}/>) : null}
          {(section == "Sources") ? (
            <knowledge.SourceManager api={library}/>) : null}
          {(section == "Discussion") ? (
            <discussion.DiscussionManager/>) : null}
          {(section == "Categories") ? (
            <section>
              <h2>Category catalogue</h2>
              <button
                type="button"
                className="st-primary-button"
                onClick={function (){
                    setCategory({});
                  }}>Create category
              </button>
              {category ? (
                <CategoryForm
                  key={category.name || "new"}
                  api={api}
                  row={category}
                  done={function (){
                      setCategory(null);
                      library.refresh();
                    }}/>) : null}
              {(api.data.categories || []).map(function (row){
                return (
                  <article className="st-panel" key={row.name}>
                    <h3>{row.name}</h3>
                    <p>{row.description}</p>
                    <p>
                      {row.archived ? "Archived" : ("Navigation order: " + row.sort_order)}
                    </p>
                    <button
                      type="button"
                      className="st-secondary-button"
                      onClick={function (){
                          setCategory(row);
                        }}>{"Edit " + row.name}
                    </button>
                  </article>);
              })}
            </section>) : null}
          {(section == "Coverage") ? (
            <section>
              <h2>States and councils</h2>
              <p>
                Regions identify affected places. National relevance is set separately on each topic or storyline.
              </p>
              {areas.map(function (area){
                return (
                  <article key={area.id} className="st-panel">
                    <h3>{area.title}</h3>
                    <p>{area.kind}</p>
                    <a href={"/areas/" + area.id}>View public coverage ↗</a>
                  </article>);
              })}
            </section>) : null}
          {(section == "Newsroom") ? (
            <div>
              <storyline_imports.StorylineImportPanel/>
              <imports.ImportPanel/>
            </div>) : null}
          {(section == "Moderation") ? (
            <editorial.Editorial/>) : null}
        </div>)}
    </section>);
}