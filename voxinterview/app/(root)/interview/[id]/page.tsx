import { getInterviewById } from "@/lib/actions/general.action";
import React from "react";
import { redirect } from "next/navigation";
import Image from "next/image";
import DisplayTechicons from "@/components/DisplayTechicons";
import Agent from "@/components/Agent";
import BackButton from "@/components/BackButton";
import { getCurrentUser } from "@/lib/actions/auth.action";

const Page = async ({ params }: { params: Promise<{ id: string }> }) => {
  const { id } = await params;
  const user = await getCurrentUser();
  const interview = await getInterviewById(id);

  if (!user) redirect("/sign-in");
  if (!interview) redirect("/");

  const techStack = Array.isArray(interview.techstack)
    ? interview.techstack.filter(
        (tech): tech is string => typeof tech === "string"
      )
    : [];

  const coverImage =
    typeof interview.coverImage === "string"
      ? interview.coverImage
      : null;

  return (
    <>
      <div className="mb-4">
        <BackButton href="/" label="Back to dashboard" />
      </div>
      <div className="mb-8 flex flex-row items-center justify-between gap-4 max-sm:flex-col max-sm:items-start">
        <div className="flex flex-row items-center gap-4">
          {coverImage && (
            <Image
              src={coverImage}
              alt="cover-image"
              width={40}
              height={40}
              className="rounded-full object-cover size-10"
            />
          )}
          <h3 className="capitalize">{String(interview.role)} Interview</h3>
          <DisplayTechicons techStack={techStack} />
        </div>
        <p className="bg-dark-200 px-4 py-2 rounded-lg h-fit capitalize">
          {String(interview.type)}
        </p>
      </div>

      <p className="mb-6 text-sm text-light-400">
        Tip: click Call, allow microphone access, then wait for the AI to finish
        each question before answering.
      </p>

      <Agent
        userName={user.name || user.email || ""}
        userId={user.id || ""}
        interviewId={id}
        type="interview"
        questions={
          Array.isArray(interview.questions)
            ? interview.questions.filter(
                (question): question is string => typeof question === "string"
              )
            : []
        }
      />
    </>
  );
};

export default Page;