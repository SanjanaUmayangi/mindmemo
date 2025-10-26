module.exports = {

"[project]/.next-internal/server/app/auth/page/actions.js [app-rsc] (server actions loader, ecmascript)": ((__turbopack_context__) => {

var { m: module, e: exports } = __turbopack_context__;
{
}}),
"[project]/src/app/favicon.ico.mjs { IMAGE => \"[project]/src/app/favicon.ico (static in ecmascript)\" } [app-rsc] (structured image object, ecmascript, Next.js Server Component)": ((__turbopack_context__) => {

__turbopack_context__.n(__turbopack_context__.i("[project]/src/app/favicon.ico.mjs { IMAGE => \"[project]/src/app/favicon.ico (static in ecmascript)\" } [app-rsc] (structured image object, ecmascript)"));
}),
"[project]/src/app/layout.tsx [app-rsc] (ecmascript, Next.js Server Component)": ((__turbopack_context__) => {

__turbopack_context__.n(__turbopack_context__.i("[project]/src/app/layout.tsx [app-rsc] (ecmascript)"));
}),
"[project]/src/app/auth/page.tsx [app-rsc] (ecmascript)": ((__turbopack_context__) => {

var { m: module, e: exports } = __turbopack_context__;
{
```tsx
"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { useAuth } from "@/context/AuthContext"
import { useRouter } from "next/navigation"

export default function AuthPage() {
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [isRegister, setIsRegister] = useState(false)
  const { user, login, register, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading && user) {
      router.push("/") // Redirect to home if already logged in
    }
  }, [user, loading, router])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (loading) return

    try {
      if (isRegister) {
        await register({ username, password })
      } else {
        await login({ username, password })
      }
    } catch (error) {
      console.error("Authentication failed:", error)
    }
  }

  if (loading || user) {
    return (
      <div className="min-vh-100 d-flex align-items-center justify-content-center bg-gradient-to-br-pink-purple-blue">
        <div className="spinner-border text-purple-600" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    )
  }

  return (
    <div className="min-vh-100 d-flex">
      {/* Left Side - Branding */}
      <div className="col-md-6 d-flex flex-column justify-content-center align-items-center text-white p-5 bg-gradient-to-br-pink-purple-blue">
        <div style={{ fontSize: "7rem" }}>🧠</div>
        <h1 className="fw-bold display-3 mt-4">MindMemo</h1>
        <p className="fs-4 text-pink-100 text-center mt-3">
          {isRegister ? "Create your account" : "Access your journal"}
        </p>
      </div>

      {/* Right Side - Form */}
      <div className="col-md-6 d-flex flex-column justify-content-center p-5 bg-white shadow-lg">
        <h2 className="fw-bold mb-4 text-center">{isRegister ? "Register" : "Login"}</h2>
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label htmlFor="usernameInput" className="form-label fw-medium text-secondary">
              Username
            </label>
            <input
              type="text"
              id="usernameInput"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="form-control form-control-lg rounded-pill"
              placeholder="Enter your username"
              required
            />
          </div>
          <div className="mb-4">
            <label htmlFor="passwordInput" className="form-label fw-medium text-secondary">
              Password
            </label>
            <input
              type="password"
              id="passwordInput"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="form-control form-control-lg rounded-pill"
              placeholder="Enter your password"
              required
            />
          </div>
          <button
            type="submit"
            className="btn btn-lg w-100 rounded-pill bg-gradient-to-r-pink-purple-blue text-white border-0 shadow-sm"
          >
            {isRegister ? "Register" : "Login"}
          </button>
        </form>

        <p className="text-center text-muted mt-4">
          {isRegister ? "Already have an account?" : "Don't have an account?"}{" "}
          <button
            onClick={() => setIsRegister(!isRegister)}
            className="btn btn-link p-0 border-0 text-purple-600 fw-bold"
          >
            {isRegister ? "Login here" : "Register here"}
          </button>
        </p>
      </div>
    </div>
  )
}
```;
}}),
"[project]/src/app/auth/page.tsx [app-rsc] (ecmascript, Next.js Server Component)": ((__turbopack_context__) => {

__turbopack_context__.n(__turbopack_context__.i("[project]/src/app/auth/page.tsx [app-rsc] (ecmascript)"));
}),
"[externals]/next/dist/shared/lib/no-fallback-error.external.js [external] (next/dist/shared/lib/no-fallback-error.external.js, cjs)": ((__turbopack_context__) => {

var { m: module, e: exports } = __turbopack_context__;
{
const mod = __turbopack_context__.x("next/dist/shared/lib/no-fallback-error.external.js", () => require("next/dist/shared/lib/no-fallback-error.external.js"));

module.exports = mod;
}}),

};

//# sourceMappingURL=%5Broot-of-the-server%5D__0e788a93._.js.map