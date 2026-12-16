"use client";

import Link from "next/link";
import { useActionState } from "react";
import { useLanguage } from "@/components/LanguageProvider";
import { signup, type AuthState } from "@/app/auth/actions";

const initial: AuthState = { error: null };

export default function SignupPage() {
  const { t } = useLanguage();
  const [state, formAction, pending] = useActionState(signup, initial);
  const described = state.error ? "form-error" : undefined;
  const inputClass =
    "w-full rounded-lg border border-gray-400 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600";

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center p-6">
      <h1 className="mb-2 text-3xl font-bold">{t.auth.createAnAccount}</h1>
      <p className="mb-6 text-gray-700">{t.auth.startToday}</p>

      <form action={formAction} className="space-y-4" noValidate>
        <div>
          <label htmlFor="name" className="mb-1 block font-medium">{t.auth.name}</label>
          <input id="name" name="name" type="text" autoComplete="given-name" required
            aria-describedby={described} className={inputClass} />
        </div>
        <div>
          <label htmlFor="email" className="mb-1 block font-medium">{t.auth.email}</label>
          <input id="email" name="email" type="email" autoComplete="email" required
            aria-describedby={described} className={inputClass} />
        </div>
        <div>
          <label htmlFor="password" className="mb-1 block font-medium">{t.auth.password}</label>
          <input id="password" name="password" type="password" autoComplete="new-password" required minLength={8}
            aria-describedby={`password-hint${described ? " form-error" : ""}`} className={inputClass} />
          <p id="password-hint" className="mt-1 text-sm text-gray-700">{t.auth.passwordHint}</p>
        </div>

        {state.error && (
          <p id="form-error" role="alert" className="rounded-lg bg-red-50 p-3 text-red-800">{state.error}</p>
        )}

        <button type="submit" disabled={pending}
          className="w-full rounded-lg bg-blue-700 py-2.5 font-semibold text-white hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 disabled:opacity-60">
          {pending ? t.auth.creating : t.auth.createAccount}
        </button>
      </form>

      <p className="mt-6 text-gray-700">
        {t.auth.haveAccount} <Link href="/login" className="font-semibold text-blue-700 underline">{t.auth.logIn}</Link>
      </p>
    </main>
  );
}