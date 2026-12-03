import * as wallet from '@statstrade/feature/reputation/wallet.jsx'

// statstrade-web.page.wallet/Page [5] 
export function Page(){
  return (
    <wallet.Wallet/>);
}

// statstrade-web.page.wallet/page-model-key [6] 
Page["pageModelKey"] = "/account/wallet";

export default Page