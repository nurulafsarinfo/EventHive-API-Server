
import type {NextFunction, Request, Response} from "express"
import send_response from "../../utils/sendResponse";
import { event_service } from "./event.service";


const create_event = async (req: Request, res: Response, next: NextFunction) => {

    try {
        const organizer_id = req.user.id;
        console.log("organizer id", organizer_id);

        const result = await event_service.create_event_into_db(req.body, organizer_id);

        console.log("create_event result ", result);

        send_response(res, {
            status: 201,
            success: true,
            message: "Event Created Successfully",
            data: result
        })
        
    } catch (error) {
        next(error);
    }
}


export const event_controller = {
    create_event,
}