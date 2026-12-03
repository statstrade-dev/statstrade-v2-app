import * as profile_editor from '@statstrade/feature/profile/profile-editor.jsx'

// statstrade-web.page.account.profile/Page [12] 
export function Page(){
  return (
    <profile_editor.ProfileEditor/>);
}

// statstrade-web.page.account.profile/page-model-key [17] 
Page["pageModelKey"] = "/account/profile";

export default Page