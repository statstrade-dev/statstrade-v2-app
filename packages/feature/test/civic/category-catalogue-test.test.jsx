import * as vitest from 'vitest'

import * as categories from '@statstrade/feature/civic/category-catalogue.jsx'

// statstrade-web.feature.civic.category-catalogue-test/test-category-snapshot-formats [6] 
vitest.describe("public navigation categories",function (){
  vitest.it("keeps the subject names returned by production",function (){
    vitest.expect(
      categories.categoryRows({"subjects":["Politics","Economy","Housing"]})
    ).toEqual([{"name":"Politics"},{"name":"Economy"},{"name":"Housing"}]);
  });
  vitest.it("respects catalogue ordering and archived categories",function (){
    vitest.expect(categories.categoryRows({
      "categories":[
            {"name":"Health","sort_order":1},
            {"name":"Archived","archived":true},
            {"name":"Energy","sort_order":2}
          ]
    })).toEqual([
      {"name":"Health","sort_order":1},
      {"name":"Energy","sort_order":2}
    ]);
  });
  vitest.it("preserves an explicitly empty catalogue",function (){
    vitest.expect(
      categories.categoryRows({"categories":[],"subjects":["Politics"]})
    ).toEqual([]);
  });
  vitest.it("offers standard categories before a supported response is available",function (){
    vitest.expect(categories.categoryRows({}).map(function (row){
      return row.name;
    })).toEqual([
      "Politics",
      "Economy",
      "Business",
      "Housing",
      "Infrastructure",
      "Energy",
      "Health",
      "Education",
      "Environment"
    ]);
  });
});