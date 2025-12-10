import pool from '../config/database';

export interface Dog {
    id: string;
    dog_name: string;
    breed: string;
    date_of_birth: Date;
    gender: 'Male' | 'Female' | null;
    color: string | null;
    microchip_number: string | null;
    registration_number: string | null;
    owner_name: string;
    owner_address: string | null;
    owner_phone: string | null;
    owner_email: string | null;
    breeder_name: string | null;
    sire_info: string | null;
    dam_info: string | null;
    created_at: Date;
    updated_at: Date;
}

export interface CreateDogInput {
    dog_name: string;
    breed: string;
    date_of_birth: string | Date;
    gender?: 'Male' | 'Female';
    color?: string;
    microchip_number?: string;
    registration_number?: string;
    owner_name: string;
    owner_address?: string;
    owner_phone?: string;
    owner_email?: string;
    breeder_name?: string;
    sire_info?: string;
    dam_info?: string;
}

export class DogModel {
    static async create(dogData: CreateDogInput): Promise<Dog> {
        const result = await pool.query(
            `INSERT INTO dogs (dog_name, breed, date_of_birth, gender, color, microchip_number, 
        registration_number, owner_name, owner_address, owner_phone, owner_email, 
        breeder_name, sire_info, dam_info) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14) 
       RETURNING *`,
            [
                dogData.dog_name,
                dogData.breed,
                dogData.date_of_birth,
                dogData.gender || null,
                dogData.color || null,
                dogData.microchip_number || null,
                dogData.registration_number || null,
                dogData.owner_name,
                dogData.owner_address || null,
                dogData.owner_phone || null,
                dogData.owner_email || null,
                dogData.breeder_name || null,
                dogData.sire_info || null,
                dogData.dam_info || null,
            ]
        );

        return result.rows[0];
    }

    static async findById(id: string): Promise<Dog | null> {
        const result = await pool.query('SELECT * FROM dogs WHERE id = $1', [id]);
        return result.rows.length > 0 ? result.rows[0] : null;
    }

    static async findAll(filters?: {
        search?: string;
        breed?: string;
        owner?: string;
        exhibitNumber?: string;
    }): Promise<Dog[]> {
        let query = 'SELECT * FROM dogs WHERE 1=1';
        const params: any[] = [];
        let paramCount = 1;

        if (filters?.search) {
            query += ` AND (dog_name ILIKE $${paramCount} OR breed ILIKE $${paramCount} OR owner_name ILIKE $${paramCount})`;
            params.push(`%${filters.search}%`);
            paramCount++;
        }

        if (filters?.breed) {
            query += ` AND breed = $${paramCount++}`;
            params.push(filters.breed);
        }

        if (filters?.owner) {
            query += ` AND owner_name ILIKE $${paramCount++}`;
            params.push(`%${filters.owner}%`);
        }

        query += ' ORDER BY dog_name';

        const result = await pool.query(query, params);
        return result.rows;
    }

    static async update(id: string, updates: Partial<CreateDogInput>): Promise<Dog> {
        const fields: string[] = [];
        const values: any[] = [];
        let paramCount = 1;

        Object.keys(updates).forEach((key) => {
            if (updates[key as keyof CreateDogInput] !== undefined) {
                fields.push(`${key} = $${paramCount++}`);
                values.push(updates[key as keyof CreateDogInput]);
            }
        });

        values.push(id);
        const result = await pool.query(
            `UPDATE dogs SET ${fields.join(', ')} 
       WHERE id = $${paramCount} 
       RETURNING *`,
            values
        );

        return result.rows[0];
    }

    static async delete(id: string): Promise<boolean> {
        const result = await pool.query('DELETE FROM dogs WHERE id = $1', [id]);
        return result.rowCount ? result.rowCount > 0 : false;
    }
}



