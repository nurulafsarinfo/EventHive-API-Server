import { Router } from "express";
import { user_controller } from "./user.controller";
import validate_request from "../../middleware/validate_request";
import { create_user_validation } from "./user.validation";


const router = Router();

router.post("/signup", validate_request(create_user_validation), user_controller.create_user);


export const user_route = router;