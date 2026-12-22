import React, { useState } from "react";
import PropTypes from "prop-types";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContextProvider";
import getImageSrc from "../utils/getImageSrc.js";
import { BaseUrl } from "../utils/utils.js";

export default function PostCard({ post, onDeleted, onUpdated }) {
  const { user, token } = useAuth();
  const navigate = useNavigate();

  const [likes, setLikes] = useState(post.likes ?? 0);
  const [liked, setLiked] = useState(false);
  const [loadingLike, setLoadingLike] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState(null);

  const isOwner = Boolean(
    user &&
      (String(user.id) === String(post.creatorId) ||
        user.name === post.creator ||
        user.username === post.creator)
  );

  const baseURL = `${BaseUrl}/api/v1`;

  const handleView = () => navigate(`/post/${post._id}`);

  const handleEdit = () => navigate(`/post/edit/${post._id}`);

  const humanizeTime = (isoDate) => {
    if (!isoDate) return "";
    const diff = Date.now() - new Date(isoDate).getTime();
    const sec = Math.floor(diff / 1000);
    if (sec < 60) return `${sec}s`;
    const min = Math.floor(sec / 60);
    if (min < 60) return `${min}m`;
    const hr = Math.floor(min / 60);
    if (hr < 24) return `${hr}h`;
    const days = Math.floor(hr / 24);
    if (days < 7) return `${days}d`;
    return new Date(isoDate).toLocaleDateString();
  };

  const handleLike = async () => {
    if (!token) {
      setError("Login required to like posts.");
      return;
    }
    setLoadingLike(true);
    setError(null);

    // optimistic UI change
    setLiked((s) => !s);
    setLikes((n) => (liked ? Math.max(0, n - 1) : n + 1));

    try {
      await axios.post(
        `${baseURL}/post/${post._id}/like`,
        {},
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (onUpdated)
        onUpdated({ ...post, likes: liked ? likes - 1 : likes + 1 });
    } catch (err) {
      // rollback on error
      setLiked((s) => !s);
      setLikes((n) => (liked ? n + 1 : Math.max(0, n - 1)));
      setError("Failed to update like. Try again.");
      console.error("Like error:", err);
    } finally {
      setLoadingLike(false);
    }
  };

  const handleDelete = async () => {
    if (
      !confirm(
        "Are you sure you want to delete this memory? This cannot be undone."
      )
    )
      return;
    if (!token) {
      setError("Unauthorized");
      return;
    }

    setDeleting(true);
    setError(null);

    try {
      await axios.delete(`${baseURL}/post/${post._id}/delete`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (onDeleted) onDeleted(post._id);
    } catch (err) {
      setError("Failed to delete post.");
      console.error("Delete error:", err);
    } finally {
      setDeleting(false);
    }
  };

  const imageSrc = getImageSrc(post.coverImageUrl);

  return (
    <article className="bg-white rounded-lg shadow-md overflow-hidden flex flex-col">
      {/* Image */}
      <div className="w-full max-h-96">
        <img
          src={imageSrc}
          alt={post.title || "Memory cover"}
          onError={(e) => {
            e.currentTarget.src = "/placeholder-image.png";
          }}
          className="w-full h-full object-cover"
        />
      </div>

      {/* Content */}
      <div className="p-4 flex flex-col flex-1">
        {/* Title + Info */}
        <header className="flex items-start justify-between gap-2">
          <div>
            <h3 className="text-lg font-semibold text-gray-800 line-clamp-2">
              {post.title}
            </h3>
            <div className="text-xs text-gray-500 mt-1">
              <span>{post.creator}</span>
              <span className="mx-2">·</span>
              <time dateTime={post.createdAt}>
                {humanizeTime(post.createdAt)}
              </time>
            </div>
          </div>

          {/* Like */}
          <button
            onClick={handleLike}
            disabled={loadingLike}
            aria-pressed={liked}
            className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs 
            ${
              liked ? "bg-red-100 text-red-600" : "bg-gray-100 text-gray-700"
            }`}>
            ❤️ {likes}
          </button>
        </header>

        {/* Message */}
        <p className="mt-3 text-sm text-gray-700 line-clamp-3">
          {post.message}
        </p>

        {/* Tags */}
        {post.tags && post.tags.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {post.tags.map((t) => (
              <span
                key={t}
                className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded-full">
                #{t}
              </span>
            ))}
          </div>
        )}

        {/* Buttons */}
        <div className="mt-4 pt-2 flex items-center justify-between text-sm">
          <button
            onClick={handleView}
            className="text-indigo-600 hover:underline">
            View
          </button>

          <div className="flex gap-2">
            {isOwner && (
              <>
                <button
                  onClick={handleEdit}
                  className="text-blue-600 hover:underline">
                  Edit
                </button>
                <button
                  onClick={handleDelete}
                  className="text-red-600 hover:underline"
                  disabled={deleting}>
                  {deleting ? "Deleting..." : "Delete"}
                </button>
              </>
            )}
          </div>
        </div>

        {error && <p className="text-red-500 text-xs mt-2">{error}</p>}
      </div>
    </article>
  );
}

PostCard.propTypes = {
  post: PropTypes.shape({
    _id: PropTypes.string.isRequired,
    title: PropTypes.string,
    message: PropTypes.string,
    creator: PropTypes.string,
    creatorId: PropTypes.string,
    tags: PropTypes.arrayOf(PropTypes.string),
    coverImageUrl: PropTypes.string,
    likes: PropTypes.number,
    createdAt: PropTypes.string,
  }).isRequired,
  onDeleted: PropTypes.func,
  onUpdated: PropTypes.func,
};
