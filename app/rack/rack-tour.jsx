"use client";
import {useEffect,useRef,useState} from "react";
import styles from "./rack.module.css";

// Scroll distances in viewport heights, paired with the model's animation cues.
const stops = [[0,0],[.35,.13],[1.6,.55],[4.1,.8],[4.35,.823],[4.72,.857],[5,.89],[5.65,1]];
const readingStart = stops.at(-1)[0];


function sceneProgress(distance){
  for(let i=1;i<stops.length;i++){
    const [end,to]=stops[i];
    if(distance>end)continue;
    const [start,from]=stops[i-1];
    return from+(to-from)*(distance-start)/(end-start);
  }
  return 1;
}

const examples = [
  [["Stalkr","Monitor websites for changes over time."],["Portfolio","Explore the React and Three.js code behind this tour."],["E.M.I.L.Y","Schedule reminders from a personal dashboard."]],
  [["SysPerf","Monitor CPU usage and battery health."],["Samsung R&D","Query business data with MySQL and Athena."],["SysPerf","Track battery health alongside system performance."]],
  [["HandRail","Evaluate how clearly controls are labelled."],["HandRail","Find controls missing accessible names."],["Orbit Lab","Simulate satellite orbits in 3D."]]
];
const github="https://github.com/Mohamed-Ayaan358";
const destinations={
  Stalkr:github+"/Stalkr",
  Portfolio:github+"/Personal-Website",
  "E.M.I.L.Y":"https://emily.mayaan.site",
  SysPerf:github+"/SysPerf",
  "Samsung R&D":"https://simple.mayaan.site/#experience",
  HandRail:github+"/HandRail",
  "Orbit Lab":"https://mohamed-ayaan358.github.io/orbit-lab/"
};
const contacts=[
  ["GitHub",github,"M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"],
  ["LinkedIn","https://www.linkedin.com/in/mohamed-ayaan-1750311b8/","M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"],
  ["Email","mailto:ayaanoff0@gmail.com","M2 4H22L12 11Z M2 6.5L12 13.5L22 6.5V20H2Z"],
  ["X","https://twitter.com/Mohamed69985642","M18.9 2H22l-7 8 8 12h-6.3l-5.1-7.5L5 22H2l8.2-9.4L2.5 2H9l4.6 6.3zM6.1 4l11.7 16h1.7L8 4z"]
];
const skills = [
  {name:"Web development", rows:["TypeScript · JavaScript","React · Next.js","APIs · PostgreSQL"]},
  {name:"Systems & data", rows:["Rust · Go · Python","MySQL · Athena","PrestoDB · Monitoring"]},
  {name:"Human–Computer Interaction", rows:["Accessibility testing","Browser tooling","Interactive 3D"]}
];

export default function RackTour({projects,posts,startAtResume=false}){
  const skillsStart=readingStart+.45;
  const printerEnd=skillsStart+(skills.length+1)*.7+.85;
  const tourLength=printerEnd+1.14;
  const [shellOpen,setShellOpen]=useState(false);
  const [reply,setReply]=useState(null);
  const prompt=useRef(null);
  const recall=useRef({lines:[],at:0,draft:""});
  const launcher=useRef(null);
  function toggleShell(open){
    setReply(null);
    setShellOpen(open);
    if(!open)requestAnimationFrame(()=>launcher.current?.focus({preventScroll:true}));
  }
  useEffect(()=>{
    function shortcut(event){
      if(document.querySelector("dialog[open]"))return;
      if((event.metaKey||event.ctrlKey)&&event.key.toLowerCase()==="k"){
        event.preventDefault();toggleShell(!shellOpen);
      }else if(shellOpen&&event.key==="Escape")toggleShell(false);
    }
    window.addEventListener("keydown",shortcut);
    return ()=>window.removeEventListener("keydown",shortcut);
  },[shellOpen]);
  const commands={home:0,projects:1.85,writing:readingStart+.1,skills:skillsStart+.7,resume:printerEnd-.1,contact:tourLength-.05};
  function jumpTo(distance){
    toggleShell(false);
    requestAnimationFrame(()=>{
      const el=track.current;
      if(!el)return;
      const step=(el.offsetHeight-el.firstElementChild.offsetHeight)/tourLength;
      window.scrollTo({top:window.scrollY+el.getBoundingClientRect().top+distance*step,behavior:"instant"});
    });
  }
  function recallCommand(event){
    if(!["ArrowUp","ArrowDown"].includes(event.key))return;
    const h=recall.current;
    if(!h.lines.length)return;
    event.preventDefault();
    if(h.at===h.lines.length)h.draft=event.target.value;
    h.at=Math.max(0,Math.min(h.lines.length,h.at+(event.key==="ArrowUp"?-1:1)));
    event.target.value=h.lines[h.at]??h.draft;
  }
  function runCommand(raw){
    const cmd=raw.trim().toLowerCase().replace(/\s+/g," ");
    if(!cmd)return;
    const h=recall.current;
    h.lines=[...h.lines,cmd].slice(-30);
    h.at=h.lines.length;h.draft="";
    prompt.current.value="";
    const respond=(text,items=[])=>setReply({cmd,text,items});
    const actions=names=>names.map(name=>[name,name]);
    if(cmd==="exit")return toggleShell(false);
    if(cmd==="clear")return setReply(null);
    if(cmd==="help")return respond("List sections with ls. Jump with cd skills. ↑ ↓ recall commands.",actions(["ls","ls projects","ls writing","whoami","history","clear","exit"]));
    if(cmd==="whoami")return respond("Mohamed Ayaan · Software engineer in New York · Computer science at NYU",actions(["cd resume","cd contact"]));
    if(cmd==="history")return respond(h.lines.slice(-6).join("  ·  "));
    const parts=cmd.match(/^(ls|cd|open|cat)(?: (.*))?$/);
    const op=parts?.[1]||"cd";
    const path=(parts?parts[2]||"":cmd).replace(/^~?\//,"").replace(/\/$/,"");
    const root=["",".","~","..","home"].includes(path);
    const slugify=name=>name.toLowerCase().replace(/\./g,"").replace(/\s+/g,"-");
    if(op==="ls"){
      if(root)return respond("Choose a directory or type cd followed by its name.",Object.keys(commands).map(name=>[name+"/","cd "+name]));
      if(path==="projects")return respond("Open a project in the cable.",projects.map(p=>[p.name,"open projects/"+slugify(p.name)]));
      if(path==="writing")return respond("Read a field note.",posts.map(p=>[p.title,"cat writing/"+p.slug]));
      if(path==="skills")return respond("Choose a rack.",skills.map(s=>[s.name,"cd skills/"+slugify(s.name)]));
      if(Object.hasOwn(commands,path))return respond("Jump to "+path+".",actions(["cd "+path]));
    }else{
      if(root&&op==="cd")return jumpTo(0);
      if(Object.hasOwn(commands,path))return jumpTo(commands[path]);
      const i=projects.findIndex(p=>"projects/"+slugify(p.name)===path);
      if(i>=0)return jumpTo(1.8+2*i/Math.max(1,projects.length-1));
      const rack=skills.findIndex(s=>"skills/"+slugify(s.name)===path);
      if(rack>=0)return jumpTo(skillsStart+(rack+1)*.7);
      const post=posts.find(p=>"writing/"+p.slug===path);
      if(post){toggleShell(false);location.hash="/blog/"+post.slug;return;}
    }
    respond("Unknown command or path. Try help.");
  }
  const [port,setPort]=useState(-1);
  function highlight(i,connect=false){
    setPort(i);
    current.current.port=i;
    current.current.connect=connect;
    paint();
  }
  const [blade,setBlade]=useState(-1);
  const resume=useRef(null);
  function selectBlade(i){
    if(current.current.blade===i)return;
    current.current.blade=i;
    setBlade(i);
    paint();
  }
  const [skillIndex,setSkillIndex]=useState(0);
  const skill=skills[skillIndex];
  const examplesHere=examples[skillIndex];
  const gesture=useRef(null);
  const touch=useRef(false);
  function finishSwipe(event){
    const start=gesture.current;

    if(!start||stage!==3)return;
    const dx=event.clientX-start.x,dy=event.clientY-start.y;
    if(Math.abs(dx)<42||Math.abs(dx)<1.4*Math.abs(dy))return;
    const rack=Math.max(1,Math.min(skills.length,skillIndex+1-Math.sign(dx)));
    const el=track.current;
    const step=(el.offsetHeight-el.firstElementChild.offsetHeight)/tourLength;
    window.scrollTo({top:window.scrollY+el.getBoundingClientRect().top+(skillsStart+rack*.7)*step,
      behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"});
    start.swiped=true;
  }
  const track=useRef(null),canvas=useRef(null),viewer=useRef(null);
  const current=useRef({progress:0,index:0,note:0});
  const [stage,setStage]=useState(startAtResume?4:0),[index,setIndex]=useState(0);
  const [captionIndex,setCaptionIndex]=useState(0);
  const [graphics,setGraphics]=useState(true);
  const [noteIndex,setNoteIndex]=useState(0);
  const note=posts[noteIndex];
  const project=projects[index];
  const dialog=useRef(null);
  const [slug,setSlug]=useState("");
  const article=posts.find(post=>post.slug===slug);
  useEffect(()=>{
    const sync=()=>setSlug(location.hash.split("#/blog/")[1]||"");
    sync();window.addEventListener("hashchange",sync);
    return ()=>window.removeEventListener("hashchange",sync);
  },[]);
  useEffect(()=>{
    const reader=dialog.current;
    if(article){
      if(!reader.open)reader.showModal();
      reader.scrollTop=0;
    }else if(reader.open)reader.close();
  },[article]);
  function closeReader(){
    if(!article)return;
    history.replaceState(history.state,"",location.href.split("#")[0]);
    setSlug("");
  }
  function followPost(event){
    if(event.button!==0||event.metaKey||event.ctrlKey||event.altKey||event.shiftKey)return;
    const link=event.target.closest("a[href]");
    if(!link)return;
    const url=new URL(link.getAttribute("href"),"https://simple.mayaan.site/blog/"+(slug||""));
    if(!["simple.mayaan.site","mayaan.site","www.mayaan.site",location.hostname].includes(url.hostname))return;
    const next=posts.find(post=>url.pathname.replace(/\/$/,"")==="/blog/"+post.slug);
    if(next){event.preventDefault();location.hash="/blog/"+next.slug;}
  }
  function seekNote(next){
    if(next<0||next>=posts.length)return;
    current.current.note=next;
    setNoteIndex(next);
    paint();
  }
  function noteKeys(event){
    if(event.key==="ArrowLeft"||event.key==="ArrowRight"){
      event.preventDefault();
      seekNote(noteIndex+(event.key==="ArrowLeft"?-1:1));
    }
  }
  function paint(){
    const {progress}=current.current;
    viewer.current?.render(progress,current.current.note,current.current.pan,current.current.blade,current.current.feed,current.current.drop,current.current.port,current.current.connect);
  }
  useEffect(()=>{
    let alive=true,frame=0;
    const motion=matchMedia("(prefers-reduced-motion: reduce)");
    function update(){
      frame=0;
      const bounds=track.current.getBoundingClientRect();
      const total=Math.max(0,Math.min(1,-bounds.top/Math.max(1,bounds.height-track.current.firstElementChild.offsetHeight)));
      const distance=total*tourLength;
      const p=sceneProgress(distance);
      const pan=Math.min(skills.length+1,Math.max(0,(distance-skillsStart)/.7));
      current.current.pan=motion.matches?Math.round(pan):pan;
      current.current.feed=Math.max(0,Math.min(1,(distance-skillsStart-(skills.length+1)*.7)/.65));
      if(motion.matches)current.current.feed=pan>skills.length+.5?1:0;
      const drop=Math.max(0,Math.min(1,(distance-printerEnd)/.94));
      current.current.drop=motion.matches?Math.round(drop):drop;
      track.current.style.setProperty("--receipt-space",String(1-Math.min(1,drop*2)));
      track.current.toggleAttribute("data-descending",drop>.2);
      if(drop<.94&&current.current.port>=0){
        current.current.port=-1;current.current.connect=false;setPort(-1);
      }
      track.current.style.setProperty("--contact-opacity",String(Math.min(1,Math.max(0,(drop-.94)/.06))));
      const rack=Math.round(pan);
      if(current.current.rack!==rack){
        current.current.rack=rack;
        current.current.blade=-1;
        setBlade(-1);
      }
      setSkillIndex(Math.min(skills.length-1,Math.max(0,rack-1)));
      const step=drop>=.94?5:pan>=skills.length+.5?4:pan>=.5?3:p<.50?0:p<.80?1:2;
      const fade=step===4?1-drop*5:step===0?(.50-p)/.05:step===1?Math.min((p-.55)/.02,(.80-p)/.025):step===2?Math.min((p-.99)/.01,1-pan*2):1;
      const approach=Math.min(1,Math.max(0,(p-.857)/.05));
      const space=motion.matches?1:approach*approach*(3-2*approach);
      track.current.style.setProperty("--notes-space",38*space+"%");
      track.current.style.setProperty("--notes-height",Math.min(260,innerHeight*.36)*space+"px");
      track.current.toggleAttribute("data-arriving",step===2 && p<.99);
      track.current.style.setProperty("--caption-opacity",motion.matches?"1":String(Math.max(0,Math.min(1,fade))));
      current.current.progress=motion.matches?[p>=.13?.13:p>=.065?.065:0,.57+.20*Math.round(Math.max(0,Math.min(1,(p-.57)/.20))*(projects.length-1))/Math.max(1,projects.length-1),1,1,1,1][step]:p;
      if(step===1){
        const nextIndex=Math.round(Math.max(0,Math.min(1,(p-.57)/.20))*(projects.length-1));
        if(nextIndex!==current.current.index){
          current.current.index=nextIndex;
          setIndex(nextIndex);
          setCaptionIndex(nextIndex);
        }
      }
      setStage(step);paint();
    }
    function queue(){if(!frame)frame=requestAnimationFrame(update);}
    import("./model").then(async ({mountRack})=>{
      await document.fonts.load("700 16px RackMontserrat").catch(()=>{});
      if(alive){viewer.current=mountRack(canvas.current,projects,posts,skills,examples);update();}
    }).catch(()=>{if(alive)setGraphics(false);});
    const resize=new ResizeObserver(queue);resize.observe(canvas.current);
    let settle;
    function onScroll(){
      viewer.current?.setScrolling(true);
      queue();
      clearTimeout(settle);
      settle=setTimeout(()=>{
        viewer.current?.setScrolling(false);
        queue();
      },200);
    }
    if(startAtResume&&!location.hash&&window.scrollY===0){
      const el=track.current;
      const unit=(el.offsetHeight-el.firstElementChild.offsetHeight)/tourLength;
      window.scrollTo({top:commands.resume*unit,behavior:"instant"});
    }
    window.addEventListener("scroll",onScroll,{passive:true});motion.addEventListener("change",queue);update();
    return ()=>{alive=false;cancelAnimationFrame(frame);resize.disconnect();clearTimeout(settle);window.removeEventListener("scroll",onScroll);motion.removeEventListener("change",queue);viewer.current?.dispose();viewer.current=null;};
  },[projects,posts,startAtResume]);
  return <main id="top" className={styles.page} onClick={followPost}>
    <div ref={track} className={styles.track} style={{height:`calc(${tourLength*100}svh + 100dvh)`}}><div className={styles.pin}>
      {shellOpen?<form className={styles.shell} onSubmit={event=>{
        event.preventDefault();runCommand(prompt.current.value);
      }}>
        <div><label htmlFor="jump">ion:~ $</label>
          <input id="jump" ref={prompt} aria-label="Portfolio command" name="command" autoFocus autoComplete="off" autoCapitalize="none" spellCheck={false}
            maxLength={96} placeholder="ls or help" onKeyDown={recallCommand}/>
          <button type="submit" aria-label="Run command">↵</button>
          <button type="button" aria-label="Close command prompt" onClick={()=>toggleShell(false)}>×</button>
        </div>
        <div className={styles.output} key={reply?.cmd||"start"} aria-live="polite">
          {reply&&<small>$ {reply.cmd}　{reply.text}</small>}
          {(reply?.items.length?reply.items:[["ls","ls"],["help","help"]]).map(([label,cmd])=>
            <button key={cmd} type="button" title={cmd} onClick={()=>runCommand(cmd)}>{label}</button>)}
        </div>
      </form>:<nav aria-label="Portfolio"><strong><button ref={launcher} className={styles.launcher}
          title="Jump to section (⌘K / Ctrl K)" aria-label="Open command prompt" aria-keyshortcuts="Meta+K Control+K" onClick={()=>toggleShell(true)}>&gt;_</button><a href="#top" aria-label="ION home" className={styles.brand}>ION</a></strong><a href="#project-index">Projects</a><a href="#writing">Writing</a><a href="/resume" onClick={event=>{
            if(event.metaKey||event.ctrlKey||event.altKey||event.shiftKey)return;
            event.preventDefault();
            jumpTo(commands.resume);
          }}>Résumé</a><a className={styles.simple} href="https://simple.mayaan.site/">Simple mode ↗</a></nav>}
      <div className={styles.stage} data-view={["rack","packet","console","skills","printer","printer"][stage]} data-side={index%2?"left":"right"}>
        <canvas ref={canvas} aria-label="3D portfolio tour"
          onPointerDown={event=>{
            gesture.current=event.pointerType==="touch"&&stage===3?{x:event.clientX,y:event.clientY}:null;
          }}
          onPointerCancel={()=>{gesture.current=null;}}
          onPointerUp={finishSwipe}
          onClick={event=>{
          if(gesture.current?.swiped)return;
          const hit=viewer.current?.pick(event);
          if(hit==="badge"){viewer.current.flipBadge();paint();}
          if(hit==="paper")resume.current?.click();
          if(typeof hit==="number"){
            if(gesture.current||event.nativeEvent.pointerType==="touch")selectBlade(blade===hit?-1:hit);
            else window.location.assign(destinations[examplesHere[hit][0]]);
          }
        }} onPointerMove={event=>{
          if(stage!==0&&stage!==3&&stage!==4)return;
          const hit=viewer.current?.pick(event);
          if(typeof hit==="number"&&event.pointerType==="mouse")selectBlade(hit);
          event.currentTarget.style.cursor=hit===undefined?"":"pointer";

        }}/>
        {stage===5?<section className={styles.contact} aria-label="Contact">
          <h1>Let’s connect<span>.</span></h1>
          <div className={styles.ports}>
            {contacts.map(([name,url,path],i)=><a key={name} href={url}
              target={i===2?undefined:"_blank"} rel="noopener noreferrer"
              data-lit={port===i}
              onPointerEnter={e=>{if(e.pointerType==="mouse")highlight(i);}}
              onPointerLeave={e=>{if(e.pointerType==="mouse")highlight(-1);}} onFocus={()=>highlight(i)}
              onBlur={()=>highlight(-1)} onPointerDown={()=>highlight(i,true)}
              onPointerCancel={()=>highlight(-1)} onClick={()=>highlight(i,true)}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" fillRule="evenodd" d={path}/></svg>
              <span>{name}</span>
            </a>)}
          </div>
          <a href="#top" className={styles.back}>Back to top ↑</a>
        </section>:stage===4?<div className={styles.copy}>
          <small>Mohamed Ayaan</small><h1>Résumé</h1>
          <div className={styles.resumeLinks}>
            <a ref={resume} href="/Ayaan.pdf" download="Mohamed-Ayaan.pdf">Download PDF ↓</a>
            <a href="https://calendly.com/ayaanweb/anyone">Schedule a meeting ↗</a>
          </div>
        </div>:stage===3?<div className={styles.skillCaption}>
          <h2>What I build with</h2>
          <div>
            <strong>{skill.name}</strong>
            <div className={styles.blades}>{skill.rows.map((row,i)=>
              <a key={row} href={destinations[examplesHere[i][0]]}
                data-active={blade===i} onFocus={()=>selectBlade(i)}
                onPointerDown={event=>{touch.current=event.pointerType==="touch";}}
                onClick={event=>{if(touch.current&&event.detail){event.preventDefault();selectBlade(i);}}}
                onPointerEnter={event=>{if(event.pointerType==="mouse")selectBlade(i);}}>
                {row}
              </a>)}</div>
          </div>
          <div className={styles.evidence} aria-live="polite">
            {blade===-1?<p>Select a skill to see the project behind it.</p>:
              <div key={skillIndex+"-"+blade}>
                <a href={destinations[examplesHere[blade][0]]}>{examplesHere[blade][0]} ↗</a>
                <p>{examplesHere[blade][1]}</p>
              </div>}
          </div>
        </div>:<div className={styles.copy} key={stage===1?projects[captionIndex]?.url:stage}>
          {stage===2&&note&&<small>Field notes · {noteIndex+1} / {posts.length}</small>}
          {stage<2&&<small>{stage===0?"Computer science at NYU":projects[captionIndex]?.topic}</small>}
          <h1>{stage===0?<>Mohamed<br/><span>Ayaan</span></>:stage===1?projects[captionIndex]?.name:note?<a className={styles.noteTitle} href={'/blog/'+note.slug}>{note.title} ↗</a>:"Field notes"}</h1>
          {stage<2&&<p>{stage===0?"Scroll down to follow the cable ↓":projects[captionIndex]?.description}</p>}
          {stage===1&&<a href={projects[captionIndex]?.url}>{projects[captionIndex].label||"Code"} ↗</a>}
          {stage===1&&projects[captionIndex]?.demo&&<a style={{marginLeft:"1em"}} href={projects[captionIndex].demo}>Live demo ↗</a>}
          {stage===2&&note&&<div className={styles.keys} role="group" aria-label="Browse field notes" onKeyDown={noteKeys}>
            <button type="button" aria-label="Previous field note" disabled={noteIndex===0} onClick={()=>seekNote(noteIndex-1)}>←</button>
            <button type="button" aria-label="Next field note" disabled={noteIndex===posts.length-1} onClick={()=>seekNote(noteIndex+1)}>→</button>
          </div>}
          {!graphics&&<a href="#project-index">Browse project index ↓</a>}
        </div>}
      </div>

    </div></div>
    <div className={styles.index}>
      <section id="project-index"><h2>Project index</h2>{projects.map(p=><a key={p.url} href={p.url}>{p.name}<span>{p.description}</span></a>)}</section>
      <section id="writing"><h2>Field notes</h2>{posts.map(p=><a key={p.slug} href={'/blog/'+p.slug}>{p.title}</a>)}</section>
    </div>
    <dialog ref={dialog} className={styles.reader} aria-labelledby="note-title" onCancel={event=>{event.preventDefault();closeReader();}}>
      {article&&<><button onClick={closeReader}>Close reader</button><h2 id="note-title">{article.title}</h2><article>{article.body}</article><a href={"https://simple.mayaan.site/blog/"+article.slug} onClick={event=>event.stopPropagation()}>Permanent article link ↗</a></>}
    </dialog>
  </main>;
}
