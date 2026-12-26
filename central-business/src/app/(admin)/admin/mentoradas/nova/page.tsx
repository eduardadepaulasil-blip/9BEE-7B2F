import { NewMenteeForm } from "./form";

export default function NewMenteePage() {
  return (
    <div className="mx-auto flex max-w-xl flex-col gap-6">
      <h1 className="text-3xl font-black text-black">Cadastrar mentorada.</h1>
      <NewMenteeForm />
    </div>
  );
}
