import React from 'react'
import {createRoot} from 'react-dom/client'
import MarketingDiscoveryMotion from './MarketingDiscoveryMotion'
const time=new URLSearchParams(location.search).get('time')
createRoot(document.getElementById('film')).render(<MarketingDiscoveryMotion previewTime={time===null?undefined:Number(time)}/>)
