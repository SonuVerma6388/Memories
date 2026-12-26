import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContextProvider.jsx";
import getImageSrc from "../utils/getImageSrc.js";

function NavBar() {
  const [toggleNav, setToggleNav] = useState(false);

  const { user, isAuthenticated, logout } = useAuth();

  const navUrls = isAuthenticated
    ? [{ name: "Create Post", url: "/createpost" }]
    : [];

  const handleLogout = () => {
    logout();
    setToggleNav(false);
  };

  return (
    <nav className="bg-white max-w-screen-2xl px-4 pt-6">
      <div className="mx-auto bg-amber-400 px-4 sm:px-6 lg:px-8 rounded-xl shadow-md flex h-16 items-center justify-between">
        <div className="flex-1">
          <Link to="/" className="block">
            <span className="text-2xl font-bold">Memories</span>
          </Link>
        </div>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center gap-8">
          <ul className="flex items-center gap-6 text-sm">
            {navUrls.map((item) => (
              <li key={item.url}>
                <NavLink
                  to={item.url}
                  className="text-black font-bold transition hover:text-gray-700">
                  {item.name}
                </NavLink>
              </li>
            ))}
          </ul>

          <div className="relative group/profile">
            <button
              type="button"
              className="overflow-hidden rounded-full border border-gray-300 shadow-inner">
              <img
                src={getImageSrc(user?.profileImage)}
                alt={user?.name || "User avatar"}
                className="size-10 object-cover"
              />
            </button>

            <div
              className="absolute hidden group-hover/profile:block group-focus-within/profile:block end-0 z-10 w-56 rounded-md border border-gray-100 bg-white shadow-lg"
              role="menu">
              <div className="p-2">
                {isAuthenticated ? (
                  <>
                    <p className="px-4 py-2 text-sm text-gray-700">
                      Signed in as
                      <br />
                      <span className="font-semibold">{user?.name}</span>
                    </p>

                    <p className="px-4 py-2 text-sm text-gray-700 break-words">
                      <span className="font-semibold">{user?.email}</span>
                    </p>

                    <button
                      type="button"
                      onClick={handleLogout}
                      className="mt-2 w-full rounded-lg px-4 py-2 text-left text-sm text-red-700 hover:bg-red-50">
                      Logout
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      to="/login"
                      className="block rounded-lg px-4 py-2 text-sm text-gray-600 hover:bg-gray-50">
                      Login
                    </Link>

                    <Link
                      to="/register"
                      className="block rounded-lg px-4 py-2 text-sm text-gray-600 hover:bg-gray-50">
                      Register
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Mobile Navigation */}
        <div className="md:hidden">
          <button
            type="button"
            onClick={() => setToggleNav((current) => !current)}
            aria-label="Toggle navigation"
            aria-expanded={toggleNav}
            className="rounded-sm bg-gray-100 p-2 text-gray-600 hover:text-gray-900">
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

          {toggleNav && (
            <div className="fixed inset-0 z-50 bg-black/50">
              <div className="ml-auto h-full w-[70%] max-w-sm rounded-l-xl bg-white p-5">
                <button
                  type="button"
                  onClick={() => setToggleNav(false)}
                  className="my-3 px-3 text-lg">
                  Close
                </button>

                <ul className="mt-4">
                  <li>
                    <NavLink
                      to="/"
                      onClick={() => setToggleNav(false)}
                      className="block rounded-lg px-4 py-2 hover:bg-gray-200">
                      Home
                    </NavLink>
                  </li>

                  {navUrls.map((item) => (
                    <li key={item.url}>
                      <NavLink
                        to={item.url}
                        onClick={() => setToggleNav(false)}
                        className="block rounded-lg px-4 py-2 hover:bg-gray-200">
                        {item.name}
                      </NavLink>
                    </li>
                  ))}
                </ul>

                <div className="my-4 border-t border-gray-300" />

                {isAuthenticated ? (
                  <>
                    <p className="px-4 pb-2 text-sm text-gray-700">
                      Hello, <strong>{user?.name}</strong>
                    </p>

                    <button
                      type="button"
                      onClick={handleLogout}
                      className="block w-full rounded-lg px-4 py-2 text-left text-red-600 hover:bg-gray-200">
                      Logout
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      to="/login"
                      onClick={() => setToggleNav(false)}
                      className="block rounded-lg px-4 py-2 hover:bg-gray-200">
                      Login
                    </Link>

                    <Link
                      to="/register"
                      onClick={() => setToggleNav(false)}
                      className="block rounded-lg px-4 py-2 hover:bg-gray-200">
                      Register
                    </Link>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}

export default NavBar;
