
// "use client"

// import type React from "react"
// import { useState, useEffect } from "react"
// import { useAuth } from "@/context/AuthContext"
// import { useRouter } from "next/navigation"

// export default function AuthPage() {
//   const [username, setUsername] = useState("")
//   const [password, setPassword] = useState("")
//   const [isRegister, setIsRegister] = useState(false)
//   const { user, login, register, loading } = useAuth()
//   const router = useRouter()

//   useEffect(() => {
//     if (!loading && user) {
//       router.push("/") // Redirect to home if already logged in
//     }
//   }, [user, loading, router])

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault()
//     if (loading) return

//     try {
//       if (isRegister) {
//         await register({ username, password })
//       } else {
//         await login({ username, password })
//       }
//     } catch (error) {
//       console.error("Authentication failed:", error)
//     }
//   }

//   if (loading || user) {
//     return (
//       <div className="min-vh-100 bg-gradient-to-br-pink-purple-blue d-flex align-items-center justify-content-center">
//         <div className="spinner-border text-purple-600" role="status">
//           <span className="visually-hidden">Loading...</span>
//         </div>
//       </div>
//     )
//   }

//   return (
//     <div className="min-vh-100 bg-gradient-to-br-pink-purple-blue d-flex align-items-center justify-content-center p-4">
//       <div className="row w-100 bg-white rounded shadow overflow-hidden" style={{ maxWidth: "900px" }}>
//         {/* Left Side - Branding */}
//         <div className="col-md-6 d-flex flex-column justify-content-center align-items-center text-white p-5 bg-gradient-to-r-pink-purple-blue">
//           <div style={{ fontSize: "5rem" }}>🧠</div>
//           <h1 className="fw-bold mt-3">MindMemo</h1>
//           <p className="lead text-pink-100">{isRegister ? "Create your account" : "Access your journal"}</p>
//         </div>

//         {/* Right Side - Form */}
//         <div className="col-md-6 p-5">
//           <form onSubmit={handleSubmit}>
//             <div className="mb-3">
//               <label htmlFor="usernameInput" className="form-label small fw-medium text-secondary">
//                 Username
//               </label>
//               <input
//                 type="text"
//                 id="usernameInput"
//                 value={username}
//                 onChange={(e) => setUsername(e.target.value)}
//                 className="form-control form-control-lg"
//                 placeholder="Enter your username"
//                 required
//               />
//             </div>
//             <div className="mb-4">
//               <label htmlFor="passwordInput" className="form-label small fw-medium text-secondary">
//                 Password
//               </label>
//               <input
//                 type="password"
//                 id="passwordInput"
//                 value={password}
//                 onChange={(e) => setPassword(e.target.value)}
//                 className="form-control form-control-lg"
//                 placeholder="Enter your password"
//                 required
//               />
//             </div>
//             <button type="submit" className="btn btn-lg w-100 bg-gradient-to-r-pink-purple-blue text-white border-0">
//               {isRegister ? "Register" : "Login"}
//             </button>
//           </form>

//           <p className="text-center text-muted small mt-3">
//             {isRegister ? "Already have an account?" : "Don't have an account?"}{" "}
//             <button onClick={() => setIsRegister(!isRegister)} className="btn btn-link p-0 border-0 text-purple-600">
//               {isRegister ? "Login here" : "Register here"}
//             </button>
//           </p>
//         </div>
//       </div>
//     </div>
//   )
// }
"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { useAuth } from "@/context/AuthContext"
import { useRouter } from "next/navigation"
import { Button } from "../components/ui/button"
import { Input } from "../components/ui/input"
import { Label } from "../components/ui/label"

export default function AuthPage() {
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [isRegister, setIsRegister] = useState(false)
  const { user, login, register, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading && user) {
      router.push("/")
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
      <div className="fixed inset-0 bg-gradient-to-br from-pink-500 via-purple-600 to-blue-600 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-white/30 border-t-white" />
          <p className="text-white text-lg font-medium">Loading...</p>
        </div>
      </div>
    )
  }

  return (

    
    <div className="fixed inset-0 bg-gradient-to-br from-pink-500 via-purple-600 to-blue-600 flex items-center justify-center p-4 overflow-auto">
      <div className="w-full max-w-6xl bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl overflow-hidden my-auto">
        <div className="grid md:grid-cols-2 min-h-[600px]">
          {/* Left Side - Branding */}
          <div className="relative bg-gradient-to-br from-pink-600 via-purple-700 to-blue-700 p-12 flex flex-col justify-center items-center text-white overflow-hidden">
            {/* Decorative elements */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
            <div className="absolute bottom-0 left-0 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2" />

            <div className="relative z-10 text-center space-y-6">
              <div className="text-8xl mb-6 animate-bounce-slow">🧠</div>
              <h1 className="text-5xl font-bold tracking-tight">MindMemo</h1>
              <p className="text-xl text-white/90 max-w-md leading-relaxed">
                {isRegister
                  ? "Begin your journey of self-discovery and mindful reflection"
                  : "Welcome back to your personal sanctuary of thoughts"}
              </p>
              <div className="flex gap-2 justify-center pt-4">
                <div className="w-2 h-2 rounded-full bg-white/60 animate-pulse" />
                <div className="w-2 h-2 rounded-full bg-white/60 animate-pulse delay-100" />
                <div className="w-2 h-2 rounded-full bg-white/60 animate-pulse delay-200" />
              </div>
            </div>
          </div>

          {/* Right Side - Form */}
          <div className="p-12 flex flex-col justify-center bg-white">
            <div className="max-w-md mx-auto w-full space-y-8">
              <div className="text-center space-y-2">
<h2 className="text-3xl font-extrabold text-gray-900">
  {isRegister ? "Create Account" : "Welcome Back"}
</h2>

                {/* <h2 className="text-3xl font-bold text-gray-900">{isRegister ? "Create Account" : "Welcome Back"}</h2> */}
                <p className="text-gray-600">
                  {isRegister ? "Start your mindful journey today" : "Continue your reflection practice"}
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="usernameInput" className="text-sm font-semibold text-gray-700">
                    Username
                  </Label>
                  <Input
                    type="text"
                    id="usernameInput"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="h-12 text-base border-2 focus:border-purple-500 transition-colors"
                    placeholder="Enter your username"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="passwordInput" className="text-sm font-semibold text-gray-700">
                    Password
                  </Label>
                  <Input
                    type="password"
                    id="passwordInput"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="h-12 text-base border-2 focus:border-purple-500 transition-colors"
                    placeholder="Enter your password"
                    required
                  />
                </div>

                <Button
                  type="submit"
                  className="w-full h-12 text-base font-semibold bg-gradient-to-r from-pink-600 via-purple-600 to-blue-600 hover:from-pink-700 hover:via-purple-700 hover:to-blue-700 text-white shadow-lg hover:shadow-xl transition-all duration-300"
                  disabled={loading}
                >
                  {loading ? (
                    <span className="flex items-center gap-2">
                      <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                      Processing...
                    </span>
                  ) : isRegister ? (
                    "Create Account"
                  ) : (
                    "Sign In"
                  )}
                </Button>
              </form>

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-300" />
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-4 bg-white text-gray-500">
                    {isRegister ? "Already have an account?" : "Don't have an account?"}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsRegister(!isRegister)}
                className="w-full text-center text-purple-600 hover:text-purple-700 font-semibold transition-colors"
              >
                {isRegister ? "Sign in instead" : "Create a new account"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
