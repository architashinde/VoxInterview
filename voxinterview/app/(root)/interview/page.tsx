import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/actions/auth.action";
import InterviewTypePicker from "@/components/InterviewTypePicker";
import BackButton from "@/components/BackButton";

const Page = async () => {
  const user = await getCurrentUser();
  if (!user) redirect("/sign-in");

  return (
    <section className="flex flex-col gap-6">
      <BackButton href="/" label="Back to dashboard" />
      <div>
        <h3>Start an Interview</h3>
        <p className="mt-2 text-light-400">
          Pick a resume-matched category. Questions are prepared first, then you
          join the voice interview — faster than setting everything up by voice.
        </p>
      </div>
      <InterviewTypePicker />
    </section>
  );
};

export default Page;