import dynamic from 'next/dynamic'

// statstrade-web.page.admin.settings/Workspace [5] 
export var Workspace = dynamic(function (){
  return import("@statstrade/feature/manage/settings-screen.jsx").then(function (module){
    return module.SettingsScreen;
  });
},{
  "ssr":false,
  "loading":function (){
    return (
      <p role="status">Loading page…</p>);
  }
});

// statstrade-web.page.admin.settings/Page [9] 
export function Page(){
  return (
    <Workspace pageKey="settings"/>);
}

// statstrade-web.page.admin.settings/page-model-key [10] 
Page["pageModelKey"] = "/admin/settings";

export default Page