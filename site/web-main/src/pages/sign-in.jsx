import * as journey from '@statstrade/web-main/lib/auth-journey.jsx'

import * as feature from '@statstrade/feature/auth/sign-in.jsx'

// statstrade-web.page.sign-in/Page [15] 
export function Page(){
  let target = journey.useReturnTo();
  return (
    <feature.SignInScreen redirectTo={target}/>);
}

// statstrade-web.page.sign-in/page-model-key [21] 
Page["pageModelKey"] = "/account/sign-in";

export default Page