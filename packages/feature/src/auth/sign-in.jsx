import React from 'react'

import * as T from 'tamagui'

import {Github} from '@tamagui/lucide-icons'

import * as ui_controls from '@statstrade/edge/ui-controls.jsx'

import * as ui_router from '@statstrade/component/ui-router.jsx'

import * as ui_section from '@statstrade/component/ui-section.jsx'

import * as common_auth from '@statstrade/group/common-auth-action.jsx'

import * as journey from '@statstrade/web-main/lib/auth-journey.jsx'

import * as ui from '@statstrade/component/ui-common.jsx'

import * as gs from '@statstrade/edge/global-store.jsx'

import * as ui_form from '@statstrade/component/ui-form.jsx'

import * as gu from '@statstrade/edge/global-ui.jsx'

import * as logo_google from '@statstrade/component/logo/logo-google.jsx'

// statstrade-web.feature.auth.sign-in/SignInContext [31] 
export var SignInContext = React.createContext({});

// statstrade-web.feature.auth.sign-in/SignInForm [34] 
export function SignInForm(){
  let context = React.useContext(SignInContext);
  let {api,controls,forms} = context;
  let toast = ui.useToastController();
  let isBusy = api.mutations.sign_in.isPending || api.mutations.sign_in_oauth.isPending;
  return (
    <T.Form
      onSubmit={forms.sign_in.handleSubmit(function (){
          api.mutations.sign_in.mutateAsync(forms.sign_in.getValues()).then(function ({data,error}){
            if(error){
              controls.setCurrentError(error);
              forms.sign_in.reset();
              toast.show(ui.t("Login Failed"),{"message":ui.t("Please try again.")});
            }
            else{
              gs.setStore(["flags","sign-in"],true);
              controls.setCurrentStage("success");
            }
          });
        })}>
      <T.YStack marginTop="$3" gap="$6">
        <ui_form.FormInput
          autoFocus={true}
          title="Email"
          field="email"
          control={forms.sign_in.control}
          placeholder="Enter your email"
          disabled={isBusy}/>
        <ui_form.FormInput
          title="Password"
          field="password"
          control={forms.sign_in.control}
          placeholder="Enter your password"
          disabled={isBusy}
          secureTextEntry={true}
          autoComplete="password"
          textContentType="password"/>
        <T.XStack flexDirection="row-reverse" gap="$4">
          <T.FormTrigger asChild={true} borderWidth={0}>
            <span className="st-auth-primary" style={{"display":"contents"}}>
              <ui.ButtonInverse
                className="st-primary-button"
                flex={4}
                size="$5"
                icon={isBusy ? (function (){
                    return (
                      <T.Spinner/>);
                  }) : null}
                disabled={isBusy || !forms.sign_in.formState.isValid}>{isBusy ? "" : ui.t("Sign In")}
              </ui.ButtonInverse>
            </span>
          </T.FormTrigger>
          <ui.ButtonOutlined
            className="st-secondary-button"
            flex={1}
            size="$5"
            borderWidth={0}
            onPress={function (){
                controls.setCurrentError(null);
                forms.sign_in.reset();
              }}>{ui.t("Clear")}
          </ui.ButtonOutlined>
        </T.XStack>
      </T.YStack>
    </T.Form>);
}

// statstrade-web.feature.auth.sign-in/SignInScreenLogin [107] 
export function SignInScreenLogin(){
  let context = React.useContext(SignInContext);
  let {api,controls,forms,pathPrefix} = context;
  let isBusy = api.mutations.sign_in.isPending || api.mutations.sign_in_oauth.isPending;
  function startOAuth(provider){
    controls.setCurrentError(null);
    api.mutations.sign_in_oauth.mutateAsync({
      "provider":provider,
      "options":{"redirectTo":journey.callbackUrl(pathPrefix)}
    }).then(function (result){
      if(result.error){
        controls.setCurrentError(result.error);
      }
    }).catch(function (error){
      controls.setCurrentError(error);
    });
  }
  return (
    <React.Fragment>
      <header className="st-sign-in-heading">
        <p className="st-section-label">Your Statstrade account</p>
        <h2>{context.heading || "Sign in"}</h2>
        <p className="st-auth-caption">
          {context.description || "Welcome back. Sign in to join the conversation."}
        </p>
      </header>
      <div className="st-auth-providers">
        <button
          type="button"
          className="st-auth-provider"
          disabled={isBusy}
          onClick={function (){
              startOAuth("google");
            }}><logo_google.LogoGoogle/><span>Continue with Google</span>
        </button>
        <button
          type="button"
          className="st-auth-provider"
          disabled={isBusy}
          onClick={function (){
              startOAuth("github");
            }}><Github size={18}/><span>Continue with GitHub</span>
        </button>
      </div>
      <div className="st-auth-divider"><span>or use your email</span></div>
      <T.YStack flex={1} gap="$3">
        <ui_form.FormError error={controls.currentError}/>
        <SignInForm/>
        <ui.Horizontal marginVertical="$2" borderColor="$color1"/>
        <T.XStack gap="$3">
          <span className="st-auth-link" style={{"display":"contents"}}>
            <ui.ButtonLink
              className="st-auth-link"
              href={journey.authHref(pathPrefix,"forgot-password")}>{ui.t("Forgot Password")}
            </ui.ButtonLink>
          </span>
          <T.View flex={1}/>
          <span className="st-auth-link" style={{"display":"contents"}}>
            <ui.ButtonLink
              className="st-auth-link"
              href={journey.authHref(pathPrefix,"new-account")}>{ui.t("New Account")}
            </ui.ButtonLink>
          </span>
        </T.XStack>
      </T.YStack>
    </React.Fragment>);
}

// statstrade-web.feature.auth.sign-in/SignInScreenSuccess [161] 
export function SignInScreenSuccess(){
  let router = ui_router.useRouter();
  let context = React.useContext(SignInContext);
  let {controls,forms} = context;
  React.useEffect(function (){
    let target = journey.storedTarget();
    let timer = setTimeout(function (){
      router.replace(target);
    },500);
    return function (){
      clearTimeout(timer);
    };
  },[]);
  return (
    <React.Fragment>
      <ui_section.MinHeader
        paragraphProps={{"className":"st-auth-caption"}}
        title={ui.t("Sign in Success")}
        paragraph={ui.t("Opening your account.")}/>
      <ui_section.SectionMinInfo
        logo={(
            <T.View><T.Spinner size="large" color="$accent9"/></T.View>)}
        left={(
            <span className="st-auth-link" style={{"display":"contents"}}><ui.ButtonLink href="/">{ui.t("Go Home")}</ui.ButtonLink></span>)}
        right={(
            <span className="st-auth-link" style={{"display":"contents"}}>
              <ui.ButtonLink href="/account/profile">{ui.t("Go to Account")}</ui.ButtonLink>
            </span>)}/>
    </React.Fragment>);
}

// statstrade-web.feature.auth.sign-in/SignInScreenMain [195] 
export function SignInScreenMain(){
  let context = React.useContext(SignInContext);
  let {controls} = context;
  let Component = (null == ({"success":SignInScreenSuccess})[[controls.currentStage]]) ? SignInScreenLogin : ({"success":SignInScreenSuccess})[[controls.currentStage]];
  return (
    <section className="st-auth-panel st-sign-in-panel"><Component/></section>);
}

// statstrade-web.feature.auth.sign-in/SignInScreen [208] 
export function SignInScreen(props){
  let ctx = common_auth.useSignInContext(props);
  let controls = ui_controls.useControls([
    ["currentStage","initial"],
    "currentError",
    [
      "currentRedirect",
      props.redirectTo || process.env.NEXT_PUBLIC_SIGN_IN_REDIRECT || "/"
    ],
    ["isVerified",false]
  ]);
  let context = props.context || Object.assign(ctx,{
    "controls":controls,
    "pathPrefix":props.pathPrefix,
    "heading":props.heading,
    "description":props.description
  });
  gu.usePathContext(["sign_in"],context);
  return (
    <SignInContext.Provider value={context}><SignInScreenMain/></SignInContext.Provider>);
}