"use client";

import Link from "next/link";
import { useActionState } from "react";
import { useLanguage } from "@/components/LanguageProvider";
import { login, type AuthState } from "@/app/auth/actions";

const initial: AuthState = { error: null };

export default function LoginPage() {
  const { t } = useLanguage();
  const [state, formAction, pending] = useActionState(login, initial);

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center p-6">
      <h1 className="mb-2 text-3xl font-bold">{t.auth.logIn}</h1>
      <p className="mb-6 text-gray-700">{t.auth.welcomeBack}</p>

      <form action={formAction} className="space-y-4" noValidate>
        <div>
          <label htmlFor="email" className="mb-1 block font-medium">{t.auth.email}</label>
          <input id="email" name="email" type="email" autoComplete="email" required
            aria-describedby={state.error ? "form-error" : undefined}
            className="w-full rounded-lg border border-gray-400 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600" />
        </div>
        <div>
          <label htmlFor="password" className="mb-1 block font-medium">{t.auth.password}</label>
          <input id="password" name="password" type="password" autoComplete="current-password" required
            aria-describedby={state.error ? "form-error" : undefined}
            className="w-full rounded-lg border border-gray-400 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600" />
        </div>

        {state.error && (
          <p id="form-error" role="alert" className="rounded-lg bg-red-50 p-3 text-red-800">{state.error}</p>
        )}

        <button type="submit" disabled={pending}
          className="w-full rounded-lg bg-blue-700 py-2.5 font-semibold text-white hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 disabled:opacity-60">
          {pending ? t.auth.loggingIn : t.auth.logIn}
        </button>
      </form>

      <p className="mt-6 text-gray-700">
        {t.auth.newHere} <Link href="/signup" className="font-semibold text-blue-700 underline">{t.auth.createAnAccount}</Link>
      </p>
    </main>
  );
}