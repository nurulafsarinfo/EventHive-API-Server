import express, { type Application, type Request, type Response } from "express";
import { initDB } from "./config/db";
import send_response from "./utils/sendResponse";
import global_error_handler from "./middleware/global_error_handler"
import App_error from "./error/app_error";
import { user_route } from "./modules/users/user.route";
import { create_user_validation } from "./modules/users/user.validation";


const app: Application = express();

app.use(express.json());


app.use("/api/v1/auth", user_route)


app.get("/",  (req: Request, res: Response) => {
    console.log("This is root route.");

    send_response(res, {
        status: 200,
        success: true,
        message: "Server is running successfully..."
    })
})

app.use((req,res, next) => {
    next(new App_error(404, "Route not found!"))
})

app.use(global_error_handler);


export default app