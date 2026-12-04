import { pool } from "../../config/db";
import type { Organizer_id } from "../../utils/types";
import type { TCreateEvent } from "./event.validation";

const create_event = async (
  payload: TCreateEvent,
  organizer_id: Organizer_id,
) => {
  const { title, description, category, location, date, total_seats, price } =
    payload;

  const result = await pool.query(
    `
  INSERT INTO events (
    title,
    description,
    category,
    date,
    location,
    total_seats,
    available_seats,
    price,
    organizer_id
  )
  VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8)
  RETURNING *
  `,
    [
      title,
      description,
      category,
      date,
      location,
      total_seats,
      price,
      organizer_id,
    ],
  );

  return result.rows[0];
};



const get_all_events = async (search?: string) => {

    let result;

    if(search){
        result = await pool.query(`
            SELECT * FROM events WHERE title ILIKE $1 OR description ILIKE $1 ORDER BY created_at DESC
        `, [`%${search}%`])
    } else {
        result = await pool.query(`
            SELECT * FROM events ORDER BY created_at DESC
        `)
    }

    return result.rows;
}

export const event_repository = {
  create_event,
  get_all_events,
};
