import bcrypt from "bcryptjs";
import type { IUser } from "./user.interface";
import { user_repository } from "./user.repository";
import send_response from "../../utils/sendResponse";
import App_error from "../../error/app_error";


const create_user_into_db = async (payload: IUser) => {

    const exists_user = await user_repository.find_user_by_email(payload.email);

    if(exists_user) {
        throw new App_error(409, "This email already exists!")
    }

    const result = await user_repository.create_user(payload)

    return result;
}

export const user_service = {
    create_user_into_db, 
}