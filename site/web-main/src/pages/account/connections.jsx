import * as threads from '@statstrade/feature/profile/threads-account.jsx'

import * as setup from '@statstrade/feature/profile/account-setup.jsx'

// statstrade-web.page.account.connections/Page [4] 
export function Page(){
  let account = setup.useAccount(false);
  return (
    <section className="st-page">
      <h1>Connected accounts</h1>
      <h2>Instagram</h2>
      <setup.InstagramStep account={account}/>
      <threads.ThreadsAccount/>
    </section>);
}

// statstrade-web.page.account.connections/page-model-key [5] 
Page["pageModelKey"] = "/account/connections";

export default Page