'use server';

import {db} from '@/firebase/admin';
import { generateObject, generateText } from 'ai';
import { feedbackSchema, interviewCovers } from '@/constants';
import { google } from '@ai-sdk/google';
import { getCurrentUser } from '@/lib/actions/auth.action';
import { getInterviewTypePreset } from '@/constants/interview-types';

interface Interview {
    id: string;
    [key: string]: unknown;
}

interface Feedback {
    id: string;
    [key: string]: unknown;
}

interface GetLatestInterviewsParams {
    userId: string;
    limit?: number;
}

interface CreateFeedbackParams {
    interviewId: string;
    userId: string;
    transcript:string;
}

interface GetFeedbackByInterviewIdParams {
    interviewId: string;
    userId: string;
}

export async function getInterviewByUserId(userId: string): Promise<Interview[] | null> {
    const interview = await db
          .collection('interviews')
          .where('userId', '==', userId)
          .orderBy('createdAt','desc')
          .get();

        return interview.docs.map((doc) => ({
         id: doc.id,
         ...doc.data(),
        })) as Interview[];
}

export async function getLatestInterviews(params: GetLatestInterviewsParams): Promise<Interview[] | null> {
    const {userId, limit = 20} = params;
    const interview = await db
          .collection('interviews')
          .orderBy('createdAt','desc')
          .where('finalized', '==', true)
          .where('userId', '!=', userId)
          .limit(limit)
          .get();

    return interview.docs.map((doc) => ({
        ...doc.data(),
        id: doc.id,
    })) as Interview[];
}

export async function getInterviewById(id: string): Promise<Interview | null> {
    const interview = await db
          .collection('interviews')
          .doc(id)
          .get();

    if(!interview.exists) return null;

    return {
     id: interview.id,
     ...interview.data(),
    } as Interview;
}

function getRandomInterviewCover() {
  return interviewCovers[Math.floor(Math.random() * interviewCovers.length)];
}

function parseQuestionsJson(raw: string): string[] {
  const trimmed = raw.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = (fenced?.[1] ?? trimmed).trim();
  const start = candidate.indexOf("[");
  const end = candidate.lastIndexOf("]");

  if (start === -1 || end === -1 || end <= start) {
    throw new Error("AI did not return a valid questions list");
  }

  const parsed = JSON.parse(candidate.slice(start, end + 1)) as unknown;
  if (!Array.isArray(parsed) || parsed.length === 0) {
    throw new Error("AI returned an empty questions list");
  }

  return parsed.map((item) => String(item));
}

export async function createInterviewFromPreset(presetId: string) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return { success: false, error: "Please sign in first" };
    }

    if (!process.env.GOOGLE_GENERATIVE_AI_API_KEY) {
      return {
        success: false,
        error:
          "Unable to load interview.",
      };
    }

    const preset = getInterviewTypePreset(presetId);
    if (!preset) {
      return { success: false, error: "Unknown interview type" };
    }

    const { text: questionsText } = await generateText({
      model: google("gemini-2.0-flash-001"),
      prompt: `Prepare questions for a job interview.
The job role is ${preset.role}.
The job experience level is ${preset.level}.
The tech stack used in the job is: ${preset.techstack.join(", ")}.
The focus between behavioural and technical questions should lean towards: ${preset.type}.
Focus areas from the candidate resume:
${preset.bullets.map((bullet) => `- ${bullet}`).join("\n")}
The amount of questions required is: ${preset.amount}.
Please return only the questions, without any additional text.
The questions are going to be read by a voice assistant so do not use "/" or "*" or any other special characters which might break the voice assistant.
Return the questions formatted like this:
["Question 1", "Question 2", "Question 3"]`,
    });

    const questions = parseQuestionsJson(questionsText);

    const interview = {
      role: preset.role,
      type: preset.type,
      level: preset.level,
      techstack: preset.techstack,
      questions,
      userId: user.id,
      finalized: true,
      coverImage: getRandomInterviewCover(),
      createdAt: new Date().toISOString(),
      presetId: preset.id,
    };

    const ref = await db.collection("interviews").add(interview);
    return { success: true, interviewId: ref.id };
  } catch (error) {
    console.error("Error creating interview from preset", error);

    const message =
      error instanceof Error ? error.message : "Failed to prepare interview";

    if (/API key|API_KEY|PERMISSION_DENIED|401|403/i.test(message)) {
      return {
        success: false,
        error:
          "Failed to prepare interview.",
      };
    }

    if (/JSON|questions list/i.test(message)) {
      return {
        success: false,
        error: "Could not read AI questions. Please try again.",
      };
    }

    return { success: false, error: message || "Failed to prepare interview" };
  }
}

export async function createFeedback(params:CreateFeedbackParams) {
    const {interviewId, userId, transcript } = params;

    try{
          const formattedTranscript = transcript
            .split("\n")
            .filter(Boolean)
            .map((sentence) => `-${sentence}\n`)
            .join("\n");

            const {object:{totalScore, categoryScores, strengths, areasForImprovement, finalAssessment}} = await generateObject({
                model: google('gemini-2.0-flash-001'),
                schema: feedbackSchema,
                prompt: ` You are an AI interviewer analyzing a mock interview. Your task is to evaluate the candidate based on structured categories. Be thorough and detailed in your analysis. Don't be lenient with the candidate. If there are mistakes or areas for improvement, point them out.
                         Transcript:
                         ${formattedTranscript}
                         Please score the candidate from 0 to 100 in the following areas. Do not add categories other than the ones provided:
                         - **Communication Skills**: Clarity, articulation, structured responses.
                         - **Technical Knowledge**: Understanding of key concepts for the role.
                         - **Problem-Solving**: Ability to analyze problems and propose solutions.
                         - **Cultural & Role Fit**: Alignment with company values and job role.
                         - **Confidence & Clarity**: Confidence in responses, engagement, and clarity.`,
                system:'You are a professional interviewer analyzing a mock interview. Your task is to evaluate the candidate based on structured categories.',
            });
            const feedback = await db.collection('feedback').add({
                interviewId,
                userId,
                totalScore,
                categoryScores,
                strengths,
                areasForImprovement,
                finalAssessment,
                createdAt: new Date().toISOString()
            })
            return{
                success:true,
                feedbackId: feedback.id   
            }
    }catch(e){
        console.error('Error saving feedback', e)
        return{success:false}
    }
}

export async function getFeedbackByInterviewId(params: GetFeedbackByInterviewIdParams): Promise<Feedback | null> {
    const {interviewId, userId} = params;
    const feedback = await db
          .collection('feedback')
          .where('interviewId', '==', interviewId)
          .where('userId', '==', userId)
          .limit(1)
          .get();

        if(feedback.empty) return null;
        const feedbackDoc = feedback.docs[0];
        return{
            id:feedbackDoc.id, ...feedbackDoc.data()
        }as Feedback
}