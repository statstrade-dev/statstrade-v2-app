'use client'

import * as feature from '@statstrade/feature/auth/forgot-password.jsx'

// statstrade-superadmin.pages.auth.forgot-password/Page [17] 
function Page(){
  return (
    <feature.ForgotPasswordScreen pathPrefix="/auth"/>);
}

export default Page