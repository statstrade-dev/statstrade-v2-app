import * as vitest from 'vitest'

import * as timeline from '@statstrade/feature/civic/storyline-timeline.jsx'

// statstrade-web.feature.civic.storyline-timeline-test/test-storyline-timeline-selection [5] 
vitest.describe("Storyline timelines",function (){
  let rows = [
    {"id":"p","timeline":"policy","occurred_at":"2026-10-13"},
    {"id":"m","timeline":"market","occurred_at":"2026-11-11"},
    {"id":"l","occurred_at":"2026-11-01"},
    {"id":"f","timeline":"forecast","occurred_at":"2026-11-02"}
  ];
  vitest.it("combines categories newest first without mutating input",function (){
    vitest.expect(timeline.visibleEntries(rows,"all").map(function (r){
      return r.id;
    })).toEqual(["m","f","l","p"]);
    vitest.expect(rows.map(function (r){
      return r.id;
    })).toEqual(["p","m","l","f"]);
  });
  vitest.it("filters each category independently",function (){
    ["policy","market","forecast"].forEach(function (kind){
      vitest.expect(timeline.visibleEntries(rows,kind).length).toBe(1);
    });
  });
  vitest.it("keeps legacy and unrecognized categories in General",function (){
    vitest.expect(timeline.entryTimeline({"timeline":"unknown"})).toBe("general");
    vitest.expect(timeline.visibleEntries(rows,"general").map(function (r){
      return r.id;
    })).toEqual(["l"]);
  });
  vitest.it("supports empty timelines",function (){
    vitest.expect(timeline.visibleEntries(null,"policy")).toEqual([]);
  });
  vitest.it("orders equal dates deterministically",function (){
    vitest.expect(timeline.visibleEntries([
      {"id":"z","occurred_at":"2026-11-01"},
      {"id":"a","occurred_at":"2026-11-01"}
    ],"all").map(function (r){
      return r.id;
    })).toEqual(["a","z"]);
  });
});