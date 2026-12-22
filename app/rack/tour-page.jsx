import {projects} from "../../data/selectedProjects";
import {allPosts,postContent} from "../../lib/posts";
import RackTour from "./rack-tour";
export default async function TourPage({startAtResume=false}){
  const notes=await Promise.all(allPosts().map(async post=>{
    const Content=await postContent(post);
    const Image=props=><img {...props} alt={props.alt||""} loading="lazy"/>;
    return {slug:post.slug,title:post.title,body:<Content components={{Image}}/>};
  }));
  return <RackTour startAtResume={startAtResume} projects={projects} posts={notes}/>;
}
