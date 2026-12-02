
import bcrypt from 'bcrypt';
import pool from '../../../config/db';
import type { userType } from '../../../utils/type/userType';

export const userService = async (payload:userType) => {

     const {name,email,password,role} = payload;

     console.log(name,email,password,role)

     const saltRounds = 10;
     
     const hashPassword = await bcrypt.hash(password,saltRounds);
     
     const query = `
      INSERT INTO users (name,email,password,role)
      VALUES($1,$2,$3,$4) RETURNING id, name, email, role, created_at, updated_at
     `;
    const value = [name,email,hashPassword,role || 'attendee'];

    const users = await pool.query(query,value);

    console.log(users)
    return users.rows[0];
}