import Link from "next/link";
import { redirect } from "next/navigation";
import dayjs from "dayjs";
import BackButton from "@/components/BackButton";
import { getCurrentUser } from "@/lib/actions/auth.action";
import {
  getFeedbackByInterviewId,
  getInterviewByUserId,
} from "@/lib/actions/general.action";

const ProfilePage = async () => {
  const user = await getCurrentUser();
  if (!user) redirect("/sign-in");

  const interviews = (await getInterviewByUserId(user.id)) ?? [];

  const rows = await Promise.all(
    interviews.map(async (interview) => {
      const feedback = await getFeedbackByInterviewId({
        interviewId: interview.id,
        userId: user.id,
      });

      return { interview, feedback };
    })
  );

  const completedCount = rows.filter((row) => row.feedback).length;

  return (
    <section className="flex flex-col gap-8">
      <BackButton href="/" label="Back to dashboard" />
      <div className="rounded-3xl border border-primary-200/20 bg-[#12141A] p-8">
        <h1 className="text-3xl font-semibold text-primary-100">Your Profile</h1>
        <p className="mt-2 text-light-400">{user.email}</p>
        <div className="mt-6 flex flex-wrap gap-4">
          <div className="rounded-2xl bg-dark-200 px-5 py-4">
            <p className="text-sm text-light-400">Name</p>
            <p className="text-lg font-semibold text-primary-100">
              {user.name || "Not set"}
            </p>
          </div>
          <div className="rounded-2xl bg-dark-200 px-5 py-4">
            <p className="text-sm text-light-400">Interviews created</p>
            <p className="text-lg font-semibold text-primary-100">
              {interviews.length}
            </p>
          </div>
          <div className="rounded-2xl bg-dark-200 px-5 py-4">
            <p className="text-sm text-light-400">With feedback</p>
            <p className="text-lg font-semibold text-primary-100">
              {completedCount}
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <h2>Interview history</h2>
        {rows.length === 0 ? (
          <p className="text-light-400">
            No interviews yet.{" "}
            <Link href="/#interview-types" className="text-primary-200 underline">
              Start one now
            </Link>
            .
          </p>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-primary-200/20">
            <table className="w-full text-left text-sm">
              <thead className="bg-dark-200 text-light-100">
                <tr>
                  <th className="px-4 py-3 font-semibold">Role</th>
                  <th className="px-4 py-3 font-semibold">Type</th>
                  <th className="px-4 py-3 font-semibold">Date</th>
                  <th className="px-4 py-3 font-semibold">Score</th>
                  <th className="px-4 py-3 font-semibold">Action</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(({ interview, feedback }) => {
                  const createdAt =
                    typeof interview.createdAt === "string"
                      ? interview.createdAt
                      : undefined;
                  return (
                    <tr
                      key={interview.id}
                      className="border-t border-primary-200/10"
                    >
                      <td className="px-4 py-3 capitalize text-primary-100">
                        {String(interview.role ?? "Interview")}
                      </td>
                      <td className="px-4 py-3 text-light-100">
                        {String(interview.type ?? "—")}
                      </td>
                      <td className="px-4 py-3 text-light-400">
                        {createdAt
                          ? dayjs(createdAt).format("MMM D, YYYY")
                          : "—"}
                      </td>
                      <td className="px-4 py-3 text-light-100">
                        {feedback?.totalScore != null
                          ? `${String(feedback.totalScore)}/100`
                          : "Not taken"}
                      </td>
                      <td className="px-4 py-3">
                        <Link
                          href={
                            feedback
                              ? `/interview/${interview.id}/feedback`
                              : `/interview/${interview.id}`
                          }
                          className="font-semibold text-primary-200 hover:underline"
                        >
                          {feedback ? "View feedback" : "Continue"}
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
};

export default ProfilePage;