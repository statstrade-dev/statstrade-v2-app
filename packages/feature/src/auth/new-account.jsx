import React from 'react'

import * as T from 'tamagui'

import {Github} from '@tamagui/lucide-icons'

import * as kd from '@statstrade/edge/lib/xt/lang/common-data.jsx'

import * as ui_controls from '@statstrade/edge/ui-controls.jsx'

import * as ui_router from '@statstrade/component/ui-router.jsx'

import * as r from '@statstrade/edge/lib/js/react.jsx'

import * as client_auth from '@statstrade/edge/remote/util-supabase.jsx'

import * as ui_section from '@statstrade/component/ui-section.jsx'

import * as common_auth from '@statstrade/group/common-auth-action.jsx'

import * as journey from '@statstrade/web-main/lib/auth-journey.jsx'

import * as ui from '@statstrade/component/ui-common.jsx'

import * as gs from '@statstrade/edge/global-store.jsx'

import * as ui_form from '@statstrade/component/ui-form.jsx'

import * as gu from '@statstrade/edge/global-ui.jsx'

import * as logo_google from '@statstrade/component/logo/logo-google.jsx'

// statstrade-web.feature.auth.new-account/NewAccountContext [30] 
export var NewAccountContext = React.createContext({});

// statstrade-web.feature.auth.new-account/NewAccountForm [34] 
export function NewAccountForm(){
  let context = React.useContext(NewAccountContext);
  let {api,controls,forms} = context;
  let toast = ui.useToastController();
  let isBusy = api.mutations.sign_up.isPending || api.mutations.sign_in_oauth.isPending;
  return (
    <T.Form
      onSubmit={forms.sign_up.handleSubmit(function (){
          journey.markSignupIntent(forms.sign_up.getValues().email);
          api.mutations.sign_up.mutateAsync(forms.sign_up.getValues()).then(function ({data,error}){
            if(error){
              journey.clearSignupIntent();
              controls.setCurrentError(error);
              forms.sign_up.reset();
              toast.show(
                ui.t("Create Account Failed"),
                {"message":ui.t("Please try again.")}
              );
            }
            else{
              gs.setStore(["flags","new-account"],true);
              controls.setCurrentStage("verify");
            }
          }).catch(function (error){
            journey.clearSignupIntent();
            controls.setCurrentError(error);
          });
        })}>
      <T.YStack marginTop="$3" gap="$6">
        <ui_form.FormInput
          autoFocus={true}
          title={ui.t("Email")}
          field="email"
          control={forms.sign_up.control}
          placeholder={ui.t("Enter your email")}
          disabled={isBusy}/>
        <ui_form.FormInput
          title={ui.t("Password")}
          field="password"
          control={forms.sign_up.control}
          placeholder={ui.t("Enter your Password")}
          disabled={isBusy}
          secureTextEntry={true}
          autoComplete="password"
          textContentType="password"/>
        <ui_form.FormCheckbox
          title={ui.t("I agree to the terms and conditions")}
          field="agree-terms"
          control={forms.sign_up.control}
          disabled={isBusy}/>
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
                disabled={isBusy || !forms.sign_up.formState.isValid}>{isBusy ? "" : ui.t("Sign Up")}
              </ui.ButtonInverse>
            </span>
          </T.FormTrigger>
        </T.XStack>
      </T.YStack>
    </T.Form>);
}

// statstrade-web.feature.auth.new-account/NewAccountScreenRegister [98] 
export function NewAccountScreenRegister(){
  let context = React.useContext(NewAccountContext);
  let {api,controls,pathPrefix} = context;
  let isBusy = api.mutations.sign_up.isPending || api.mutations.sign_in_oauth.isPending;
  function startOAuth(provider){
    journey.markSignupIntent(null);
    controls.setCurrentError(null);
    api.mutations.sign_in_oauth.mutateAsync({
      "provider":provider,
      "options":{"redirectTo":journey.callbackUrl(pathPrefix)}
    }).then(function (result){
      if(result.error){
        journey.clearSignupIntent();
        controls.setCurrentError(result.error);
      }
    }).catch(function (error){
      journey.clearSignupIntent();
      controls.setCurrentError(error);
    });
  }
  return (
    <React.Fragment>
      <ui_section.MinHeader
        paragraphProps={{"className":"st-auth-caption"}}
        title={ui.t("Create your statstrade.com.au account")}
        paragraph={ui.t("Start building in minutes")}/>
      <T.XStack gap="$4" flexWrap="wrap">
        <span className="st-auth-primary" style={{"display":"contents"}}>
          <ui.ButtonInverse
            flex={1}
            tooltip="Continue with Google"
            icon={logo_google.LogoGoogle}
            disabled={isBusy}
            onPress={function (){
                startOAuth("google");
              }}/>
        </span>
        <span className="st-auth-primary" style={{"display":"contents"}}>
          <ui.ButtonInverse
            flex={1}
            tooltip="Continue with Github"
            icon={Github}
            disabled={isBusy}
            onPress={function (){
                startOAuth("github");
              }}/>
        </span>
      </T.XStack>
      <ui.HorizontalText
        text={ui.t("OR")}
        marginVertical="$4"
        marginBottom="$2"
        borderColor="$color1"/>
      <T.YStack flex={1} gap="$3">
        <ui_form.FormError error={controls.currentError}/>
        <NewAccountForm/>
      </T.YStack>
      <ui.Horizontal marginVertical="$2" borderColor="$color1"/>
      <T.YStack alignItems="center">
        <span className="st-auth-link" style={{"display":"contents"}}>
          <ui.ButtonLink href={journey.authHref(pathPrefix,"sign-in")}>{ui.t("Already have an account?")}</ui.ButtonLink>
        </span>
      </T.YStack>
    </React.Fragment>);
}

// statstrade-web.feature.auth.new-account/markAccountVerifiedFromSession [162] 
export function markAccountVerifiedFromSession(session,current,setVerified){
  if(session && session["user"] && session["user"]["id"] && !current){
    setVerified(true);
    return true;
  }
  return false;
}

// statstrade-web.feature.auth.new-account/NewAccountScreenVerify [171] 
export function NewAccountScreenVerify(){
  let router = ui_router.useRouter();
  let [current,setCurrent,{startCountdown,stopCountdown}] = r.useCountdown(30,null,{"interval":1000});
  let context = React.useContext(NewAccountContext);
  let {api,controls,forms,pathPrefix} = context;
  let isBusy = api.mutations.sign_up.isPending || api.mutations.sign_in_oauth.isPending;
  let toast = ui.useToastController();
  let [session,_setSession,loaded] = client_auth.useListenSession();
  React.useEffect(function (){
    if(loaded){
      markAccountVerifiedFromSession(session,controls.isVerified,controls.setIsVerified);
    }
  },[session,loaded]);
  React.useEffect(function (){
    if(controls.isVerified){
      gs.setStore(["flags","sign-in"],true);
      new Promise(function (resolve){
        setTimeout(resolve,[1000]);
      }).then(function (){
        if(kd.not_emptyp(controls.currentRedirect)){
          router.replace(journey.storedTarget());
        }
      });
    }
  },[controls.isVerified]);
  return (
    <React.Fragment>
      <ui_section.MinHeader
        paragraphProps={{"className":"st-auth-caption"}}
        title={ui.t("Verify Email")}
        paragraph={ui.t(
            "Check your inbox for instructions to activate your account."
          )}/>
      <ui_section.SectionMinInfo
        logo={(current > 0) ? (
            <T.H1>{current + ""}</T.H1>) : (
            <span className="st-auth-primary" style={{"display":"contents"}}>
              <ui.ButtonInverse
                width={200}
                size="$6"
                disabled={(current != 0) || isBusy}
                icon={isBusy ? (function (){
                    return (
                      <T.Spinner/>);
                  }) : null}
                onPress={forms.sign_up.handleSubmit(function (){
                    api.mutations.sign_up.mutateAsync(forms.sign_up.getValues()).then(function ({data,error}){
                      if(data){
                        toast.show(ui.t("Verify Account"),{
                          "duration":2000,
                          "message":ui.t("Check your email at ") + forms.sign_up.getValues("email")
                        });
                        gs.setStore(["flags","new-account"],true);
                        setCurrent(30);
                        startCountdown();
                      }
                    });
                  })}>Resend
              </ui.ButtonInverse>
            </span>)}/>
      <T.YStack alignItems="center">
        <span className="st-auth-link" style={{"display":"contents"}}>
          <ui.ButtonLink href={journey.authHref(pathPrefix,"sign-in")}>{ui.t("Sign In")}</ui.ButtonLink>
        </span>
      </T.YStack>
    </React.Fragment>);
}

// statstrade-web.feature.auth.new-account/NewAccountScreenMain [245] 
export function NewAccountScreenMain(){
  let context = React.useContext(NewAccountContext);
  let {controls} = context;
  let Component = (null == ({"verify":NewAccountScreenVerify})[[controls.currentStage]]) ? NewAccountScreenRegister : ({"verify":NewAccountScreenVerify})[[controls.currentStage]];
  return (
    <section className="st-auth-panel"><Component/></section>);
}

// statstrade-web.feature.auth.new-account/NewAccountScreen [259] 
export function NewAccountScreen(props){
  let ctx = common_auth.useSignUpContext(props);
  let controls = ui_controls.useControls([
    ["currentStage","initial"],
    "currentError",
    ["currentRedirect",props.redirectTo || "/"],
    ["isVerified",false]
  ]);
  let context = props.context || Object.assign(ctx,{"controls":controls,"pathPrefix":props.pathPrefix});
  gu.usePathContext(["new_account"],context);
  gu.useSyncContext(context);
  return (
    <NewAccountContext.Provider value={context}><NewAccountScreenMain/></NewAccountContext.Provider>);
}