import type { Request, Response } from "express";
import send_response from "../../utils/sendResponse";
import { user_service } from "./user.service";


const create_user = async (req: Request, res: Response) => {
    try{
        const result = await user_service.create_user_into_db(req.body);

        console.log("controller result", result)

        send_response(res, {
            status: 201,
            success: true,
            message: "User registered successfully",
            data: result
        } )

    } catch (error: any) {
        send_response(res, {
            status: 500,
            success: false,
            message: error.message
        })
    }
}


export const user_controller = {
    create_user,
}