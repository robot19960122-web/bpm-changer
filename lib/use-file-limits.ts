'use client';
import {useEffect,useState} from 'react';
import {fileLimits,type FileLimits} from './free-usage';
export function useFileLimits(){const [limits,setLimits]=useState<FileLimits|null>(null);useEffect(()=>{let active=true;void fileLimits().then(x=>{if(active)setLimits(x);}).catch(()=>{});return()=>{active=false;};},[]);return limits;}
