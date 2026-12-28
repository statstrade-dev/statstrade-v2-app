import * as areas from '@statstrade/feature/civic/areas.jsx'

// statstrade-web.page.areas._area_id_/Page [4] 
export function Page(){
  return (
    <areas.AreasPage detail={true}/>);
}

// statstrade-web.page.areas._area_id_/page-model-key [5] 
Page["pageModelKey"] = "/areas/[area_id]";

export default Page