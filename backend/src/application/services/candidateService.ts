import { Candidate } from '../../domain/models/Candidate';
import { validateCandidateData } from '../validator';
import { Education } from '../../domain/models/Education';
import { WorkExperience } from '../../domain/models/WorkExperience';
import { Resume } from '../../domain/models/Resume';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const addCandidate = async (candidateData: any) => {
    try {
        validateCandidateData(candidateData); // Validar los datos del candidato
    } catch (error: any) {
        throw new Error(error);
    }

    const candidate = new Candidate(candidateData); // Crear una instancia del modelo Candidate
    try {
        const savedCandidate = await candidate.save(); // Guardar el candidato en la base de datos
        const candidateId = savedCandidate.id; // Obtener el ID del candidato guardado

        // Guardar la educación del candidato
        if (candidateData.educations) {
            for (const education of candidateData.educations) {
                const educationModel = new Education(education);
                educationModel.candidateId = candidateId;
                await educationModel.save();
                candidate.education.push(educationModel);
            }
        }

        // Guardar la experiencia laboral del candidato
        if (candidateData.workExperiences) {
            for (const experience of candidateData.workExperiences) {
                const experienceModel = new WorkExperience(experience);
                experienceModel.candidateId = candidateId;
                await experienceModel.save();
                candidate.workExperience.push(experienceModel);
            }
        }

        // Guardar los archivos de CV
        if (candidateData.cv && Object.keys(candidateData.cv).length > 0) {
            const resumeModel = new Resume(candidateData.cv);
            resumeModel.candidateId = candidateId;
            await resumeModel.save();
            candidate.resumes.push(resumeModel);
        }
        return savedCandidate;
    } catch (error: any) {
        if (error.code === 'P2002') {
            // Unique constraint failed on the fields: (`email`)
            throw new Error('The email already exists in the database');
        } else {
            throw error;
        }
    }
};

export const findCandidateById = async (id: number): Promise<Candidate | null> => {
    try {
        const candidate = await Candidate.findOne(id); // Cambio aquí: pasar directamente el id
        return candidate;
    } catch (error) {
        console.error('Error al buscar el candidato:', error);
        throw new Error('Error al recuperar el candidato');
    }
};

type StageInput = string | number;

const resolveStage = async (stage: StageInput, interviewFlowId: number) => {
    const numericStage = typeof stage === 'string' ? Number(stage) : stage;
    const isNumericStage = Number.isInteger(numericStage) && String(numericStage) === String(stage).trim();

    const interviewStep = await prisma.interviewStep.findFirst({
        where: isNumericStage
            ? {
                  id: numericStage,
              }
            : {
                  name: {
                      equals: String(stage).trim(),
                      mode: 'insensitive',
                  },
              },
        select: {
            id: true,
            name: true,
            interviewFlowId: true,
        },
    });

    if (!interviewStep) {
        throw new Error('Stage not found');
    }

    if (interviewStep.interviewFlowId !== interviewFlowId) {
        throw new Error('Stage is not valid for this position');
    }

    return interviewStep;
};

export const updateCandidateStage = async (id: number, stage: StageInput) => {
    if (stage === null || stage === undefined || String(stage).trim() === '') {
        throw new Error('Stage is required');
    }

    const applicationById = await prisma.application.findUnique({
        where: { id },
        select: {
            id: true,
            candidateId: true,
            currentInterviewStep: true,
            position: {
                select: {
                    interviewFlowId: true,
                },
            },
            candidate: {
                select: {
                    firstName: true,
                    lastName: true,
                },
            },
        },
    });

    let application = applicationById;

    if (!application) {
        const candidate = await prisma.candidate.findUnique({
            where: { id },
            select: {
                id: true,
                applications: {
                    orderBy: [
                        {
                            applicationDate: 'desc',
                        },
                        {
                            id: 'desc',
                        },
                    ],
                    take: 1,
                    select: {
                        id: true,
                        candidateId: true,
                        currentInterviewStep: true,
                        position: {
                            select: {
                                interviewFlowId: true,
                            },
                        },
                        candidate: {
                            select: {
                                firstName: true,
                                lastName: true,
                            },
                        },
                    },
                },
            },
        });

        if (!candidate || candidate.applications.length === 0) {
            throw new Error('Application not found');
        }

        application = candidate.applications[0];
    }

    const interviewStep = await resolveStage(stage, application.position.interviewFlowId);

    const updatedApplication = await prisma.application.update({
        where: { id: application.id },
        data: {
            currentInterviewStep: interviewStep.id,
        },
        select: {
            id: true,
            candidateId: true,
            currentInterviewStep: true,
            candidate: {
                select: {
                    firstName: true,
                    lastName: true,
                },
            },
            interviewStep: {
                select: {
                    id: true,
                    name: true,
                },
            },
        },
    });

    return {
        application_id: updatedApplication.id,
        candidate_id: updatedApplication.candidateId,
        candidate_name: `${updatedApplication.candidate.firstName} ${updatedApplication.candidate.lastName}`,
        current_interview_step: updatedApplication.currentInterviewStep,
        stage_name: updatedApplication.interviewStep.name,
    };
};
