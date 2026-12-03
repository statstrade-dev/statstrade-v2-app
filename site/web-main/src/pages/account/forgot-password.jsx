import * as feature from '@statstrade/feature/auth/forgot-password.jsx'

import * as journey from '@statstrade/web-main/lib/auth-journey.jsx'

// statstrade-web.page.account.forgot-password/Page [15] 
export function Page(){
  let target = journey.useReturnTo();
  return (
    <feature.ForgotPasswordScreen/>);
}

// statstrade-web.page.account.forgot-password/page-model-key [21] 
Page["pageModelKey"] = "/account/forgot-password";

export default Page