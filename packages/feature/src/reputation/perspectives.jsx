import React from 'react'

import * as civic from '@statstrade/feature/civic/pages.jsx'

import * as page_api from '@statstrade/edge/substrate/page-api.jsx'

import * as discussion from '@statstrade/feature/civic/discussion.jsx'

import * as layout from '@statstrade/feature/reputation/topic-layout.jsx'

import * as template from '@statstrade/feature/civic/perspective-layout.jsx'

// statstrade-web.feature.reputation.perspectives/Perspectives [13] 
export function Perspectives({articles,issues,debate,curated}){
  let ordered = articles.slice().sort(function (a,b){
    return ((Date.parse(new Date(b.published_at)) || 0) - (Date.parse(new Date(a.published_at)) || 0)) || a.id.localeCompare(b.id);
  });
  let lead = ordered[0];
  let related = issues.map(function (issue){
    return {
      "href":"/research/" + (issue.shortcode || issue.id),
      "title":issue.title
    };
  }).concat(ordered.slice(1).map(function (article){
    return {"href":"/newsroom/" + article.id,"title":article.headline};
  }));
  return (
    <template.PerspectiveLayout
      lead={lead}
      curated={curated}
      related={related}
      debate={debate}/>);
}

// statstrade-web.feature.reputation.perspectives/PerspectivesPage [24] 
export function PerspectivesPage(){
  let api = page_api.usePageApi("question");
  let context = page_api.usePageApi("question-context");
  let question = api.data.question;
  let open = layout.useQuestionOpen(question,api.data.prospects || []);
  return (
    <section
      className="st-page st-user-page st-user-call-page st-topic-perspectives-page">
      <civic.Status api={api}/>
      {question ? (
        <React.Fragment>
          <layout.TopicHeader question={question} open={open} view="perspectives"/>
          <civic.Status api={context}/>
          {(context.owner.status == "ready") ? (
            <Perspectives
              articles={context.data.articles || []}
              issues={context.data.issues || []}
              curated={context.data.curated_perspectives}
              debate={(
                  <discussion.Discussion topicId={question.id} perspectives={true}/>)}/>) : null}
        </React.Fragment>) : ((api.owner.status == "ready") ? (
        <p role="status">Topic unavailable</p>) : null)}
    </section>);
}