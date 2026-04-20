import { redirect } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import LoginForm from "./LoginForm";

export default async function LoginPage() {
  const user = await getCurrentUser();
  if (user) redirect("/");

  return (
    <div className="login-screen">
      <div style={{ textAlign: "center" }}>
        <Image
          src="/SmartCard_LogoBlueOutL.png"
          alt="SmartCards logo"
          width={120}
          height={120}
          className="app-title-image"
          style={{ position: "static" }}
        />
        <h1 className="app-title">SmartCards</h1>
      </div>
      <LoginForm />
      <p style={{ color: "var(--gray)", fontSize: "0.9rem" }}>
        New here? <Link href="/signup" style={{ color: "var(--blue)" }}>Create an account</Link>
      </p>
    </div>
  );
}
