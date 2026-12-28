import dynamic from 'next/dynamic'

// statstrade-web.page.admin.reputation.budgets/Workspace [5] 
export var Workspace = dynamic(function (){
  return import("@statstrade/feature/manage/page-workspace.jsx").then(function (module){
    return module.ManagementPage;
  });
},{"ssr":false});

// statstrade-web.page.admin.reputation.budgets/Page [6] 
export function Page(){
  return (
    <Workspace pageKey="reputation-budgets"/>);
}

// statstrade-web.page.admin.reputation.budgets/page-model-key [7] 
Page["pageModelKey"] = "/admin/reputation/budgets";

export default Page