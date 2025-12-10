import pool from '../config/database';

export interface Award {
  id: string;
  registration_id: string;
  show_id: string;
  award_type: 'CC' | 'RCC' | 'BOB' | 'RBOB' | 'BOS' | 'GROUP_1' | 'GROUP_2' | 'GROUP_3' | 'GROUP_4' | 'BIS' | 'RBIS';
  awarded_at: Date;
  judged_by: string | null;
  ring_number: string | null;
  notes: string | null;
  created_at: Date;
  updated_at: Date;
}

export interface AwardWithDetails extends Award {
  registration?: {
    id: string;
    exhibit_number: string;
    breed_group: number | null;
    age_class: string | null;
  };
  dog?: {
    id: string;
    dog_name: string;
    breed: string;
    gender: string | null;
    owner_name: string;
  };
  show?: {
    id: string;
    show_name: string;
    show_date: Date;
  };
}

export interface CreateAwardInput {
  registration_id: string;
  show_id: string;
  award_type: 'CC' | 'RCC' | 'BOB' | 'RBOB' | 'BOS' | 'GROUP_1' | 'GROUP_2' | 'GROUP_3' | 'GROUP_4' | 'BIS' | 'RBIS';
  awarded_at?: string | Date;
  judged_by?: string;
  ring_number?: string;
  notes?: string;
}

export class AwardModel {
  static async create(awardData: CreateAwardInput): Promise<Award> {
    const result = await pool.query(
      `INSERT INTO awards (registration_id, show_id, award_type, awarded_at, judged_by, ring_number, notes) 
       VALUES ($1, $2, $3, $4, $5, $6, $7) 
       RETURNING *`,
      [
        awardData.registration_id,
        awardData.show_id,
        awardData.award_type,
        awardData.awarded_at || new Date(),
        awardData.judged_by || null,
        awardData.ring_number || null,
        awardData.notes || null,
      ]
    );

    return result.rows[0];
  }

  static async findById(id: string): Promise<AwardWithDetails | null> {
    const result = await pool.query(
      `SELECT a.*,
        json_build_object('id', r.id, 'exhibit_number', r.exhibit_number, 
          'breed_group', r.breed_group, 'age_class', r.age_class) as registration,
        json_build_object('id', d.id, 'dog_name', d.dog_name, 'breed', d.breed, 
          'gender', d.gender, 'owner_name', d.owner_name) as dog,
        json_build_object('id', s.id, 'show_name', s.show_name, 'show_date', s.show_date) as show
       FROM awards a
       LEFT JOIN registrations r ON a.registration_id = r.id
       LEFT JOIN dogs d ON r.dog_id = d.id
       LEFT JOIN shows s ON a.show_id = s.id
       WHERE a.id = $1`,
      [id]
    );
    return result.rows.length > 0 ? result.rows[0] : null;
  }

  static async findByShow(showId: string): Promise<AwardWithDetails[]> {
    const result = await pool.query(
      `SELECT a.*,
        json_build_object('id', r.id, 'exhibit_number', r.exhibit_number, 
          'breed_group', r.breed_group, 'age_class', r.age_class) as registration,
        json_build_object('id', d.id, 'dog_name', d.dog_name, 'breed', d.breed, 
          'gender', d.gender, 'owner_name', d.owner_name) as dog,
        json_build_object('id', s.id, 'show_name', s.show_name, 'show_date', s.show_date) as show
       FROM awards a
       LEFT JOIN registrations r ON a.registration_id = r.id
       LEFT JOIN dogs d ON r.dog_id = d.id
       LEFT JOIN shows s ON a.show_id = s.id
       WHERE a.show_id = $1
       ORDER BY a.awarded_at DESC`,
      [showId]
    );
    return result.rows;
  }

  static async findAll(filters?: {
    showId?: string;
    awardType?: string;
    breed?: string;
    startDate?: string;
    endDate?: string;
  }): Promise<AwardWithDetails[]> {
    let query = `SELECT a.*,
      json_build_object('id', r.id, 'exhibit_number', r.exhibit_number, 
        'breed_group', r.breed_group, 'age_class', r.age_class) as registration,
      json_build_object('id', d.id, 'dog_name', d.dog_name, 'breed', d.breed, 
        'gender', d.gender, 'owner_name', d.owner_name) as dog,
      json_build_object('id', s.id, 'show_name', s.show_name, 'show_date', s.show_date) as show
     FROM awards a
     LEFT JOIN registrations r ON a.registration_id = r.id
     LEFT JOIN dogs d ON r.dog_id = d.id
     LEFT JOIN shows s ON a.show_id = s.id
     WHERE 1=1`;
    
    const params: any[] = [];
    let paramCount = 1;

    if (filters?.showId) {
      query += ` AND a.show_id = $${paramCount++}`;
      params.push(filters.showId);
    }

    if (filters?.awardType) {
      query += ` AND a.award_type = $${paramCount++}`;
      params.push(filters.awardType);
    }

    if (filters?.breed) {
      query += ` AND d.breed = $${paramCount++}`;
      params.push(filters.breed);
    }

    if (filters?.startDate) {
      query += ` AND a.awarded_at >= $${paramCount++}`;
      params.push(filters.startDate);
    }

    if (filters?.endDate) {
      query += ` AND a.awarded_at <= $${paramCount++}`;
      params.push(filters.endDate);
    }

    query += ' ORDER BY a.awarded_at DESC';

    const result = await pool.query(query, params);
    return result.rows;
  }

  static async update(id: string, updates: Partial<CreateAwardInput>): Promise<Award> {
    const fields: string[] = [];
    const values: any[] = [];
    let paramCount = 1;

    Object.keys(updates).forEach((key) => {
      if (updates[key as keyof CreateAwardInput] !== undefined) {
        fields.push(`${key} = $${paramCount++}`);
        values.push(updates[key as keyof CreateAwardInput]);
      }
    });

    values.push(id);
    const result = await pool.query(
      `UPDATE awards SET ${fields.join(', ')} 
       WHERE id = $${paramCount} 
       RETURNING *`,
      values
    );

    return result.rows[0];
  }

  static async delete(id: string): Promise<boolean> {
    const result = await pool.query('DELETE FROM awards WHERE id = $1', [id]);
    return result.rowCount ? result.rowCount > 0 : false;
  }
}






