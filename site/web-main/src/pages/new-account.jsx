import * as journey from '@statstrade/web-main/lib/auth-journey.jsx'

import * as feature from '@statstrade/feature/auth/new-account.jsx'

// statstrade-web.page.new-account/Page [15] 
export function Page(){
  let target = journey.useReturnTo();
  return (
    <feature.NewAccountScreen redirectTo={target}/>);
}

// statstrade-web.page.new-account/page-model-key [21] 
Page["pageModelKey"] = "/account/register";

export default Page