"use client";

import Link from "next/link";
import { useActionState } from "react";
import { signup, type AuthState } from "@/app/auth/actions";

const initial: AuthState = { error: null };

export default function SignupPage() {
  const [state, formAction, pending] = useActionState(signup, initial);
  const described = state.error ? "form-error" : undefined;
  const inputClass =
    "w-full rounded-lg border border-gray-400 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600";

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center p-6">
      <h1 className="mb-2 text-3xl font-bold">Create an account</h1>
      <p className="mb-6 text-gray-700">Start practising everyday Swedish.</p>

      <form action={formAction} className="space-y-4" noValidate>
        <div>
          <label htmlFor="name" className="mb-1 block font-medium">Your name</label>
          <input id="name" name="name" type="text" autoComplete="given-name" required
            aria-describedby={described} className={inputClass} />
        </div>
        <div>
          <label htmlFor="email" className="mb-1 block font-medium">Email</label>
          <input id="email" name="email" type="email" autoComplete="email" required
            aria-describedby={described} className={inputClass} />
        </div>
        <div>
          <label htmlFor="password" className="mb-1 block font-medium">Password</label>
          <input id="password" name="password" type="password" autoComplete="new-password" required minLength={8}
            aria-describedby={`password-hint${described ? " form-error" : ""}`} className={inputClass} />
          <p id="password-hint" className="mt-1 text-sm text-gray-700">At least 8 characters.</p>
        </div>

        {state.error && (
          <p id="form-error" role="alert" className="rounded-lg bg-red-50 p-3 text-red-800">{state.error}</p>
        )}

        <button type="submit" disabled={pending}
          className="w-full rounded-lg bg-blue-700 py-2.5 font-semibold text-white hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 disabled:opacity-60">
          {pending ? "Creating account…" : "Create account"}
        </button>
      </form>

      <p className="mt-6 text-gray-700">
        Already have an account? <Link href="/login" className="font-semibold text-blue-700 underline">Log in</Link>
      </p>
    </main>
  );
}