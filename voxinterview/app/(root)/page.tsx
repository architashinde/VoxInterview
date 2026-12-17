import Link from "next/link";
import React from "react";
import Image from "next/image";
import InterviewCard from "@/components/InterviewCard";
import InterviewTypePicker from "@/components/InterviewTypePicker";
import { getCurrentUser } from "@/lib/actions/auth.action";
import {
  getInterviewByUserId,
  getLatestInterviews,
} from "@/lib/actions/general.action";

const Page = async () => {
  const user = await getCurrentUser();
  if (!user) {
    return null;
  }

  const [userInterviews, latestInterviews] = await Promise.all([
    getInterviewByUserId(user.id),
    getLatestInterviews({ userId: user.id }),
  ]);

  const hasPastInterviews = (userInterviews?.length ?? 0) > 0;
  const hasUpcomingInterviews = (latestInterviews?.length ?? 0) > 0;

  return (
    <>
      <section className="card-cta">
        <div className="flex flex-col gap-6 max-w-lg">
          <h2>Get Interview-Ready with AI-powered practice and feedback</h2>
          <p className="text-lg">
            Choose an interview type matched to your resume skills, practice with
            a voice AI interviewer, and review structured feedback afterward.
          </p>
          <Link
            href="#interview-types"
            className="btn-primary inline-flex items-center justify-center text-center max-sm:w-full"
          >
            Start an Interview
          </Link>
        </div>
        <Image
          src="/robot.png"
          alt="AI Robot"
          width={400}
          height={400}
          loading="eager"
        />
      </section>

      <section id="interview-types" className="flex flex-col gap-6 mt-8">
        <div>
          <h2>Select Interview Type</h2>
        </div>
        <InterviewTypePicker />
      </section>

      <section className="flex flex-col gap-6 mt-8">
        <div className="flex items-end justify-between gap-4">
          <h2>Your Interviews</h2>
          <Link href="/profile" className="text-sm text-primary-200 hover:underline">
            Open profile
          </Link>
        </div>
        <div className="interviews-section">
          {hasPastInterviews ? (
            userInterviews?.map((interview) => (
              <InterviewCard userId={""} role={""} type={""} techstack={[]} level={""} questions={[]} finalized={false} createdAt={""} interviewId={""} key={interview.id} {...interview} />
            ))
          ) : (
            <p>You haven&apos;t taken any interviews yet. Pick a type above to begin.</p>
          )}
        </div>
      </section>

      <section className="flex flex-col gap-6 mt-8">
        <h2>Practice From Others</h2>
        <div className="interviews-section">
          {hasUpcomingInterviews ? (
            latestInterviews?.map((interview) => (
              <InterviewCard userId={""} role={""} type={""} techstack={[]} level={""} questions={[]} finalized={false} createdAt={""} interviewId={""} key={interview.id} {...interview} />
            ))
          ) : (
            <p>There are no shared practice interviews available yet.</p>
          )}
        </div>
      </section>
    </>
  );
};

export default Page;