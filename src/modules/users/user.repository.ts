import bcrypt from "bcryptjs";
import type { IUser } from "./user.interface";
import { pool } from "../../config/db";

const create_user = async (payload: IUser) => {
    const {name, email, password, role} = payload;

    const hash_password = await bcrypt.hash(password, 10);

    console.log(hash_password)

    const result = await pool.query(`
        INSERT INTO users (name, email, password, role) VALUES ($1, $2, $3, COALESCE($4, 'attendee')) RETURNING * 
    `, [name, email, hash_password, role]);

    console.log("repository result", result)
    delete result.rows[0].password;

    return result.rows[0];
} 


const find_user_by_email = async (email: string) => {
    const result = await pool.query(`
        SELECT * FROM users WHERE email=$1
    `, [email])

    return result.rows[0] || null;
}


export const user_repository = {
    create_user,
    find_user_by_email,

}