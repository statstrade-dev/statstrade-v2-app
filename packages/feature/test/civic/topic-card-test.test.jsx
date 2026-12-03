import {renderToStaticMarkup} from 'react-dom/server'

import {config} from '@statstrade/config'

import * as vitest from 'vitest'

import * as T from 'tamagui'

import React from 'react'

import * as card from '@statstrade/feature/civic/topic-card.jsx'

import * as tools from '@statstrade/feature/civic/card-tools.jsx'

import * as news from '@statstrade/feature/newsroom/cards.jsx'

// statstrade-web.feature.civic.topic-card-test/test-compact-public-cards [4] 
vitest.describe("compact public cards",function (){
  function stringifyTree(tree){
    return JSON.stringify(tree,function (key,value){
      return ["type","_owner"].includes(key) ? null : value;
    });
  }
  vitest.it("renders actual topic toolbar popovers under the application provider",function (){
    let html = renderToStaticMarkup(React.createElement(T.TamaguiProvider,{"config":config,"defaultTheme":"light"},React.createElement(card.TopicCard,{
      "row":{
            "id":"issue",
            "title":"Question",
            "forecasts":[
                  {
                      "id":"q",
                      "title":"Question",
                      "status":"open",
                      "pool":{
                            "totals":[
                                  {"id":"yes","title":"Yes","points":58},
                                  {"id":"no","title":"No","points":42}
                                ]
                          }
                    }
                ]
          },
      "issue":true
    })));
    vitest.expect(html).toContain("Topic actions");
    vitest.expect(html).toContain("Share public link");
    vitest.expect(html).toContain("Yes 58%");
  });
  vitest.it("renders the reporting card with the same frame and article toolbar",function (){
    let html = renderToStaticMarkup(React.createElement(T.TamaguiProvider,{"config":config,"defaultTheme":"light"},React.createElement(news.StoryCard,{
      "row":{"id":"article","headline":"Reporting","standfirst":"Context"}
    })));
    vitest.expect(html).toContain("st-public-card");
    vitest.expect(html).toContain("Article actions");
    vitest.expect(html).toContain("Sources");
  });
  vitest.it("uses the shared fixed frame and action toolbar",function (){
    let tree = card.TopicCard({
      "row":{"id":"issue","title":"Question","forecasts":[]},
      "issue":true
    });
    vitest.expect(tree.props.className).toBe("st-topic-card st-public-card");
    vitest.expect(stringifyTree(tree)).toContain("Topic actions");
    vitest.expect(stringifyTree(tree)).toContain("/issues/issue");
  });
  vitest.it("keeps forecast destinations on a single linked topic",function (){
    vitest.expect(stringifyTree(card.TopicCard({
      "row":{"id":"issue","forecasts":[{"id":"q","title":"Question"}]},
      "issue":true
    }))).toContain("/questions/q");
  });
  vitest.it("links to the full rules and preserves the official source",function (){
    let tree = card.MarketGuidelines({
      "forecast":{
            "id":"q",
            "rules":"YES if the official value is below 5. NO otherwise.",
            "resolution_source":"Official statistics",
            "resolution_url":"https://example.gov.au/data"
          }
    });
    vitest.expect(stringifyTree(tree)).not.toContain("YES if the official value is below 5. NO otherwise.");
    vitest.expect(stringifyTree(tree)).toContain("https://example.gov.au/data");
    vitest.expect(stringifyTree(tree)).toContain("/questions/q#resolution-rules");
  });
  vitest.it("rejects unsafe source links without adding inline rules",function (){
    let tree = card.MarketGuidelines({
      "forecast":{"id":"q","resolution_url":"javascript:alert(1)"}
    });
    vitest.expect(stringifyTree(tree)).not.toContain("javascript:");
    vitest.expect(stringifyTree(tree)).toContain("Market rules");
  });
  vitest.it("shows compact dates and bonus shares",function (){
    let tree = card.MarketDates({
      "forecasts":[
            {
                "id":"q",
                "opens_at":1795820400000,
                "vesting_start":1795820400000,
                "vesting_end":1798502400000,
                "closes_at":1798761600000,
                "vesting_initial_bonus":0.2,
                "vesting_bonus_rate":0.125,
                "vesting_as_of":1795820400000
              }
          ]
    });
    vitest.expect(stringifyTree(tree)).toContain("Closes");
    vitest.expect(stringifyTree(tree)).toContain("Vesting starts");
    vitest.expect(stringifyTree(tree)).toContain("Vesting ends");
    vitest.expect(stringifyTree(tree)).toContain("12.5%");
    vitest.expect(stringifyTree(tree)).toContain("20%");
    vitest.expect(stringifyTree(tree)).not.toContain("guaranteed return");
    vitest.expect(card.bonusLabel(0)).toBe("0%");
    vitest.expect(card.bonusLabel(null)).toBe("Not available");
    vitest.expect(card.scheduleLabel(null)).toBe("Not yet set");
  });
  vitest.it("puts the earliest market close date in the top-right tag",function (){
    let forecasts = [
      {"id":"later","closes_at":1803859200000},
      {"id":"earlier","closes_at":1801180800000}
    ];
    vitest.expect(card.closingDate(forecasts)).toBe(1801180800000);
    vitest.expect(card.closingDate([])).toBe(null);
    let tree = card.TopicCard({
      "row":{"id":"issue","title":"Question","forecasts":forecasts},
      "issue":true
    });
    vitest.expect(stringifyTree(tree)).toContain("st-card-close-date");
    vitest.expect(stringifyTree(tree)).toContain("Market closes");
  });
  vitest.it("identifies council and state scope and gives exact council context in Sources",function (){
    let council = {
      "id":"Monash",
      "title":"City of Monash",
      "kind":"council",
      "state_id":"VIC",
      "state_title":"Victoria"
    };
    vitest.expect(
      stringifyTree(tools.ScopeIndicator({"geography":[council]}))
    ).toContain("Council");
    vitest.expect(
      stringifyTree(tools.SourceCoverage({"geography":[council]}))
    ).toContain("City of Monash");
    vitest.expect(
      stringifyTree(tools.SourceCoverage({"geography":[council]}))
    ).toContain("Victoria");
    vitest.expect(
      stringifyTree(tools.SourceCoverage({"geography":[council]}))
    ).toContain("/areas/Monash");
    vitest.expect(stringifyTree(tools.ScopeIndicator({
      "geography":[{"id":"NSW","kind":"state","title":"New South Wales"}]
    }))).toContain("NSW");
    vitest.expect(tools.ScopeIndicator({
      "geography":[{"id":"national","kind":"country","title":"Australia"}]
    })).toBe(null);
  });
  vitest.it("preserves natural resolution conditions",function (){
    vitest.expect(
      card.resolutionLabel("After the first Annual Climate Statement covering 2026")
    ).toBe("After the first Annual Climate Statement covering 2026");
    vitest.expect(card.resolutionLabel("2027-03-31")).toBe("31 Mar 2027");
  });
  vitest.it("keeps complete pool details inside the expansion",function (){
    let html = renderToStaticMarkup(React.createElement(card.PoolComparison,{
      "pool":{
            "entries_count":1,
            "platform_points":100,
            "totals":[
                  {"id":"no","title":"No","points":42},
                  {"id":"yes","title":"Yes","points":58}
                ]
          }
    }));
    vitest.expect(html).toContain("42%");
    vitest.expect(html).toContain("58%");
    vitest.expect(html).toContain("1 entry");
    vitest.expect(html).toContain("100 platform-funded");
  });
  vitest.it("distinguishes unavailable and empty comparisons",function (){
    vitest.expect(
      renderToStaticMarkup(React.createElement(card.PoolComparison,{"pool":null}))
    ).toContain("unavailable");
    vitest.expect(renderToStaticMarkup(
      React.createElement(card.PoolComparison,{"pool":{"entries_count":0,"totals":[]}})
    )).toContain("No points committed");
  });
});