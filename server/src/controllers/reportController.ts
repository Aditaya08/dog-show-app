import { Request, Response } from 'express';
import pool from '../config/database';
import { ShowModel } from '../models/Show';
import { RegistrationModel } from '../models/Registration';
import { AwardModel } from '../models/Award';

export const getShowEntryReport = async (req: Request, res: Response) => {
  try {
    const { showId } = req.params;

    const registrations = await RegistrationModel.findByShow(showId);
    
    res.json({
      showId,
      totalEntries: registrations.length,
      registrations,
    });
  } catch (error) {
    console.error('Get show entry report error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getBreedDistribution = async (req: Request, res: Response) => {
  try {
    const { showId } = req.query;

    let query = `
      SELECT d.breed, COUNT(*) as count
      FROM registrations r
      JOIN dogs d ON r.dog_id = d.id
    `;
    const params: any[] = [];
    
    if (showId) {
      query += ' WHERE r.show_id = $1';
      params.push(showId);
    }
    
    query += ' GROUP BY d.breed ORDER BY count DESC';

    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (error) {
    console.error('Get breed distribution error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getClassDistribution = async (req: Request, res: Response) => {
  try {
    const { showId } = req.query;

    let query = `
      SELECT age_class, COUNT(*) as count
      FROM registrations
      WHERE age_class IS NOT NULL
    `;
    const params: any[] = [];
    
    if (showId) {
      query += ' AND show_id = $1';
      params.push(showId);
    }
    
    query += ' GROUP BY age_class ORDER BY age_class';

    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (error) {
    console.error('Get class distribution error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getGroupDistribution = async (req: Request, res: Response) => {
  try {
    const { showId } = req.query;

    let query = `
      SELECT breed_group, COUNT(*) as count
      FROM registrations
      WHERE breed_group IS NOT NULL
    `;
    const params: any[] = [];
    
    if (showId) {
      query += ' AND show_id = $1';
      params.push(showId);
    }
    
    query += ' GROUP BY breed_group ORDER BY breed_group';

    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (error) {
    console.error('Get group distribution error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getAwardsSummary = async (req: Request, res: Response) => {
  try {
    const { showId } = req.query;

    let query = `
      SELECT award_type, COUNT(*) as count
      FROM awards
      WHERE 1=1
    `;
    const params: any[] = [];
    
    if (showId) {
      query += ' AND show_id = $1';
      params.push(showId);
    }
    
    query += ' GROUP BY award_type ORDER BY award_type';

    const result = await pool.query(query, params);
    
    const summary = {
      totalAwards: result.rows.reduce((sum, row) => sum + parseInt(row.count), 0),
      byType: result.rows,
    };
    
    res.json(summary);
  } catch (error) {
    console.error('Get awards summary error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getJudgesBook = async (req: Request, res: Response) => {
  try {
    const { showId } = req.params;

    const awards = await AwardModel.findByShow(showId);
    
    // Group by judge
    const judgesBook: Record<string, any[]> = {};
    
    awards.forEach((award: any) => {
      const judge = award.judged_by || 'Unknown';
      if (!judgesBook[judge]) {
        judgesBook[judge] = [];
      }
      judgesBook[judge].push(award);
    });

    res.json({
      showId,
      judges: Object.keys(judgesBook),
      entries: judgesBook,
    });
  } catch (error) {
    console.error('Get judges book error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};






