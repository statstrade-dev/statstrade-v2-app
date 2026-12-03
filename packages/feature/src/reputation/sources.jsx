import React from 'react'

import * as civic from '@statstrade/feature/civic/pages.jsx'

import * as page_api from '@statstrade/edge/substrate/page-api.jsx'

import * as layout from '@statstrade/feature/reputation/topic-layout.jsx'

// statstrade-web.feature.reputation.sources/SourcesPage [4] 
export function SourcesPage(){
  let api = page_api.usePageApi("question");
  let question = api.data.question;
  let open = layout.useQuestionOpen(question,api.data.prospects || []);
  return (
    <section
      className="st-page st-user-page st-user-call-page st-topic-sources-page">
      {api.error ? (
        <p role="alert">{api.error}</p>) : null}
      {question ? (
        <React.Fragment>
          <layout.TopicHeader question={question} open={open} view="sources"/>
          <civic.QuestionSources/>
        </React.Fragment>) : (
        <p role="status">
          {(api.owner.status == "ready") ? "Question unavailable" : "Loading sources…"}
        </p>)}
    </section>);
}