import { createBrowserRouter } from "react-router-dom";

import App from "../App";
import Login from "../pages/Login/Login";
import Register from "../pages/Login/Register";
import CreatePost from "../pages/Create_Post/Create-post";
import Post from "../pages/Home/Post";

const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    children: [
      {
        index: true,
        element: <Post />,
      },
      {
        path: "createpost",
        element: <CreatePost />,
      },
    ],
  },

  {
    path: "/login",
    element: <Login />,
  },

  {
    path: "/register",
    element: <Register />,
  },
]);

export default router;
