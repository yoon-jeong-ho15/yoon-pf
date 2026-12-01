import { CategoryTree, PostMeta } from "@/types";

export function walkTree(
  tree: CategoryTree[] | CategoryTree,
  visit: (node: CategoryTree) => void | boolean,
): void {
  const roots = Array.isArray(tree) ? tree : [tree];

  function traverse(node: CategoryTree): boolean {
    const continueWalk = visit(node);
    if (continueWalk === false) return false;

    if (node.children) {
      for (const child of node.children) {
        if (traverse(child) === false) return false;
      }
    }
    return true;
  }

  for (const root of roots) {
    if (traverse(root) === false) break;
  }
}

export function collectPosts(tree: CategoryTree[] | CategoryTree): PostMeta[] {
  const posts: PostMeta[] = [];

  walkTree(tree, (node) => {
    posts.push(...node.posts);
  });

  return posts;
}

