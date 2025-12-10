import pool from '../config/database';

export interface Show {
    id: string;
    show_name: string;
    show_date: Date;
    venue: string | null;
    city: string | null;
    state: string | null;
    country: string | null;
    show_type: 'Championship' | 'Open' | 'Specialty' | null;
    status: 'Upcoming' | 'Ongoing' | 'Completed';
    created_by: string | null;
    created_at: Date;
    updated_at: Date;
}

export interface CreateShowInput {
    show_name: string;
    show_date: string | Date;
    venue?: string;
    city?: string;
    state?: string;
    country?: string;
    show_type?: 'Championship' | 'Open' | 'Specialty';
    status?: 'Upcoming' | 'Ongoing' | 'Completed';
    created_by?: string;
}

export class ShowModel {
    static async create(showData: CreateShowInput): Promise<Show> {
        const result = await pool.query(
            `INSERT INTO shows (show_name, show_date, venue, city, state, country, show_type, status, created_by) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) 
       RETURNING *`,
            [
                showData.show_name,
                showData.show_date,
                showData.venue || null,
                showData.city || null,
                showData.state || null,
                showData.country || null,
                showData.show_type || null,
                showData.status || 'Upcoming',
                showData.created_by || null,
            ]
        );

        return result.rows[0];
    }

    static async findById(id: string): Promise<Show | null> {
        const result = await pool.query('SELECT * FROM shows WHERE id = $1', [id]);
        return result.rows.length > 0 ? result.rows[0] : null;
    }

    static async findAll(filters?: {
        status?: string;
        search?: string;
        startDate?: string;
        endDate?: string;
    }): Promise<Show[]> {
        let query = 'SELECT * FROM shows WHERE 1=1';
        const params: any[] = [];
        let paramCount = 1;

        if (filters?.status) {
            query += ` AND status = $${paramCount++}`;
            params.push(filters.status);
        }

        if (filters?.search) {
            query += ` AND (show_name ILIKE $${paramCount} OR venue ILIKE $${paramCount} OR city ILIKE $${paramCount})`;
            params.push(`%${filters.search}%`);
            paramCount++;
        }

        if (filters?.startDate) {
            query += ` AND show_date >= $${paramCount++}`;
            params.push(filters.startDate);
        }

        if (filters?.endDate) {
            query += ` AND show_date <= $${paramCount++}`;
            params.push(filters.endDate);
        }

        query += ' ORDER BY show_date DESC';

        const result = await pool.query(query, params);
        return result.rows;
    }

    static async update(id: string, updates: Partial<CreateShowInput>): Promise<Show> {
        const fields: string[] = [];
        const values: any[] = [];
        let paramCount = 1;

        Object.keys(updates).forEach((key) => {
            if (updates[key as keyof CreateShowInput] !== undefined) {
                fields.push(`${key} = $${paramCount++}`);
                values.push(updates[key as keyof CreateShowInput]);
            }
        });

        values.push(id);
        const result = await pool.query(
            `UPDATE shows SET ${fields.join(', ')} 
       WHERE id = $${paramCount} 
       RETURNING *`,
            values
        );

        return result.rows[0];
    }

    static async delete(id: string): Promise<boolean> {
        const result = await pool.query('DELETE FROM shows WHERE id = $1', [id]);
        return result.rowCount ? result.rowCount > 0 : false;
    }
}



