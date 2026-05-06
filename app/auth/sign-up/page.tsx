import { SignUpForm } from "@/components/sign-up-form";

export default function Page() {
  return (
    <div className="flex min-h-screen w-full items-center justify-center p-4 sm:p-8 bg-background" dir="rtl">
      <div className="w-full max-w-lg">
        <SignUpForm />
      </div>
    </div>
  );
}
