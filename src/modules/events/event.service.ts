import App_error from "../../error/app_error";
import type { Organizer_id } from "../../utils/types";
import { user_repository } from "../users/user.repository";
import { event_repository } from './event.repository';
import type { TCreateEvent } from "./event.validation";

const create_event_into_db = async (payload: TCreateEvent, organizer_id: Organizer_id) => {

    const user = await user_repository.find_user_by_id(organizer_id);

    
    if(!user) {
        throw new App_error(404, "You are not eligible for creating event")
    }

    const result = await event_repository.create_event(payload, organizer_id);

    return result;

}



const get_all_events_fromdb = async (search?: string) => {
    const events = await event_repository.get_all_events(search);

    return events;
}


const get_single_event_fromdb = async (event_id: number) => {
    const result = await event_repository.get_event(event_id);

    return result;
}





export const event_service = {
    create_event_into_db,
    get_all_events_fromdb,
    get_single_event_fromdb,

}