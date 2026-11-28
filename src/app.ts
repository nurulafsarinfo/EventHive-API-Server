import express, { type Application, type Request, type Response } from "express";
import { initDB } from "./config/db";
import send_response from "./utils/sendResponse";
import global_error_handler from "./middleware/global_error_handler"
import App_error from "./error/app_error";
const app: Application = express();

app.use(express.json());


app.get("/",  (req: Request, res: Response) => {
    console.log("This is root route.");
    throw new App_error(404, "this is error")
    send_response(res, {
        status: 200,
        success: true,
        message: "Server is running successfully..."
    })
})

app.use(global_error_handler);


export default app