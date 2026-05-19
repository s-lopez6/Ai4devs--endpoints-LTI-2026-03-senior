import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export interface PositionCandidateSummary {
    full_name: string;
    current_interview_step: number;
    average_score: number | null;
}

export const findCandidatesByPositionId = async (
    positionId: number
): Promise<PositionCandidateSummary[]> => {
    const position = await prisma.position.findUnique({
        where: { id: positionId },
        select: { id: true },
    });

    if (!position) {
        throw new Error('Position not found');
    }

    const applications = await prisma.application.findMany({
        where: { positionId },
        select: {
            currentInterviewStep: true,
            candidate: {
                select: {
                    firstName: true,
                    lastName: true,
                },
            },
            interviews: {
                select: {
                    score: true,
                },
            },
        },
    });

    return applications.map((application) => {
        const scores = application.interviews
            .map((interview) => interview.score)
            .filter((score): score is number => score !== null && score !== undefined);

        const averageScore =
            scores.length > 0
                ? scores.reduce((accumulator, score) => accumulator + score, 0) / scores.length
                : null;

        return {
            full_name: `${application.candidate.firstName} ${application.candidate.lastName}`,
            current_interview_step: application.currentInterviewStep,
            average_score: averageScore,
        };
    });
};