import dynamic from 'next/dynamic'

// statstrade-web.page.admin.index/Workspace [5] 
export var Workspace = dynamic(function (){
  return import("@statstrade/feature/manage/page-workspace.jsx").then(function (module){
    return module.ManagementPage;
  });
},{
  "ssr":false,
  "loading":function (){
    return (
      <p role="status">Loading page…</p>);
  }
});

// statstrade-web.page.admin.index/Page [9] 
export function Page(){
  return (
    <Workspace pageKey="dashboard"/>);
}

// statstrade-web.page.admin.index/page-model-key [10] 
Page["pageModelKey"] = "/admin";

export default Page