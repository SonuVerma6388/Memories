import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContextProvider.jsx";
import getImageSrc from "../utils/getImageSrc.js";
import { BaseUrl } from "../utils/utils.js";

const API_BASE = `${BaseUrl}/api/v1/user`; // for profile image

function NavBar() {
  const nav_urls = [{ name: "Create Post", url: "/createPost" }];
  const [toggleNav, SettoggleNav] = useState(false);

  const { user, isAuthenticated, logout } = useAuth();

  const avatarSrc = user?.profileImage;
  console.log(avatarSrc);

  return (
    <nav className="bg-white max-w-screen-2xl px-4 pt-6">
      <div className="mx-auto bg-amber-400 px-4 sm:px-6 lg:px-8 rounded-xl shadow-md flex h-16 items-center justify-between">
        {/* Logo */}
        <div className="flex-1 md:flex md:items-center md:gap-12">
          <Link className="block" to="/">
            <span className="text-2xl font-bold">Memories</span>
          </Link>
        </div>

        {/* Nav Items */}
        <div className="md:flex md:items-center md:gap-12">
          {/* Create Post (Desktop) */}
          <div aria-label="Global" className="hidden md:block">
            <ul className="flex items-center gap-6 text-sm">
              {nav_urls.map((url_obj) => (
                <li key={url_obj.url}>
                  <NavLink
                    className="text-black font-bold transition hover:text-gray-700"
                    to={url_obj.url}>
                    {url_obj.name}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>

          {/* User Profile (Desktop) */}
          <div className="hidden md:relative md:block group/profile">
            <button
              type="button"
              className="overflow-hidden rounded-full border border-gray-300 shadow-inner">
              <span className="sr-only">Toggle dashboard menu</span>

              <img
                src={getImageSrc(user?.profileImage)}
                alt={user?.name || "User avatar"}
                className="size-10 object-cover"
              />
            </button>

            {/* Profile dropdown */}
            <div
              className="absolute hidden hover:block group-hover/profile:block end-0 z-10 mt-0 w-56 divide-y divide-gray-100 rounded-md border border-gray-100 bg-white shadow-lg"
              role="menu">
              <div className="p-2">
                {isAuthenticated ? (
                  <>
                    <p className="px-4 py-2 text-sm text-gray-700">
                      Signed in as <br />
                      <span className="font-semibold">{user?.name}</span>
                    </p>
                    <p className="px-4 py-2 text-sm text-gray-700">
                      <span className="font-semibold">{user?.email}</span>
                    </p>
                    <button
                      type="button"
                      onClick={logout}
                      className="mt-2 flex w-full items-center gap-2 rounded-lg px-4 py-2 text-sm text-red-700 hover:bg-red-50"
                      role="menuitem">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        strokeWidth="1.5"
                        stroke="currentColor"
                        className="size-4">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M9 15 3 9m0 0 6-6M3 9h12a6 6 0 0 1 0 12h-3"
                        />
                      </svg>
                      Logout
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      to="/login"
                      role="menuitem"
                      className="block rounded-lg px-4 py-2 text-sm text-gray-500 hover:bg-gray-50 hover:text-gray-700">
                      Login
                    </Link>

                    <Link
                      to="/register"
                      role="menuitem"
                      className="block rounded-lg px-4 py-2 text-sm text-gray-500 hover:bg-gray-50 hover:text-gray-700">
                      Register
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Mobile Menu Button */}
          <div className="block md:hidden">
            <button
              onClick={() => SettoggleNav((c) => !c)}
              className="rounded-sm bg-gray-100 p-2 text-gray-600 transition hover:text-gray-600/75">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="size-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="2">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M4 6h16M4 12h16M4 18h16"
                />
              </svg>
            </button>

            {/* Mobile Sidebar */}
            <div
              className={
                toggleNav
                  ? "fixed top-0 bottom-0 right-0 w-full bg-black/50 block"
                  : "fixed top-0 bottom-0 right-0 w-full bg-black/50 hidden"
              }>
              <div className="p-2 bg-white h-full max-w-[60%] ms-auto rounded-l-xl pt-4">
                <button
                  onClick={() => SettoggleNav((c) => !c)}
                  className="my-4 px-4 text-lg">
                  X
                </button>

                <ul>
                  {nav_urls.map((url_obj) => (
                    <li key={url_obj.url}>
                      <NavLink
                        className="block rounded-lg px-4 py-2 hover:bg-gray-200"
                        to={url_obj.url}
                        onClick={() => SettoggleNav(false)}>
                        {url_obj.name}
                      </NavLink>
                    </li>
                  ))}
                </ul>

                <div className="border my-4 border-gray-300" />

                {isAuthenticated ? (
                  <>
                    <p className="px-4 pb-2 text-sm text-gray-700">
                      Hello, <span className="font-semibold">{user?.name}</span>
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        logout();
                        SettoggleNav(false);
                      }}
                      className="block w-full text-left rounded-lg px-4 py-2 hover:bg-gray-200 text-red-600">
                      Logout
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      to="/login"
                      role="menuitem"
                      onClick={() => SettoggleNav(false)}
                      className="block rounded-lg px-4 py-2 hover:bg-gray-200">
                      Login
                    </Link>

                    <Link
                      to="/register"
                      role="menuitem"
                      onClick={() => SettoggleNav(false)}
                      className="block rounded-lg px-4 py-2 hover:bg-gray-200">
                      Register
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}

export default NavBar;
