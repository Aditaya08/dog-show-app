import pool from '../config/database';
import { generateExhibitNumber } from '../utils/exhibitNumberGenerator';
import { getBreedGroup } from '../config/breeds';
import { calculateAgeClass } from '../utils/ageClassCalculator';

export interface Registration {
  id: string;
  dog_id: string;
  show_id: string;
  exhibit_number: string;
  breed_group: number | null;
  age_class: string | null;
  registration_date: Date;
  payment_status: 'Pending' | 'Paid' | 'Refunded';
  status: 'Draft' | 'Registered' | 'Approved' | 'Withdrawn';
  created_at: Date;
  updated_at: Date;
}

export interface RegistrationWithDetails extends Registration {
  dog?: {
    id: string;
    dog_name: string;
    breed: string;
    date_of_birth: Date;
    gender: string | null;
    owner_name: string;
  };
  show?: {
    id: string;
    show_name: string;
    show_date: Date;
  };
}

export interface CreateRegistrationInput {
  dog_id: string;
  show_id: string;
  exhibit_number?: string;
  breed_group?: number;
  age_class?: string;
  registration_date?: string | Date;
  payment_status?: 'Pending' | 'Paid' | 'Refunded';
  status?: 'Draft' | 'Registered' | 'Approved' | 'Withdrawn';
  // Optional overrides
  autoAssignGroup?: boolean;
  autoAssignClass?: boolean;
  autoGenerateExhibitNumber?: boolean;
}

export class RegistrationModel {
  static async create(registrationData: CreateRegistrationInput): Promise<Registration> {
    // Auto-generate exhibit number if needed
    let exhibitNumber = registrationData.exhibit_number;
    if (!exhibitNumber || registrationData.autoGenerateExhibitNumber !== false) {
      exhibitNumber = await generateExhibitNumber(registrationData.show_id);
    }

    // Auto-assign breed group if needed
    let breedGroup = registrationData.breed_group;
    if ((breedGroup === undefined || registrationData.autoAssignGroup) && registrationData.dog_id) {
      const dogResult = await pool.query('SELECT breed FROM dogs WHERE id = $1', [registrationData.dog_id]);
      if (dogResult.rows.length > 0) {
        const group = getBreedGroup(dogResult.rows[0].breed);
        if (group) breedGroup = group;
      }
    }

    // Auto-assign age class if needed
    let ageClass = registrationData.age_class;
    if ((ageClass === undefined || registrationData.autoAssignClass) && registrationData.dog_id && registrationData.show_id) {
      const dogResult = await pool.query('SELECT date_of_birth FROM dogs WHERE id = $1', [registrationData.dog_id]);
      const showResult = await pool.query('SELECT show_date FROM shows WHERE id = $1', [registrationData.show_id]);
      
      if (dogResult.rows.length > 0 && showResult.rows.length > 0) {
        const dob = new Date(dogResult.rows[0].date_of_birth);
        const showDate = new Date(showResult.rows[0].show_date);
        ageClass = calculateAgeClass(dob, showDate);
      }
    }

    const result = await pool.query(
      `INSERT INTO registrations (dog_id, show_id, exhibit_number, breed_group, age_class, 
        registration_date, payment_status, status) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) 
       RETURNING *`,
      [
        registrationData.dog_id,
        registrationData.show_id,
        exhibitNumber,
        breedGroup || null,
        ageClass || null,
        registrationData.registration_date || new Date(),
        registrationData.payment_status || 'Pending',
        registrationData.status || 'Registered',
      ]
    );

    return result.rows[0];
  }

  static async findById(id: string): Promise<RegistrationWithDetails | null> {
    const result = await pool.query(
      `SELECT r.*, 
        json_build_object('id', d.id, 'dog_name', d.dog_name, 'breed', d.breed, 
          'date_of_birth', d.date_of_birth, 'gender', d.gender, 'owner_name', d.owner_name) as dog,
        json_build_object('id', s.id, 'show_name', s.show_name, 'show_date', s.show_date) as show
       FROM registrations r
       LEFT JOIN dogs d ON r.dog_id = d.id
       LEFT JOIN shows s ON r.show_id = s.id
       WHERE r.id = $1`,
      [id]
    );
    return result.rows.length > 0 ? result.rows[0] : null;
  }

  static async findByShow(showId: string): Promise<RegistrationWithDetails[]> {
    const result = await pool.query(
      `SELECT r.*, 
        json_build_object('id', d.id, 'dog_name', d.dog_name, 'breed', d.breed, 
          'date_of_birth', d.date_of_birth, 'gender', d.gender, 'owner_name', d.owner_name) as dog,
        json_build_object('id', s.id, 'show_name', s.show_name, 'show_date', s.show_date) as show
       FROM registrations r
       LEFT JOIN dogs d ON r.dog_id = d.id
       LEFT JOIN shows s ON r.show_id = s.id
       WHERE r.show_id = $1
       ORDER BY r.exhibit_number`,
      [showId]
    );
    return result.rows;
  }

  static async findByDog(dogId: string): Promise<RegistrationWithDetails[]> {
    const result = await pool.query(
      `SELECT r.*, 
        json_build_object('id', d.id, 'dog_name', d.dog_name, 'breed', d.breed, 
          'date_of_birth', d.date_of_birth, 'gender', d.gender, 'owner_name', d.owner_name) as dog,
        json_build_object('id', s.id, 'show_name', s.show_name, 'show_date', s.show_date) as show
       FROM registrations r
       LEFT JOIN dogs d ON r.dog_id = d.id
       LEFT JOIN shows s ON r.show_id = s.id
       WHERE r.dog_id = $1
       ORDER BY s.show_date DESC`,
      [dogId]
    );
    return result.rows;
  }

  static async findByExhibitNumber(showId: string, exhibitNumber: string): Promise<RegistrationWithDetails | null> {
    const result = await pool.query(
      `SELECT r.*, 
        json_build_object('id', d.id, 'dog_name', d.dog_name, 'breed', d.breed, 
          'date_of_birth', d.date_of_birth, 'gender', d.gender, 'owner_name', d.owner_name) as dog,
        json_build_object('id', s.id, 'show_name', s.show_name, 'show_date', s.show_date) as show
       FROM registrations r
       LEFT JOIN dogs d ON r.dog_id = d.id
       LEFT JOIN shows s ON r.show_id = s.id
       WHERE r.show_id = $1 AND r.exhibit_number = $2`,
      [showId, exhibitNumber]
    );
    return result.rows.length > 0 ? result.rows[0] : null;
  }

  static async findAll(filters?: {
    showId?: string;
    breedGroup?: number;
    ageClass?: string;
    status?: string;
    paymentStatus?: string;
  }): Promise<RegistrationWithDetails[]> {
    let query = `SELECT r.*, 
      json_build_object('id', d.id, 'dog_name', d.dog_name, 'breed', d.breed, 
        'date_of_birth', d.date_of_birth, 'gender', d.gender, 'owner_name', d.owner_name) as dog,
      json_build_object('id', s.id, 'show_name', s.show_name, 'show_date', s.show_date) as show
     FROM registrations r
     LEFT JOIN dogs d ON r.dog_id = d.id
     LEFT JOIN shows s ON r.show_id = s.id
     WHERE 1=1`;
    
    const params: any[] = [];
    let paramCount = 1;

    if (filters?.showId) {
      query += ` AND r.show_id = $${paramCount++}`;
      params.push(filters.showId);
    }

    if (filters?.breedGroup) {
      query += ` AND r.breed_group = $${paramCount++}`;
      params.push(filters.breedGroup);
    }

    if (filters?.ageClass) {
      query += ` AND r.age_class = $${paramCount++}`;
      params.push(filters.ageClass);
    }

    if (filters?.status) {
      query += ` AND r.status = $${paramCount++}`;
      params.push(filters.status);
    }

    if (filters?.paymentStatus) {
      query += ` AND r.payment_status = $${paramCount++}`;
      params.push(filters.paymentStatus);
    }

    query += ' ORDER BY s.show_date DESC, r.exhibit_number';

    const result = await pool.query(query, params);
    return result.rows;
  }

  static async update(id: string, updates: Partial<CreateRegistrationInput>): Promise<Registration> {
    const fields: string[] = [];
    const values: any[] = [];
    let paramCount = 1;

    Object.keys(updates).forEach((key) => {
      if (key !== 'autoAssignGroup' && key !== 'autoAssignClass' && key !== 'autoGenerateExhibitNumber') {
        if (updates[key as keyof CreateRegistrationInput] !== undefined) {
          fields.push(`${key} = $${paramCount++}`);
          values.push(updates[key as keyof CreateRegistrationInput]);
        }
      }
    });

    values.push(id);
    const result = await pool.query(
      `UPDATE registrations SET ${fields.join(', ')} 
       WHERE id = $${paramCount} 
       RETURNING *`,
      values
    );

    return result.rows[0];
  }

  static async delete(id: string): Promise<boolean> {
    const result = await pool.query('DELETE FROM registrations WHERE id = $1', [id]);
    return result.rowCount ? result.rowCount > 0 : false;
  }
}






