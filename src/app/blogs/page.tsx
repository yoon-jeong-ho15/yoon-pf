import PostCard from "@/components/(markdown)/post-card";
import { compareByNewest, getPosts } from "@/lib/posts";

export default async function Page() {
  const posts = (await getPosts("blogs")).sort(compareByNewest);

  return (
    <div className="flex-1 flex flex-col items-start min-h-screen p-4">
      <div className="bg-surface border border-default w-full p-2">
        <h1 className="w-fit border-b border-default">Recent Post</h1>
        <div className="flex flex-col sm:grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 p-4 gap-4">
          {posts.map((post) => (
            <PostCard
              key={post.slug.join("/")}
              post={post}
              href={`/blogs/${post.slug.join("/")}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
