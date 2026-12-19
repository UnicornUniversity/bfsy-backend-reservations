import { createApi } from './api/router.js';
import { createUserDao } from './dao/user-dao.js';
import { createSessionDao } from './dao/session-dao.js';
import { DataStore } from './dao/data-store.js';
import { SlotDao } from './dao/slot-dao.js';
import { BookingDao } from './dao/booking-dao.js';
import { SessionGuard } from './abl/shared/session-guard.js';
import { BookingAccess } from './abl/shared/booking-access.js';
import { AuthMiddleware } from './api/middleware/auth-middleware.js';
import { GetHealthEndpoint } from './api/endpoints/get-health-endpoint.js';
import { GetHealthController } from './controller/get-health-controller.js';
import { GetHealthAbl } from './abl/get-health-abl.js';
import { LoginEndpoint } from './api/endpoints/login-endpoint.js';
import { LoginController } from './controller/auth/login-controller.js';
import { LoginAbl } from './abl/auth/login-abl.js';
import { GetCurrentUserEndpoint } from './api/endpoints/get-current-user-endpoint.js';
import { GetCurrentUserController } from './controller/auth/get-current-user-controller.js';
import { GetCurrentUserAbl } from './abl/auth/get-current-user-abl.js';
import { LogoutEndpoint } from './api/endpoints/logout-endpoint.js';
import { LogoutController } from './controller/auth/logout-controller.js';
import { LogoutAbl } from './abl/auth/logout-abl.js';
import { ListSlotsEndpoint } from './api/endpoints/list-slots-endpoint.js';
import { ListSlotsController } from './controller/slots/list-slots-controller.js';
import { ListSlotsAbl } from './abl/slots/list-slots-abl.js';
import { GetSlotEndpoint } from './api/endpoints/get-slot-endpoint.js';
import { GetSlotController } from './controller/slots/get-slot-controller.js';
import { GetSlotAbl } from './abl/slots/get-slot-abl.js';
import { ListBookingsEndpoint } from './api/endpoints/list-bookings-endpoint.js';
import { ListBookingsController } from './controller/bookings/list-bookings-controller.js';
import { ListBookingsAbl } from './abl/bookings/list-bookings-abl.js';
import { GetBookingEndpoint } from './api/endpoints/get-booking-endpoint.js';
import { GetBookingController } from './controller/bookings/get-booking-controller.js';
import { GetBookingAbl } from './abl/bookings/get-booking-abl.js';
import { CreateBookingEndpoint } from './api/endpoints/create-booking-endpoint.js';
import { CreateBookingController } from './controller/bookings/create-booking-controller.js';
import { CreateBookingAbl } from './abl/bookings/create-booking-abl.js';
import { UpdateBookingEndpoint } from './api/endpoints/update-booking-endpoint.js';
import { UpdateBookingController } from './controller/bookings/update-booking-controller.js';
import { UpdateBookingAbl } from './abl/bookings/update-booking-abl.js';
import { DeleteBookingEndpoint } from './api/endpoints/delete-booking-endpoint.js';
import { DeleteBookingController } from './controller/bookings/delete-booking-controller.js';
import { DeleteBookingAbl } from './abl/bookings/delete-booking-abl.js';

export function compose(options = {}) {
  const users = createUserDao();
  const sessions = createSessionDao();
  const store = new DataStore(options);
  const slots = new SlotDao(store);
  const bookings = new BookingDao(store);
  const auth = new SessionGuard({ users, sessions, now: options.now });
  const access = new BookingAccess(auth, bookings);
  const endpoints = [
    new GetHealthEndpoint(new GetHealthController(new GetHealthAbl({}))),
    new LoginEndpoint(new LoginController(new LoginAbl({ users, sessions, now: options.now, sessionTtlMs: options.sessionTtlMs }))),
    new GetCurrentUserEndpoint(new GetCurrentUserController(new GetCurrentUserAbl({ authenticate: token => auth.authenticate(token), sessions }))),
    new LogoutEndpoint(new LogoutController(new LogoutAbl({ authenticate: token => auth.authenticate(token), sessions }))),
    new ListSlotsEndpoint(new ListSlotsController(new ListSlotsAbl({ auth, bookings, slots, access, now: options.now }))),
    new GetSlotEndpoint(new GetSlotController(new GetSlotAbl({ auth, bookings, slots, access, now: options.now }))),
    new ListBookingsEndpoint(new ListBookingsController(new ListBookingsAbl({ auth, bookings, slots, access, now: options.now }))),
    new GetBookingEndpoint(new GetBookingController(new GetBookingAbl({ auth, bookings, slots, access, now: options.now }))),
    new CreateBookingEndpoint(new CreateBookingController(new CreateBookingAbl({ auth, bookings, slots, access, now: options.now }))),
    new UpdateBookingEndpoint(new UpdateBookingController(new UpdateBookingAbl({ auth, bookings, slots, access, now: options.now }))),
    new DeleteBookingEndpoint(new DeleteBookingController(new DeleteBookingAbl({ auth, bookings, slots, access, now: options.now })))
  ];
  return { api: createApi({ endpoints, authMiddleware: new AuthMiddleware(auth) }), dispose() {} };
}
