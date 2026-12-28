import * as T from 'tamagui'

// statstrade-web.feature.reputation.public-summary/Aspect [5] 
export function Aspect({aspect}){
  let rating = aspect.rating;
  let aspectMetric = aspect.metric || aspect.id;
  let metric = (aspect.kind == "subject") ? "accuracy" : ((aspectMetric == "early-insight") ? "early_insight" : aspectMetric);
  let score = rating && rating[metric];
  return (
    <T.XStack gap="$3" flexWrap="wrap">
      <T.Text fontWeight="600">{aspect.name}</T.Text>
      <T.Text>
        {"Lifetime earned: " + ((null == aspect.lifetime_earned) ? "—" : aspect.lifetime_earned)}
      </T.Text>
      <T.Text>
        {!(null == score) ? ("Skill: " + Number(score).toFixed(1) + " · " + rating.samples + " predictions" + (rating.provisional ? " · provisional" : "")) : "Not rated"}
      </T.Text>
    </T.XStack>);
}

// statstrade-web.feature.reputation.public-summary/ScopeRows [16] 
export function ScopeRows({rows}){
  return (
    <div style={{"overflowX":"auto"}}>
      <table
        style={{"width":"100%","borderCollapse":"collapse","fontSize":13}}>
        <thead>
          <tr>
            <th scope="col" style={{"textAlign":"left"}}>Scope</th>
            <th scope="col">Reputation</th>
            <th scope="col">Accuracy</th>
            <th scope="col">Contributions</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(function (row){
            let m = row.metrics;
            return (
              <tr key={row.id}>
                <th scope="row" style={{"textAlign":"left","padding":"8px 0"}}>{row.title}</th>
                <td style={{"textAlign":"center"}}>{Number(m.reputation_points)}</td>
                <td style={{"textAlign":"center"}}>
                  {(m.forecasts > 0) ? (Number(m.accuracy).toFixed(1) + "% · " + m.forecasts + (m.provisional ? " · provisional" : "")) : "—"}
                </td>
                <td style={{"textAlign":"center"}}>{m.contributions}</td>
              </tr>);
          })}
        </tbody>
      </table>
    </div>);
}

// statstrade-web.feature.reputation.public-summary/ScopeBreakdown [27] 
export function ScopeBreakdown({summary}){
  if(!summary){
    return null;
  }
  return (
    <section aria-label="Subject and regional reputation">
      <h3>Reputation by subject and place</h3>
      <p>
        Accumulated reputation is separate from spendable points. Scopes overlap; their totals are not added together.
      </p>
      <details>
        <summary>Subjects</summary>
        <ScopeRows rows={summary.subjects || []}/>
      </details>
      <details>
        <summary>Federal, state and council</summary>
        <ScopeRows rows={summary.regions || []}/>
      </details>
    </section>);
}

// statstrade-web.feature.reputation.public-summary/Brand [34] 
export function Brand({summary}){
  return (
    <T.YStack gap="$2">
      <T.H3>{summary.brand_title}</T.H3>
      <ScopeBreakdown summary={summary.scope}/>
      {summary.aspects.map(function (aspect){
        return (
          <Aspect key={aspect.id} aspect={aspect}/>);
      })}
    </T.YStack>);
}

// statstrade-web.feature.reputation.public-summary/PublishedReputation [39] 
export function PublishedReputation({summaries}){
  return (
    <T.YStack
      gap="$3"
      paddingTop="$4"
      borderTopWidth={1}
      borderColor="$color5"
      aria-label="Brand reputation">
      <T.H2 fontSize="$6">Brand reputation</T.H2>
      {(summaries && (summaries.length > 0)) ? summaries.map(function (summary){
        return (
          <Brand key={summary.brand_id} summary={summary}/>);
      }) : (
        <T.Paragraph color="$color10">
          No public brand reputation summary is available for this profile yet. Earned points and skill ratings appear when the member and issuing brand publish them.
        </T.Paragraph>)}
    </T.YStack>);
}