import React from 'react'

import * as T from 'tamagui'

import 
  {Activity,FlaskConical,LogIn,LogOut,Minus,Monitor,SquareMinus,SquarePlus,User,Wrench}
 from '@tamagui/lucide-icons'

import * as devtools_auth from '@statstrade/edge/lib/js/react/devtools-auth.jsx'

import * as kd from '@xtalk/lang/common-data.js'

import * as rq from '@statstrade/edge/lib/js/lib/react-query.jsx'

import * as ui_router from '@statstrade/component/ui-router.jsx'

import * as api_public from '@statstrade/edge/remote/api-public.jsx'

import * as kl from '@xtalk/lang/common-lib.js'

import * as sb from '@statstrade/edge/remote/util-supabase.jsx'

import * as ui from '@statstrade/component/ui-common.jsx'

import * as api_nextjs from '@statstrade/edge/remote/api-nextjs.jsx'

import * as gs from '@statstrade/edge/global-store.jsx'

import * as ks from '@xtalk/lang/common-string.js'

import * as gu from '@statstrade/edge/global-ui.jsx'

import * as api_debug from '@statstrade/edge/remote/api-debug.jsx'

// statsui.basic.layout.common.frame-devtool/FrameDevtoolContext [31] 
export var FrameDevtoolContext = React.createContext();

// statsui.basic.layout.common.frame-devtool/api-sign-in [34] 
export function api_sign_in(user){
  if(!user.password){
    throw new Error("This account has no password configured.");
  }
  gs.setStore(["dev","user"],user.handle);
  gs.setStore(["dev","sign-in"],true);
  return devtools_auth.signInWithAccount(function (account){
    return sb.signInWithPassword(sb.getClient(),account);
  },user).catch(function (error){
    gs.setStore(["dev","sign-in"],false);
    throw error;
  });
}

// statsui.basic.layout.common.frame-devtool/FrameDevtoolLayout [57] 
export function FrameDevtoolLayout({children,color}){
  return (
    <T.View
      opacity={0.8}
      position="fixed"
      bottom={20}
      right={15}
      zIndex={1000}
      padding="3px"
      borderRadius="$2"
      backgroundColor={color}>{children}
    </T.View>);
}

// statsui.basic.layout.common.frame-devtool/FrameDevtoolPopup [74] 
export function FrameDevtoolPopup({arrowProps,children,color,contentProps,icon,placement}){
  let [open,setOpen] = React.useState(false);
  return (
    <ui.PopoverMenu
      onOpenChange={setOpen}
      open={open}
      buttonProps={{"size":"$2"}}
      contentProps={{
          "backgroundColor":color,
          "borderWidth":0,
          "gap":"$1",
          "opacity":0.8,
          "padding":"$2",
          ...contentProps
        }}
      button={(
          <ui.ButtonNormal icon={icon} backgroundColor={color} size="$2"/>)}
      icon={icon}
      size="$4"
      arrowProps={{
          "backgroundColor":color,
          "borderWidth":0,
          "size":"$3",
          ...arrowProps
        }}
      placement={placement || "bottom-start"}>{children}
    </ui.PopoverMenu>);
}

// statsui.basic.layout.common.frame-devtool/FrameDevtoolButton [100] 
export function FrameDevtoolButton({children,onPress,...props}){
  return (
    <ui.ButtonNormal
      fontSize="8px"
      justifyContent="left"
      onPress={onPress}
      size="$1"
      {...props}>{children}
    </ui.ButtonNormal>);
}

// statsui.basic.layout.common.frame-devtool/FrameDevtoolIconButton [109] 
export function FrameDevtoolIconButton({children,...props}){
  return (
    <ui.ButtonNormal margin={0} padding="3px" size="$1" width="12px" {...props}>{children}</ui.ButtonNormal>);
}

// statsui.basic.layout.common.frame-devtool/frameDevtoolUserAccounts [122] 
export var frameDevtoolUserAccounts = [
  {
  "email":"super@statstrade.io",
  "password":"hello123",
  "handle":"super",
  "is_super":true
},
  {
  "email":"test1@statstrade.io",
  "password":"hello123",
  "handle":"test1"
},
  {
  "email":"test2@statstrade.io",
  "password":"hello123",
  "handle":"test2",
  "onboarding":true
},
  {
  "email":"test3@statstrade.io",
  "password":"hello123",
  "handle":"test3",
  "is_verified":false
},
  {"email":"zcaudate@outlook.com","handle":"zcaudate"}
];

// statsui.basic.layout.common.frame-devtool/frameDevtoolUserAccountsLu [141] 
export var frameDevtoolUserAccountsLu = kd.arr_juxt(frameDevtoolUserAccounts,kd.key_fn("handle"),kl.identity);

// statsui.basic.layout.common.frame-devtool/FrameDevtoolUserRow [146] 
export function FrameDevtoolUserRow({user}){
  let {api,controls,page} = React.useContext(FrameDevtoolContext);
  let backgroundColor = "$color1";
  let {auth} = user;
  let isCurrent = kd.get_in(controls.session,["user","email"]) == kd.get_in(user,["email"]);
  let ncolor = isCurrent ? "$color12" : "$color1";
  let nbackgroundColor = isCurrent ? "$color1" : "$color12";
  return (
    <T.XStack
      alignItems="center"
      flex={1}
      paddingHorizontal={2}
      borderRadius={4}
      backgroundColor={nbackgroundColor}
      width="120px">
      <FrameDevtoolIconButton
        icon={auth ? Minus : null}
        color={ncolor}
        backgroundColor={nbackgroundColor}
        disabled={!auth}
        onPress={function (){
            api.mutations.delete_testuser.mutateAsync({"id":auth.id}).then(function (){
              page.toast.show(ui.t("User Deleted"),{
                "message":JSON.stringify(kd.obj_pick(user,["email","password","handle","is_super"]))
              });
              if(isCurrent){
                return api.mutations.sign_out.mutateAsync();
              }
            });
          }}/>
      <FrameDevtoolButton
        flex={1}
        color={ncolor}
        backgroundColor={nbackgroundColor}
        disabled={!user.password}
        onPress={function (){
            if(!auth){
              api.mutations.create_testuser.mutateAsync(user).then(function (res){
                if(res.error){
                  throw res.error;
                }
                page.toast.show(ui.t("User Created"),{"message":JSON.stringify(user)});
                if(user.is_verified == false){
                  return res;
                }
                return api.mutations.sign_in.mutateAsync(user);
              }).catch(function (error){
                page.toast.show(ui.t("User Setup Failed"),{
                  "message":error.message || "Could not create or sign in to this test user."
                });
              });
            }
            else if(!isCurrent){
              api.mutations.sign_in.mutateAsync(user).catch(function (error){
                page.toast.show(ui.t("Sign In Failed"),{
                  "message":error.message || "Check the test account credentials."
                });
              });
            }
          }}>{user.handle}
      </FrameDevtoolButton>
      <FrameDevtoolIconButton
        icon={Monitor}
        color={ncolor}
        backgroundColor={nbackgroundColor}
        onPress={function (){
            console.log(user);
          }}/>
    </T.XStack>);
}

// statsui.basic.layout.common.frame-devtool/FrameDevtoolUser [229] 
export function FrameDevtoolUser(){
  let {api,controls} = React.useContext(FrameDevtoolContext);
  React.useEffect(function (){
    api.queries.list_testusers.setInput({"emails":frameDevtoolUserAccounts.map(kd.key_fn("email"))});
  },[]);
  let users = kd.get_in(api.queries.list_testusers,["data","data"]) || [];
  let userError = kd.get_in(api.queries.list_testusers,["error","message"]);
  return (
    <FrameDevtoolPopup
      icon={User}
      color={controls.color}
      placement="left-end"
      contentProps={{"backgroundColor":"$color12"}}
      arrowProps={{"backgroundColor":"$color12"}}>
      <T.YStack gap="$1">
        {userError ? (
          <T.Text fontSize="8px" color="$red8" maxWidth="190px">{"Could not load users: " + userError}</T.Text>) : null}
        {frameDevtoolUserAccounts.map(function (account){
          let auth_user = users.find(function (candidate){
            return candidate.email == account.email;
          });
          let user = kd.obj_assign({},auth_user);
          user = kd.obj_assign(user,account);
          let key = account.handle;
          return (
            <FrameDevtoolUserRow user={user} key={key}/>);
        })}
      </T.YStack>
    </FrameDevtoolPopup>);
}

// statsui.basic.layout.common.frame-devtool/FrameDevtoolSharedWorker [273] 
export function FrameDevtoolSharedWorker(){
  let {controls,sharedWorker} = React.useContext(FrameDevtoolContext);
  let state = kd.get_in(sharedWorker,["state"]);
  let connection = kd.get_in(state,["connection"]);
  let status = connection ? "connected" : "disconnected";
  let transport_id = kd.get_in(connection,["transport_id"]) || "n/a";
  let transport_kind = kd.get_in(connection,["transport","meta","kind"]) || "n/a";
  let worker = kd.get_in(connection,["ready","worker"]) || "n/a";
  let signal = kd.get_in(connection,["ready","signal"]) || "n/a";
  let init_status = kd.get_in(state,["init","status"]) || "n/a";
  return (
    <FrameDevtoolPopup
      icon={Monitor}
      color={controls.color}
      placement="bottom-end"
      contentProps={{
          "alignItems":"flex-start",
          "justifyContent":"left",
          "minWidth":"190px"
        }}>
      <T.YStack gap="$1">
        <T.Text fontFamily="monospace" fontSize="8px">SharedWorker</T.Text>
        <T.Text fontFamily="monospace" fontSize="8px">{"status: " + status}</T.Text>
        <T.Text fontFamily="monospace" fontSize="8px">{"transport: " + transport_kind}</T.Text>
        <T.Text fontFamily="monospace" fontSize="8px">{"transport-id: " + transport_id}</T.Text>
        <T.Text fontFamily="monospace" fontSize="8px">{"worker: " + worker}</T.Text>
        <T.Text fontFamily="monospace" fontSize="8px">{"signal: " + signal}</T.Text>
        <T.Text fontFamily="monospace" fontSize="8px">{"init: " + init_status}</T.Text>
        <FrameDevtoolButton
          backgroundColor={controls.color}
          onPress={function (){
              console.log("SHAREDWORKER",sharedWorker);
            }}>Inspect
        </FrameDevtoolButton>
      </T.YStack>
    </FrameDevtoolPopup>);
}

// statsui.basic.layout.common.frame-devtool/FrameDevtoolActivity [331] 
export function FrameDevtoolActivity(){
  let context = React.useContext(FrameDevtoolContext);
  let {controls} = context;
  let router = ui_router.useRouter();
  return (
    <FrameDevtoolPopup
      icon={Activity}
      color={controls.color}
      placement="bottom-end"
      contentProps={{"alignItems":"flex-start","justifyContent":"left"}}>
      <FrameDevtoolButton
        backgroundColor={controls.color}
        onPress={function (){
            console.log("G Store",gs.getStore());
          }}>G Store
      </FrameDevtoolButton>
      <FrameDevtoolButton
        backgroundColor={controls.color}
        onPress={function (){
            console.log("G UI",gu.getUI());
          }}>G UI
      </FrameDevtoolButton>
      <FrameDevtoolButton
        backgroundColor={controls.color}
        onPress={function (){
            console.log("SESSION",controls.session);
          }}>Auth Session
      </FrameDevtoolButton>
      <FrameDevtoolButton
        backgroundColor={controls.color}
        onPress={function (){
            console.log("TOOL CONTEXT",context);
          }}>Tool Context
      </FrameDevtoolButton>
      <FrameDevtoolButton
        backgroundColor={controls.color}
        onPress={function (){
            console.log(gu.getUI(["dev"]));
          }}>Dev All
      </FrameDevtoolButton>
      <FrameDevtoolButton
        backgroundColor={controls.color}
        onPress={function (){
            globalThis.DevContext = gu.getUI(["dev","context"]);
            console.log(gu.getUI(["dev","context"]));
          }}>Dev Context
      </FrameDevtoolButton>
      <FrameDevtoolButton
        backgroundColor={controls.color}
        onPress={function (){
            globalThis.DevQueries = gu.getUI(["dev","context","api","queries"]);
            console.log(globalThis.DevQueries);
          }}>Dev Queries
      </FrameDevtoolButton>
      <FrameDevtoolButton
        backgroundColor={controls.color}
        onPress={function (){
            globalThis.DevOutputs = kd.obj_map(
              gu.getUI(["dev","context","api","queries"]),
              kd.key_fn("output")
            );
            console.log(globalThis.DevOutputs);
          }}>Dev Outputs
      </FrameDevtoolButton>
    </FrameDevtoolPopup>);
}

// statsui.basic.layout.common.frame-devtool/FrameDevtoolWrench [407] 
export function FrameDevtoolWrench(){
  let {controls,page} = React.useContext(FrameDevtoolContext);
  let {current,setCurrent} = ui.useThemeGlobal();
  return (
    <FrameDevtoolPopup
      icon={Wrench}
      color={controls.color}
      placement="bottom"
      contentProps={{"alignItems":"flex-start","justifyContent":"left"}}>
      <FrameDevtoolButton
        backgroundColor={controls.color}
        onPress={function (){
            page.toast.show(
              ui.t("Ping Toast"),
              {"message":ui.t("This is an example of the ping toast")}
            );
          }}>Ping Toast
      </FrameDevtoolButton>
      <FrameDevtoolButton
        backgroundColor={controls.color}
        onPress={function (){
            setCurrent((current == "light") ? "dark" : "light");
          }}>{"Theme " + ks.capitalize(current)}
      </FrameDevtoolButton>
      <FrameDevtoolButton
        backgroundColor={controls.color}
        onPress={function (){
            let uid = kd.get_in(controls.session,["user","id"]);
            if(uid){
              sb.queryTable("User",{
                "select":"is_onboarded",
                "filters":[{"column":"id","value":uid}],
                "single":true
              },{"schema":"szn_type"}).then(function (res){
                let current = kd.get_in(res,["data","is_onboarded"]);
                if(res["error"]){
                  console.error(res["error"]);
                  return null;
                }
                api_public.user_set_public({"is_onboarded":!current}).then(function (){
                  page.toast.show(
                    ui.t("Onboarding Toggled"),
                    {"message":"User onboarding set to " + !current}
                  );
                  window.location.reload();
                });
              });
            }
          }}>Toggle Onboarding
      </FrameDevtoolButton>
    </FrameDevtoolPopup>);
}

// statsui.basic.layout.common.frame-devtool/FrameDevtoolInfo [465] 
export function FrameDevtoolInfo(){
  let {api,controls,page} = React.useContext(FrameDevtoolContext);
  let dims = ui.useWindowDimensions();
  let handle = kd.get_in(controls.session,["user","user_metadata","handle"]) || kd.get_in(controls.session,["user","email"]) || "anon";
  return (
    <T.XStack padding="$1" gap="$1">
      <T.YStack flex={1}>
        <FrameDevtoolButton
          backgroundColor={controls.color}
          width="50px"
          onPress={function (){
              if(controls.session){
                api.mutations.sign_out.mutateAsync();
              }
              else{
                api.mutations.sign_in.mutateAsync(
                  frameDevtoolUserAccountsLu[gs.getStore(["dev","user"]) || "super"]
                ).catch(function (error){
                  page.toast.show(ui.t("Sign In Failed"),{
                    "message":error.message || "Check the test account credentials."
                  });
                });
              }
            }}>{handle}
        </FrameDevtoolButton>
      </T.YStack>
      <T.YStack>
        <T.Text fontFamily="monospace" fontSize="8px">{"w: " + dims.width}</T.Text>
        <T.Text fontFamily="monospace" fontSize="8px">{"h: " + dims.height}</T.Text>
      </T.YStack>
    </T.XStack>);
}

// statsui.basic.layout.common.frame-devtool/frameDevtoolApi [514] 
export var frameDevtoolApi = {
  "queries":{
    "list_testusers":{
      "fn":api_debug.debug_get_users_by_email,
      "args":[{"name":"input","keys":["emails"]}]
    }
  },
  "mutations":{
    "sign_in":{"fn":api_sign_in},
    "sign_out":{
      "fn":function (){
        return sb.signOut(sb.getClient());
      }
    },
    "create_testuser":{
      "fn":api_nextjs.debug_testusers_create,
      "refresh":["list_testusers"]
    },
    "delete_testuser":{
      "fn":api_nextjs.debug_testusers_delete,
      "refresh":["list_testusers"]
    }
  }
};

// statsui.basic.layout.common.frame-devtool/useFrameDevtoolContext [528] 
export function useFrameDevtoolContext(){
  let toast = ui.useToastController();
  let [session,setSession] = sb.useListenSession();
  let color = session ? (session.access_token ? (kd.get_in(session,["user","user_metadata","super"]) ? "$purple8" : "$green8") : "$red8") : "$color1";
  let [debugContent,setDebugContent] = React.useState(null);
  let [sharedWorker,setSharedWorker] = React.useState(null);
  let api = rq.useApi(frameDevtoolApi);
  let controls = {color,session,setSession};
  let page = {toast};
  return {api,controls,debugContent,page,setDebugContent,setSharedWorker,sharedWorker};
}

// statsui.basic.layout.common.frame-devtool/useDevtoolInjection [558] 
export function useDevtoolInjection(content){
  let {setDebugContent} = React.useContext(FrameDevtoolContext);
  React.useEffect(function (){
    setDebugContent(content);
    return function (){
      setDebugContent(null);
    };
  },[]);
}

// statsui.basic.layout.common.frame-devtool/useDevtoolSharedWorker [569] 
export function useDevtoolSharedWorker(resource){
  let context = React.useContext(FrameDevtoolContext);
  let setSharedWorker = context ? context["setSharedWorker"] : null;
  React.useEffect(function (){
    if(setSharedWorker){
      setSharedWorker(resource);
      return function (){
        setSharedWorker(null);
      };
    }
    return undefined;
  },[setSharedWorker,resource]);
}

// statsui.basic.layout.common.frame-devtool/FrameDevtoolScreen [585] 
export function FrameDevtoolScreen(){
  let {controls,debugContent} = React.useContext(FrameDevtoolContext);
  if(!debugContent){
    return null;
  }
  return (
    <FrameDevtoolPopup
      icon={FlaskConical}
      color={controls.color}
      placement="top-end"
      contentProps={{"backgroundColor":"$color12"}}
      arrowProps={{"backgroundColor":"$color12"}}>{debugContent}
    </FrameDevtoolPopup>);
}

// statsui.basic.layout.common.frame-devtool/FrameDevtoolProvider [600] 
export function FrameDevtoolProvider({children}){
  let context = useFrameDevtoolContext();
  gu.usePathContext(["devtool"],context);
  let {controls,page} = context;
  sb.useListeners({
    "onSignedIn":function ({user}){
        if(gs.getStore(["dev","sign-in"],true)){
          page.toast.show(
            ui.t("Login Successful"),
            {"message":"Signed in as " + user.email + "."}
          );
          gs.setStore(["dev","sign-in"],false);
        }
      },
    "onSignedOut":function (){
        page.toast.show(ui.t("Logout Successful"));
      }
  });
  return (
    <FrameDevtoolContext.Provider value={context}>{children}</FrameDevtoolContext.Provider>);
}

// statsui.basic.layout.common.frame-devtool/FrameDevtoolPanel [627] 
export function FrameDevtoolPanel(){
  let context = React.useContext(FrameDevtoolContext);
  let {controls} = context;
  return (
    <FrameDevtoolLayout color={controls.color}>
      <T.YStack gap="$1">
        <T.XStack gap="$1">
          {(process.env.NODE_ENV == "development") ? (
            <FrameDevtoolUser/>) : null}
          <FrameDevtoolWrench/>
          <FrameDevtoolScreen/>
          <FrameDevtoolSharedWorker/>
          <FrameDevtoolActivity/>
        </T.XStack>
        <FrameDevtoolInfo/>
      </T.YStack>
    </FrameDevtoolLayout>);
}