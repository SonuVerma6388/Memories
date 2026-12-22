// Example parent that lists posts
import { useEffect, useState } from "react";
import axios from "axios";
import PostCard from "../../components/PostCard";
import { BaseUrl } from "../../utils/utils";

export default function Feed() {
  const [posts, setPosts] = useState([]);

  useEffect(() => {
    (async () => {
      const baseURL = `${BaseUrl}/api/v1/post`;
      const res = await axios.get(`${baseURL}`);
      setPosts(res.data.posts || []);
    })();
  }, []);

  const handleDeleted = (id) => {
    setPosts((p) => p.filter((x) => x._id !== id));
  };

  return (
    <div className="mt-5 mx-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
      {posts.map((p) => (
        <PostCard key={p._id} post={p} onDeleted={handleDeleted} />
      ))}
    </div>
  );
}
