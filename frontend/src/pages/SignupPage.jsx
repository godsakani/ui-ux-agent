import SignupForm from "@/components/auth/SignupForm.jsx";

export default function SignupPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-gray-900">
            UI/UX Design Agent
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            Create your account
          </p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <SignupForm />
        </div>
      </div>
    </div>
  );
}
