import { Request, Response } from 'express';
import { DogModel } from '../models/Dog';

export const createDog = async (req: Request, res: Response) => {
  try {
    const dog = await DogModel.create(req.body);
    res.status(201).json(dog);
  } catch (error: any) {
    console.error('Create dog error:', error);
    
    if (error.code === '23505') { // Unique violation
      return res.status(400).json({ error: 'Microchip number already exists' });
    }
    
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getDogs = async (req: Request, res: Response) => {
  try {
    const { search, breed, owner } = req.query;

    const filters: any = {};
    if (search) filters.search = search as string;
    if (breed) filters.breed = breed as string;
    if (owner) filters.owner = owner as string;

    const dogs = await DogModel.findAll(filters);
    res.json(dogs);
  } catch (error) {
    console.error('Get dogs error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getDog = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const dog = await DogModel.findById(id);

    if (!dog) {
      return res.status(404).json({ error: 'Dog not found' });
    }

    res.json(dog);
  } catch (error) {
    console.error('Get dog error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const updateDog = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const dog = await DogModel.update(id, req.body);
    res.json(dog);
  } catch (error: any) {
    console.error('Update dog error:', error);
    
    if (error.code === '23505') { // Unique violation
      return res.status(400).json({ error: 'Microchip number already exists' });
    }
    
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const deleteDog = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const deleted = await DogModel.delete(id);

    if (!deleted) {
      return res.status(404).json({ error: 'Dog not found' });
    }

    res.json({ message: 'Dog deleted successfully' });
  } catch (error) {
    console.error('Delete dog error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getBreeds = async (req: Request, res: Response) => {
  try {
    const { getAllBreeds, getBreedsByGroup, getGroupName } = await import('../config/breeds');
    
    const { group } = req.query;
    
    if (group) {
      const groupNum = parseInt(group as string);
      if (isNaN(groupNum) || groupNum < 1 || groupNum > 10) {
        return res.status(400).json({ error: 'Invalid group number (1-10)' });
      }
      
      const breeds = getBreedsByGroup(groupNum);
      const groupName = getGroupName(groupNum);
      
      return res.json({
        group: groupNum,
        groupName,
        breeds,
      });
    }
    
    const allBreeds = getAllBreeds();
    res.json({ breeds: allBreeds });
  } catch (error) {
    console.error('Get breeds error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};






