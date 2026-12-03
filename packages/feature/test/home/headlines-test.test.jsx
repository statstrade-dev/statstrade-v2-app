import {renderToStaticMarkup} from 'react-dom/server'

import * as vitest from 'vitest'

import React from 'react'

import * as headlines from '@statstrade/feature/home/headlines.jsx'

// statstrade-web.feature.home.headlines-test/test-headlines-accessibility [4] 
vitest.describe("front-page headlines",function (){
  vitest.it("omits an empty carousel",function (){
    vitest.expect(
      renderToStaticMarkup(React.createElement(headlines.Headlines,{"items":[]}))
    ).toBe("");
  });
  vitest.it("renders published links and labelled controls",function (){
    let html = renderToStaticMarkup(React.createElement(headlines.Headlines,{
      "items":[
            {
                "id":"a",
                "title":"Evidence and perspectives",
                "label":"Issue briefing",
                "summary":"A published briefing",
                "href":"/issues/a"
              },
            {"id":"b","title":"Reporting","href":"/newsroom/b"}
          ]
    }));
    vitest.expect(html).toContain("Evidence and perspectives");
    vitest.expect(html).toContain("Storyline briefing");
    vitest.expect(html).toContain("Previous headline");
    vitest.expect(html).toContain("Pause");
    vitest.expect(html).toContain("/issues/a");
  });
});