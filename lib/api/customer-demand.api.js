import { get } from './index';


export const getCustomerDemands = (payload) => {
    return get(`/bookings/customer/demands`, payload);
}
