import Link from 'next/link'

// statstrade-web.page.account.index/Page [4] 
export function Page(){
  return (
    <section className="st-page">
      <h1>Your account</h1>
      <nav ariaLabel="Account sections">
        <p><Link href="/account/profile">Profile</Link></p>
        <p><Link href="/account/preferences">Preferences</Link></p>
        <p><Link href="/account/connections">Connected accounts</Link></p>
        <p><Link href="/account/wallet">Wallet & reputation</Link></p>
        <p><Link href="/account/activity">Activity</Link></p>
      </nav>
    </section>);
}

// statstrade-web.page.account.index/page-model-key [12] 
Page["pageModelKey"] = "/account";

export default Page