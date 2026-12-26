import { LoginForm } from "./login-form";

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-black px-4 py-10">
      <div className="w-full max-w-md rounded-2xl bg-white-warm p-10 shadow-xl">
        <div className="mb-8 text-center">
          <p className="text-2xl font-semibold text-black">Escola de</p>
          <p className="-mt-1 text-4xl font-black text-champagne">Excelência</p>
          <p className="mt-1 text-xs font-light tracking-[0.3em] text-black">
            BUSINESS
          </p>
        </div>

        <h1 className="mb-6 text-center text-lg font-bold text-black">
          Central Business
        </h1>

        <LoginForm />

        <p className="mt-6 text-center text-xs text-black/50">
          Acesso exclusivo das mentoradas da Escola de Excelência Business.
        </p>
      </div>
    </main>
  );
}
