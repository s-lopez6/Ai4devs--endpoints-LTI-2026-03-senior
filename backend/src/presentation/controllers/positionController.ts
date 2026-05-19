import { Request, Response } from 'express';
import { findCandidatesByPositionId } from '../../application/services/positionService';

export const getPositionCandidates = async (req: Request, res: Response) => {
    try {
        const id = parseInt(req.params.id, 10);

        if (Number.isNaN(id)) {
            return res.status(400).json({ error: 'Invalid ID format' });
        }

        const candidates = await findCandidatesByPositionId(id);
        return res.json(candidates);
    } catch (error) {
        if (error instanceof Error && error.message === 'Position not found') {
            return res.status(404).json({ error: 'Position not found' });
        }

        return res.status(500).json({ error: 'Internal Server Error' });
    }
};