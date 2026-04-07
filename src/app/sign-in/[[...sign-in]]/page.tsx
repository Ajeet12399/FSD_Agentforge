import { SignIn } from "@clerk/nextjs";

export default function SignInPage() {
  return (
    <div style={{
      display: "flex",
      minHeight: "100vh",
      alignItems: "center",
      justifyContent: "center",
      background: "var(--bg)",
    }}>
      <SignIn
        appearance={{
          variables: {
            colorPrimary: "#00ff88",
            colorBackground: "#0f0f0f",
            colorText: "#f0f0f0",
            colorInputBackground: "#161616",
            colorInputText: "#f0f0f0",
            borderRadius: "0px",
            fontFamily: "Syne, sans-serif",
          },
          elements: {
            card: { border: "1px solid #222222", boxShadow: "none" },
            headerTitle: { color: "#f0f0f0", fontWeight: 800 },
            formButtonPrimary: {
              background: "#00ff88",
              color: "#000",
              fontWeight: 700,
              textTransform: "uppercase",
              letterSpacing: "0.05em",
              borderRadius: "0px",
            },
            footerActionLink: { color: "#00ff88" },
            identityPreviewText: { color: "#f0f0f0" },
            formFieldInput: { border: "1px solid #222222" },
          },
        }}
        redirectUrl="/dashboard"
        signUpUrl="/sign-up"
      />
    </div>
  );
}
