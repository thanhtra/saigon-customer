import { get, post } from './index';


export const getCustomerDemands = (payload) => {
    return get(`/bookings/customer/demands`, payload);
}

export const createCustomerDemandPublic = (payload) => {
    return post('/bookings/customer/demand', payload);
};