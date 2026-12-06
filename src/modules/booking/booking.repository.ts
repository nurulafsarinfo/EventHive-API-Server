import type { PoolClient } from "pg";
import { pool } from "../../config/db";

const create_booking = async (payload: any, client: PoolClient) => {
    const {  user_id: attendee_id, event_id, tickets_booked, total_price } = payload;

    const result = await client.query(`
        INSERT INTO bookings (
            event_id,
            attendee_id,
            tickets_booked,
            total_price
        ) VALUES ($1, $2, $3, $4) RETURNING *
    `, [event_id, attendee_id, tickets_booked, total_price]);

    return result.rows[0]
}

export const bookings_repository = {
    create_booking,
}