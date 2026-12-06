"use client";
import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

export default function SiteControls(){
  const [lang,setLang]=useState("en"),[theme,setTheme]=useState("light");
  useEffect(()=>{const l=localStorage.getItem("portfolio-lang")||"en",t=localStorage.getItem("portfolio-theme-v2")||"light";setLang(l);setTheme(t);document.documentElement.lang=l;document.documentElement.dir=l==="ar"?"rtl":"ltr";document.body.dataset.theme=t},[]);
  function language(){const l=lang==="en"?"ar":"en";setLang(l);localStorage.setItem("portfolio-lang",l);document.documentElement.lang=l;document.documentElement.dir=l==="ar"?"rtl":"ltr"}
  function color(){const t=theme==="dark"?"light":"dark";setTheme(t);localStorage.setItem("portfolio-theme-v2",t);document.body.dataset.theme=t}
  return <span className="nav-actions"><button className="lang-button" onClick={language} aria-label="Switch language">{lang==="en"?"ع":"EN"}</button><button className="icon-button" onClick={color} aria-label="Toggle color theme">{theme==="dark"?<Sun size={15}/>:<Moon size={15}/>}</button></span>
}
