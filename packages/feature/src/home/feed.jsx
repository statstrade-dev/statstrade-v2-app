// statstrade-web.feature.home.feed/combine [3] 
export function combine(issues,forecasts){
  let issueIds = new Set();
  let topicIds = new Set();
  let rows = [];
  issues.forEach(function (row){
    issueIds.add(row.id);
    (row.forecasts || []).forEach(function (forecast){
      topicIds.add(forecast.id);
    });
    rows.push({"row":row,"issue":true});
  });
  forecasts.forEach(function (row){
    if(!topicIds.has(row.id) && !issueIds.has(row.issue_id)){
      topicIds.add(row.id);
      rows.push({"row":row,"issue":false});
    }
  });
  return rows;
}