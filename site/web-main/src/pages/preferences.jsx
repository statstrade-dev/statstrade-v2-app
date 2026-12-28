import * as prefs from '@statstrade/feature/profile/preferences.jsx'

// statstrade-web.page.preferences/Page [4] 
export function Page(){
  return (
    <prefs.PreferencesPage/>);
}

// statstrade-web.page.preferences/page-model-key [5] 
Page["pageModelKey"] = "/account/preferences";

export default Page