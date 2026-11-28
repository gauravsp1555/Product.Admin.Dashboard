"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { loginUser } from "@/services/auth";
import { getApiErrorMessage } from "@/services/products";

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const router = useRouter();
  const submitLockRef = useRef(false);

  useEffect(() => {
    const existingToken = localStorage.getItem("token");
    if (existingToken) {
      router.replace("/");
    }
  }, [router]);

  const handleLogin = async (e) => {
    e.preventDefault();
    if (submitLockRef.current || isLoading) return;

    const trimmedUsername = username.trim();
    if (!trimmedUsername || !password) {
      setError("Please enter both username and password.");
      return;
    }

    submitLockRef.current = true;
    setError("");
    setIsLoading(true);

    try {
      const data = await loginUser({
        username: trimmedUsername,
        password,
      });

      const actualToken = data.accessToken || data.token;

      if (actualToken) {
        localStorage.setItem("token", actualToken);
        router.push("/");
      } else {
        setError("Token could not be retrieved. Please try again.");
      }
    } catch (err) {
      setError(getApiErrorMessage(err, "Invalid credentials. Please try again."));
    } finally {
      setIsLoading(false);
      submitLockRef.current = false;
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 p-4">
      <form
        onSubmit={handleLogin}
        noValidate
        className="w-full max-w-md bg-white p-8 rounded-lg shadow-sm border border-gray-100"
      >
        <h1 className="text-2xl font-semibold mb-6 text-center text-gray-900">
          Admin Dashboard
        </h1>

        {error && (
          <div className="mb-4 p-3 text-sm text-red-700 bg-red-50 border border-red-200 rounded-md">
            {error}
          </div>
        )}

        <div className="mb-4">
          <label htmlFor="login-username" className="block text-sm font-medium text-gray-700 mb-1.5">
            Username
          </label>
          <input
            id="login-username"
            type="text"
            className="w-full p-2.5 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500 focus:outline-none text-gray-900 transition-colors"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            autoComplete="username"
            required
          />
        </div>

        <div className="mb-6">
          <label htmlFor="login-password" className="block text-sm font-medium text-gray-700 mb-1.5">
            Password
          </label>
          <input
            id="login-password"
            type="password"
            className="w-full p-2.5 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500 focus:outline-none text-gray-900 transition-colors"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            required
          />
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className={`w-full py-2.5 px-4 text-white font-medium rounded-md transition-colors ${
            isLoading
              ? "bg-indigo-400 cursor-not-allowed"
              : "bg-indigo-600 hover:bg-indigo-700"
          }`}
        >
          {isLoading ? "Signing in..." : "Sign in"}
        </button>
      </form>
    </div>
  );
}
