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


const get_confirm_booking_count = async (event_id: number) => {
    const result = await pool.query(
        `
        SELECT COALESCE(SUM(tickets_booked), 0) AS booked_tickets
        FROM bookings
        WHERE event_id = $1
        AND status = 'confirmed'
        `,
        [event_id]
    );

    return result.rows[0].booked_tickets
}


export const bookings_repository = {
    create_booking,
    get_confirm_booking_count,

}