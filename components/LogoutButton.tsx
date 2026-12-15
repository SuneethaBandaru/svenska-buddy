"use client";

import { logout } from "@/app/auth/actions";
import { clearAllChats } from "@/lib/saved-chat";

export default function LogoutButton() {
  return (
    <form action={logout} onSubmit={clearAllChats}>
      <button className="ml-2 rounded-lg border border-gray-400 px-3 py-2 font-medium hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-600">
        Log out
      </button>
    </form>
  );
}
