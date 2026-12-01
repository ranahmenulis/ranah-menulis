import { validateReason } from "@/features/kelola/reason";
import { resolveFixturePosts } from "../post-model";
import { toPost, type PostStore } from "../storage/post-store";
import { postStore } from "../storage/store";
import { changeGroup, doneGroup, refuseGroup, saveGroupChange } from "./group-actions";
import { activeGroupPost, canManageGroup } from "./group-model";

export async function hideGroupPost(
  id: string,
  postId: string,
  reason: string,
  store: PostStore = postStore,
) {
  if (validateReason(reason, true)) return refuseGroup("hideReasonRequired");
  let post;
  try {
    const stored = await store.getPost(postId);
    post = stored ? toPost(stored) : resolveFixturePosts(0).find((item) => item.id === postId);
  } catch {
    return refuseGroup("postReadFailed");
  }
  const content = post;
  return changeGroup(id, (group, groups, { authorId, platform }) => {
    if (!canManageGroup(group, authorId, platform)) return refuseGroup("accessDenied");
    if (!content || !activeGroupPost(content, group) || group.hiddenPosts.includes(postId)) {
      return refuseGroup("postUnavailable");
    }
    saveGroupChange(groups, { ...group, hiddenPosts: [...group.hiddenPosts, postId] }, authorId, {
      action: "group.post.hide",
      ref: `post:${postId}`,
      targetId: content.authorId,
      reason: reason.trim(),
    });
    return doneGroup("postHidden");
  });
}
