import { Router, type IRouter } from "express";
import healthRouter from "./health";
import registrationsRouter from "./registrations";
import announcementsRouter from "./announcements";
import eventRouter from "./event";
import organizerRouter from "./organizer";

const router: IRouter = Router();

router.use(healthRouter);
router.use(registrationsRouter);
router.use(announcementsRouter);
router.use(eventRouter);
router.use(organizerRouter);

export default router;
