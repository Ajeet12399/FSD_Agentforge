import { AuthenticateWithRedirectCallback } from "@clerk/nextjs";

/**
 * Clerk SSO callback page.
 * After OAuth (Google/GitHub) redirect, Clerk needs a page to complete the flow.
 * This page handles that automatically.
 */
export default function SSOCallbackPage() {
  return (
    <div style={{
      display: "flex", minHeight: "100vh", alignItems: "center",
      justifyContent: "center", background: "var(--bg)",
      flexDirection: "column", gap: "1rem",
    }}>
      <div style={{
        width: 40, height: 40, border: "2px solid var(--border)",
        borderTop: "2px solid var(--accent)", borderRadius: "50%",
        animation: "spin 0.8s linear infinite",
      }} />
      <p className="mono" style={{ color: "var(--text3)", fontSize: "0.8rem" }}>
        Completing sign in...
      </p>
      <AuthenticateWithRedirectCallback afterSignInUrl="/dashboard" afterSignUpUrl="/dashboard" />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
