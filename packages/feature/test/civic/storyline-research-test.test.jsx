import * as vitest from 'vitest'

import * as research from '@statstrade/feature/civic/storyline-research.jsx'

// statstrade-web.feature.civic.storyline-research-test/test-storyline-research [4] 
vitest.describe("Storyline research",function (){
  vitest.it("counts prose without timeline data or references",function (){
    vitest.expect(research.wordCount(
      "one [two](https://example.com) three\n\n```timeline\n2021-03-29 | Test | Detail | https://example.com | Commenced\n```\n\n## Sources\n\nmore references"
    )).toBe(3);
  });
  vitest.it("parses dated visual milestones and source links",function (){
    let rows = research.timelineRows(
      "```timeline\n2021-03-29 | Test | Detail | https://example.com | Commenced\n```"
    );
    vitest.expect(rows.length).toBe(1);
    vitest.expect(rows[0].date).toBe("2021-03-29");
    vitest.expect(rows[0].url).toBe("https://example.com/");
  });
  vitest.it("rejects credentials and executable source links",function (){
    [
      "javascript:alert(1)",
      "https://user:secret@example.com",
      "https://%"
    ].forEach(function (url){
      vitest.expect(research.safeLink(url)).toBe(null);
    });
  });
  vitest.it("ignores malformed timeline rows",function (){
    vitest.expect(research.timelineRows(
      "```timeline\nnot-a-date | Test | Detail | https://example.com | Draft\n```"
    )).toEqual([]);
  });
});