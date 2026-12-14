"use client";

import {useState, useEffect} from "react";
import {Share2} from "lucide-react";
import {setTeachingContext, type TeachingContext} from "@/lib/context/teachingContext";

export default function ChapterActions({course,hi}:{course:Omit<TeachingContext,"lastAccessedAt">;hi:boolean}) {
  const [message,setMessage] = useState("");
  useEffect(()=>{
    setTeachingContext(previous=>({
      ...course, lastAccessedAt:new Date().toISOString(),
      ...(previous.grade===course.grade && previous.subject===course.subject && previous.chapter===course.chapter ? {
        section:previous.section, classId:previous.classId, currentSlide:previous.currentSlide,
        completedTopics:previous.completedTopics, totalTopics:previous.totalTopics,
      } : {})
    }));
  },[course]);
  async function share(){
    const url=window.location.origin+window.location.pathname;
    try{
      if (navigator.share) await navigator.share({title:course.chapterTitle,url});
      else {
        await navigator.clipboard.writeText(url);
        setMessage(hi?"लिंक कॉपी हुआ":"Link copied");
      }
    } catch(error) {
      if ((error as Error).name!=="AbortError") setMessage(url);
    }
  }
  return <div className="flex flex-wrap items-center gap-2">
    <button type="button" onClick={share} className="inline-flex min-h-11 items-center gap-2 font-medium hover:underline">
      <Share2 size={17} aria-hidden/>{hi?"साझा करें":"Share chapter"}
    </button>
    <span role="status" className="break-all text-sm">{message}</span>
  </div>;
}
