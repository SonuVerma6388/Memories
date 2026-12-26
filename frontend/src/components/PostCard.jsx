import { useState, useEffect } from "react";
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
  const [liked, setLiked] = useState(
    post.likedBy?.some((id) => String(id) === String(user?.id)) ?? false,
  );
  const [loadingLike, setLoadingLike] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  const baseURL = `${BaseUrl}/api/v1`;

  useEffect(() => {
    setLikes(post.likes ?? 0);

    setLiked(
      post.likedBy?.some((id) => String(id) === String(user?.id)) ?? false,
    );
  }, [post, user?.id]);

  const isOwner = Boolean(
    user?.id && post.creatorId && String(user.id) === String(post.creatorId),
  );

  const humanizeTime = (date) => {
    if (!date) return "";

    const diff = Math.max(0, Date.now() - new Date(date).getTime());

    const seconds = Math.floor(diff / 1000);

    if (seconds < 60) return `${seconds}s ago`;

    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;

    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;

    const days = Math.floor(hours / 24);
    if (days < 7) return `${days}d ago`;

    return new Date(date).toLocaleDateString();
  };

  const handleLike = async () => {
    if (!token) {
      setError("Please login to like memories.");
      return;
    }

    if (loadingLike) return;

    setLoadingLike(true);
    setError("");

    const previousLikes = likes;
    const previousLiked = liked;

    setLiked(!previousLiked);
    setLikes(
      previousLiked ? Math.max(0, previousLikes - 1) : previousLikes + 1,
    );

    try {
      const response = await axios.post(
        `${baseURL}/post/${post._id}/like`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const updatedPost = response.data.post;

      if (updatedPost) {
        setLikes(updatedPost.likes);
        setLiked(
          updatedPost.likedBy?.some((id) => String(id) === String(user?.id)) ??
            !previousLiked,
        );

        onUpdated?.(updatedPost);
      }
    } catch (err) {
      setLikes(previousLikes);
      setLiked(previousLiked);

      setError(
        err.response?.data?.message ||
          "Failed to update like. Please try again.",
      );
    } finally {
      setLoadingLike(false);
    }
  };

  const handleDelete = async () => {
    if (!token) {
      setError("Please login first.");
      return;
    }

    const confirmed = window.confirm(
      "Are you sure you want to delete this memory? This cannot be undone.",
    );

    if (!confirmed) return;

    setDeleting(true);
    setError("");

    try {
      await axios.delete(`${baseURL}/post/${post._id}/delete`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      onDeleted?.(post._id);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete memory.");
    } finally {
      setDeleting(false);
    }
  };

  const imageSrc = getImageSrc(post.coverImageUrl);

  return (
    <article className="bg-white rounded-lg shadow-md overflow-hidden flex flex-col">
      <div className="w-full h-56 bg-gray-100">
        <img
          src={imageSrc}
          alt={post.title || "Memory cover"}
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = "/placeholder-image.png";
          }}
          className="w-full h-full object-cover"
        />
      </div>

      <div className="p-4 flex flex-col flex-1">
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

          <button
            type="button"
            onClick={handleLike}
            disabled={loadingLike}
            aria-label={liked ? "Unlike memory" : "Like memory"}
            aria-pressed={liked}
            className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs ${
              liked ? "bg-red-100 text-red-600" : "bg-gray-100 text-gray-700"
            }`}>
            ❤️ {likes}
          </button>
        </header>

        <p className="mt-3 text-sm text-gray-700 line-clamp-3">
          {post.message}
        </p>

        {post.tags?.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {post.tags.map((tag, index) => (
              <span
                key={`${tag}-${index}`}
                className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded-full">
                #{tag}
              </span>
            ))}
          </div>
        )}

        <div className="mt-auto pt-4 flex items-center justify-between text-sm">
          <button
            type="button"
            onClick={() => navigate(`/post/${post._id}`)}
            className="text-indigo-600 hover:underline">
            View
          </button>

          {isOwner && (
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => navigate(`/post/edit/${post._id}`)}
                className="text-blue-600 hover:underline">
                Edit
              </button>

              <button
                type="button"
                onClick={handleDelete}
                disabled={deleting}
                className="text-red-600 hover:underline disabled:opacity-50">
                {deleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          )}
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
    creatorId: PropTypes.oneOfType([
      PropTypes.string,
      PropTypes.shape({
        _id: PropTypes.string,
      }),
    ]),
    tags: PropTypes.arrayOf(PropTypes.string),
    coverImageUrl: PropTypes.string,
    likes: PropTypes.number,
    likedBy: PropTypes.array,
    createdAt: PropTypes.string,
  }).isRequired,
  onDeleted: PropTypes.func,
  onUpdated: PropTypes.func,
};
