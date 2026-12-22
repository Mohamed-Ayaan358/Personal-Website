import {projects} from "../../data/selectedProjects";
import {allPosts,postContent} from "../../lib/posts";
import RackTour from "./rack-tour";
export const metadata={title:"Mohamed Ayaan — Server rack"};
export default async function RackPage(){
  const notes=await Promise.all(allPosts().map(async post=>{
    const Content=await postContent(post);
    const Image=props=><img {...props} alt={props.alt||""} loading="lazy"/>;
    return {slug:post.slug,title:post.title,body:<Content components={{Image}}/>};
  }));
  return <RackTour projects={projects} posts={notes}/>;
}
