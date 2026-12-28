import * as prefs from '@statstrade/feature/profile/preferences.jsx'

// statstrade-web.page.account.onboarding/Page [4] 
export function Page(){
  return (
    <prefs.PreferencesPage/>);
}

// statstrade-web.page.account.onboarding/page-model-key [5] 
Page["pageModelKey"] = "/account/onboarding";

export default Page