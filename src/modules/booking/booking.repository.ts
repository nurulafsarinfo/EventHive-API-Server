import type { PoolClient } from "pg";
import { pool } from "../../config/db";
import App_error from "../../error/app_error";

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


const get_bookings = async (user_id: number) => {
    // const result = await pool.query(`
    //     SELECT
    //         b.id
    //         json_build_object ( 
    //             'id', e.id,
    //             'title', e.title,
    //             'date', e.date,
    //             'location', e.location
    //         ) AS event,
    //          b.tickets_booked,
    //          b.total_price,
    //          b.status,
    //          b.created_at,
    //     FROM bookings b
    //     JOIN events e
    //         ON b.event_id = e.id
    //     WHERE b.attendee_id = $1
    //     ORDER BY b.created_at DESC
    // `, [user_id]);



    const bookings_result = await pool.query(`
        SELECT * FROM bookings WHERE attendee_id = $1 ORDER BY created_at DESC
    `, [user_id]);

    const bookings = bookings_result.rows;

    const events_id = bookings.map((booking) => booking.event_id);

    const events_result = await pool.query(`
        SELECT id, title, date, location FROM events WHERE id = ANY($1)
    `, [events_id]);

    const events = events_result.rows;

    const booking_with_event = bookings.map((booking) => {

        const event = events.find((event) => event.id === booking.event_id);

        if(!event) {
            throw new App_error(404, "Event not found");
        }

        return {
            "id" : booking.id,
            "event" : {
                "id": event.id,
                "title": event.title,
                "date": event.date,
                "location": event.location
            },
            "tickets_booked": booking.tickets_booked,
            "total_price": booking.total_price,
            "status": booking.status,
            "created_at": booking.created_at
        };
    });


    // return result.rows
    return booking_with_event;
}


export const bookings_repository = {
    create_booking,
    get_confirm_booking_count,
    get_bookings,
}