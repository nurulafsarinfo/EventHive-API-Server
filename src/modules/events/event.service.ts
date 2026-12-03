import App_error from "../../error/app_error";
import type { Organizer_id } from "../../utils/types";
import { user_repository } from "../users/user.repository";
import { event_repository } from './event.repository';
import type { TCreateEvent } from "./event.validation";

const create_event_into_db = async (payload: TCreateEvent, organizer_id: Organizer_id) => {

    const user = await user_repository.find_user_by_id(organizer_id);

    console.log("user is found by organizer id");
    
    if(!user) {
        console.log("!user from event.service")
        throw new App_error(404, "You are not eligible for creating event")
    }
    console.log("you are user of as a organizer");

    const result = await event_repository.create_event(payload, organizer_id);

    return result;

}

export const event_service = {
    create_event_into_db,
}