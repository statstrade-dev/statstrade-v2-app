'use client'

import * as ui_section from '@statstrade/component/ui-section.jsx'

import * as ui from '@statstrade/component/ui-common.jsx'

// statstrade-superadmin.pages.auth.verify-account/Page [18] 
function Page(){
  return (
    <ui_section.MinFrameCenter>
      <ui_section.MinHeader
        title={ui.t("Verify Email")}
        paragraph={ui.t("Use the link in your email to verify your account.")}/>
      <ui.ButtonLink href="/auth/sign-in">{ui.t("Back to Sign In")}</ui.ButtonLink>
    </ui_section.MinFrameCenter>);
}

export default Page