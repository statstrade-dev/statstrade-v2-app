import {Head,Html,Main,NextScript} from 'next/document'

import Script from 'next/script'

// statstrade-web.page._document/Document [4] 
export function Document(){
  return (
    <Html lang="en-AU">
      <Head>
        <Script
          src="/runtime/worker-fallback.js"
          strategy="beforeInteractive"/>
      </Head>
      <body><Main/><NextScript/></body>
    </Html>);
}

export default Document