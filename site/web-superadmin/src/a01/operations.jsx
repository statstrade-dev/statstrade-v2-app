import * as T from 'tamagui'

import React from 'react'

import * as rq from '@statstrade/edge/lib/js/lib/react-query.js'

import * as api_superadmin from '@statstrade/edge/remote/api-superadmin.jsx'

import * as sb from '@statstrade/edge/remote/util-supabase.jsx'

import * as workspace from '@statstrade/web-superadmin/adminweb/workspace.jsx'

// statstrade-superadmin.a01.operations/operationsApi [12] 
export var operationsApi = {
  "queries":{"snapshot":{"fn":api_superadmin.super_operations_snapshot}},
  "mutations":{
    "command":{
      "fn":api_superadmin.super_operations_command,
      "refresh":["snapshot"]
    },
    "set_platform_grant":{
      "fn":api_superadmin.super_set_platform_grant,
      "refresh":["snapshot"]
    },
    "revoke_platform_grant":{
      "fn":api_superadmin.super_revoke_platform_grant,
      "refresh":["snapshot"]
    }
  }
};

// statstrade-superadmin.a01.operations/queueProjection [23] 
export function queueProjection(snapshot,resource,statuses){
  let queues = snapshot["queues"] || {};
  let status_counts = snapshot["status_counts"] || {};
  let counts = status_counts[resource] || {};
  let rows = queues[resource] || [];
  let total = statuses.reduce(function (sum,status){
    return sum + (counts[status] || 0);
  },0);
  return {
    "resource":resource,
    "rows":rows,
    "count":total,
    "has-more":total > rows["length"]
  };
}

// statstrade-superadmin.a01.operations/operationProjection [40] 
export function operationProjection(snapshot,mode){
  let data = snapshot || {};
  let counts = data["counts"] || {};
  let rows = data["rows"] || {};
  let status_counts = data["status_counts"] || {};
  let metrics = [
    ["Users","users"],
    ["Platform grants","platform_grants"],
    ["Providers","integration_providers"],
    ["Integration events","integration_events"],
    ["MCP approvals","mcp_approvals"],
    ["Platform approvals","system_platform_approvals"],
    ["Audit records","operations_audit"]
  ].map(function (spec){
    return {"label":spec[0],"value":counts[spec[1]] || 0};
  });
  let providers = queueProjection(data,"integration_providers",["pending","degraded"]);
  let events = queueProjection(data,"integration_events",["received","failed","replaying"]);
  let mcp_approvals = queueProjection(data,"mcp_approvals",["requested"]);
  let platform_approvals = queueProjection(data,"system_platform_approvals",["requested"]);
  let grants = rows["platform_grants"] || [];
  let grant_counts = status_counts["platform_grants"] || {};
  let grant_total = (grant_counts["active"] || 0) + (grant_counts["suspended"] || 0) + (grant_counts["revoked"] || 0);
  let audit = rows["operations_audit"] || [];
  let audit_count = counts["operations_audit"] || 0;
  return (mode == "overview") ? {
    "title":"Operations overview",
    "metrics":metrics,
    "lists":[providers,events,mcp_approvals,platform_approvals]
  } : ((mode == "health") ? {
    "title":"Integration health",
    "metrics":[
        {
          "label":"Providers needing attention",
          "value":providers["count"]
        },
        {
          "label":"Integration events needing attention",
          "value":events["count"]
        }
      ],
    "lists":[providers,events]
  } : ((mode == "access") ? {
    "title":"Platform access",
    "metrics":[{"label":"Platform grants","value":grant_total}],
    "lists":[
        {
          "resource":"platform_grants",
          "rows":grants,
          "count":grant_total,
          "has-more":grant_total > grants["length"]
        }
      ]
  } : ((mode == "approvals") ? {
    "title":"Approval queue",
    "metrics":[
        {"label":"MCP approvals","value":mcp_approvals["count"]},
        {
          "label":"Platform approvals",
          "value":platform_approvals["count"]
        }
      ],
    "lists":[mcp_approvals,platform_approvals]
  } : ((mode == "audit") ? {
    "title":"Operations audit",
    "metrics":[{"label":"Audit records","value":audit_count}],
    "lists":[
        {
          "resource":"operations_audit",
          "rows":audit,
          "count":audit_count,
          "has-more":audit_count > audit["length"]
        }
      ]
  } : {"title":"Operations overview","metrics":metrics,"lists":[]}))));
}

// statstrade-superadmin.a01.operations/permissionDenied? [111] 
export function permissionDeniedp(error){
  let code = error["code"] || "";
  let message = (error["message"] || "").toLowerCase();
  return (code == "42501") || ((code == "P0001") && message.includes("platform/permission-denied"));
}

// statstrade-superadmin.a01.operations/OperationList [120] 
export function OperationList({list}){
  let resource = list["resource"];
  let rows = list["rows"] || [];
  return React.createElement(T.YStack,{"key":resource,"gap":"$2","paddingTop":"$3"},React.createElement(T.Text,{"fontSize":"$4","fontWeight":"700"},resource),React.createElement(
    T.Text,
    {"fontFamily":"monospace","color":"$color10"},
    String(rows["length"]) + " of " + String(list["count"])
  ),list["has-more"] ? React.createElement(
    T.Text,
    {"color":"$color10"},
    "More matching records exist beyond this bounded queue."
  ) : null,rows.map(function (row){
    return React.createElement(T.XStack,{
      "key":row["id"] || row["user_id"] || row["time"],
      "gap":"$2",
      "padding":"$2"
    },React.createElement(T.Text,{"fontWeight":"600"},String(
      row["name"] || row["client_name"] || row["summary"] || row["tag"] || row["id"] || "Record"
    )),React.createElement(
      T.Text,
      {"fontFamily":"monospace","color":"$color10"},
      String(row["status"] || "")
    ));
  }));
}

// statstrade-superadmin.a01.operations/OperationsDesk [156] 
export function OperationsDesk({mode}){
  let [session] = sb.useListenSession();
  let current_session = session || {};
  let user = current_session["user"] || {};
  let actor_id = user["id"];
  let token = current_session["access_token"];
  let api = rq.useApi(operationsApi);
  React.useEffect(function (){
    if(actor_id){
      api.queries.snapshot.setInput({"actor-id":actor_id});
    }
  },[]);
  let query = api.queries.snapshot;
  let projection = operationProjection(query.output,mode);
  let error = query.error || api.mutations.command.error || api.mutations.set_platform_grant.error || api.mutations.revoke_platform_grant.error;
  return React.createElement(workspace.AdminwebShell,{"section":mode},React.createElement(T.YStack,{"gap":"$3","padding":"$4","maxWidth":1200},React.createElement(T.Text,{
    "className":"st-platform-page-heading",
    "fontSize":"$6",
    "fontWeight":"700"
  },projection["title"]),error ? React.createElement(
    T.Text,
    {"color":"$red10","accessibilityRole":"alert"},
    permissionDeniedp(error) ? "Platform admin access is required for this operational workspace." : (error["message"] || "Unable to load operational data.")
  ) : null,!token ? React.createElement(T.Anchor,{"href":"/auth/sign-in"},"Sign in to continue") : (query.isPending ? React.createElement(T.Text,{"color":"$color10"},"Loading operations snapshot…") : null),projection["lists"].map(function (list){
    return React.createElement(OperationList,{"list":list});
  })));
}