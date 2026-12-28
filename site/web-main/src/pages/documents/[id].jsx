import React from 'react'
import {useRouter} from 'next/router'
import {PublicDocument} from '@statstrade/feature/civic/document-tools.jsx'
export default function DocumentPage(){
  const {id,revision}=useRouter().query
  return <PublicDocument id={id} revision={revision}/>
}
