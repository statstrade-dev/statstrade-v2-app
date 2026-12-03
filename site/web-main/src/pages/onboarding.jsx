import * as prefs from '@statstrade/feature/profile/preferences.jsx'

// statstrade-web.page.onboarding/Page [4] 
export function Page(){
  return (
    <prefs.PreferencesPage/>);
}

// statstrade-web.page.onboarding/page-model-key [5] 
Page["pageModelKey"] = "/account/onboarding";

export default Page