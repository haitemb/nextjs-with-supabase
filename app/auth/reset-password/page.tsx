import { UpdatePasswordForm } from "@/components/update-password-form";

export default function Page() {
  return (
    <div className="flex min-h-screen w-full items-center justify-center p-4 sm:p-8 bg-[#0f131a]" dir="rtl">
      <div className="w-full max-w-lg">
        <UpdatePasswordForm />
      </div>
    </div>
  );
}
