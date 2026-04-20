import { redirect } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import SignupForm from "./SignupForm";

export default async function SignupPage() {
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
      <SignupForm />
      <p style={{ color: "var(--gray)", fontSize: "0.9rem" }}>
        Already have an account? <Link href="/login" style={{ color: "var(--blue)" }}>Log in</Link>
      </p>
    </div>
  );
}
