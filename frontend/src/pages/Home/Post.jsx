import { useEffect, useState } from "react";
import axios from "axios";
import PostCard from "../../components/PostCard";
import { BaseUrl } from "../../utils/utils";

export default function Feed() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchPosts = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(`${BaseUrl}/api/v1/post`);

      const data = response.data;

      setPosts(Array.isArray(data) ? data : data.posts || []);
    } catch (err) {
      console.error("Fetch posts error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load memories. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  const handleDeleted = (id) => {
    setPosts((previous) => previous.filter((post) => post._id !== id));
  };

  const handleUpdated = (updatedPost) => {
    setPosts((previous) =>
      previous.map((post) =>
        post._id === updatedPost._id ? { ...post, ...updatedPost } : post,
      ),
    );
  };

  if (loading) {
    return (
      <div className="text-center py-16">
        <p className="text-gray-500">Loading memories...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-16">
        <p className="text-red-500 mb-4">{error}</p>

        <button
          onClick={fetchPosts}
          className="bg-blue-600 text-white px-5 py-2 rounded">
          Try Again
        </button>
      </div>
    );
  }

  if (posts.length === 0) {
    return (
      <div className="text-center py-16">
        <h2 className="text-xl font-semibold">No Memories Yet</h2>

        <p className="text-gray-500 mt-2">Start sharing your first memory!</p>
      </div>
    );
  }

  return (
    <div className="mt-5 mx-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
      {posts.map((post) => (
        <PostCard
          key={post._id}
          post={post}
          onDeleted={handleDeleted}
          onUpdated={handleUpdated}
        />
      ))}
    </div>
  );
}
