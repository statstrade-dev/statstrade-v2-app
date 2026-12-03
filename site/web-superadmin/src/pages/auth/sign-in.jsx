'use client'

import * as feature from '@statstrade/feature/auth/sign-in.jsx'

// statstrade-superadmin.pages.auth.sign-in/Page [17] 
function Page(){
  return (
    <feature.SignInScreen
      pathPrefix="/auth"
      heading="Sign in"
      description="Welcome back. Continue to Statstrade Platform."/>);
}

export default Page